"use client";
/**
 * Print / PDF access: one free print per account, then a subscription.
 * Site settings (ad banner, eSewa number, contact) live in Firestore `config/site`, edited in the Firebase console.
 * Subscriptions are documents `subscriptions/<lowercase email>` with a timestamp field `until`, set by the site owner.
 * Usage is `usage/<uid>` with a `count` that a user can only raise by one at a time (see firestore.rules).
 */
import { create } from "zustand";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { fbDb } from "./firebase";
import { firebaseConfigured } from "./firebase";
import type { CloudUser } from "./cloud";

export interface Site {
  bannerEnabled: boolean;
  bannerImage: string;
  bannerLink: string;
  bannerAlt: string;
  bannerTitle: string;
  bannerText: string;
  esewaNumber: string;
  contactPhone: string;
  contactEmail: string;
  price: string;
  freePrints: number;
}

export const DEFAULT_SITE: Site = {
  bannerEnabled: true,
  bannerImage: "",
  bannerLink: "",
  bannerAlt: "Advertisement",
  bannerTitle: "Aawaj App",
  bannerText: "",
  esewaNumber: "+977 985-1346674",
  contactPhone: "+977 985-1346674",
  contactEmail: "rj.idiot14@gmail.com",
  price: "",
  freePrints: 1,
};

interface AccessState {
  site: Site;
  used: number;
  until: number; // ms epoch, 0 when not subscribed
  loadSite: () => Promise<void>;
  refresh: (user: CloudUser) => Promise<void>;
  /** Resolves true if a print may go ahead (and records a free print if that is what it used). */
  allow: (user: CloudUser) => Promise<boolean>;
}

const millis = (v: unknown): number => {
  if (typeof v === "number") return v;
  if (v && typeof v === "object" && "toMillis" in v) return (v as { toMillis: () => number }).toMillis();
  return 0;
};

export const useAccess = create<AccessState>((set, get) => ({
  site: DEFAULT_SITE,
  used: 0,
  until: 0,
  loadSite: async () => {
    if (!firebaseConfigured) return;
    try {
      const snap = await getDoc(doc(fbDb(), "config", "site"));
      if (snap.exists()) set({ site: { ...DEFAULT_SITE, ...(snap.data() as Partial<Site>) } });
    } catch { /* banner is optional */ }
  },
  refresh: async (user) => {
    const db = fbDb();
    const [u, s] = await Promise.all([
      getDoc(doc(db, "usage", user.id)),
      getDoc(doc(db, "subscriptions", user.email.toLowerCase())),
    ]);
    set({ used: u.exists() ? Number(u.data().count) || 0 : 0, until: s.exists() ? millis(s.data().until) : 0 });
  },
  allow: async (user) => {
    await get().refresh(user);
    const { until, used, site } = get();
    if (until > Date.now()) return true;
    if (used < site.freePrints) {
      await setDoc(doc(fbDb(), "usage", user.id), { count: used + 1 });
      set({ used: used + 1 });
      return true;
    }
    return false;
  },
}));
