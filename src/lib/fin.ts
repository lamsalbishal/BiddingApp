import { Firm } from "./types";

export const num = (v: string | undefined) => {
  const n = parseFloat((v ?? "").replace(/,/g, ""));
  return Number.isFinite(n) ? n : 0;
};

export const money = (n: number, d = 2) =>
  n ? n.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d }) : "";

export const netWorth = (y: { totalAssets: string; totalLiabilities: string }) =>
  num(y.totalAssets) - num(y.totalLiabilities);

export const workingCapital = (f: Firm) => {
  const y = f.finYears[0];
  return y ? num(y.currentAssets) - num(y.currentLiabilities) : 0;
};

export const indexed = (r: { amount: string; index: string }) => num(r.amount) * (num(r.index) || 1);

/** Average of the best three indexed annual turnovers, in NRs. */
export function avgTurnover(f: Firm) {
  const top = f.turnover.map(indexed).filter((x) => x > 0).sort((a, b) => b - a).slice(0, 3);
  return top.length ? top.reduce((a, b) => a + b, 0) / top.length : 0;
}

/** B = sum of (outstanding x share / months left) x 12, months left at least 12. Result in NRs million. */
export function commitmentsB(f: Firm) {
  return f.commitments.reduce((sum, c) => {
    const e = num(c.outstanding);
    const share = (num(c.sharePct) || 100) / 100;
    const m = Math.max(num(c.monthsLeft) || 12, 12);
    return sum + ((e * share) / m) * 12;
  }, 0);
}

/** Bid capacity = 5A - B, in NRs million. */
export const bidCapacity = (f: Firm) => 5 * (avgTurnover(f) / 1e6) - commitmentsB(f);
