"use client";
import { ReactNode, useMemo, useState } from "react";
import clsx from "clsx";
import { BarChart3, Calculator, CheckSquare, Clock, Handshake, ShieldCheck, TrendingUp, Truck } from "lucide-react";
import { useBid } from "@/lib/store";
import { buildPackage } from "@/lib/helpers";
import { avgTurnover, bidCapacity, commitmentsB, money } from "@/lib/fin";

const n = (v: string) => {
  const x = parseFloat(v.replace(/,/g, ""));
  return Number.isFinite(x) ? x : 0;
};
const nrs = (x: number) => money(x, 2);

function Card({ icon, tone, title, sub, right, children, wide }: { icon: ReactNode; tone: string; title: string; sub: string; right?: ReactNode; children: ReactNode; wide?: boolean }) {
  return (
    <div className={clsx("flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6", wide && "md:col-span-2")}>
      <div className="mb-4 flex items-start justify-between gap-2">
        <div className="flex items-center gap-3">
          <div className={clsx("grid size-10 shrink-0 place-items-center rounded-xl", tone)}>{icon}</div>
          <div>
            <h3 className="text-sm font-bold text-slate-900">{title}</h3>
            <p className="text-[11px] text-slate-500">{sub}</p>
          </div>
        </div>
        {right}
      </div>
      {children}
    </div>
  );
}

function In({ label, value, onChange, step }: { label: string; value: string; onChange: (v: string) => void; step?: string }) {
  return (
    <label className="block text-xs">
      <span className="mb-1 block font-semibold text-slate-700">{label}</span>
      <input type="number" step={step} value={value} onChange={(e) => onChange(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-gov-navy focus:outline-none focus:ring-2 focus:ring-gov-navy/20" />
    </label>
  );
}

function Out({ label, value, tone = "slate" }: { label: string; value: string; tone?: "slate" | "green" | "amber" | "blue" | "rose" }) {
  const t = { slate: "bg-slate-50 border-slate-200 text-slate-900", green: "bg-emerald-50 border-emerald-200 text-emerald-900", amber: "bg-amber-50 border-amber-200 text-amber-900", blue: "bg-blue-50 border-blue-200 text-gov-navy", rose: "bg-rose-50 border-rose-200 text-rose-900" }[tone];
  return (
    <div className={clsx("rounded-lg border p-2.5 text-xs", t)}>
      <div className="opacity-70">{label}</div>
      <div className="mt-0.5 text-sm font-bold">{value}</div>
    </div>
  );
}

export default function ToolsHub({ onBack }: { onBack: () => void }) {
  const state = useBid();
  const pkg = useMemo(() => buildPackage(state), [state]);

  // 1. bid capacity
  const [capA, setCapA] = useState("28409000");
  const [capB, setCapB] = useState("95000000");
  const [capReq, setCapReq] = useState("17046000");
  const [capRun, setCapRun] = useState("3");
  const capacity = 5 * n(capA) - n(capB);
  const capOk = capacity >= n(capReq) && n(capRun) <= 5;

  // 2. securities
  const [est, setEst] = useState("21400000");
  const [bid, setBid] = useState("18100000");
  const belowPct = n(est) > 0 ? ((n(est) - n(bid)) / n(est)) * 100 : 0;
  const perf5 = n(bid) * 0.05;
  const addPerf = belowPct > 15 ? (n(est) * 0.85 - n(bid)) * 0.5 : 0;

  // 3. average bid
  const [bids, setBids] = useState("18100000, 19500000, 20200000, 17850000, 12500000");
  const [avgEst, setAvgEst] = useState("21400000");
  const list = bids.split(",").map((x) => parseFloat(x.trim())).filter((x) => x > 0);
  const valid = list.filter((x) => x >= n(avgEst) * 0.7);
  const mean = (a: number[]) => (a.length ? a.reduce((p, c) => p + c, 0) / a.length : 0);

  // 4. price adjustment
  const [ipc, setIpc] = useState("5000000");
  const [pa, setPa] = useState({ a: "0.15", b: "0.35", l: "1.08", c: "0.5", e: "1.05" });
  const factor = n(pa.a) + n(pa.b) * n(pa.l) + n(pa.c) * n(pa.e);

  // 5. liquidated damages
  const [ldPrice, setLdPrice] = useState("18100000");
  const [ldDays, setLdDays] = useState("45");
  const ldRaw = n(ldPrice) * 0.0005 * Math.max(0, n(ldDays));
  const ldCap = n(ldPrice) * 0.1;

  // 6. asphalt
  const [len, setLen] = useState("600");
  const [wid, setWid] = useState("7");
  const [thk, setThk] = useState("50");
  const vol = n(len) * n(wid) * (n(thk) / 1000);
  const tons = vol * 2.35;

  // 8. JV aggregation from the bid form
  const jv = useMemo(() => {
    const firms = state.firms;
    const share = firms.reduce((s, f) => s + n(f.sharePercent), 0);
    const turnover = firms.reduce((s, f) => s + avgTurnover(f), 0);
    const cap = firms.reduce((s, f) => s + bidCapacity(f), 0);
    const running = firms.reduce((s, f) => s + f.commitments.length, 0);
    return { count: firms.length, share, turnover, cap, running };
  }, [state.firms]);

  const items = pkg.flatMap((e) => e.attach);
  const done = items.filter((a) => state.checked[a.id]).length;

  const fillFromFirms = () => {
    const f = state.firms;
    const A = f.reduce((s, x) => s + avgTurnover(x), 0);
    const B = f.reduce((s, x) => s + commitmentsB(x), 0) * 1e6;
    setCapA(String(Math.round(state.bidderType === "jv" ? A : avgTurnover(f[0]))));
    setCapB(String(Math.round(state.bidderType === "jv" ? B : commitmentsB(f[0]) * 1e6)));
    setCapRun(String(state.bidderType === "jv" ? f.reduce((s, x) => s + x.commitments.length, 0) : f[0].commitments.length));
  };

  return (
    <main className="no-print mx-auto max-w-7xl px-4 py-4 sm:px-6 sm:py-5">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 rounded-xl bg-gradient-to-r from-gov-navy via-blue-900 to-slate-900 px-4 py-3 text-white shadow">
        <div className="min-w-0">
          <h2 className="text-base font-bold tracking-tight sm:text-lg">e-GP Engineering &amp; Procurement Tools Hub</h2>
          <p className="mt-0.5 max-w-2xl text-[11px] text-blue-100">Indicative calculators. Check every rate, percentage and limit against your BDS and GCC.</p>
        </div>
        <div className="flex flex-wrap gap-2 text-xs">
          <div className="rounded-lg border border-white/15 bg-white/10 px-2.5 py-1.5"><div className="text-[10px] text-blue-200">Bid capacity</div><div className="text-xs font-bold">NRs. {nrs(capacity)}</div></div>
          <div className="rounded-lg border border-white/15 bg-white/10 px-2.5 py-1.5"><div className="text-[10px] text-blue-200">Performance security</div><div className="text-xs font-bold">NRs. {nrs(perf5 + addPerf)}</div></div>
          <div className="rounded-lg border border-white/15 bg-white/10 px-2.5 py-1.5"><div className="text-[10px] text-blue-200">Checklist</div><div className="text-xs font-bold">{done} / {items.length}</div></div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <Card icon={<Calculator className="size-5" />} tone="bg-blue-50 text-gov-navy" title="1. Bid Capacity Calculator (FIN-4 / FIN-5)" sub="Formula: (5 × A) − B"
          right={<button onClick={fillFromFirms} className="rounded-md border border-blue-200 bg-blue-50 px-2 py-1 text-[10px] font-bold text-gov-navy hover:bg-blue-100">Fill from my firm{state.bidderType === "jv" ? "s" : ""}</button>}>
          <div className="grid gap-3 sm:grid-cols-2">
            <In label="A: Max annual turnover (NRs.)" value={capA} onChange={setCapA} />
            <In label="B: Ongoing commitments (NRs.)" value={capB} onChange={setCapB} />
            <In label="Required bid capacity (NRs.)" value={capReq} onChange={setCapReq} />
            <In label="Current running contracts" value={capRun} onChange={setCapRun} />
          </div>
          <div className={clsx("mt-4 flex items-center justify-between gap-2 rounded-xl border p-3.5 text-xs", capOk ? "border-emerald-200 bg-emerald-50 text-emerald-900" : "border-rose-200 bg-rose-50 text-rose-900")}>
            <div><div className="font-medium">Available bid capacity</div><div className="text-sm font-bold">NRs. {nrs(capacity)}</div></div>
            <div className="text-right"><div className="font-bold">{capOk ? "Meets requirement" : "Does not meet"}</div><div className="text-[11px]">{capacity < n(capReq) ? "Capacity below requirement" : n(capRun) > 5 ? "More than 5 running contracts" : "Capacity and contract count pass"}</div></div>
          </div>
        </Card>

        <Card icon={<ShieldCheck className="size-5" />} tone="bg-emerald-50 text-emerald-700" title="2. Bid & Performance Security Calculator" sub="2–3% bid security • 5% performance security">
          <div className="grid gap-3 sm:grid-cols-2">
            <In label="Employer estimate excl. VAT (NRs.)" value={est} onChange={setEst} />
            <In label="Your quoted bid price (NRs.)" value={bid} onChange={setBid} />
          </div>
          <div className="mt-4 grid grid-cols-2 gap-2.5">
            <Out label="Bid security (2–3%)" value={`${nrs(n(est) * 0.02)} – ${nrs(n(est) * 0.03)}`} />
            <Out label="Performance security (5%)" value={`NRs. ${nrs(perf5)}`} tone="green" />
            <Out label="Below estimate" value={`${belowPct.toFixed(2)}%${belowPct > 15 ? " (additional security applies)" : ""}`} tone="amber" />
            <Out label="Total performance security" value={`NRs. ${nrs(perf5 + addPerf)}`} tone="blue" />
          </div>
        </Card>

        <Card icon={<BarChart3 className="size-5" />} tone="bg-indigo-50 text-indigo-700" title="3. Average Bid Price Evaluator" sub="Checks the 30% below-estimate threshold">
          <label className="block text-xs"><span className="mb-1 block font-semibold text-slate-700">Bidder amounts (comma-separated, NRs.)</span>
            <input value={bids} onChange={(e) => setBids(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" /></label>
          <div className="mt-3"><In label="Approved estimate (NRs.)" value={avgEst} onChange={setAvgEst} /></div>
          <div className="mt-4 space-y-1.5 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs">
            <div className="flex justify-between"><span>30% below estimate threshold</span><strong className="text-rose-700">NRs. {nrs(n(avgEst) * 0.7)}</strong></div>
            <div className="flex justify-between"><span>Raw average ({list.length} bids)</span><strong>NRs. {nrs(mean(list))}</strong></div>
            <div className="flex justify-between border-t border-slate-200 pt-1.5"><span>Responsive average ({valid.length} bids at or above 70%)</span><strong className="text-gov-navy">NRs. {nrs(mean(valid))}</strong></div>
          </div>
        </Card>

        <Card icon={<TrendingUp className="size-5" />} tone="bg-amber-50 text-amber-700" title="4. Price Adjustment Calculator" sub="P = A + b(Ln/Lo) + c(En/Eo)">
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
            <In label="IPC amount (NRs.)" value={ipc} onChange={setIpc} />
            <In label="Fixed (A)" step="0.01" value={pa.a} onChange={(v) => setPa({ ...pa, a: v })} />
            <In label="Labour weight (b)" step="0.01" value={pa.b} onChange={(v) => setPa({ ...pa, b: v })} />
            <In label="Ln / Lo ratio" step="0.01" value={pa.l} onChange={(v) => setPa({ ...pa, l: v })} />
            <In label="Equipment weight (c)" step="0.01" value={pa.c} onChange={(v) => setPa({ ...pa, c: v })} />
            <In label="En / Eo ratio" step="0.01" value={pa.e} onChange={(v) => setPa({ ...pa, e: v })} />
          </div>
          <div className="mt-4 flex items-center justify-between rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900">
            <div><div>Price adjustment factor (P)</div><div className="text-sm font-bold">{factor.toFixed(4)}</div></div>
            <div className="text-right"><div>Adjustment amount</div><div className="text-sm font-bold">{n(ipc) * (factor - 1) >= 0 ? "+" : ""}NRs. {nrs(n(ipc) * (factor - 1))}</div></div>
          </div>
        </Card>

        <Card icon={<Clock className="size-5" />} tone="bg-rose-50 text-rose-700" title="5. Liquidated Damages (LD) Calculator" sub="0.05% per day of delay • capped at 10%">
          <div className="grid gap-3 sm:grid-cols-2">
            <In label="Final contract price (NRs.)" value={ldPrice} onChange={setLdPrice} />
            <In label="Delay (days)" value={ldDays} onChange={setLdDays} />
          </div>
          <div className="mt-4 flex items-center justify-between rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs text-rose-900">
            <div><div>Per day (0.05%)</div><div className="font-bold">NRs. {nrs(n(ldPrice) * 0.0005)}</div></div>
            <div className="text-right"><div>LD payable ({ldRaw > ldCap ? "capped at 10%" : `${Math.max(0, n(ldDays))} days`})</div><div className="text-sm font-bold">NRs. {nrs(Math.min(ldRaw, ldCap))}</div></div>
          </div>
        </Card>

        <Card icon={<Truck className="size-5" />} tone="bg-slate-100 text-slate-700" title="6. Asphalt Concrete Estimator" sub="Volume, tonnage and bitumen • density 2.35 t/m³, about 5.2% bitumen">
          <div className="grid grid-cols-3 gap-2.5">
            <In label="Length (m)" value={len} onChange={setLen} />
            <In label="Width (m)" value={wid} onChange={setWid} />
            <In label="Thickness (mm)" value={thk} onChange={setThk} />
          </div>
          <div className="mt-4 grid grid-cols-3 gap-2 text-center">
            <Out label="Volume" value={`${vol.toFixed(2)} m³`} />
            <Out label="Mix weight" value={`${tons.toFixed(2)} MT`} />
            <Out label="Est. bitumen" value={`${(tons * 0.052).toFixed(2)} MT`} tone="blue" />
          </div>
        </Card>

        <Card icon={<CheckSquare className="size-5" />} tone="bg-purple-50 text-purple-700" title="7. e-GP Submission Checklist" sub="Documents to attach to the upload" right={<span className="text-xs font-bold text-gov-navy">{done} / {items.length}</span>}>
          <div className="grid gap-1.5 text-xs sm:grid-cols-1">
            {items.map((a) => (
              <label key={a.id} className={clsx("flex cursor-pointer items-center gap-2 rounded-lg border p-2", state.checked[a.id] ? "border-emerald-200 bg-emerald-50 text-emerald-900" : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100")}>
                <input type="checkbox" className="accent-gov-navy" checked={!!state.checked[a.id]} onChange={() => state.toggleChecked(a.id)} />
                <span className="truncate">{a.label}</span>
              </label>
            ))}
          </div>
        </Card>

        <Card wide icon={<Handshake className="size-5" />} tone="bg-gov-navy/10 text-gov-navy" title="8. Joint Venture (JV) Summary" sub="Read from the partners entered in the Bidder and Financial steps"
          right={<button onClick={onBack} className="rounded-lg bg-gov-navy px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-900">Edit partners</button>}>
          {state.bidderType === "jv" ? (
            <div className="grid grid-cols-2 gap-2.5 text-xs sm:grid-cols-5">
              <Out label="Partners / share" value={`${jv.count} / ${jv.share}%`} tone={jv.count <= 4 && Math.abs(jv.share - 100) < 0.01 ? "green" : "rose"} />
              <Out label="Agg. avg. turnover (A)" value={`NRs. ${money(jv.turnover, 0)}`} />
              <Out label="Agg. bid capacity (NRs. m)" value={jv.cap.toFixed(2)} tone="blue" />
              <Out label="Running contracts" value={String(jv.running)} tone={jv.running <= 5 ? "green" : "rose"} />
              <Out label="Partner shares" value={state.firms.map((f) => `${f.sharePercent || 0}%`).join(" + ")} />
            </div>
          ) : (
            <p className="text-xs text-slate-500">Bidding as a single firm. Choose Joint venture in the Bidder step to see the combined share, turnover and bid capacity here.</p>
          )}
        </Card>
      </div>
    </main>
  );
}
