import { Workspace } from "@/lib/estimate";

export interface TabProps {
  ws: Workspace;
  patch: (p: Partial<Workspace>) => void;
  goto: (tab: string) => void;
}

export const inp = "w-full rounded-md border border-slate-300 bg-white px-2 py-1.5 text-xs outline-none focus:border-gov-navy focus:ring-2 focus:ring-gov-navy/20";
export const panel = "rounded-2xl border border-slate-200 bg-white shadow-sm";
export const btn = "inline-flex items-center gap-1 rounded-lg px-3 py-2 text-xs font-semibold";
export const btnPrimary = `${btn} bg-gov-navy text-white hover:bg-blue-900`;
export const btnGhost = `${btn} border border-slate-300 text-slate-700 hover:bg-slate-50 disabled:opacity-40`;
