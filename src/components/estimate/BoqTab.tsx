"use client";
import { useRef } from "react";
import Link from "next/link";
import { Download, Plus, Trash2, Upload } from "lucide-react";
import { BoqItem, boqTotals, download, fmt, num, parseCsvRows, rupeesInWords, toCsv, uid } from "@/lib/estimate";
import { useBid } from "@/lib/store";
import { btnGhost, btnPrimary, inp, panel, TabProps } from "./shared";
import { useState } from "react";

export default function BoqTab({ ws, patch }: TabProps) {
  const t = boqTotals(ws.boq, ws.vat);
  const file = useRef<HTMLInputElement>(null);
  const [applied, setApplied] = useState("");
  const edit = (id: string, p: Partial<BoqItem>) => patch({ boq: ws.boq.map((i) => (i.id === id ? { ...i, ...p } : i)) });

  const importCsv = async (f: File) => {
    const [h, ...body] = parseCsvRows(await f.text());
    if (!h) return;
    const ix = (n: string) => h.findIndex((x) => x.trim().toLowerCase() === n);
    const [c, d, u, q, r] = [ix("code"), ix("description"), ix("unit"), ix("qty"), ix("rate")];
    patch({ boq: [...ws.boq, ...body.map((x) => ({ id: uid(), code: c >= 0 ? x[c] : "", description: d >= 0 ? x[d] : x[0] ?? "", unit: u >= 0 ? x[u] : "", qty: q >= 0 ? x[q] : "", rate: r >= 0 ? x[r] : "" }))] });
  };

  const applyPrice = (incl: boolean) => {
    const amount = Math.round((incl ? t.total : t.sub) * 100) / 100;
    useBid.getState().set({ priceMode: "amount", priceFigures: fmt(amount), priceWords: rupeesInWords(amount) });
    setApplied(`${incl ? "Including" : "Excluding"} VAT: NRs. ${fmt(amount)} set as the bid price.`);
  };

  return (
    <div className="space-y-4">
      <div className={`${panel} flex flex-wrap items-center justify-between gap-3 p-4`}>
        <p className="text-xs text-slate-500">Quick BOQ. Rates come from Rate analysis or can be typed. Quantities are yours to enter.</p>
        <div className="flex gap-2">
          <button onClick={() => patch({ boq: [...ws.boq, { id: uid(), code: "", description: "", unit: "", qty: "", rate: "" }] })} className={btnPrimary}><Plus className="size-4" /> Item</button>
          <button onClick={() => file.current?.click()} className={btnGhost}><Upload className="size-4" /> CSV</button>
          <button disabled={!ws.boq.length} onClick={() => download("boq.csv", toCsv([["code", "description", "unit", "qty", "rate", "amount"], ...ws.boq.map((i) => [i.code, i.description, i.unit, i.qty, i.rate, String(num(i.qty) * num(i.rate))])]))} className={btnGhost}><Download className="size-4" /></button>
          <input ref={file} type="file" accept=".csv,text/csv" hidden onChange={async (e) => { const f = e.target.files?.[0]; if (f) await importCsv(f); e.target.value = ""; }} />
        </div>
      </div>

      <div className={`${panel} overflow-x-auto`}>
        <table className="w-full min-w-[760px] text-sm">
          <thead className="bg-slate-50 text-left text-xs font-semibold text-slate-600"><tr><th className="w-10 p-3">#</th><th className="w-28 p-3">Code</th><th className="p-3">Description</th><th className="w-20 p-3">Unit</th><th className="w-28 p-3">Qty</th><th className="w-32 p-3">Rate</th><th className="w-36 p-3 text-right">Amount</th><th className="w-10" /></tr></thead>
          <tbody>
            {ws.boq.length === 0 && <tr><td colSpan={8} className="p-8 text-center text-sm text-slate-500">No BOQ items yet.</td></tr>}
            {ws.boq.map((i, k) => (
              <tr key={i.id} className="border-t border-slate-100">
                <td className="p-3 text-xs text-slate-500">{k + 1}</td>
                <td className="p-2"><input value={i.code} onChange={(e) => edit(i.id, { code: e.target.value })} className={inp} /></td>
                <td className="p-2"><input value={i.description} onChange={(e) => edit(i.id, { description: e.target.value })} className={inp} /></td>
                <td className="p-2"><input value={i.unit} onChange={(e) => edit(i.id, { unit: e.target.value })} className={inp} /></td>
                <td className="p-2"><input value={i.qty} inputMode="decimal" onChange={(e) => edit(i.id, { qty: e.target.value })} className={inp + " text-right"} /></td>
                <td className="p-2"><input value={i.rate} inputMode="decimal" onChange={(e) => edit(i.id, { rate: e.target.value })} className={inp + " text-right"} /></td>
                <td className="p-3 text-right font-medium">{fmt(num(i.qty) * num(i.rate))}</td>
                <td className="p-2"><button onClick={() => patch({ boq: ws.boq.filter((x) => x.id !== i.id) })} className="text-slate-400 hover:text-red-600" aria-label="Delete"><Trash2 size={15} /></button></td>
              </tr>
            ))}
          </tbody>
          <tfoot className="border-t-2 border-slate-200">
            <tr><td colSpan={6} className="p-3 text-right text-slate-600">Total excluding VAT</td><td className="p-3 text-right font-semibold">{fmt(t.sub)}</td><td /></tr>
            <tr><td colSpan={5} className="p-3 text-right text-slate-600">VAT</td><td className="p-2"><div className="flex items-center gap-1"><input value={ws.vat} inputMode="decimal" onChange={(e) => patch({ vat: e.target.value })} className={inp + " text-right"} /><span className="text-xs text-slate-500">%</span></div></td><td className="p-3 text-right">{fmt(t.vat)}</td><td /></tr>
            <tr className="bg-blue-50 font-bold text-gov-navy"><td colSpan={6} className="p-3 text-right">Total including VAT</td><td className="p-3 text-right">{fmt(t.total)}</td><td /></tr>
          </tfoot>
        </table>
      </div>

      <div className={`${panel} p-5`}>
        <p className="text-sm font-bold text-slate-900">Use in the bid</p>
        <p className="mb-3 mt-1 text-xs text-slate-500">{t.sub ? rupeesInWords(t.sub) : "Add quantities to get a total."}</p>
        <div className="flex flex-wrap items-center gap-2">
          <button disabled={!t.sub} onClick={() => applyPrice(false)} className={btnPrimary}>Set as bid price (excl. VAT)</button>
          <button disabled={!t.sub} onClick={() => applyPrice(true)} className={btnGhost}>Set as bid price (incl. VAT)</button>
          {applied && <span className="text-xs text-emerald-700">{applied} <Link href="/" className="font-semibold underline">Open bid</Link></span>}
        </div>
      </div>
    </div>
  );
}
