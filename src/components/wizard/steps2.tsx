"use client";
import { useState } from "react";
import clsx from "clsx";
import { Award, ClipboardList, HardHat, ImageUp, Landmark, Plus, Scale, Trash2, TrendingUp, Truck, Wallet } from "lucide-react";
import { useBid } from "@/lib/store";
import { avgTurnover, money, netWorth, workingCapital } from "@/lib/fin";
import { emptyEquip, emptyExp1, emptyExp2, emptyJob, emptyPerson, FinYear } from "@/lib/types";
import { Card, Field } from "./fields";
import RichText from "./RichText";
import { linesToHtml, toHtml } from "@/lib/rich";

function FirmTabs({ idx, setIdx }: { idx: number; setIdx: (i: number) => void }) {
  const firms = useBid((s) => s.firms);
  if (firms.length < 2) return null;
  return (
    <div className="flex gap-1 rounded-lg bg-slate-200/70 p-1">
      {firms.map((f, i) => (
        <button key={i} onClick={() => setIdx(i)} className={clsx("flex-1 truncate rounded-md px-2 py-1.5 text-xs font-semibold", idx === i ? "bg-white text-gov-navy shadow-sm" : "text-slate-600")}>
          {f.name || `Partner ${i + 1}`}
        </button>
      ))}
    </div>
  );
}

const ROWS: { k: keyof FinYear; label: string }[] = [
  { k: "totalAssets", label: "Total assets" },
  { k: "totalLiabilities", label: "Total liabilities" },
  { k: "currentAssets", label: "Current assets" },
  { k: "currentLiabilities", label: "Current liabilities" },
  { k: "revenue", label: "Total revenues" },
  { k: "pbt", label: "Profit before tax" },
  { k: "pat", label: "Profit after tax" },
];

const cell = "w-full rounded-md border border-slate-300 bg-white px-2 py-1.5 text-right text-xs outline-none focus:border-gov-navy focus:ring-2 focus:ring-gov-navy/20";

export function StepFinancial() {
  const [idx, setIdx] = useState(0);
  const s = useBid();
  const f = s.firms[Math.min(idx, s.firms.length - 1)];
  const i = Math.min(idx, s.firms.length - 1);
  return (
    <div className="space-y-4">
      <FirmTabs idx={i} setIdx={setIdx} />
      <p className="rounded-lg bg-blue-50 p-3 text-xs text-blue-900">Used for FIN-1 to FIN-4 in Envelope 1 (technical). Amounts in NRs; commas are fine.</p>
      <Card title="FIN-1: Financial situation" sub="Last 3 audited years" icon={Landmark} doc={[`fin1-${i}`]}>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[440px] text-xs">
            <thead>
              <tr>
                <th />
                {f.finYears.map((y, k) => (
                  <th key={k} className="px-1 pb-1">
                    <input value={y.label} onChange={(e) => s.editFirm(i, (ff) => ({ finYears: ff.finYears.map((v, n) => (n === k ? { ...v, label: e.target.value } : v)) }))} className={cell + " text-center font-semibold"} />
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {ROWS.map((r) => (
                <tr key={r.k}>
                  <td className="py-1 pr-2 text-slate-600">{r.label}</td>
                  {f.finYears.map((y, k) => (
                    <td key={k} className="px-1 py-1">
                      <input value={y[r.k]} inputMode="decimal" onChange={(e) => s.editFirm(i, (ff) => ({ finYears: ff.finYears.map((v, n) => (n === k ? { ...v, [r.k]: e.target.value } : v)) }))} className={cell} />
                    </td>
                  ))}
                </tr>
              ))}
              <tr className="font-semibold text-slate-800">
                <td className="py-1 pr-2">Net worth (auto)</td>
                {f.finYears.map((y, k) => <td key={k} className="px-1 py-1 text-right">{money(netWorth(y)) || "-"}</td>)}
              </tr>
            </tbody>
          </table>
        </div>
      </Card>

      <Card
        title="FIN-2: Annual construction turnover"
        sub="Best 3 years averaged with index"
        icon={TrendingUp}
        doc={[`fin2-${i}`]}
        action={<button onClick={() => s.editFirm(i, (ff) => ({ turnover: ff.turnover.length >= 10 ? ff.turnover : [...ff.turnover, { year: "", amount: "", index: "1" }] }))} className="flex items-center gap-1 text-sm font-medium text-gov-navy hover:underline"><Plus size={14} /> Year</button>}
      >
        <div className="space-y-2">
          {f.turnover.map((r, k) => (
            <div key={k} className="grid grid-cols-[1fr_1.6fr_.7fr_auto] gap-2">
              <input placeholder="Year" value={r.year} onChange={(e) => s.editFirm(i, (ff) => ({ turnover: ff.turnover.map((v, n) => (n === k ? { ...v, year: e.target.value } : v)) }))} className={cell + " text-left"} />
              <input placeholder="Amount (NRs)" inputMode="decimal" value={r.amount} onChange={(e) => s.editFirm(i, (ff) => ({ turnover: ff.turnover.map((v, n) => (n === k ? { ...v, amount: e.target.value } : v)) }))} className={cell} />
              <input placeholder="Index" inputMode="decimal" value={r.index} onChange={(e) => s.editFirm(i, (ff) => ({ turnover: ff.turnover.map((v, n) => (n === k ? { ...v, index: e.target.value } : v)) }))} className={cell} />
              <button onClick={() => s.editFirm(i, (ff) => ({ turnover: ff.turnover.filter((_, n) => n !== k) }))} className="text-slate-400 hover:text-red-600" aria-label="Remove year"><Trash2 size={14} /></button>
            </div>
          ))}
        </div>
        <p className="mt-3 text-xs text-slate-600">Index comes from the bidding document (BDS). Average of best 3: <b>NRs. {money(avgTurnover(f)) || "0"}</b></p>
      </Card>

      <Card title="FIN-3: Financial resources" sub="Working capital is taken from FIN-1" icon={Wallet} doc={[`fin3-${i}`]}>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Credit line (NRs.)" value={f.creditLine} onChange={(v) => s.setFirm(i, { creditLine: v })} />
          <Field label="Other financial resources (NRs.)" value={f.otherResources} onChange={(v) => s.setFirm(i, { otherResources: v })} />
        </div>
        <p className="mt-3 text-xs text-slate-600">Working capital (latest year): <b>NRs. {money(workingCapital(f)) || "0"}</b></p>
      </Card>

    </div>
  );
}

export function StepContracts() {
  const [idx, setIdx] = useState(0);
  const s = useBid();
  const i = Math.min(idx, s.firms.length - 1);
  const f = s.firms[i];
  const add = "flex items-center gap-1 text-sm font-medium text-gov-navy hover:underline";
  return (
    <div className="space-y-4">
      <FirmTabs idx={i} setIdx={setIdx} />
      <Card title="ELI-3: Running contracts" sub="Max 5 under ITB 4.9" icon={ClipboardList} action={<button onClick={() => s.addParticipation(i)} className={add}><Plus size={14} /> Add</button>} doc={[`eli3-${i}`]}>
        {f.participation.length === 0 && <p className="text-sm text-slate-500">None added. The form prints empty rows.</p>}
        <div className="space-y-3">
          {f.participation.map((r) => (
            <div key={r.id} className="grid gap-3 rounded-xl bg-slate-50 p-3 sm:grid-cols-2">
              <Field label="Name of office" value={r.office} onChange={(v) => s.setParticipation(i, r.id, { office: v })} />
              <Field label="Contract identification no. / name" value={r.contractId} onChange={(v) => s.setParticipation(i, r.id, { contractId: v })} />
              <Field label="Source of fund" value={r.fund} onChange={(v) => s.setParticipation(i, r.id, { fund: v })} />
              <Field label="Date of Letter of Acceptance" value={r.loaDate} onChange={(v) => s.setParticipation(i, r.id, { loaDate: v })} placeholder="2081/12/22" />
              <label className="block">
                <span className="mb-1 block text-xs font-semibold text-slate-700">Status</span>
                <select value={r.status} onChange={(e) => s.setParticipation(i, r.id, { status: e.target.value })} className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm">
                  <option>Yet to sign</option><option>Running</option><option>Substantially completed</option>
                </select>
              </label>
              <div className="flex items-end gap-2">
                <Field className="flex-1" label="Taking over certificate date" value={r.takeoverDate} onChange={(v) => s.setParticipation(i, r.id, { takeoverDate: v })} />
                <button onClick={() => s.removeParticipation(i, r.id)} className="mb-2 text-slate-400 hover:text-red-600" aria-label="Remove"><Trash2 size={16} /></button>
              </div>
            </div>
          ))}
        </div>
      </Card>

      <Card title="LIT-1: Pending litigation" sub="Leave empty if none" icon={Scale} doc={[`lit1-${i}`]}>
        <Field label="Describe pending litigation (year, matter, value)" value={f.litigation} onChange={(v) => s.setFirm(i, { litigation: v })} placeholder="Empty means: no pending litigation" />
      </Card>

      {s.sbd !== "nq" && (
        <>
      <Card title="FIN-5: Current commitments" sub="Ongoing contracts (drives B in FIN-4)" icon={Wallet} action={<button onClick={() => s.addCommitment(i)} className={add}><Plus size={14} /> Add</button>} doc={[`fin5-${i}`]}>
        {f.commitments.length === 0 && <p className="text-sm text-slate-500">None added. B = 0 and the form prints empty rows.</p>}
        <div className="space-y-3">
          {f.commitments.map((r) => (
            <div key={r.id} className="grid gap-3 rounded-xl bg-slate-50 p-3 sm:grid-cols-2">
              <Field className="sm:col-span-2" label="Name of contract" value={r.name} onChange={(v) => s.setCommitment(i, r.id, { name: v })} />
              <Field label="Contractor" value={r.contractor} onChange={(v) => s.setCommitment(i, r.id, { contractor: v })} />
              <Field label="Employer contact address" value={r.employer} onChange={(v) => s.setCommitment(i, r.id, { employer: v })} />
              <Field label="Share % (a)" value={r.sharePct} onChange={(v) => s.setCommitment(i, r.id, { sharePct: v })} />
              <Field label="Contract amount, NRs million (b)" value={r.amount} onChange={(v) => s.setCommitment(i, r.id, { amount: v })} />
              <Field label="Contract date (c)" value={r.date} onChange={(v) => s.setCommitment(i, r.id, { date: v })} placeholder="10/01/2082" />
              <Field label="Duration, months (d)" value={r.duration} onChange={(v) => s.setCommitment(i, r.id, { duration: v })} />
              <Field label="Outstanding works, NRs million (e)" value={r.outstanding} onChange={(v) => s.setCommitment(i, r.id, { outstanding: v })} />
              <div className="flex items-end gap-2">
                <Field className="flex-1" label="Months to complete (f)" value={r.monthsLeft} onChange={(v) => s.setCommitment(i, r.id, { monthsLeft: v })} />
                <button onClick={() => s.removeCommitment(i, r.id)} className="mb-2 text-slate-400 hover:text-red-600" aria-label="Remove"><Trash2 size={16} /></button>
              </div>
            </div>
          ))}
        </div>
      </Card>


      <Card title="EXP-1: General construction experience" sub="Contracts this firm has executed" icon={Award} action={<button onClick={() => s.editFirm(i, (ff) => ({ experience: [...ff.experience, emptyExp1()] }))} className={add}><Plus size={14} /> Add</button>} doc={[`exp1-${i}`]}>
        {f.experience.length === 0 && <p className="text-sm text-slate-500">None added. The form prints empty rows.</p>}
        <div className="space-y-3">
          {f.experience.map((r) => {
            const up = (p: Partial<typeof r>) => s.editFirm(i, (ff) => ({ experience: ff.experience.map((x) => (x.id === r.id ? { ...x, ...p } : x)) }));
            return (
              <div key={r.id} className="grid gap-3 rounded-xl bg-slate-50 p-3 sm:grid-cols-3">
                <Field label="Start (month/year)" value={r.from} onChange={(v) => up({ from: v })} />
                <Field label="End (month/year)" value={r.to} onChange={(v) => up({ to: v })} />
                <Field label="Years" value={r.year} onChange={(v) => up({ year: v })} />
                <Field className="sm:col-span-3" label="Contract identification" value={r.contract} onChange={(v) => up({ contract: v })} />
                <Field className="sm:col-span-3" label="Name and address of Employer" value={r.employer ?? ""} onChange={(v) => up({ employer: v })} />
                <Field className="sm:col-span-3" label="Brief description of the works executed" value={r.works ?? ""} onChange={(v) => up({ works: v })} />
                <div className="flex items-end gap-2 sm:col-span-3">
                  <Field className="flex-1" label="Role of bidder" value={r.role} onChange={(v) => up({ role: v })} />
                  <button onClick={() => s.editFirm(i, (ff) => ({ experience: ff.experience.filter((x) => x.id !== r.id) }))} className="mb-2 text-slate-400 hover:text-red-600" aria-label="Remove"><Trash2 size={16} /></button>
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      <Card title="EXP-2: Similar contracts" sub="One page each for EXP-2(a) and EXP-2(b)" icon={Award} action={<button onClick={() => s.editFirm(i, (ff) => ({ similar: [...ff.similar, emptyExp2()] }))} className={add}><Plus size={14} /> Add</button>} doc={[`exp2a-${i}-0`, `exp1-${i}`]}>
        {f.similar.length === 0 && <p className="text-sm text-slate-500">None added. No EXP-2 pages are printed.</p>}
        <div className="space-y-3">
          {f.similar.map((r, k) => {
            const up = (p: Partial<typeof r>) => s.editFirm(i, (ff) => ({ similar: ff.similar.map((x) => (x.id === r.id ? { ...x, ...p } : x)) }));
            return (
              <div key={r.id} className="grid gap-3 rounded-xl bg-slate-50 p-3 sm:grid-cols-2">
                <p className="text-xs font-bold text-slate-700 sm:col-span-2">Contract {k + 1}</p>
                <Field label="Contract No." value={r.contractNo ?? ""} onChange={(v) => up({ contractNo: v })} placeholder="e.g. 1" />
                <Field label="of (total contracts)" value={r.contractOf ?? ""} onChange={(v) => up({ contractOf: v })} placeholder="e.g. 3" />
                <Field className="sm:col-span-2" label="Contract identification" value={r.contractId} onChange={(v) => up({ contractId: v })} />
                <Field label="Award date" value={r.awardDate} onChange={(v) => up({ awardDate: v })} />
                <Field label="Completion date" value={r.completionDate} onChange={(v) => up({ completionDate: v })} />
                <label className="block"><span className="mb-1 block text-xs font-semibold text-slate-700">Role</span>
                  <select value={r.role} onChange={(e) => up({ role: e.target.value })} className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"><option>Contractor</option><option>Management Contractor</option><option>Subcontractor</option></select>
                </label>
                <Field label="Total contract amount (NRs.)" value={r.amount} onChange={(v) => up({ amount: v })} />
                <p className="text-xs font-semibold text-slate-700 sm:col-span-2">If partner in a JV or subcontractor, participation of total contract amount</p>
                <Field label="Percent of Total (%)" value={r.sharePct} onChange={(v) => up({ sharePct: v })} />
                <Field label="Amount" value={r.shareAmount} onChange={(v) => up({ shareAmount: v })} />
                <p className="text-xs font-semibold text-slate-700 sm:col-span-2">Employer&apos;s details</p>
                <Field label="Employer's name" value={r.employerName ?? r.employer} onChange={(v) => up({ employerName: v })} />
                <Field label="Address" value={r.employerAddress ?? ""} onChange={(v) => up({ employerAddress: v })} />
                <Field label="Telephone / Fax number" value={r.employerPhone ?? ""} onChange={(v) => up({ employerPhone: v })} />
                <Field label="E-mail" value={r.employerEmail ?? ""} onChange={(v) => up({ employerEmail: v })} />
                <p className="text-xs font-semibold text-slate-700 sm:col-span-2">Description of the similarity in accordance with Criteria 2.4.2 (a) of Section III (EXP-2a)</p>
                <Field label="Employer's requirement" value={r.similarReq ?? ""} onChange={(v) => up({ similarReq: v })} placeholder="e.g. Construction of Irrigation/River training work of at least 1 contract with value of at least 15.78 million" />
                <Field label="Your contract's similarity" value={r.similarity} onChange={(v) => up({ similarity: v })} />
                <p className="text-xs font-semibold text-slate-700 sm:col-span-2">Production rates in key activities (EXP-2b)</p>
                <Field label="Employer's required production rate" value={r.productionReq ?? ""} onChange={(v) => up({ productionReq: v })} />
                <Field label="Production rate achieved" value={r.production} onChange={(v) => up({ production: v })} />
                <button onClick={() => s.editFirm(i, (ff) => ({ similar: ff.similar.filter((x) => x.id !== r.id) }))} className="flex items-center gap-1 text-xs text-slate-500 hover:text-red-600 sm:col-span-2" aria-label="Remove"><Trash2 size={13} /> Remove contract</button>
              </div>
            );
          })}
        </div>
      </Card>
        </>
      )}
    </div>
  );
}

export function StepTechnical() {
  const s = useBid();
  const readImg = (file?: File) => {
    if (!file) return;
    const r = new FileReader();
    r.onload = () => s.set({ orgChart: String(r.result) });
    r.readAsDataURL(file);
  };
  return (
    <div className="space-y-4">
      <p className="rounded-lg bg-blue-50 p-3 text-xs text-blue-900">Printed in Envelope 1 (technical). Do not put any price in these pages.</p>
      {s.sbd !== "nq" && (
        <Card title="PER-1 / PER-2: Proposed personnel" sub="One PER-2 resume page per person" icon={HardHat} action={<button onClick={() => s.edit((st) => ({ personnel: [...st.personnel, emptyPerson()] }))} className="flex items-center gap-1 text-sm font-medium text-gov-navy hover:underline"><Plus size={14} /> Add</button>} doc={["per1"]}>
          {s.personnel.length === 0 && <p className="text-sm text-slate-500">None added.</p>}
          <div className="space-y-3">
            {s.personnel.map((r) => {
              const up = (p: Partial<typeof r>) => s.edit((st) => ({ personnel: st.personnel.map((x) => (x.id === r.id ? { ...x, ...p } : x)) }));
              return (
                <div key={r.id} className="grid gap-3 rounded-xl bg-slate-50 p-3 sm:grid-cols-2">
                  <Field label="Name" value={r.name} onChange={(v) => up({ name: v })} />
                  <Field label="Position (as in Section VI)" value={r.position} onChange={(v) => up({ position: v })} />
                  <Field label="Academic qualification" value={r.qualification} onChange={(v) => up({ qualification: v })} />
                  <Field label="Date of birth" value={r.dob} onChange={(v) => up({ dob: v })} />
                  <Field label="Total experience (years)" value={r.totalExp} onChange={(v) => up({ totalExp: v })} />
                  <Field label="Similar works (years)" value={r.similarExp} onChange={(v) => up({ similarExp: v })} />
                  <Field label="Present employer" value={r.employer} onChange={(v) => up({ employer: v })} />
                  <Field label="Employer address" value={r.employerAddress} onChange={(v) => up({ employerAddress: v })} />
                  <Field label="Phone" value={r.phone} onChange={(v) => up({ phone: v })} />
                  <Field label="E-mail" value={r.email} onChange={(v) => up({ email: v })} />
                  <Field label="Job title" value={r.jobTitle} onChange={(v) => up({ jobTitle: v })} />
                  <Field label="Years with employer" value={r.yearsWithEmployer} onChange={(v) => up({ yearsWithEmployer: v })} />
                  <Field label="Contact (manager / personnel officer)" value={r.contact ?? ""} onChange={(v) => up({ contact: v })} />
                  <Field label="Fax" value={r.fax ?? ""} onChange={(v) => up({ fax: v })} />
                  <div className="sm:col-span-2">
                    <div className="mb-1 flex items-center justify-between"><span className="text-xs font-semibold text-slate-700">Professional experience, latest first</span>
                      <button type="button" onClick={() => up({ jobs: [...(r.jobs ?? []), emptyJob()] })} className="flex items-center gap-1 text-xs font-medium text-gov-navy hover:underline"><Plus size={12} /> Add row</button></div>
                    {(r.jobs ?? []).map((j) => {
                      const uj = (p: Partial<typeof j>) => up({ jobs: (r.jobs ?? []).map((x) => (x.id === j.id ? { ...x, ...p } : x)) });
                      return (
                        <div key={j.id} className="mb-2 grid grid-cols-[80px_80px_1fr_auto] gap-2">
                          <input placeholder="From" value={j.from} onChange={(e) => uj({ from: e.target.value })} className={cell} />
                          <input placeholder="To" value={j.to} onChange={(e) => uj({ to: e.target.value })} className={cell} />
                          <input placeholder="Company, project, position, experience" value={j.desc} onChange={(e) => uj({ desc: e.target.value })} className={cell + " text-left"} />
                          <button type="button" onClick={() => up({ jobs: (r.jobs ?? []).filter((x) => x.id !== j.id) })} className="text-slate-400 hover:text-red-600" aria-label="Remove"><Trash2 size={14} /></button>
                        </div>
                      );
                    })}
                  </div>
                  <button onClick={() => s.edit((st) => ({ personnel: st.personnel.filter((x) => x.id !== r.id) }))} className="flex items-center gap-1 text-xs text-slate-500 hover:text-red-600 sm:col-span-2"><Trash2 size={13} /> Remove person</button>
                </div>
              );
            })}
          </div>
        </Card>
      )}
      {s.sbd === "2e" && (
        <Card title="EQU: Key equipment" sub="Equipment under bidder's ownership" icon={Truck} action={<button onClick={() => s.edit((st) => ({ equipment: [...st.equipment, emptyEquip()] }))} className="flex items-center gap-1 text-sm font-medium text-gov-navy hover:underline"><Plus size={14} /> Add</button>} doc={["equ-0", "equ"]}>
          {s.equipment.length === 0 && <p className="text-sm text-slate-500">None added.</p>}
          <div className="space-y-3">
            {s.equipment.map((r) => {
              const up = (p: Partial<typeof r>) => s.edit((st) => ({ equipment: st.equipment.map((x) => (x.id === r.id ? { ...x, ...p } : x)) }));
              const hired = r.kind === "hired";
              return (
                <div key={r.id} className="grid gap-3 rounded-xl bg-slate-50 p-3 sm:grid-cols-2">
                  <Field className="sm:col-span-2" label="Equipment type and characteristics" value={r.type} onChange={(v) => up({ type: v })} />
                  <label className="block"><span className="mb-1 block text-xs font-semibold text-slate-700">Table</span>
                    <select value={r.kind ?? "owned"} onChange={(e) => up({ kind: e.target.value as "owned" | "hired", source: e.target.value === "hired" ? "Rented" : "Owned" })} className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"><option value="owned">(i) Bidder&apos;s ownership</option><option value="hired">(ii) Leased / hired</option></select>
                  </label>
                  <label className="block"><span className="mb-1 block text-xs font-semibold text-slate-700">Source</span>
                    <select value={r.source ?? "Owned"} onChange={(e) => up({ source: e.target.value as NonNullable<typeof r.source> })} className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"><option>Owned</option><option>Rented</option><option>Leased</option><option>Specially manufactured</option></select>
                  </label>
                  <Field label={hired ? "Total nos. under lease/hire provider" : "Total nos. under bidder's ownership"} value={r.owned} onChange={(v) => up({ owned: v })} />
                  <Field label="Engaged / committed for other contracts" value={r.engaged} onChange={(v) => up({ engaged: v })} />
                  <Field label="Nos. proposed for this contract" value={r.proposed} onChange={(v) => up({ proposed: v })} />
                  <Field label="Name of manufacturer" value={r.maker ?? ""} onChange={(v) => up({ maker: v })} />
                  <Field label="Model and power rating" value={r.model ?? ""} onChange={(v) => up({ model: v })} />
                  <Field label="Capacity" value={r.capacity ?? ""} onChange={(v) => up({ capacity: v })} />
                  <Field label="Year of manufacture" value={r.year ?? ""} onChange={(v) => up({ year: v })} />
                  <Field label="Current location" value={r.location ?? ""} onChange={(v) => up({ location: v })} />
                  <Field label="Details of current commitments" value={r.commitments ?? ""} onChange={(v) => up({ commitments: v })} />
                  {(hired || (r.source && r.source !== "Owned")) && (
                    <>
                      <Field label="Owner name" value={r.ownerName ?? ""} onChange={(v) => up({ ownerName: v })} />
                      <Field label="Owner address" value={r.ownerAddress ?? ""} onChange={(v) => up({ ownerAddress: v })} />
                      <Field label="Owner telephone" value={r.ownerPhone ?? ""} onChange={(v) => up({ ownerPhone: v })} />
                      <Field label="Contact name and title" value={r.ownerContact ?? ""} onChange={(v) => up({ ownerContact: v })} />
                      <Field label="Owner fax" value={r.ownerFax ?? ""} onChange={(v) => up({ ownerFax: v })} />
                      <Field label="Owner e-mail" value={r.ownerEmail ?? ""} onChange={(v) => up({ ownerEmail: v })} />
                      <Field className="sm:col-span-2" label="Rental / lease / manufacture agreement details" value={r.agreements ?? ""} onChange={(v) => up({ agreements: v })} />
                    </>
                  )}
                  <button onClick={() => s.edit((st) => ({ equipment: st.equipment.filter((x) => x.id !== r.id) }))} className="flex items-center gap-1 text-xs text-slate-500 hover:text-red-600 sm:col-span-2"><Trash2 size={13} /> Remove item</button>
                </div>
              );
            })}
          </div>
        </Card>
      )}
      <Card title="Mobilization schedule" sub="Use the numbered list button for steps" icon={ClipboardList} doc={["mobil"]}>
        <RichText value={s.mobilizationHtml ?? linesToHtml(s.mobilization)} onChange={(html) => s.set({ mobilizationHtml: html })} />
      </Card>
      <Card title="Site organisation chart" sub="PNG or JPG image" icon={ImageUp} doc={["siteorg"]}>
        {s.orgChart && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={s.orgChart} alt="Organisation chart" className="mb-3 max-h-48 rounded border border-slate-200" />
        )}
        <div className="flex gap-3 text-sm font-medium">
          <label className="cursor-pointer text-gov-navy hover:underline">
            Upload image
            <input type="file" accept="image/png,image/jpeg" hidden onChange={(e) => readImg(e.target.files?.[0])} />
          </label>
          {s.orgChart && <button onClick={() => s.set({ orgChart: "" })} className="text-slate-500 hover:text-red-600">Remove</button>}
        </div>
      </Card>
      <Card title="Method statement" sub="Format headings, paragraphs and lists" icon={ClipboardList} doc={["method"]}>
        <RichText value={toHtml(s.methodStatement)} onChange={(html) => s.set({ methodStatement: html })} />
      </Card>
    </div>
  );
}
