"use client";
import { useMemo, useState } from "react";
import { AlertTriangle, ListPlus } from "lucide-react";
import { Line, analyse, fmt, num, uid } from "@/lib/estimate";
import { btnPrimary, inp, panel, TabProps } from "./shared";

export default function AnalysisTab({ ws, patch, goto, selected }: TabProps & { selected: string }) {
  const [id, setId] = useState(selected);
  const norm = ws.norms.find((n) => n.id === id) ?? ws.norms[0];
  const rates = useMemo(() => ws.rates[ws.district] ?? [], [ws.rates, ws.district]);
  const res = useMemo(() => (norm ? analyse(norm, rates, ws.margin) : null), [norm, rates, ws.margin]);

  if (!norm || !res) {
    return <div className={`${panel} p-10 text-center text-sm text-slate-500`}>Add or import a norm first, then analyse its rate here.</div>;
  }

  const setRate = (l: Line, value: string) => {
    const list = [...rates];
    const i = list.findIndex((x) => x.item.trim().toLowerCase() === l.name.trim().toLowerCase());
    if (i >= 0) list[i] = { ...list[i], rate: value };
    else list.push({ id: uid(), category: l.type, item: l.name, unit: l.unit, rate: value, note: "" });
    patch({ rates: { ...ws.rates, [ws.district]: list } });
  };

  const unit = Math.round(res.unitRate * 100) / 100;
  const missing = res.lines.filter((l) => l.missing && l.name.trim()).length;

  return (
    <div className="space-y-4">
      <div className={`${panel} p-5`}>
        <label className="block text-xs font-semibold text-slate-700">Norm
          <select value={norm.id} onChange={(e) => setId(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-normal">
            {ws.norms.map((n) => <option key={n.id} value={n.id}>{n.agency} {n.code} — {n.description.slice(0, 90)}</option>)}
          </select>
        </label>
        <p className="mt-3 text-sm text-slate-700">{norm.description}</p>
        <p className="mt-1 text-xs text-slate-500">Rates from <b>{ws.district}</b>. Basis quantity: {norm.basisQty} {norm.unit}.</p>
      </div>

      <div className={`${panel} overflow-x-auto`}>
        <table className="w-full min-w-[640px] text-sm">
          <thead className="bg-slate-50 text-left text-xs font-semibold text-slate-600">
            <tr><th className="p-3">Type</th><th className="p-3">Resource</th><th className="p-3">Unit</th><th className="p-3 text-right">Qty</th><th className="w-36 p-3 text-right">Rate</th><th className="p-3 text-right">Amount</th></tr>
          </thead>
          <tbody>
            {res.lines.map((l) => (
              <tr key={l.id} className="border-t border-slate-100">
                <td className="p-3 text-xs text-slate-500">{l.type}</td>
                <td className="p-3">{l.name}</td>
                <td className="p-3 text-xs text-slate-500">{l.unit}</td>
                <td className="p-3 text-right">{l.qty}</td>
                <td className="p-2">
                  <input value={l.missing ? "" : String(l.rate)} placeholder="Enter rate" inputMode="decimal" onChange={(e) => setRate(l, e.target.value)} className={`${inp} text-right ${l.missing ? "border-amber-400 bg-amber-50" : ""}`} />
                </td>
                <td className="p-3 text-right font-medium">{fmt(l.amount)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot className="border-t-2 border-slate-200 text-sm">
            <tr><td colSpan={5} className="p-3 text-right text-slate-600">Direct cost</td><td className="p-3 text-right">{fmt(res.direct)}</td></tr>
            <tr>
              <td colSpan={4} className="p-3 text-right text-slate-600">Contractor&apos;s profit and overhead</td>
              <td className="p-2"><div className="flex items-center gap-1"><input value={ws.margin} inputMode="decimal" onChange={(e) => patch({ margin: e.target.value })} className={inp + " text-right"} /><span className="text-xs text-slate-500">%</span></div></td>
              <td className="p-3 text-right">{fmt(res.margin)}</td>
            </tr>
            <tr><td colSpan={5} className="p-3 text-right text-slate-600">Total for {norm.basisQty} {norm.unit}</td><td className="p-3 text-right">{fmt(res.total)}</td></tr>
            <tr className="bg-blue-50 font-bold text-gov-navy"><td colSpan={5} className="p-3 text-right">Rate per {norm.unit} (NRs.)</td><td className="p-3 text-right">{fmt(unit)}</td></tr>
          </tfoot>
        </table>
      </div>

      {missing > 0 && (
        <p className="flex items-center gap-2 rounded-lg bg-amber-50 p-3 text-xs text-amber-800"><AlertTriangle className="size-4" /> {missing} resource rate(s) missing for {ws.district}. Type them above; they are saved to the district rates.</p>
      )}
      <div className="flex gap-2">
        <button
          onClick={() => { patch({ boq: [...ws.boq, { id: uid(), code: norm.code, description: norm.description, unit: norm.unit, qty: "", rate: String(unit) }] }); goto("boq"); }}
          className={btnPrimary}
        ><ListPlus className="size-4" /> Add to BOQ at {fmt(unit)}</button>
        {num(ws.margin) === 0 && <span className="self-center text-xs text-slate-500">Profit and overhead is 0%.</span>}
      </div>
    </div>
  );
}
