"use client";
import { create } from "zustand";
import { pick, useBid } from "./store";
import * as cloud from "./cloud";
import { CloudUser, Kind } from "./cloud";
import { firebaseConfigured } from "./firebase";

interface AuthState {
  user: CloudUser | null;
  ready: boolean;
  savedAt: number | null;
  error: string;
  init: () => Promise<void>;
  configured: boolean;
  notice: string;
  submit: (mode: "login" | "register" | "reset", body: Record<string, string>) => Promise<boolean>;
  google: () => Promise<boolean>;
  logout: () => Promise<void>;
  exportBackup: () => Promise<void>;
  importBackup: (text: string) => Promise<boolean>;
}

let unsub: (() => void) | null = null;
let timer: ReturnType<typeof setTimeout> | undefined;
let paused = false;

async function push(user: CloudUser, set: (p: Partial<AuthState>) => void) {
  try {
    await cloud.saveData(user.id, "draft", pick(useBid.getState()));
    set({ savedAt: Date.now(), error: "" });
  } catch {
    set({ error: "Could not save to your account. Check your internet connection." });
  }
}

async function startSync(user: CloudUser, set: (p: Partial<AuthState>) => void) {
  paused = true;
  try {
    const data = await cloud.loadData<ReturnType<typeof pick>>(user.id, "draft");
    if (data) useBid.getState().loadAll(data);
    else await push(user, set); // first login on this account: upload what is on screen
  } finally {
    paused = false;
  }
  unsub?.();
  unsub = useBid.subscribe(() => {
    if (paused) return;
    clearTimeout(timer);
    timer = setTimeout(() => push(user, set), 600);
  });
}

export const useAuth = create<AuthState>((set, get) => ({
  user: null,
  configured: firebaseConfigured,
  notice: "",
  ready: false,
  savedAt: null,
  error: "",
  init: async () => {
    if (get().ready) return;
    if (!firebaseConfigured) { set({ ready: true }); return; }
    try {
      const user = await cloud.restoreSession();
      set({ user, ready: true });
      if (user) await startSync(user, set);
    } catch (e) {
      set({ ready: true, error: cloud.authMessage(e) });
    }
  },
  submit: async (mode, body) => {
    set({ error: "", notice: "" });
    try {
      if (mode === "reset") {
        await cloud.resetPassword(body.email);
        set({ notice: "Password reset email sent. Check your inbox." });
        return false; // keep the dialog open to show the notice
      }
      const user = mode === "register" ? await cloud.register(body.name, body.email, body.password) : await cloud.login(body.email, body.password);
      set({ user });
      await startSync(user, set);
      return true;
    } catch (e) {
      set({ error: cloud.authMessage(e) });
      return false;
    }
  },
  google: async () => {
    set({ error: "", notice: "" });
    try {
      const user = await cloud.loginGoogle();
      set({ user });
      await startSync(user, set);
      return true;
    } catch (e) {
      set({ error: cloud.authMessage(e) });
      return false;
    }
  },
  logout: async () => {
    clearTimeout(timer);
    unsub?.();
    unsub = null;
    try { await cloud.endSession(); } catch { /* already signed out */ }
    useBid.getState().reset();
    set({ user: null, savedAt: null, error: "" });
  },
  exportBackup: async () => {
    const user = get().user;
    if (!user) return;
    const rates = await cloud.loadData<unknown>(user.id, "rates");
    const blob = new Blob([JSON.stringify({ app: "bid-desk", version: 1, draft: pick(useBid.getState()), rates })], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `bid-desk-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
  },
  importBackup: async (text) => {
    const user = get().user;
    try {
      const j = JSON.parse(text);
      if (j.app !== "bid-desk" || !j.draft) throw new Error();
      useBid.getState().loadAll(j.draft);
      if (user && j.rates) await cloud.saveData(user.id, "rates" as Kind, j.rates);
      return true;
    } catch {
      set({ error: "That file is not a Bid Desk backup." });
      return false;
    }
  },
}));
