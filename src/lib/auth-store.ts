"use client";
import { create } from "zustand";
import { pick, useBid } from "./store";
import { setSecure } from "./secure-flag";
import * as local from "./local-auth";
import { LocalUser, Kind } from "./local-auth";

const PLAIN_KEY = "biddingsite-draft-v1";

interface AuthState {
  user: LocalUser | null;
  ready: boolean;
  savedAt: number | null;
  error: string;
  init: () => Promise<void>;
  submit: (mode: "login" | "register", body: Record<string, string>) => Promise<boolean>;
  logout: () => Promise<void>;
  exportBackup: () => Promise<void>;
  importBackup: (text: string) => Promise<boolean>;
}

let unsub: (() => void) | null = null;
let timer: ReturnType<typeof setTimeout> | undefined;
let paused = false;

async function push(user: LocalUser, set: (p: Partial<AuthState>) => void) {
  try {
    await local.saveData(user.id, "draft", pick(useBid.getState()));
    set({ savedAt: Date.now(), error: "" });
  } catch {
    set({ error: "Could not save on this computer (storage full?)" });
  }
}

async function startSync(user: LocalUser, set: (p: Partial<AuthState>) => void) {
  setSecure(true);
  paused = true;
  try {
    const data = await local.loadData<ReturnType<typeof pick>>(user.id, "draft");
    if (data) useBid.getState().loadAll(data);
    await push(user, set);
    localStorage.removeItem(PLAIN_KEY); // no plain-text copy once encrypted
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
  ready: false,
  savedAt: null,
  error: "",
  init: async () => {
    if (get().ready) return;
    const user = await local.restoreSession();
    set({ user, ready: true });
    if (user) await startSync(user, set);
  },
  submit: async (mode, body) => {
    set({ error: "" });
    try {
      const user = mode === "register" ? await local.register(body.name, body.email, body.password) : await local.login(body.email, body.password);
      set({ user });
      await startSync(user, set);
      return true;
    } catch (e) {
      set({ error: e instanceof Error ? e.message : "Something went wrong" });
      return false;
    }
  },
  logout: async () => {
    clearTimeout(timer);
    unsub?.();
    unsub = null;
    local.endSession();
    setSecure(false);
    useBid.getState().reset();
    set({ user: null, savedAt: null, error: "" });
  },
  exportBackup: async () => {
    const user = get().user;
    if (!user) return;
    const rates = await local.loadData<unknown>(user.id, "rates");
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
      if (user && j.rates) await local.saveData(user.id, "rates" as Kind, j.rates);
      return true;
    } catch {
      set({ error: "That file is not a Bid Desk backup." });
      return false;
    }
  },
}));
