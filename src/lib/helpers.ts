import { BidState } from "./types";

export const bidderName = (s: BidState) =>
  s.bidderType === "jv"
    ? s.jvName.trim() || s.firms.map((f) => f.name.trim() || "—").join(" – ") + " JV"
    : s.firms[0]?.name.trim() || "";

export const bidderAddress = (s: BidState) =>
  s.bidderType === "jv" ? s.jvAddress?.trim() || s.firms[0]?.address || "" : s.firms[0]?.address || "";

export const bidderPhone = (s: BidState) => (s.bidderType === "jv" ? s.jvPhone?.trim() || s.firms[0]?.phone || "" : s.firms[0]?.phone || "");
export const bidderEmail = (s: BidState) => (s.bidderType === "jv" ? s.jvEmail?.trim() || s.firms[0]?.email || "" : s.firms[0]?.email || "");
/** the firm whose signatory signs the bid: the chosen POA holder in a JV, otherwise the only firm */
export const repFirm = (s: BidState) => (s.bidderType === "jv" ? s.firms[s.jvRep ?? 0] ?? s.firms[0] : s.firms[0]);

export const lead = (s: BidState) => s.firms[0];

export const fmtDate = (iso: string) => {
  if (!iso) return "";
  const d = new Date(iso + "T00:00:00");
  return isNaN(d.getTime())
    ? iso
    : d.toLocaleDateString("en-GB", { day: "2-digit", month: "long", year: "numeric" });
};

export const works = (s: BidState) => s.contractName.trim();

export interface DocDef {
  id: string;
  title: string;
}
export interface EnvelopeDef {
  id: string;
  title: string;
  subtitle: string;
  docs: DocDef[];
  attach: { id: string; label: string; note?: string }[];
}

export const SBD_INFO: Record<BidState["sbd"], { label: string; sub: string }> = {
  nq: { label: "NCB single envelope, no qualification", sub: "1S1E for works up to NRs 20 million" },
  q: { label: "NCB single envelope, with qualification", sub: "1S1E for works up to NRs 20 million" },
  "2e": { label: "NCB two envelope", sub: "1S2E for works above NRs 20 million" },
};

export function buildPackage(s: BidState): EnvelopeDef[] {
  const jv = s.bidderType === "jv";
  const n = jv ? Math.min(s.firms.length, 4) : 1;
  const idx = Array.from({ length: n }, (_, i) => i);
  const per = (id: string, title: string) => idx.map((i) => ({ id: `${id}-${i}`, title: `${title}${jv ? ` (Partner ${i + 1})` : ""}` }));
  const full = s.sbd !== "nq"; // forms for qualification (financial, litigation, experience)
  const two = s.sbd === "2e";

  const poaDocs: DocDef[] = jv
    ? [
        { id: "jv-agreement", title: "JV Agreement" },
        { id: "jv-poa", title: "JV Power of Attorney" },
        ...idx.flatMap((i) => [
          { id: `poa-${i}`, title: `Power of Attorney: Partner ${i + 1}` },
          { id: `decl-${i}`, title: `Declaration: Partner ${i + 1}` },
        ]),
      ]
    : [
        { id: "poa-0", title: "Power of Attorney" },
        { id: "decl-0", title: "Declaration by the Bidder" },
      ];

  const eli: DocDef[] = [
    { id: "eli1", title: "Form ELI-1: Bidder's Information Sheet" },
    ...(jv ? [{ id: "eli2", title: "Form ELI-2: JV Information Sheet" }] : []),
    ...per("eli3", "Form ELI-3: Bidder's Running Contracts"),
  ];

  const proposal: DocDef[] = s.sbd === "nq" ? [] : [
    { id: "mobil", title: "Mobilization Schedule" },
    { id: "siteorg", title: "Site Organisation Chart" },
    { id: "method", title: "Method Statement" },
    ...(two || s.sbd === "q" ? [{ id: "per1", title: "Form PER-1: Proposed Personnel" }, ...s.personnel.map((p, i) => ({ id: `per2-${i}`, title: `Form PER-2: ${p.name || `Person ${i + 1}`}` }))] : []),
    ...(two ? (s.equipment.length ? s.equipment.map((e, i) => ({ id: `equ-${i}`, title: `Form EQU: ${e.type || `Item ${i + 1}`}` })) : [{ id: "equ", title: "Form EQU: Equipment" }]) : []),
  ];

  const litigation: DocDef[] = per("lit1", "Form LIT-1: Pending Litigation");
  const qualification: DocDef[] = full
    ? [
        ...litigation,
        ...per("fin1", "Form FIN-1: Financial Situation"),
        ...per("fin2", "Form FIN-2: Average Annual Turnover"),
        ...per("fin3", "Form FIN-3: Financial Resources"),
        { id: "fin4", title: "Form FIN-4: Bid Capacity" },
        ...per("fin5", "Form FIN-5: Current Commitments"),
        ...per("exp1", "Form EXP-1: General Experience"),
        ...idx.flatMap((i) => s.firms[i].similar.flatMap((c, k) => [
          { id: `exp2a-${i}-${k}`, title: `Form EXP-2(a): Contract ${k + 1}${jv ? ` (Partner ${i + 1})` : ""}` },
          { id: `exp2b-${i}-${k}`, title: `Form EXP-2(b): Contract ${k + 1}${jv ? ` (Partner ${i + 1})` : ""}` },
        ])),
      ]
    : [];

  const adj: DocDef[] = s.adjustEnabled ? [{ id: "adj", title: "Table of Price Adjustment Data" }] : [];

  const regDocs = [
    { id: "a-reg", label: "Firm or company registration certificate" },
    { id: "a-pan", label: "VAT and PAN registration certificate" },
    { id: "a-lic", label: "Business registration licence" },
    { id: "a-tax", label: "Tax clearance certificate or return evidence" },
    { id: "a-ssf", label: "SSF enrollment" },
  ];

  if (!two) {
    return [
      {
        id: "env-1",
        title: "Single Envelope",
        subtitle: s.sbd === "q" ? "NCB 1S1E with qualification" : "NCB 1S1E without qualification",
        docs: [{ id: "lob", title: "Letter of Bid" }, ...adj, ...poaDocs, ...proposal, ...eli, ...(full ? qualification : litigation)],
        attach: [
          { id: "a-boq", label: "Priced Bill of Quantities (BOQ)" },
          { id: "a-sec", label: "Original bid security from the bank" },
          ...regDocs,
          ...(full ? [{ id: "a-fs", label: "Audited financial statements (last 3 years)" }] : []),
        ],
      },
    ];
  }
  return [
    {
      id: "env-1",
      title: "Envelope 1: Technical Bid",
      subtitle: "Must carry no price information (ITB 11.5)",
      docs: [{ id: "lotb", title: "Letter of Technical Bid" }, ...poaDocs, ...proposal, ...eli, ...qualification],
      attach: [
        { id: "a-sec", label: "Original bid security from the bank" },
        ...regDocs,
        { id: "a-fs", label: "Audited financial statements (last 3 years)" },
      ],
    },
    {
      id: "env-2",
      title: "Envelope 2: Price Bid",
      subtitle: "Opened only for technically responsive bidders",
      docs: [{ id: "lopb", title: "Letter of Price Bid" }, ...adj],
      attach: [{ id: "b-boq", label: "Completed Bill of Quantities (BOQ)" }],
    },
  ];
}

export function missing(s: BidState): string[] {
  const m: string[] = [];
  if (!s.entity.trim()) m.push("Procuring entity");
  if (!s.ifbNo.trim()) m.push("IFB number");
  if (!s.contractName.trim()) m.push("Contract name");
  s.firms.forEach((f, i) => {
    const p = s.bidderType === "jv" ? `Partner ${i + 1}: ` : "";
    if (!f.name.trim()) m.push(p + "firm name");
    if (!f.signatory.trim()) m.push(p + "signatory name");
  });
  if (s.sbd !== "nq" && s.priceMode === "amount" && !s.priceFigures.trim()) m.push("Bid price");
  return m;
}
