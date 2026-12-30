"use client";
import { useMemo, useRef, useState } from "react";
import { ChevronDown, Download, Plus, Search, Trash2, Upload } from "lucide-react";
import { AGENCIES, Norm, RES_TYPES, ResType, download, normsCsv, parseNorms, uid } from "@/lib/estimate";
import { btnGhost, btnPrimary, inp, panel, TabProps } from "./shared";

export default function NormsTab({ ws, patch, goto }: TabProps) {
  const [q, setQ] = useState("");
  const [agency, setAgency] = useState("All");
  const [open, setOpen] = useState<string | null>(null);
  const file = useRef<HTMLInputElement>(null);
  const setNorms = (n: Norm[]) => patch({ norms: n });
  const edit = (id: string, p: Partial<Norm>) => setNorms(ws.norms.map((n) => (n.id === id ? { ...n, ...p } : n)));
  const shown = useMemo(
    () => ws.norms.filter((n) => (agency === "All" || n.agency === agency) && (!q || `${n.code} ${n.description}`.toLowerCase().includes(q.toLowerCase()))),
    [ws.norms, q, agency],
  );

  return (
    <div className="space-y-4">
      <div className={`${panel} p-5`}>
        <div className="grid gap-3 sm:grid-cols-[1fr_160px_auto]">
          <div className="relative"><Search className="absolute left-3 top-2.5 size-4 text-slate-400" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search code or work description…" className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm" /></div>
          <select value={agency} onChange={(e) => setAgency(e.target.value)} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"><option>All</option>{AGENCIES.map((a) => <option key={a}>{a}</option>)}</select>
          <div className="flex gap-2">
            <button onClick={() => { const n: Norm = { id: uid(), agency: "DOR", code: "", description: "", unit: "", basisQty: "1", resources: [] }; setNorms([n, ...ws.norms]); setOpen(n.id); }} className={btnPrimary}><Plus className="size-4" /> New norm</button>
            <button onClick={() => file.current?.click()} className={btnGhost}><Upload className="size-4" /> CSV</button>
            <button disabled={!ws.norms.length} onClick={() => download("norms.csv", normsCsv(ws.norms))} className={btnGhost}><Download className="size-4" /></button>
            <input ref={file} type="file" accept=".csv,text/csv" hidden onChange={async (e) => { const f = e.target.files?.[0]; if (f) setNorms([...ws.norms, ...parseNorms(await f.text())]); e.target.value = ""; }} />
          </div>
        </div>
        <p className="mt-3 text-xs text-slate-500">A norm lists the labour, material and equipment needed for a basis quantity of one work item (DOR, DUDBC, DWRI, DWSSM and others). Add them from the official norms books, or import CSV with columns agency, code, description, unit, basis_qty, res_type, res_name, res_unit, res_qty (one row per resource).</p>
      </div>

      {shown.length === 0 && <div className={`${panel} p-10 text-center text-sm text-slate-500`}>No norms yet. Add one or import a CSV.</div>}
      {shown.map((n) => (
        <div key={n.id} className={`${panel} overflow-hidden`}>
          <button onClick={() => setOpen(open === n.id ? null : n.id)} className="flex w-full items-center gap-3 p-4 text-left hover:bg-slate-50">
            <span className="rounded bg-gov-navy px-2 py-0.5 text-[11px] font-bold text-white">{n.agency}</span>
            <span className="font-mono text-xs text-slate-500">{n.code || "no code"}</span>
            <span className="flex-1 truncate text-sm font-semibold text-slate-900">{n.description || "Untitled norm"}</span>
            <span className="text-xs text-slate-500">{n.resources.length} resources · per {n.basisQty} {n.unit}</span>
            <ChevronDown className={`size-4 text-slate-400 transition ${open === n.id ? "rotate-180" : ""}`} />
          </button>
          {open === n.id && (
            <div className="space-y-3 border-t border-slate-100 bg-slate-50/50 p-4">
              <div className="grid gap-3 sm:grid-cols-[120px_130px_1fr_100px_110px]">
                <select value={n.agency} onChange={(e) => edit(n.id, { agency: e.target.value })} className={inp}>{AGENCIES.map((a) => <option key={a}>{a}</option>)}</select>
                <input value={n.code} placeholder="Code" onChange={(e) => edit(n.id, { code: e.target.value })} className={inp} />
                <input value={n.description} placeholder="Description of work" onChange={(e) => edit(n.id, { description: e.target.value })} className={inp} />
                <input value={n.unit} placeholder="Unit" onChange={(e) => edit(n.id, { unit: e.target.value })} className={inp} />
                <input value={n.basisQty} placeholder="Basis qty" inputMode="decimal" onChange={(e) => edit(n.id, { basisQty: e.target.value })} className={inp} />
              </div>
              <div className="space-y-2">
                {n.resources.map((r) => (
                  <div key={r.id} className="grid grid-cols-[110px_1fr_90px_100px_auto] gap-2">
                    <select value={r.type} onChange={(e) => edit(n.id, { resources: n.resources.map((x) => (x.id === r.id ? { ...x, type: e.target.value as ResType } : x)) })} className={inp}>{RES_TYPES.map((t) => <option key={t}>{t}</option>)}</select>
                    <input value={r.name} placeholder="Resource (e.g. Cement)" onChange={(e) => edit(n.id, { resources: n.resources.map((x) => (x.id === r.id ? { ...x, name: e.target.value } : x)) })} className={inp} />
                    <input value={r.unit} placeholder="Unit" onChange={(e) => edit(n.id, { resources: n.resources.map((x) => (x.id === r.id ? { ...x, unit: e.target.value } : x)) })} className={inp} />
                    <input value={r.qty} placeholder="Quantity" inputMode="decimal" onChange={(e) => edit(n.id, { resources: n.resources.map((x) => (x.id === r.id ? { ...x, qty: e.target.value } : x)) })} className={inp + " text-right"} />
                    <button onClick={() => edit(n.id, { resources: n.resources.filter((x) => x.id !== r.id) })} className="text-slate-400 hover:text-red-600" aria-label="Remove resource"><Trash2 size={14} /></button>
                  </div>
                ))}
              </div>
              <div className="flex justify-between">
                <button onClick={() => edit(n.id, { resources: [...n.resources, { id: uid(), type: "Material", name: "", unit: "", qty: "" }] })} className={btnGhost}><Plus className="size-4" /> Resource</button>
                <div className="flex gap-2">
                  <button onClick={() => { goto("analysis:" + n.id); }} className={btnPrimary}>Analyse rate</button>
                  <button onClick={() => setNorms(ws.norms.filter((x) => x.id !== n.id))} className={btnGhost + " text-red-600"}><Trash2 className="size-4" /> Delete</button>
                </div>
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
