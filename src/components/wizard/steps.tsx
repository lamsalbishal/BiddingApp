"use client";
import { Building2, Coins, FileText, Handshake, Layers, Plus, Trash2, UserRound } from "lucide-react";
import { useBid } from "@/lib/store";
import { buildPackage } from "@/lib/helpers";
import { Card, Field, Segmented } from "./fields";
import { emptyAdjMat, emptyBoard } from "@/lib/types";
import SignaturePad from "./SignaturePad";
import StampUpload from "./StampUpload";

export function StepTender() {
  const s = useBid();
  return (
    <div className="space-y-4">
      <Card title="Standard bidding document" sub="PPMO SBD for works, revised December 2026" icon={Layers}>
        <Segmented
          value={s.sbd}
          onChange={s.setSbd}
          options={[
            { v: "nq", label: "1S1E, no qualification", sub: "Up to NRs 20 million" },
            { v: "2e", label: "1S2E, two envelope", sub: "Above NRs 20 million" },
          ]}
        />
        <p className="mt-3 text-xs text-slate-500">
          {s.sbd === "nq" && "One envelope: Letter of Bid, POA, declaration, ELI and LIT-1 forms."}
          {s.sbd === "2e" && "Envelope 1 (technical): all qualification forms. Envelope 2 (price): Letter of Price Bid."}
        </p>
      </Card>
      <Card title="Tender details" sub="Employer, IFB and contract" icon={FileText}>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field className="sm:col-span-2" label="Procuring entity" value={s.entity} onChange={(v) => s.set({ entity: v })} placeholder="Infrastructure Development Office, Kaski" />
          <Field className="sm:col-span-2" label="Entity address" value={s.entityAddress} onChange={(v) => s.set({ entityAddress: v })} placeholder="Gandaki Province, Pokhara, Kaski" />
          <Field label="IFB / tender number" value={s.ifbNo} onChange={(v) => s.set({ ifbNo: v })} placeholder="3370139024/NCB/W/MY/01/2083-084" />
          <Field label="Bid date" type="date" value={s.bidDate} onChange={(v) => s.set({ bidDate: v })} hint="Printed on every form" />
          <Field className="sm:col-span-2" label="Contract name" value={s.contractName} onChange={(v) => s.set({ contractName: v })} placeholder="Upgrading of Kaure Jyamdu Tangting Road" />
          <Field label="Bid validity (days)" value={s.validityDays} onChange={(v) => s.set({ validityDays: v })} hint="See the BDS" />
        </div>
      </Card>
    </div>
  );
}

function Pick({ label, hint, options, value, onChange, placeholder }: { label: string; hint: string; options: { label: string; value: string }[]; value: string; onChange: (v: string) => void; placeholder: string }) {
  return (
    <div className="block">
      <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</span>
      <select value="" onChange={(e) => e.target.value && onChange(e.target.value)} className="mb-2 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm">
        <option value="">{options.length ? `Select partner ${label.replace("JV ", "").toLowerCase()}` : "No partner details yet"}</option>
        {options.map((o, k) => <option key={k} value={o.value}>{o.label}</option>)}
      </select>
      <input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm" />
      <span className="mt-1 block text-xs text-slate-500">{hint}</span>
    </div>
  );
}

function JvDetail() {
  const s = useBid();
  const auto = s.firms.map((f) => f.name.trim() || "—").join(" – ") + " JV";
  const pkg = buildPackage(s);
  const all = pkg.flatMap((e) => e.docs);
  const chosen = s.jvStampDocs ?? [];
  const from = (pick: (f: (typeof s.firms)[number]) => string) =>
    s.firms.map((f, k) => ({ f, k })).filter(({ f }) => pick(f).trim()).map(({ f, k }) => ({ label: `${f.name || `Partner ${k + 1}`}: ${pick(f)}`, value: pick(f) }));
  return (
    <Card title="JV detail" sub="Name, contact and who signs for the joint venture" icon={Handshake} doc={["jv-agreement", "jv-poa", "eli1"]}>
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <Field label="JV name" value={s.jvName} onChange={(v) => s.set({ jvName: v })} placeholder={auto} />
          {s.jvName !== auto && (
            <button type="button" onClick={() => s.set({ jvName: auto })} className="mt-1 text-xs font-medium text-gov-navy underline underline-offset-2 hover:text-blue-900">Use {auto}</button>
          )}
          <span className="mt-1 block text-xs text-slate-500">Auto-suggested from the partner names.</span>
        </div>
        <Pick label="JV address" options={from((f) => f.address)} value={s.jvAddress ?? ""} onChange={(v) => s.set({ jvAddress: v })} placeholder="JV address" hint="Select a partner address or type manually." />
        <Pick label="JV phone" options={from((f) => f.phone)} value={s.jvPhone ?? ""} onChange={(v) => s.set({ jvPhone: v })} placeholder="JV phone" hint="Select a partner phone number or type manually." />
        <Pick label="JV email" options={from((f) => f.email)} value={s.jvEmail ?? ""} onChange={(v) => s.set({ jvEmail: v })} placeholder="JV email" hint="Select a partner email address or type manually." />
        <label className="block sm:col-span-2">
          <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">POA holder (JV)</span>
          <select value={s.jvRep ?? 0} onChange={(e) => s.set({ jvRep: Number(e.target.value) })} className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm">
            {s.firms.map((f, k) => (
              <option key={k} value={k}>{f.signatory || "(POA holder not set)"} — {k === 0 ? "Lead Partner" : `Partner ${k + 1}`}</option>
            ))}
          </select>
          <span className="mt-1 block text-xs text-slate-500">Select any one POA holder from the JV partners. Designation: JV Representative. Signs the Letter of Bid and JV documents.</span>
        </label>
      </div>

      <div className="mt-5 border-t border-slate-200 pt-4">
        <div className="mb-1 flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">Show every partner&apos;s stamp on these files</span>
          <span className="flex gap-3 text-xs font-medium">
            <button type="button" onClick={() => s.set({ jvStampDocs: all.map((d) => d.id) })} className="text-gov-navy hover:underline">Select all</button>
            <button type="button" onClick={() => s.set({ jvStampDocs: [] })} className="text-slate-500 hover:text-red-600">Clear</button>
          </span>
        </div>
        <p className="mb-2 text-xs text-slate-500">Tick a file and the stamps of all partners print side by side on its signing lines. Upload each partner&apos;s stamp in their own card above. Files left unticked show only the signing partner&apos;s stamp.</p>
        <div className="max-h-64 space-y-3 overflow-y-auto rounded-lg border border-slate-200 bg-slate-50 p-3">
          {pkg.map((e) => (
            <div key={e.id}>
              <p className="mb-1 text-[11px] font-bold uppercase text-slate-400">{e.title}</p>
              <div className="grid gap-1 sm:grid-cols-2">
                {e.docs.map((d) => (
                  <label key={d.id} className="flex items-center gap-2 text-xs text-slate-700">
                    <input
                      type="checkbox"
                      className="size-3.5 accent-gov-navy"
                      checked={chosen.includes(d.id)}
                      onChange={() => s.set({ jvStampDocs: chosen.includes(d.id) ? chosen.filter((x) => x !== d.id) : [...chosen, d.id] })}
                    />
                    <span className="truncate" title={d.title}>{d.title}</span>
                  </label>
                ))}
              </div>
            </div>
          ))}
        </div>
        {s.firms.some((f) => !f.stamp) && <p className="mt-2 text-xs text-amber-700">Some partners have no stamp uploaded yet. Only uploaded stamps are printed.</p>}
      </div>
    </Card>
  );
}

function SigSize({ value = 100, onChange }: { value?: number; onChange: (v: number) => void }) {
  return (
    <label className="block space-y-2 text-xs font-medium text-slate-600">
      <span className="block">Signature size {value}%</span>
      <input type="range" min={40} max={200} step={5} value={value} onChange={(e) => onChange(Number(e.target.value))} className="w-full accent-blue-900" />
      <button type="button" onClick={() => onChange(100)} className="text-blue-900 hover:underline">Reset</button>
    </label>
  );
}

export function StepBidder() {
  const s = useBid();
  return (
    <div className="space-y-4">
      <Card title="Who is bidding?" sub="Single firm or joint venture (ITB 4.1)" icon={Handshake} doc={["jv-agreement", "eli1"]}>
        <Segmented
          value={s.bidderType}
          onChange={s.setBidderType}
          options={[
            { v: "single", label: "Single firm" },
            { v: "jv", label: "Joint venture", sub: "Up to 3 partners, lead partner first" },
          ]}
        />
      </Card>
      {s.firms.map((f, i) => (
        <Card
          key={i}
          icon={Building2}
          doc={[`poa-${i}`]}
          sub={f.name || "Company, signatory and signature"}
          title={s.bidderType === "jv" ? (i === 0 ? "Lead partner" : `Partner ${i + 1}`) : "Firm details"}
          action={
            s.bidderType === "jv" && s.firms.length > 2 ? (
              <button onClick={() => s.removeFirm(i)} className="text-slate-400 hover:text-red-600" aria-label="Remove partner">
                <Trash2 size={16} />
              </button>
            ) : null
          }
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <Field className="sm:col-span-2" label="Firm name" value={f.name} onChange={(v) => s.setFirm(i, { name: v })} />
            <Field className="sm:col-span-2" label="Address" value={f.address} onChange={(v) => s.setFirm(i, { address: v })} />
            <Field label="Registration no." value={f.regNo} onChange={(v) => s.setFirm(i, { regNo: v })} />
            <Field label="PAN / VAT" value={f.pan} onChange={(v) => s.setFirm(i, { pan: v })} />
            <Field label="Phone" value={f.phone} onChange={(v) => s.setFirm(i, { phone: v })} />
            <Field label="Email" type="email" value={f.email} onChange={(v) => s.setFirm(i, { email: v })} />
            <Field label="Year of constitution" value={f.yearOfConstitution} onChange={(v) => s.setFirm(i, { yearOfConstitution: v })} />
            <Field label="Employer SSF no." value={f.ssfNo} onChange={(v) => s.setFirm(i, { ssfNo: v })} />
            <Field label="Signatory name" value={f.signatory} onChange={(v) => s.setFirm(i, { signatory: v })} />
            <Field label="Designation" value={f.designation} onChange={(v) => s.setFirm(i, { designation: v })} placeholder="Managing Director" />
            {s.bidderType === "jv" && (
              <Field label="Share in JV (%)" value={f.sharePercent} onChange={(v) => s.setFirm(i, { sharePercent: v })} />
            )}
            <div className="sm:col-span-2">
              <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">Signature of {f.signatory || "signatory"}</span>
              <div className="flex items-start gap-3">
                <div className="min-w-0 flex-1"><SignaturePad value={f.signature} onChange={(v) => s.setFirm(i, { signature: v })} /></div>
                {f.signature && <div className="w-32 shrink-0 pt-2"><SigSize value={f.sigScale} onChange={(v) => s.setFirm(i, { sigScale: v })} /></div>}
              </div>
              <span className="mt-1 block text-xs text-slate-500">Printed on every signing line for this firm. Stays in this browser.</span>
            </div>
            <div className="sm:col-span-2">
              <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">Company stamp of {f.name || "firm"}</span>
              <StampUpload value={f.stamp} onChange={(v) => s.setFirm(i, { stamp: v })} scale={f.stampScale} onScale={(v) => s.setFirm(i, { stampScale: v })} />
              {s.bidderType !== "jv" && (
                <>
              {(f.stamps ?? []).map((m, n) => {
                const upd = (p: Partial<typeof m>) => s.setFirm(i, { stamps: (f.stamps ?? []).map((x) => (x.id === m.id ? { ...x, ...p } : x)) });
                return (
                  <div key={m.id} className="mt-3 border-t border-slate-200 pt-3">
                    <div className="mb-1 flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-500">Stamp {n + 2}</span>
                      {!m.src && <button type="button" onClick={() => s.setFirm(i, { stamps: (f.stamps ?? []).filter((x) => x.id !== m.id) })} className="text-slate-500 hover:text-red-600">Cancel</button>}
                    </div>
                    <StampUpload value={m.src} onChange={(v) => (v ? upd({ src: v }) : s.setFirm(i, { stamps: (f.stamps ?? []).filter((x) => x.id !== m.id) }))} scale={m.scale} onScale={(v) => upd({ scale: v })} />
                  </div>
                );
              })}
              <button type="button" onClick={() => s.setFirm(i, { stamps: [...(f.stamps ?? []), { id: crypto.randomUUID(), src: "" }] })} className="mt-3 flex items-center gap-1 text-xs font-medium text-blue-900 hover:underline"><Plus size={12} /> Add another stamp</button>
                </>
              )}
            </div>
            <div className="sm:col-span-2">
              <div className="mb-1 flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">Board members (sign the Power of Attorney, three per row)</span>
                <button type="button" onClick={() => s.setFirm(i, { board: [...(f.board ?? []), emptyBoard()] })} className="flex items-center gap-1 text-xs font-medium text-gov-navy hover:underline"><Plus size={12} /> Add member</button>
              </div>
              {(f.board ?? []).length === 0 && <p className="text-xs text-slate-500">None added. Only the signatory signs.</p>}
              <div className="space-y-3">
                {(f.board ?? []).map((m) => {
                  const um = (p: Partial<typeof m>) => s.setFirm(i, { board: (f.board ?? []).map((x) => (x.id === m.id ? { ...x, ...p } : x)) });
                  return (
                    <div key={m.id} className="grid gap-3 rounded-xl bg-slate-50 p-3 sm:grid-cols-2">
                      <Field label="Name" value={m.name} onChange={(v) => um({ name: v })} />
                      <Field label="Designation" value={m.designation} onChange={(v) => um({ designation: v })} />
                      <div className="flex items-start gap-3 sm:col-span-2"><div className="min-w-0 flex-1"><SignaturePad value={m.signature} onChange={(v) => um({ signature: v })} /></div>{m.signature && <div className="w-32 shrink-0 pt-2"><SigSize value={m.sigScale} onChange={(v) => um({ sigScale: v })} /></div>}</div>
                      <button type="button" onClick={() => s.setFirm(i, { board: (f.board ?? []).filter((x) => x.id !== m.id) })} className="flex items-center gap-1 text-xs text-slate-500 hover:text-red-600 sm:col-span-2"><Trash2 size={13} /> Remove member</button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </Card>
      ))}
      {s.bidderType === "jv" && s.firms.length < 4 && (
        <button onClick={s.addFirm} className="flex items-center gap-2 rounded-lg border border-dashed border-slate-400 px-4 py-2 text-sm font-medium text-slate-700 hover:border-gov-navy hover:text-blue-900">
          <Plus size={16} /> Add partner
        </button>
      )}
      {s.bidderType === "jv" && <JvDetail />}
    </div>
  );
}

export function StepPrice() {
  const s = useBid();
  return (
    <div className="space-y-4">
      <Card title={s.method === "1S2E" ? "Price bid (Envelope 2)" : "Bid price"} sub="Letter of Price Bid" icon={Coins} doc={["lopb", "lob"]}>
        <Segmented
          value={s.priceMode}
          onChange={(v) => s.set({ priceMode: v })}
          options={[
            { v: "boq", label: "As per BOQ", sub: "Price comes from the Bill of Quantities" },
            { v: "amount", label: "Write the amount", sub: "Figures and words on the letter" },
          ]}
        />
        {s.priceMode === "amount" && (
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Field label="Total price (NRs., figures)" value={s.priceFigures} onChange={(v) => s.set({ priceFigures: v })} />
            <Field label="Total price (words)" value={s.priceWords} onChange={(v) => s.set({ priceWords: v })} />
          </div>
        )}
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Field label="Discount and method" value={s.discount} onChange={(v) => s.set({ discount: v })} placeholder="Leave empty for none" />
          <Field label="Commissions, gratuities, fees" value={s.commissions} onChange={(v) => s.set({ commissions: v })} />
        </div>
      </Card>
      <Card title="Price adjustment" sub="Table of Price Adjustment Data (GCC 53.1)" icon={Coins} doc={["adj"]}>
        <label className="mb-3 flex items-center gap-3 text-sm text-slate-700">
          <input type="checkbox" checked={s.adjustEnabled} onChange={(e) => s.set({ adjustEnabled: e.target.checked })} className="size-4 accent-gov-navy" />
          Price adjustment applies to this tender
        </label>
        {s.adjustEnabled && (
          <div className="space-y-3">
            {s.adjust.map((r, k) => (
              <div key={r.code} className="grid gap-2 rounded-xl bg-slate-50 p-3 sm:grid-cols-3">
                <p className="text-xs font-semibold text-slate-800 sm:col-span-3">{r.desc}</p>
                <Field label="Base value and date" value={r.base} onChange={(v) => s.edit((st) => ({ adjust: st.adjust.map((x, n) => (n === k ? { ...x, base: v } : x)) }))} />
                <Field label="Employer range" value={r.range} onChange={(v) => s.edit((st) => ({ adjust: st.adjust.map((x, n) => (n === k ? { ...x, range: v } : x)) }))} placeholder="0.25 - 0.35" />
                <Field label="Your weighting" value={r.weight} onChange={(v) => s.edit((st) => ({ adjust: st.adjust.map((x, n) => (n === k ? { ...x, weight: v } : x)) }))} />
              </div>
            ))}
            <div className="rounded-xl bg-slate-50 p-3">
              <div className="mb-2 flex items-center justify-between">
                <p className="text-xs font-semibold text-slate-800">Construction materials (GCC 53.6)</p>
                <button type="button" onClick={() => s.edit((st) => ({ adjustMaterials: [...(st.adjustMaterials ?? []), emptyAdjMat()] }))} className="flex items-center gap-1 text-xs font-medium text-gov-navy hover:underline"><Plus size={12} /> Add</button>
              </div>
              {(s.adjustMaterials ?? []).map((m) => {
                const um = (p: Partial<typeof m>) => s.edit((st) => ({ adjustMaterials: (st.adjustMaterials ?? []).map((x) => (x.id === m.id ? { ...x, ...p } : x)) }));
                return (
                  <div key={m.id} className="mb-2 grid grid-cols-[1.4fr_.5fr_.7fr_1fr_auto] gap-2">
                    <input placeholder="Material" value={m.material} onChange={(e) => um({ material: e.target.value })} className="rounded-lg border border-slate-300 px-2 py-1.5 text-sm" />
                    <input placeholder="Unit" value={m.unit} onChange={(e) => um({ unit: e.target.value })} className="rounded-lg border border-slate-300 px-2 py-1.5 text-sm" />
                    <input placeholder="Base price" value={m.base} onChange={(e) => um({ base: e.target.value })} className="rounded-lg border border-slate-300 px-2 py-1.5 text-sm" />
                    <input placeholder="Source (factory)" value={m.source} onChange={(e) => um({ source: e.target.value })} className="rounded-lg border border-slate-300 px-2 py-1.5 text-sm" />
                    <button type="button" onClick={() => s.edit((st) => ({ adjustMaterials: (st.adjustMaterials ?? []).filter((x) => x.id !== m.id) }))} className="text-slate-400 hover:text-red-600" aria-label="Remove"><Trash2 size={14} /></button>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </Card>
      <Card title="Eligibility" sub="ITB 4.5" icon={UserRound} doc={["lotb", "lob"]}>
        <label className="flex items-center gap-3 text-sm text-slate-700">
          <input type="checkbox" checked={s.govOwned} onChange={(e) => s.set({ govOwned: e.target.checked })} className="size-4 accent-gov-navy" />
          Bidder is a government owned entity (ITB 4.5)
        </label>
      </Card>
    </div>
  );
}
