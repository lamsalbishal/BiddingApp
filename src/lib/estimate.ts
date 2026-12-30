export type ResType = "Labour" | "Material" | "Equipment" | "Other";
export const RES_TYPES: ResType[] = ["Labour", "Material", "Equipment", "Other"];
export const AGENCIES = ["DOR", "DUDBC", "DWRI", "DWSSM", "Trail Bridge", "Other"];

export interface Rate { id: string; category: string; item: string; unit: string; rate: string; note: string }
export interface NormRes { id: string; type: ResType; name: string; unit: string; qty: string }
export interface Norm { id: string; agency: string; code: string; description: string; unit: string; basisQty: string; resources: NormRes[] }
export interface BoqItem { id: string; code: string; description: string; unit: string; qty: string; rate: string }

export interface Workspace {
  v: 2;
  district: string;
  margin: string; // contractor profit and overhead, percent
  vat: string;
  rates: Record<string, Rate[]>;
  norms: Norm[];
  boq: BoqItem[];
}

export const emptyWorkspace = (): Workspace => ({ v: 2, district: "Kaski", margin: "15", vat: "13", rates: {}, norms: [], boq: [] });

/** Older saves held only the rates book. */
export function toWorkspace(d: unknown): Workspace {
  const base = emptyWorkspace();
  if (!d || typeof d !== "object") return base;
  const o = d as Partial<Workspace>;
  if (o.v === 2) return { ...base, ...o };
  return { ...base, rates: d as Workspace["rates"] };
}

export const uid = () => crypto.randomUUID();
export const num = (v: string | undefined) => {
  const n = parseFloat((v ?? "").replace(/,/g, ""));
  return Number.isFinite(n) ? n : 0;
};
export const fmt = (n: number, d = 2) => n.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });

export interface Line extends NormRes { rate: number; amount: number; missing: boolean }

export function analyse(norm: Norm, rates: Rate[], margin: string) {
  const lines: Line[] = norm.resources.map((r) => {
    const hit = rates.find((x) => x.item.trim().toLowerCase() === r.name.trim().toLowerCase() && num(x.rate) > 0);
    const rate = hit ? num(hit.rate) : 0;
    return { ...r, rate, amount: num(r.qty) * rate, missing: !hit };
  });
  const direct = lines.reduce((a, l) => a + l.amount, 0);
  const withMargin = direct * (1 + num(margin) / 100);
  const basis = num(norm.basisQty) || 1;
  return { lines, direct, margin: direct * (num(margin) / 100), total: withMargin, unitRate: withMargin / basis, basis };
}

export function boqTotals(items: BoqItem[], vatPct: string) {
  const sub = items.reduce((a, i) => a + num(i.qty) * num(i.rate), 0);
  const vat = sub * (num(vatPct) / 100);
  return { sub, vat, total: sub + vat };
}

const ONES = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"];
const TENS = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];
const below100 = (n: number) => (n < 20 ? ONES[n] : TENS[Math.floor(n / 10)] + (n % 10 ? " " + ONES[n % 10] : ""));
const below1000 = (n: number) => (n >= 100 ? ONES[Math.floor(n / 100)] + " Hundred" + (n % 100 ? " " + below100(n % 100) : "") : below100(n));

/** Amount in words using Nepali/Indian grouping (crore, lakh). */
export function rupeesInWords(amount: number) {
  const total = Math.round(amount * 100);
  let rupees = Math.floor(total / 100);
  const paisa = total % 100;
  if (rupees === 0 && paisa === 0) return "";
  const parts: string[] = [];
  for (const [div, name] of [[10000000, "Crore"], [100000, "Lakh"], [1000, "Thousand"]] as const) {
    const q = Math.floor(rupees / div);
    if (q) parts.push(`${q >= 100 ? below1000(q) : below100(q)} ${name}`);
    rupees %= div;
  }
  if (rupees) parts.push(below1000(rupees));
  let s = `Rupees ${parts.join(" ") || "Zero"}`;
  if (paisa) s += ` and ${below100(paisa)} Paisa`;
  return s + " only";
}

// ---------- CSV ----------
export function parseCsvRows(text: string): string[][] {
  const rows: string[][] = [];
  let cur = "", row: string[] = [], q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"' && text[i + 1] === '"') { cur += '"'; i++; } else if (c === '"') q = false; else cur += c; }
    else if (c === '"') q = true;
    else if (c === ",") { row.push(cur); cur = ""; }
    else if (c === "\n" || c === "\r") { if (c === "\r" && text[i + 1] === "\n") i++; row.push(cur); rows.push(row); row = []; cur = ""; }
    else cur += c;
  }
  if (cur || row.length) { row.push(cur); rows.push(row); }
  return rows.filter((r) => r.some((x) => x.trim()));
}

const esc = (v: string) => `"${v.replace(/"/g, '""')}"`;
export const toCsv = (rows: string[][]) => rows.map((r) => r.map(esc).join(",")).join("\n");

const colIdx = (h: string[]) => (...names: string[]) => h.findIndex((x) => names.includes(x.trim().toLowerCase().replace(/[ _]/g, "")));

export function parseRates(text: string): Rate[] {
  const [h, ...body] = parseCsvRows(text);
  if (!h) return [];
  const c = colIdx(h);
  const [ci, ii, ui, ri, ni] = [c("category"), c("item"), c("unit"), c("rate"), c("note")];
  return body
    .map((r) => ({ id: uid(), category: (ci >= 0 && r[ci]) || "Material", item: ii >= 0 ? r[ii] ?? "" : r[0] ?? "", unit: ui >= 0 ? r[ui] ?? "" : "", rate: ri >= 0 ? r[ri] ?? "" : "", note: ni >= 0 ? r[ni] ?? "" : "" }))
    .filter((r) => r.item.trim());
}

export const ratesCsv = (rows: Rate[]) => toCsv([["category", "item", "unit", "rate", "note"], ...rows.map((r) => [r.category, r.item, r.unit, r.rate, r.note])]);

export function parseNorms(text: string): Norm[] {
  const [h, ...body] = parseCsvRows(text);
  if (!h) return [];
  const c = colIdx(h);
  const [ag, cd, ds, un, bq, rt, rn, ru, rq] = [c("agency"), c("code"), c("description"), c("unit"), c("basisqty", "basisquantity"), c("restype", "resourcetype", "type"), c("resname", "resourcename", "resource"), c("resunit"), c("resqty", "coefficient", "qty")];
  const map = new Map<string, Norm>();
  for (const r of body) {
    const g = (i: number) => (i >= 0 ? (r[i] ?? "").trim() : "");
    const key = `${g(ag)}|${g(cd)}|${g(ds)}`;
    if (!g(ds) && !g(cd)) continue;
    let n = map.get(key);
    if (!n) {
      n = { id: uid(), agency: g(ag) || "Other", code: g(cd), description: g(ds), unit: g(un), basisQty: g(bq) || "1", resources: [] };
      map.set(key, n);
    }
    if (g(rn)) {
      const t = RES_TYPES.find((x) => x.toLowerCase() === g(rt).toLowerCase()) ?? "Material";
      n.resources.push({ id: uid(), type: t, name: g(rn), unit: g(ru), qty: g(rq) });
    }
  }
  return [...map.values()];
}

export const normsCsv = (norms: Norm[]) =>
  toCsv([
    ["agency", "code", "description", "unit", "basis_qty", "res_type", "res_name", "res_unit", "res_qty"],
    ...norms.flatMap((n) =>
      (n.resources.length ? n.resources : [null]).map((r) => [n.agency, n.code, n.description, n.unit, n.basisQty, r?.type ?? "", r?.name ?? "", r?.unit ?? "", r?.qty ?? ""]),
    ),
  ]);

export function download(name: string, text: string, type = "text/csv") {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([text], { type }));
  a.download = name;
  a.click();
}
