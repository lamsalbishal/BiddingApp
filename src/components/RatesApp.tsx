"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import clsx from "clsx";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { DISTRICTS, districtRateUrl } from "@/lib/districts";
import { useAuth } from "@/lib/auth-store";
import { loadData, saveData } from "@/lib/cloud";
import { Workspace, toWorkspace, emptyWorkspace } from "@/lib/estimate";
import RatesTab from "./estimate/RatesTab";
import NormsTab from "./estimate/NormsTab";
import AnalysisTab from "./estimate/AnalysisTab";
import BoqTab from "./estimate/BoqTab";

const KEY = "biddesk-rates-v1";
const TABS = [
  ["rates", "Resource rates"],
  ["norms", "Norms"],
  ["analysis", "Rate analysis"],
  ["boq", "Quick BOQ"],
] as const;

export default function RatesApp() {
  const [ws, setWs] = useState<Workspace>(() => {
    try { return toWorkspace(JSON.parse(localStorage.getItem(KEY) || "null")); } catch { return emptyWorkspace(); }
  });
  const [tab, setTab] = useState<string>("rates");
  const [selNorm, setSelNorm] = useState("");
  const { user, ready, init } = useAuth();
  const loaded = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => { init(); }, [init]);

  useEffect(() => {
    if (!user || loaded.current) return;
    loaded.current = true;
    loadData<unknown>(user.id, "rates").then((d) => { if (d) setWs(toWorkspace(d)); });
  }, [user]);

  const save = (next: Workspace) => {
    if (!user) { localStorage.setItem(KEY, JSON.stringify(next)); return; }
    clearTimeout(timer.current);
    timer.current = setTimeout(() => saveData(user.id, "rates", next), 500);
  };
  const patch = (p: Partial<Workspace>) => {
    const next = { ...ws, ...p };
    setWs(next);
    save(next);
  };
  const goto = (t: string) => {
    if (t.startsWith("analysis:")) { setSelNorm(t.slice(9)); setTab("analysis"); } else setTab(t);
  };

  const props = { ws, patch, goto };
  const lines = Object.values(ws.rates).reduce((n, r) => n + r.length, 0);

  return (
    <div className="min-h-screen bg-slate-100">
      <header className="sticky top-0 z-40 bg-gov-navy text-white shadow-md">
        <div className="mx-auto flex h-16 max-w-[1300px] items-center justify-between px-4 sm:px-6">
          <div>
            <h1 className="text-base font-bold">Rates, norms and BOQ</h1>
            <p className="text-[11px] text-blue-200">{user ? `Saved to your account (${user.email})` : ready ? "Saved on this device only. Log in from the bid page to save to your account." : ""}</p>
          </div>
          <Link href="/" className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-gov-navy hover:bg-blue-50"><ArrowLeft className="size-4" /> Back to bid</Link>
        </div>
      </header>
      <main className="mx-auto max-w-[1300px] space-y-4 px-4 py-6 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <nav className="flex gap-1 rounded-xl bg-slate-200/70 p-1">
            {TABS.map(([k, label]) => (
              <button key={k} onClick={() => setTab(k)} className={clsx("rounded-lg px-4 py-2 text-sm font-medium", tab === k ? "bg-white text-gov-navy shadow-sm" : "text-slate-600 hover:text-slate-900")}>{label}</button>
            ))}
          </nav>
<div className="flex flex-wrap items-center gap-3">
                    <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">District
            <select value={ws.district} onChange={(e) => patch({ district: e.target.value })} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-normal">
              {Object.entries(DISTRICTS).map(([prov, ds]) => <optgroup key={prov} label={prov}>{ds.map((d) => <option key={d}>{d}</option>)}</optgroup>)}
            </select>
          </label>
          <a href={districtRateUrl(ws.district)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-xs font-semibold text-gov-navy hover:bg-blue-100">
            <ExternalLink className="size-3.5" /> {ws.district} district rate book (PDF)
          </a>
          </div>
        </div>
        {tab === "rates" && <RatesTab {...props} />}
        {tab === "norms" && <NormsTab {...props} />}
        {tab === "analysis" && <AnalysisTab {...props} selected={selNorm} />}
        {tab === "boq" && <BoqTab {...props} />}
        <p className="text-xs text-slate-500">{lines} resource rate lines, {ws.norms.length} norms, {ws.boq.length} BOQ items. Nothing is pre-filled: enter figures from the official DOR/DUDBC norms and your district rate book (use the link above for the approved rate book of the selected district).</p>
      </main>
    </div>
  );
}
