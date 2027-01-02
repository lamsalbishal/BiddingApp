"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import clsx from "clsx";
import {
  AlertTriangle, CheckCircle2, LayoutGrid, Cloud, Download, FilePlus2, FileStack, Hourglass, Landmark, LogOut, Printer, RotateCcw, Sparkles, Upload, UserRound,
} from "lucide-react";
import { useBid } from "@/lib/store";
import { bidderName, buildPackage, missing } from "@/lib/helpers";
import { renderDoc } from "./docs/render";
import { StampContext } from "./docs/ui";
import { StepBidder, StepPrice, StepTender } from "./wizard/steps";
import { StepContracts, StepFinancial, StepTechnical } from "./wizard/steps2";
import { useAuth } from "@/lib/auth-store";
import AuthModal from "./AuthModal";
import AdBanner from "./AdBanner";
import Paywall from "./Paywall";
import { useAccess } from "@/lib/access";
import ToolsHub from "./ToolsHub";

const ALL_STEPS = [
  { k: "tender", t: "Tender" },
  { k: "bidder", t: "Bidder" },
  { k: "contracts", t: "Contracts" },
  { k: "financial", t: "Financial" },
  { k: "technical", t: "Technical" },
  { k: "price", t: "Price" },
];

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-white/15 bg-white/10 px-3 py-1.5">
      <div className="text-[10px] text-blue-200">{label}</div>
      <div className="truncate text-xs font-bold">{value}</div>
    </div>
  );
}

export default function BidApp() {
  const [stepKey, setStepKey] = useState("tender");
  const [envIdx, setEnvIdx] = useState(0);
  const [infoTab, setInfoTab] = useState<"pages" | "attach">("pages");
  const [view, setView] = useState<"builder" | "tools">("builder");
  const [picked, setPicked] = useState<string[]>([]);
  const [printIds, setPrintIds] = useState<string[] | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [menu, setMenu] = useState(false);
  const [paywall, setPaywall] = useState(false);
  const { user, ready, init, logout, savedAt, error: syncError, exportBackup, importBackup } = useAuth();
  useEffect(() => { init(); }, [init]);
  useEffect(() => {
    const done = () => setPrintIds(null);
    window.addEventListener("afterprint", done);
    return () => window.removeEventListener("afterprint", done);
  }, []);

  const state = useBid();
  const STEPS = state.sbd === "nq" ? ALL_STEPS.filter((x) => !["financial", "price", "technical"].includes(x.k)) : ALL_STEPS;
  const step = Math.max(0, STEPS.findIndex((x) => x.k === stepKey));
  const curKey = STEPS[step].k;
  const setStep = (i: number) => setStepKey(STEPS[Math.max(0, Math.min(STEPS.length - 1, i))].k);
  const pkg = buildPackage(state);
  const stampCtx = (id: string) => {
    if (state.bidderType !== "jv") return null;
    const all = state.jvStampDocs?.includes(id)
      ? state.firms.filter((f) => f.stamp).map((f) => ({ src: f.stamp as string, scale: f.stampScale ?? 100 }))
      : null;
    return { jv: true, all: all && all.length ? all : null };
  };

  // a wizard card icon asks for its form: switch envelope if needed, then scroll to it
  useEffect(() => {
    const on = (e: Event) => {
      const ids = (e as CustomEvent<string[]>).detail;
      for (const id of ids) {
        const ei = pkg.findIndex((p) => p.docs.some((d) => d.id === id));
        if (ei < 0) continue;
        const switching = ei !== envIdx;
        setEnvIdx(ei);
        const go = (tries: number) => {
          const el = document.getElementById(`doc-${id}`);
          if (el) el.scrollIntoView({ behavior: switching ? "auto" : "smooth", block: "start" });
          else if (tries > 0) setTimeout(() => go(tries - 1), 60);
        };
        setTimeout(() => go(10), switching ? 150 : 30);
        return;
      }
    };
    window.addEventListener("goto-doc", on);
    return () => window.removeEventListener("goto-doc", on);
  });
  const env = pkg[Math.min(envIdx, pkg.length - 1)];
  const gaps = missing(state);
  const totalDocs = pkg.reduce((n, e) => n + e.docs.length, 0);
  /** Print / PDF needs a login; one free print per account, then a subscription. */
  const gatedPrint = async (before?: () => void) => {
    if (!user) { setAuthOpen(true); return; }
    let ok = false;
    try { ok = await useAccess.getState().allow(user); } catch { setPaywall(false); alert("Could not check your access. Check your internet connection and try again."); return; }
    if (!ok) { setPaywall(true); return; }
    before?.();
    setTimeout(() => window.print(), 80);
  };
  const sub = [state.entity, state.ifbNo && `IFB No: ${state.ifbNo}`].filter(Boolean).join(" • ");

  return (
    <div className="min-h-screen bg-slate-100">
      {paywall && <Paywall onClose={() => setPaywall(false)} />}
      {authOpen && !user && <AuthModal onClose={() => setAuthOpen(false)} />}
      {confirmReset && (
        <div className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="flex items-start gap-3">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-amber-100 text-amber-700">
                <AlertTriangle className="size-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">Reset the whole draft?</h3>
                <p className="mt-1 text-sm text-slate-600">All tender, bidder and signature data in this browser will be cleared.</p>
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-2">
              <button onClick={() => setConfirmReset(false)} className="rounded-lg bg-slate-100 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-200">Cancel</button>
              <button onClick={() => { state.reset(); setConfirmReset(false); setStep(0); }} className="rounded-lg bg-gov-navy px-4 py-2 text-sm font-medium text-white hover:bg-blue-900">Confirm</button>
            </div>
          </div>
        </div>
      )}

      <header className="no-print sticky top-0 z-40 bg-gov-navy text-white shadow-md">
        <div className="mx-auto flex h-16 max-w-[1600px] items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-white/20 bg-white/10">
              <Landmark className="size-5" />
            </div>
            <div className="min-w-0">
              <h1 className="truncate text-sm font-bold tracking-tight sm:text-base">Nepal e-GP Bid Desk</h1>
              <p className="truncate text-[11px] text-blue-200">{sub || "Single and two-envelope bid submission forms"}</p>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <Link href="/rates" className="hidden rounded-lg border border-white/20 bg-white/10 px-2.5 py-1.5 text-xs font-medium hover:bg-white/20 sm:inline-flex">Rates, norms, BOQ</Link>
            {ready && !user && (
              <button onClick={() => setAuthOpen(true)} className="inline-flex items-center gap-1.5 rounded-lg border border-white/30 px-3 py-1.5 text-xs font-semibold hover:bg-white/10">
                <UserRound className="size-3.5" /> Log in
              </button>
            )}
            {user && (
              <div className="relative">
                <button onClick={() => setMenu(!menu)} className="inline-flex items-center gap-1.5 rounded-lg border border-white/30 px-3 py-1.5 text-xs font-semibold hover:bg-white/10">
                  <Cloud className="size-3.5" /> <span className="max-w-24 truncate">{user.name}</span>
                </button>
                {menu && (
                  <div className="absolute right-0 mt-2 w-60 rounded-xl border border-slate-200 bg-white p-2 text-slate-800 shadow-xl">
                    <p className="px-2 py-1 text-xs text-slate-500">{user.email}</p>
                    <p className="px-2 pb-2 text-[11px] text-slate-500">
                      {syncError || (savedAt ? `Saved on this computer ${new Date(savedAt).toLocaleTimeString()}` : "Not saved yet")}
                    </p>
                    <button onClick={() => { state.newTender(); setStep(0); setMenu(false); }} className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-sm hover:bg-slate-100">
                      <FilePlus2 className="size-4" /> New tender (keep my details)
                    </button>
                    <button onClick={() => { exportBackup(); setMenu(false); }} className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-sm hover:bg-slate-100">
                      <Download className="size-4" /> Export backup
                    </button>
                    <label className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2 py-2 text-left text-sm hover:bg-slate-100">
                      <Upload className="size-4" /> Import backup
                      <input type="file" accept="application/json,.json" hidden onChange={async (e) => { const f = e.target.files?.[0]; if (f) await importBackup(await f.text()); e.target.value = ""; setMenu(false); }} />
                    </label>
                    <button onClick={() => { logout(); setMenu(false); }} className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-sm hover:bg-slate-100">
                      <LogOut className="size-4" /> Log out
                    </button>
                  </div>
                )}
              </div>
            )}
            <button onClick={() => setConfirmReset(true)} title="Reset" className="inline-flex items-center gap-1 rounded-lg bg-rose-600/90 px-2.5 py-1.5 text-xs font-medium hover:bg-rose-700">
              <RotateCcw className="size-3.5" />
            </button>
            <button onClick={() => gatedPrint()} className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-gov-navy shadow-sm hover:bg-blue-50 sm:py-2">
              <Printer className="size-4" /> Print / PDF
            </button>
          </div>
        </div>
      </header>

      <AdBanner />

      <div className="no-print mx-auto max-w-[1600px] px-4 pt-4 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 rounded-xl bg-gradient-to-r from-gov-navy via-blue-900 to-slate-900 px-4 py-3 text-white shadow">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <h2 className="whitespace-nowrap text-lg font-bold tracking-tight">Bid Submission Document Generator</h2>
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-blue-100">
              <Sparkles className="size-3" /> {state.method === "1S2E" ? "Two-Envelope" : "Single-Envelope"}
            </span>
          </div>
          <div className="flex min-w-0 flex-wrap items-center gap-2 text-xs">
            <button
              type="button"
              onClick={() => setView(view === "tools" ? "builder" : "tools")}
              className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-2 text-xs font-semibold text-gov-navy shadow-sm hover:bg-blue-50"
            >
              <LayoutGrid className="size-4" /> {view === "tools" ? "Bid Builder" : "Tools Hub"}
            </button>
            <Stat label="Bidder" value={bidderName(state) || (state.bidderType === "jv" ? "Joint venture" : "Single firm")} />
            <Stat label="Documents" value={`${totalDocs} forms`} />
            <Stat label="Bid validity" value={`${state.validityDays || "—"} days`} />
            <Stat label="Status" value={gaps.length ? `${gaps.length} missing` : "Ready"} />
          </div>
        </div>
      </div>

      {view === "tools" ? (
        <ToolsHub onBack={() => setView("builder")} />
      ) : (
        <>
      <div className="no-print mx-auto max-w-[1600px] px-4 pt-4 sm:px-6">
        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 bg-white p-1.5 shadow-sm">
          {pkg.map((e, i) => (
            <button
              key={e.id}
              onClick={() => setEnvIdx(i)}
              className={clsx(
                "flex flex-1 items-center justify-center gap-1.5 rounded-lg px-4 py-2 text-sm font-semibold transition sm:flex-none",
                env.id === e.id ? "bg-gov-navy text-white shadow-sm" : "text-slate-600 hover:bg-slate-100",
              )}
            >
              <FileStack className="size-4" /> {e.title}
            </button>
          ))}
        </div>
      </div>

      <main className="mx-auto grid max-w-[1600px] gap-6 px-4 py-6 sm:px-6 xl:grid-cols-[500px_1fr]">
        <aside className="no-print overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm xl:sticky xl:top-[88px] xl:flex xl:max-h-[calc(100vh-7rem)] xl:flex-col">
          <nav className="flex gap-1 overflow-x-auto border-b border-slate-200 bg-slate-50 p-2">
            {STEPS.map(({ t }, i) => (
              <button
                key={t}
                onClick={() => setStep(i)}
                className={clsx(
                  "shrink-0 rounded-md px-3 py-1.5 text-xs font-semibold transition",
                  step === i ? "bg-gov-navy text-white shadow-sm" : "text-slate-600 hover:bg-slate-200",
                )}
              >
                {i + 1}. {t}
              </button>
            ))}
          </nav>
          <div className="flex-1 space-y-4 overflow-y-auto bg-slate-50/50 p-4 sm:p-5">
            {curKey === "tender" && <StepTender />}
            {curKey === "bidder" && <StepBidder />}
            {curKey === "price" && <StepPrice />}
            {curKey === "financial" && <StepFinancial />}
            {curKey === "contracts" && <StepContracts />}
            {curKey === "technical" && <StepTechnical />}
          </div>
          <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50 p-3 text-[11px] text-slate-500">
            <span className="flex items-center gap-1"><Hourglass className="size-3" /> {user ? "Auto-saved to your account" : "Saved on this device only. Log in to save to your account."}</span>
            <div className="flex gap-2">
              <button disabled={step === 0} onClick={() => setStep(step - 1)} className="rounded-md px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-200 disabled:opacity-30">Back</button>
              {step < STEPS.length - 1 ? (
                <button onClick={() => setStep(step + 1)} className="rounded-md bg-gov-navy px-4 py-1.5 text-xs font-semibold text-white hover:bg-blue-900">Next</button>
              ) : (
                <button onClick={() => gatedPrint()} className="inline-flex items-center gap-1 rounded-md bg-gov-navy px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-900"><Printer className="size-3.5" /> Print A4 Forms</button>
              )}
            </div>
          </div>
        </aside>

        <section className="min-w-0">
          <div className="no-print mb-3 rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-slate-100 px-4 py-2.5">
              <p className="text-sm font-bold text-slate-900">{env.title}</p>
              <p className="min-w-0 flex-1 truncate text-[11px] text-slate-500">{env.subtitle}</p>
              {gaps.length > 0 ? (
                <span title={`Missing: ${gaps.join(", ")}`} className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-medium text-amber-800">
                  <AlertTriangle className="size-3" /> {gaps.length} missing
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-800"><CheckCircle2 className="size-3" /> Ready</span>
              )}
              <div className="flex rounded-lg bg-slate-100 p-0.5 text-xs font-semibold">
                {([["pages", `Pages (${env.docs.length})`], ["attach", `Attach ${env.attach.filter((a) => state.checked[a.id]).length}/${env.attach.length}`]] as const).map(([k, t]) => (
                  <button key={k} type="button" onClick={() => setInfoTab(k)} className={clsx("rounded-md px-3 py-1", infoTab === k ? "bg-white text-gov-navy shadow-sm" : "text-slate-500 hover:text-slate-800")}>{t}</button>
                ))}
              </div>
              {infoTab === "pages" && (
                <div className="flex items-center gap-2 text-[11px] font-semibold">
                  <button type="button" onClick={() => setPicked(picked.length === env.docs.length ? [] : env.docs.map((d) => d.id))} className="text-gov-navy hover:underline">
                    {picked.length === env.docs.length ? "Clear" : "Select all"}
                  </button>
                  <button
                    type="button"
                    disabled={!env.docs.some((d) => picked.includes(d.id))}
                    onClick={() => gatedPrint(() => setPrintIds(env.docs.filter((d) => picked.includes(d.id)).map((d) => d.id)))}
                    className="inline-flex items-center gap-1 rounded-md bg-gov-navy px-2.5 py-1 text-white hover:bg-blue-900 disabled:opacity-40"
                  >
                    <Printer className="size-3" /> Print selected ({env.docs.filter((d) => picked.includes(d.id)).length})
                  </button>
                </div>
              )}
            </div>
            {gaps.length > 0 && <p className="border-b border-slate-100 bg-amber-50/60 px-4 py-1.5 text-[11px] text-amber-800">Missing: {gaps.join(", ")}</p>}
            <div className="max-h-28 overflow-y-auto px-3 py-2.5">
              {infoTab === "pages" ? (
                <div className="flex flex-wrap gap-1.5">
                  {env.docs.map((d, n) => {
                    const on = picked.includes(d.id);
                    return (
                      <span key={d.id} className={clsx("inline-flex max-w-64 items-center gap-1.5 rounded-full border px-2 py-1 text-[11px]", on ? "border-gov-navy bg-blue-50 text-gov-navy" : "border-slate-200 bg-slate-50 text-slate-700")}>
                        <input
                          type="checkbox"
                          aria-label={`Select ${d.title} for printing`}
                          className="size-3.5 accent-gov-navy"
                          checked={on}
                          onChange={() => setPicked((p) => (on ? p.filter((x) => x !== d.id) : [...p, d.id]))}
                        />
                        <button
                          type="button"
                          title={d.title}
                          onClick={() => document.getElementById(`doc-${d.id}`)?.scrollIntoView({ behavior: "smooth", block: "start" })}
                          className="min-w-0 truncate hover:text-gov-navy"
                        >
                          <span className="mr-1 text-slate-400">{n + 1}</span>{d.title}
                        </button>
                      </span>
                    );
                  })}
                </div>
              ) : (
                <ul className="grid gap-x-6 gap-y-1 text-xs sm:grid-cols-2">
                  {env.attach.map((a) => (
                    <li key={a.id}>
                      <label className="flex items-start gap-2">
                        <input type="checkbox" className="mt-0.5 size-3.5 accent-gov-navy" checked={!!state.checked[a.id]} onChange={() => state.toggleChecked(a.id)} />
                        <span className={state.checked[a.id] ? "text-slate-400 line-through" : "text-slate-700"}>
                          {a.label}{a.note && <span className="text-slate-400"> ({a.note})</span>}
                        </span>
                      </label>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          <div id="print-root" className="overflow-x-auto rounded-2xl bg-slate-200/80 p-4 sm:p-6">
            {env.docs.map((d) => (
              <div key={d.id} id={`doc-${d.id}`} className={clsx("scroll-mt-20", printIds && !printIds.includes(d.id) && "print:hidden", !printIds && picked.includes(d.id) && "rounded ring-2 ring-gov-navy/40 print:ring-0")}><StampContext.Provider value={stampCtx(d.id)}>{renderDoc(d.id, state)}</StampContext.Provider></div>
            ))}
          </div>
        </section>
      </main>
        </>
      )}
    </div>
  );
}
