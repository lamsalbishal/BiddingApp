"use client";
/**
 * Browser-only accounts. Nothing leaves this computer.
 * Password -> PBKDF2 -> AES-GCM key. Account data is stored encrypted in localStorage.
 */
export interface LocalUser { id: string; email: string; name: string }
interface Account extends LocalUser { salt: string; check: Blob64 }
interface Blob64 { iv: string; ct: string }
export type Kind = "draft" | "rates";

const ACCOUNTS = "bd.accounts.v1";
const SESSION = "bd.session.v1";
const enc = new TextEncoder();
const dec = new TextDecoder();
const OK = "bid-desk-ok";

let currentKey: CryptoKey | null = null;
export const getKey = () => currentKey;

const b64 = (buf: ArrayBuffer | Uint8Array) => {
  const a = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
  let s = "";
  for (let i = 0; i < a.length; i += 0x8000) s += String.fromCharCode(...a.subarray(i, i + 0x8000));
  return btoa(s);
};
const unb64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

async function derive(password: string, salt: Uint8Array) {
  const base = await crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, ["deriveKey"]);
  return crypto.subtle.deriveKey(
    { name: "PBKDF2", salt: salt as BufferSource, iterations: 210_000, hash: "SHA-256" },
    base,
    { name: "AES-GCM", length: 256 },
    true,
    ["encrypt", "decrypt"],
  );
}

async function seal(key: CryptoKey, text: string): Promise<Blob64> {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, enc.encode(text));
  return { iv: b64(iv), ct: b64(ct) };
}

async function open(key: CryptoKey, b: Blob64) {
  const pt = await crypto.subtle.decrypt({ name: "AES-GCM", iv: unb64(b.iv) as BufferSource }, key, unb64(b.ct) as BufferSource);
  return dec.decode(pt);
}

const accounts = (): Account[] => {
  try { return JSON.parse(localStorage.getItem(ACCOUNTS) || "[]"); } catch { return []; }
};

const pub = (a: Account): LocalUser => ({ id: a.id, email: a.email, name: a.name });

async function startSession(a: Account, key: CryptoKey) {
  currentKey = key;
  const jwk = await crypto.subtle.exportKey("jwk", key);
  sessionStorage.setItem(SESSION, JSON.stringify({ id: a.id, jwk }));
}

export async function register(name: string, email: string, password: string): Promise<LocalUser> {
  email = email.trim().toLowerCase();
  if (accounts().some((a) => a.email === email)) throw new Error("That email is already registered on this computer. Log in instead.");
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const key = await derive(password, salt);
  const a: Account = { id: crypto.randomUUID(), email, name: name.trim(), salt: b64(salt), check: await seal(key, OK) };
  localStorage.setItem(ACCOUNTS, JSON.stringify([...accounts(), a]));
  await startSession(a, key);
  return pub(a);
}

export async function login(email: string, password: string): Promise<LocalUser> {
  const a = accounts().find((x) => x.email === email.trim().toLowerCase());
  const bad = new Error("Wrong email or password.");
  if (!a) throw bad;
  const key = await derive(password, unb64(a.salt));
  try {
    if ((await open(key, a.check)) !== OK) throw bad;
  } catch {
    throw bad;
  }
  await startSession(a, key);
  return pub(a);
}

export async function restoreSession(): Promise<LocalUser | null> {
  try {
    const raw = sessionStorage.getItem(SESSION);
    if (!raw) return null;
    const { id, jwk } = JSON.parse(raw);
    const a = accounts().find((x) => x.id === id);
    if (!a) return null;
    currentKey = await crypto.subtle.importKey("jwk", jwk, { name: "AES-GCM" }, true, ["encrypt", "decrypt"]);
    return pub(a);
  } catch {
    return null;
  }
}

export function endSession() {
  currentKey = null;
  sessionStorage.removeItem(SESSION);
}

const dataKey = (id: string, k: Kind) => `bd.${k}.${id}`;

export async function saveData(id: string, kind: Kind, data: unknown) {
  if (!currentKey) throw new Error("Not logged in");
  localStorage.setItem(dataKey(id, kind), JSON.stringify(await seal(currentKey, JSON.stringify(data))));
}

export async function loadData<T>(id: string, kind: Kind): Promise<T | null> {
  const raw = localStorage.getItem(dataKey(id, kind));
  if (!raw || !currentKey) return null;
  try {
    return JSON.parse(await open(currentKey, JSON.parse(raw))) as T;
  } catch {
    return null;
  }
}
