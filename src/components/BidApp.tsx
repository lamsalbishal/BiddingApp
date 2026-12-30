"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import clsx from "clsx";
import {
  AlertTriangle, CheckCircle2, Cloud, Download, FilePlus2, FileStack, Hourglass, Landmark, LogOut, Printer, RotateCcw, Sparkles, Upload, UserRound, Users,
} from "lucide-react";
import { useBid } from "@/lib/store";
import { bidderName, buildPackage, missing } from "@/lib/helpers";
import { renderDoc } from "./docs/render";
import { EnvelopeLabel } from "./docs/documents";
import { StepBidder, StepPrice, StepTender } from "./wizard/steps";
import { StepContracts, StepFinancial, StepTechnical } from "./wizard/steps2";
import { useAuth } from "@/lib/auth-store";
import AuthModal from "./AuthModal";

const ALL_STEPS = [
  { k: "tender", t: "Tender" },
  { k: "bidder", t: "Bidder" },
  { k: "price", t: "Price" },
  { k: "financial", t: "Financial" },
  { k: "contracts", t: "Contracts" },
  { k: "technical", t: "Technical" },
];

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-white/15 bg-white/10 p-3">
      <div className="text-blue-200">{label}</div>
      <div className="mt-0.5 truncate text-sm font-bold">{value}</div>
    </div>
  );
}

export default function BidApp() {
  const [stepKey, setStepKey] = useState("tender");
  const [envIdx, setEnvIdx] = useState(0);
  const [confirmReset, setConfirmReset] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [menu, setMenu] = useState(false);
  const { user, ready, init, logout, savedAt, error: syncError, exportBackup, importBackup } = useAuth();
  useEffect(() => { init(); }, [init]);
  const state = useBid();
  const STEPS = state.sbd === "nq" ? ALL_STEPS.filter((x) => x.k !== "financial") : ALL_STEPS;
  const step = Math.max(0, STEPS.findIndex((x) => x.k === stepKey));
  const setStep = (i: number) => setStepKey(STEPS[Math.max(0, Math.min(STEPS.length - 1, i))].k);
  const pkg = buildPackage(state);
  const env = pkg[Math.min(envIdx, pkg.length - 1)];
  const gaps = missing(state);
  const totalDocs = pkg.reduce((n, e) => n + e.docs.length, 0);
  const sub = [state.entity, state.ifbNo && `IFB No: ${state.ifbNo}`].filter(Boolean).join(" • ");

  return (
    <div className="min-h-screen bg-slate-100">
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
          <div className="hidden items-center rounded-lg border border-white/15 bg-slate-900/30 p-1 md:flex">
            {pkg.map((e, i) => (
              <button
                key={e.id}
                onClick={() => setEnvIdx(i)}
                className={clsx(
                  "flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-semibold transition",
                  env.id === e.id ? "bg-white text-gov-navy shadow-sm" : "text-blue-100 hover:text-white",
                )}
              >
                <FileStack className="size-3.5" /> {e.title}
              </button>
            ))}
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
            <button onClick={() => window.print()} className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-gov-navy shadow-sm hover:bg-blue-50 sm:py-2">
              <Printer className="size-4" /> Print / PDF
            </button>
          </div>
        </div>
        <div className="flex gap-1.5 border-t border-white/15 bg-slate-900/20 p-1.5 md:hidden">
          {pkg.map((e, i) => (
            <button key={e.id} onClick={() => setEnvIdx(i)} className={clsx("flex-1 rounded-md px-2 py-1.5 text-xs font-semibold", env.id === e.id ? "bg-white text-gov-navy" : "text-blue-100")}>
              {e.title}
            </button>
          ))}
        </div>
      </header>

      <div className="no-print mx-auto max-w-[1600px] px-4 pt-6 sm:px-6">
        <div className="flex flex-col gap-6 rounded-2xl bg-gradient-to-r from-gov-navy via-blue-900 to-slate-900 p-6 text-white shadow-lg lg:flex-row lg:items-center lg:justify-between">
          <div>
            <span className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-blue-100">
              <Sparkles className="size-3" /> {state.method === "1S2E" ? "Single-Stage: Two-Envelope" : "Single-Stage: Single-Envelope"}
            </span>
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">Bid Submission Document Generator</h2>
            <p className="mt-2 max-w-2xl text-sm text-blue-100">
              Fill in the tender, bidder and price details once. Letters, powers of attorney, declarations and ELI forms are prepared on A4 for {state.method === "1S2E" ? "both envelopes" : "your single envelope"}, with your signature.
            </p>
          </div>
          <div className="grid shrink-0 grid-cols-2 gap-3 text-xs sm:grid-cols-4">
            <Stat label="Bidder" value={bidderName(state) || (state.bidderType === "jv" ? "Joint venture" : "Single firm")} />
            <Stat label="Documents" value={`${totalDocs} forms`} />
            <Stat label="Bid validity" value={`${state.validityDays || "—"} days`} />
            <Stat label="Status" value={gaps.length ? `${gaps.length} missing` : "Ready"} />
          </div>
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
            {stepKey === "tender" && <StepTender />}
            {stepKey === "bidder" && <StepBidder />}
            {stepKey === "price" && <StepPrice />}
            {stepKey === "financial" && <StepFinancial />}
            {stepKey === "contracts" && <StepContracts />}
            {stepKey === "technical" && <StepTechnical />}
          </div>
          <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50 p-3 text-[11px] text-slate-500">
            <span className="flex items-center gap-1"><Hourglass className="size-3" /> {user ? "Auto-saved, encrypted, on this computer" : "Saved on this device. Log in to protect it."}</span>
            <div className="flex gap-2">
              <button disabled={step === 0} onClick={() => setStep(step - 1)} className="rounded-md px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-200 disabled:opacity-30">Back</button>
              {step < STEPS.length - 1 ? (
                <button onClick={() => setStep(step + 1)} className="rounded-md bg-gov-navy px-4 py-1.5 text-xs font-semibold text-white hover:bg-blue-900">Next</button>
              ) : (
                <button onClick={() => window.print()} className="inline-flex items-center gap-1 rounded-md bg-gov-navy px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-900"><Printer className="size-3.5" /> Print A4 Forms</button>
              )}
            </div>
          </div>
        </aside>

        <section className="min-w-0">
          <div className="no-print mb-4 grid gap-4 lg:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="mb-3 flex items-center gap-3">
                <div className="flex size-10 items-center justify-center rounded-xl bg-blue-50 text-gov-navy"><Users className="size-5" /></div>
                <div>
                  <p className="text-sm font-bold text-slate-900">{env.title}</p>
                  <p className="text-[11px] text-slate-500">{env.subtitle}</p>
                </div>
              </div>
              {gaps.length > 0 ? (
                <p className="mb-2 flex gap-2 rounded-lg bg-amber-50 p-2 text-xs text-amber-800">
                  <AlertTriangle className="mt-0.5 size-3.5 shrink-0" /> Missing: {gaps.join(", ")}
                </p>
              ) : (
                <p className="mb-2 flex items-center gap-2 rounded-lg bg-emerald-50 p-2 text-xs text-emerald-800"><CheckCircle2 className="size-3.5" /> Required fields filled</p>
              )}
              <ul className="space-y-1 text-xs text-slate-700">
                {env.docs.map((d) => (<li key={d.id} className="flex items-center gap-2"><span className="size-1.5 rounded-full bg-gov-navy" />{d.title}</li>))}
              </ul>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-sm font-bold text-slate-900">Attach separately</p>
              <p className="mb-3 text-[11px] text-slate-500">Not generated here. Tick when ready.</p>
              <ul className="space-y-1.5 text-xs">
                {env.attach.map((a) => (
                  <li key={a.id}>
                    <label className="flex items-start gap-2">
                      <input type="checkbox" className="mt-0.5 size-4 accent-gov-navy" checked={!!state.checked[a.id]} onChange={() => state.toggleChecked(a.id)} />
                      <span className={state.checked[a.id] ? "text-slate-400 line-through" : "text-slate-700"}>
                        {a.label}
                        {a.note && <span className="text-slate-400"> ({a.note})</span>}
                      </span>
                    </label>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div id="print-root" className="overflow-x-auto rounded-2xl bg-slate-200/80 p-4 sm:p-6">
            {state.method === "1S2E" && <EnvelopeLabel s={state} title={env.title} tech={env.id === "env-1"} />}
            {env.docs.map((d) => (
              <div key={d.id}>{renderDoc(d.id, state)}</div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
