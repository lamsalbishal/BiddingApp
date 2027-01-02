"use client";
/**
 * Accounts and saved data on Firebase.
 * Auth: email + password and Google. Data: Firestore, under users/{uid}/..., readable only by that user
 * (see firestore.rules). A Firestore document is limited to 1 MiB, so JSON is stored in chunks.
 */
import {
  GoogleAuthProvider, User, createUserWithEmailAndPassword, onAuthStateChanged, sendPasswordResetEmail,
  signInWithEmailAndPassword, signInWithPopup, signOut, updateProfile,
} from "firebase/auth";
import { collection, deleteDoc, doc, getDoc, getDocs, writeBatch } from "firebase/firestore";
import { fbAuth, fbDb } from "./firebase";

export interface CloudUser { id: string; email: string; name: string }
export type Kind = "draft" | "rates";

const CHUNK = 700_000; // characters per Firestore document, well under the 1 MiB limit

const toUser = (u: User): CloudUser => ({ id: u.uid, email: u.email ?? "", name: u.displayName ?? (u.email ?? "").split("@")[0] });

/** Friendly text for Firebase auth error codes. */
export function authMessage(e: unknown): string {
  const code = typeof e === "object" && e && "code" in e ? String((e as { code: string }).code) : "";
  const map: Record<string, string> = {
    "auth/invalid-credential": "Wrong email or password.",
    "auth/wrong-password": "Wrong email or password.",
    "auth/user-not-found": "No account with that email.",
    "auth/email-already-in-use": "That email already has an account. Log in instead.",
    "auth/weak-password": "Password is too weak. Use 8 or more characters.",
    "auth/invalid-email": "That email address is not valid.",
    "auth/too-many-requests": "Too many attempts. Wait a few minutes and try again.",
    "auth/network-request-failed": "No internet connection.",
    "auth/popup-closed-by-user": "Google sign-in was closed before it finished.",
    "auth/popup-blocked": "The browser blocked the Google sign-in window. Allow pop-ups and try again.",
    "auth/unauthorized-domain": "This website address is not allowed in Firebase (Authentication > Settings > Authorized domains).",
    "auth/operation-not-allowed": "This sign-in method is not turned on in the Firebase console.",
  };
  return map[code] || (e instanceof Error ? e.message : "Something went wrong");
}

/** Resolves with the signed-in user (or null) once Firebase has restored the session. */
export function restoreSession(): Promise<CloudUser | null> {
  return new Promise((resolve) => {
    const off = onAuthStateChanged(fbAuth(), (u) => {
      off();
      resolve(u ? toUser(u) : null);
    });
  });
}

export async function register(name: string, email: string, password: string): Promise<CloudUser> {
  const cred = await createUserWithEmailAndPassword(fbAuth(), email.trim(), password);
  if (name.trim()) await updateProfile(cred.user, { displayName: name.trim() });
  return toUser(cred.user);
}

export async function login(email: string, password: string): Promise<CloudUser> {
  return toUser((await signInWithEmailAndPassword(fbAuth(), email.trim(), password)).user);
}

export async function loginGoogle(): Promise<CloudUser> {
  return toUser((await signInWithPopup(fbAuth(), new GoogleAuthProvider())).user);
}

export const resetPassword = (email: string) => sendPasswordResetEmail(fbAuth(), email.trim());
export const endSession = () => signOut(fbAuth());

const metaRef = (uid: string, kind: Kind) => doc(fbDb(), "users", uid, "data", kind);
const partsCol = (uid: string, kind: Kind) => collection(fbDb(), "users", uid, "data", kind, "parts");

export async function saveData(uid: string, kind: Kind, data: unknown) {
  const text = JSON.stringify(data);
  const parts: string[] = [];
  for (let i = 0; i < text.length; i += CHUNK) parts.push(text.slice(i, i + CHUNK));
  const old = await getDocs(partsCol(uid, kind));
  const batch = writeBatch(fbDb());
  parts.forEach((p, i) => batch.set(doc(partsCol(uid, kind), String(i).padStart(4, "0")), { i, text: p }));
  old.docs.forEach((d) => { if (Number(d.id) >= parts.length) batch.delete(d.ref); });
  batch.set(metaRef(uid, kind), { parts: parts.length, updatedAt: Date.now() });
  await batch.commit();
}

export async function loadData<T>(uid: string, kind: Kind): Promise<T | null> {
  const meta = await getDoc(metaRef(uid, kind));
  if (!meta.exists()) return null;
  const snap = await getDocs(partsCol(uid, kind));
  const text = snap.docs.sort((a, b) => a.id.localeCompare(b.id)).map((d) => String(d.data().text ?? "")).join("");
  try {
    return JSON.parse(text) as T;
  } catch {
    return null;
  }
}

export async function removeData(uid: string, kind: Kind) {
  const snap = await getDocs(partsCol(uid, kind));
  await Promise.all(snap.docs.map((d) => deleteDoc(d.ref)));
  await deleteDoc(metaRef(uid, kind));
}

