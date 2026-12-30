"use client";
import { useMemo, useRef, useState } from "react";
import { Download, Plus, Search, Trash2, Upload } from "lucide-react";
import { Rate, download, parseRates, ratesCsv, uid } from "@/lib/estimate";
import { btnGhost, btnPrimary, inp, panel, TabProps } from "./shared";

const CATS = ["Material", "Labour", "Equipment", "Transport", "Other"];

export default function RatesTab({ ws, patch }: TabProps) {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("All");
  const file = useRef<HTMLInputElement>(null);
  const rows = useMemo(() => ws.rates[ws.district] ?? [], [ws.rates, ws.district]);
  const setRows = (r: Rate[]) => patch({ rates: { ...ws.rates, [ws.district]: r } });
  const shown = useMemo(() => rows.filter((r) => (cat === "All" || r.category === cat) && (!q || `${r.item} ${r.note}`.toLowerCase().includes(q.toLowerCase()))), [rows, q, cat]);
  const edit = (id: string, p: Partial<Rate>) => setRows(rows.map((r) => (r.id === id ? { ...r, ...p } : r)));

  return (
    <div className="space-y-4">
      <div className={`${panel} p-5`}>
        <div className="grid gap-3 sm:grid-cols-[1fr_160px_auto]">
          <div className="relative"><Search className="absolute left-3 top-2.5 size-4 text-slate-400" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search cement, mason, excavator…" className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm" /></div>
          <select value={cat} onChange={(e) => setCat(e.target.value)} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"><option>All</option>{CATS.map((c) => <option key={c}>{c}</option>)}</select>
          <div className="flex gap-2">
            <button onClick={() => setRows([...rows, { id: uid(), category: "Material", item: "", unit: "", rate: "", note: "" }])} className={btnPrimary}><Plus className="size-4" /> Add</button>
            <button onClick={() => file.current?.click()} className={btnGhost}><Upload className="size-4" /> CSV</button>
            <button disabled={!rows.length} onClick={() => download(`rates-${ws.district}.csv`, ratesCsv(rows))} className={btnGhost}><Download className="size-4" /></button>
            <input ref={file} type="file" accept=".csv,text/csv" hidden onChange={async (e) => { const f = e.target.files?.[0]; if (f) setRows([...rows, ...parseRates(await f.text())]); e.target.value = ""; }} />
          </div>
        </div>
        <p className="mt-3 text-xs text-slate-500">District resource rates for <b>{ws.district}</b>: labour, material and equipment. Type them from your district rate committee (jilla dar rate) book, or import CSV with columns category, item, unit, rate, note. Item names must match the norm resource names for rate analysis.</p>
      </div>
      <div className={`${panel} overflow-x-auto`}>
        <table className="w-full min-w-[720px] text-sm">
          <thead className="bg-slate-50 text-left text-xs font-semibold text-slate-600"><tr><th className="p-3">Category</th><th className="p-3">Item</th><th className="w-24 p-3">Unit</th><th className="w-36 p-3">Rate (NRs.)</th><th className="p-3">Note</th><th className="w-10" /></tr></thead>
          <tbody>
            {shown.length === 0 && <tr><td colSpan={6} className="p-8 text-center text-sm text-slate-500">No rates for {ws.district} yet.</td></tr>}
            {shown.map((r) => (
              <tr key={r.id} className="border-t border-slate-100">
                <td className="p-2"><select value={r.category} onChange={(e) => edit(r.id, { category: e.target.value })} className={inp}>{CATS.map((c) => <option key={c}>{c}</option>)}</select></td>
                <td className="p-2"><input value={r.item} onChange={(e) => edit(r.id, { item: e.target.value })} className={inp} /></td>
                <td className="p-2"><input value={r.unit} onChange={(e) => edit(r.id, { unit: e.target.value })} className={inp} /></td>
                <td className="p-2"><input value={r.rate} inputMode="decimal" onChange={(e) => edit(r.id, { rate: e.target.value })} className={inp + " text-right"} /></td>
                <td className="p-2"><input value={r.note} onChange={(e) => edit(r.id, { note: e.target.value })} className={inp} /></td>
                <td className="p-2"><button onClick={() => setRows(rows.filter((x) => x.id !== r.id))} className="text-slate-400 hover:text-red-600" aria-label="Delete"><Trash2 size={15} /></button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
