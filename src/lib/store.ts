"use client";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { isSecure } from "./secure-flag";
import { linesToHtml } from "./rich";
import { BidState, Commitment, defaultAdjust, defaultMobilization, emptyCommitment, emptyFirm, emptyParticipation, Firm, Participation } from "./types";

const today = () => new Date().toISOString().slice(0, 10);

const initial = (): BidState => ({
  sbd: "2e",
  method: "1S2E",
  bidderType: "single",
  entity: "",
  entityAddress: "",
  ifbNo: "",
  contractName: "",
  bidDate: today(),
  validityDays: "120",
  jvName: "",
  jvAddress: "",
  jvPhone: "",
  jvEmail: "",
  jvRep: 0,
  jvStampDocs: [],
  firms: [emptyFirm()],
  govOwned: false,
  priceMode: "boq",
  priceFigures: "",
  priceWords: "",
  discount: "",
  commissions: "None",
  bidSecurityAmount: "",
  bankName: "",
  personnel: [],
  equipment: [],
  adjustEnabled: false,
  adjust: defaultAdjust(),
  mobilization: [...defaultMobilization],
  mobilizationHtml: linesToHtml(defaultMobilization),
  methodStatement: "",
  orgChart: "",
  checked: {},
});

/** Fill in anything missing from older saved drafts. */
export function mergeState(p: Partial<BidState> | null | undefined): BidState {
  const base = initial();
  if (!p) return base;
  const firms = (p.firms?.length ? p.firms : base.firms).map((f) => ({ ...emptyFirm(), ...f }));
  const out = { ...base, ...p, firms } as BidState;
  if (p.mobilizationHtml === undefined && p.mobilization) out.mobilizationHtml = linesToHtml(p.mobilization);
  // the "with qualification" option was removed; fold old drafts into the no-qualification type
  if ((out.sbd as string) === "q") out.sbd = "nq";
  return out;
}

const KEYS = Object.keys(initial()) as (keyof BidState)[];
export function pick(s: BidState): BidState {
  return Object.fromEntries(KEYS.map((k) => [k, s[k]])) as unknown as BidState;
}

interface Actions {
  set: (patch: Partial<BidState>) => void;
  edit: (fn: (s: BidState) => Partial<BidState>) => void;
  setSbd: (v: BidState["sbd"]) => void;
  setBidderType: (t: BidState["bidderType"]) => void;
  setFirm: (i: number, patch: Partial<Firm>) => void;
  addFirm: () => void;
  removeFirm: (i: number) => void;
  editFirm: (i: number, fn: (f: Firm) => Partial<Firm>) => void;
  addParticipation: (i: number) => void;
  setParticipation: (i: number, id: string, patch: Partial<Participation>) => void;
  removeParticipation: (i: number, id: string) => void;
  addCommitment: (i: number) => void;
  setCommitment: (i: number, id: string, patch: Partial<Commitment>) => void;
  removeCommitment: (i: number, id: string) => void;
  loadAll: (data: Partial<BidState>) => void;
  newTender: () => void;
  toggleChecked: (key: string) => void;
  reset: () => void;
}

export const useBid = create<BidState & Actions>()(
  persist(
    (set, get) => ({
      ...initial(),
      set: (patch) => set(patch),
      edit: (fn) => set((s) => fn(s)),
      setSbd: (v) => set({ sbd: v, method: v === "2e" ? "1S2E" : "1S1E" }),
      setBidderType: (t) =>
        set((s) => ({
          bidderType: t,
          firms: t === "single" ? s.firms.slice(0, 1) : s.firms.length < 2 ? [...s.firms, emptyFirm()] : s.firms,
        })),
      setFirm: (i, patch) =>
        set((s) => ({ firms: s.firms.map((f, idx) => (idx === i ? { ...f, ...patch } : f)) })),
      addFirm: () => set((s) => (s.firms.length >= 4 ? s : { firms: [...s.firms, emptyFirm()] })),
      removeFirm: (i) => set((s) => (s.firms.length <= 2 ? s : { firms: s.firms.filter((_, k) => k !== i) })),
      editFirm: (i, fn) =>
        set((s) => ({ firms: s.firms.map((f, k) => (k === i ? { ...f, ...fn(f) } : f)) })),
      addParticipation: (i) => get().editFirm(i, (f) => ({ participation: [...f.participation, emptyParticipation()] })),
      setParticipation: (i, id, patch) =>
        get().editFirm(i, (f) => ({ participation: f.participation.map((r) => (r.id === id ? { ...r, ...patch } : r)) })),
      removeParticipation: (i, id) => get().editFirm(i, (f) => ({ participation: f.participation.filter((r) => r.id !== id) })),
      addCommitment: (i) => get().editFirm(i, (f) => ({ commitments: [...f.commitments, emptyCommitment()] })),
      setCommitment: (i, id, patch) =>
        get().editFirm(i, (f) => ({ commitments: f.commitments.map((r) => (r.id === id ? { ...r, ...patch } : r)) })),
      removeCommitment: (i, id) => get().editFirm(i, (f) => ({ commitments: f.commitments.filter((r) => r.id !== id) })),
      loadAll: (data) => set(mergeState(data)),
      newTender: () =>
        set((s) => ({
          ...initial(),
          sbd: s.sbd,
          method: s.method,
          personnel: s.personnel,
          equipment: s.equipment,
          bidderType: s.bidderType,
          firms: s.firms,
          mobilization: s.mobilization,
          mobilizationHtml: s.mobilizationHtml,
          methodStatement: s.methodStatement,
          orgChart: s.orgChart,
        })),
      toggleChecked: (key) => set((s) => ({ checked: { ...s.checked, [key]: !s.checked[key] } })),
      reset: () => set({ ...initial() }),
    }),
    {
      name: "biddingsite-draft-v1",
      version: 2,
      storage: createJSONStorage(() => ({
        getItem: (k) => localStorage.getItem(k),
        removeItem: (k) => localStorage.removeItem(k),
        // Logged-in data is saved encrypted by the auth store, never as plain text.
        setItem: (k, v) => { if (!isSecure()) localStorage.setItem(k, v); },
      })),
      partialize: (s) => pick(s),
      merge: (persisted, current) => ({ ...current, ...mergeState(persisted as Partial<BidState>) }),
    },
  ),
);
