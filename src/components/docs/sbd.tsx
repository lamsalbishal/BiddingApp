import { BidState } from "@/lib/types";
import { money, num } from "@/lib/fin";
import { bidderName, fmtDate, lead } from "@/lib/helpers";
import { Letterhead } from "./documents";
import { Blank, H, Page, SigLine } from "./ui";

type P = { s: BidState };
type F = P & { i: number };

const th = "border border-black bg-slate-100 p-1.5 text-left font-bold";
const td = "border border-black p-1.5 align-top";
const lh = (s: BidState) => <Letterhead f={{ ...lead(s), name: bidderName(s) }} />;
const flh = (s: BidState, i: number) => <Letterhead f={s.firms[i]} />;

const Sig = ({ s, i = 0 }: { s: BidState; i?: number }) => {
  const f = s.firms[i];
  return (
    <div className="mt-8 w-64">
      <SigLine sig={f.signature} h="h-14" />
      <p className="font-semibold">{f.signatory}</p>
      <p>({f.designation})</p>
    </div>
  );
};

export function Per1({ s }: P) {
  const rows = s.personnel.length ? s.personnel : Array.from({ length: 5 }, () => null);
  return (
    <Page letterhead={lh(s)}>
      <p className="mb-3 text-right">{fmtDate(s.bidDate)}</p>
      <H>Form PER-1: Proposed Personnel</H>
      <p className="mb-3 text-justify">Bidders should provide the names of suitably qualified personnel to meet the specified requirements for each of the positions listed in Section VI (Works Requirements). The data on their experience should be supplied using the Form PER-2 below for each candidate.</p>
      <table className="w-full border-collapse text-[12px]">
        <thead><tr>{["No.", "Name", "Position*", "Academic qualification", "Total work experience [years]", "Experience in similar works [years]"].map((h) => <th key={h} className={th}>{h}</th>)}</tr></thead>
        <tbody>
          {rows.map((r, k) => (
            <tr key={k} className="h-9"><td className={td}>{k + 1}.</td><td className={td}>{r?.name}</td><td className={td}>{r?.position}</td><td className={td}>{r?.qualification}</td><td className={td}>{r?.totalExp}</td><td className={td}>{r?.similarExp}</td></tr>
          ))}
        </tbody>
      </table>
      <p className="mt-2 text-[11px]">* As listed in Section VI (Works Requirements).</p>
      <Sig s={s} />
    </Page>
  );
}

export function Per2({ s, i }: F) {
  const p = s.personnel[i];
  return (
    <Page letterhead={lh(s)}>
      <H>Form PER-2: Resume of Proposed Personnel</H>
      <p className="mb-3">The Bidder shall provide all the information requested below.</p>
      <table className="w-full border-collapse text-[12px]">
        <tbody>
          <tr><td className={td + " w-1/3 font-bold"}>Position*</td><td className={td}>{p.position}</td></tr>
          <tr><td className={td + " font-bold"} colSpan={2}>Personal information</td></tr>
          <tr><td className={td}>Name</td><td className={td}>{p.name}</td></tr>
          <tr><td className={td}>Date of birth</td><td className={td}>{p.dob}</td></tr>
          <tr><td className={td}>Professional qualifications</td><td className={td}>{p.qualification}</td></tr>
          <tr><td className={td + " font-bold"} colSpan={2}>Present employment</td></tr>
          <tr><td className={td}>Name of employer</td><td className={td}>{p.employer}</td></tr>
          <tr><td className={td}>Address of employer</td><td className={td}>{p.employerAddress}</td></tr>
          <tr><td className={td}>Telephone</td><td className={td}>{p.phone}</td></tr>
          <tr><td className={td}>E-mail</td><td className={td}>{p.email}</td></tr>
          <tr><td className={td}>Job title</td><td className={td}>{p.jobTitle}</td></tr>
          <tr><td className={td}>Years with present employer</td><td className={td}>{p.yearsWithEmployer}</td></tr>
        </tbody>
      </table>
      <p className="mb-1 mt-4 font-semibold">Summarize professional experience over the last twenty years in reverse chronological order. Indicate particular technical and managerial experience relevant to the project.</p>
      <div className="min-h-[70mm] whitespace-pre-line border border-black p-2">{p.history}</div>
      <p className="mt-2 text-[11px]">* As listed in Section VI (Works Requirements).</p>
      <Sig s={s} />
    </Page>
  );
}

export function Equ({ s }: P) {
  const rows = s.equipment.length ? s.equipment : Array.from({ length: 5 }, () => null);
  return (
    <Page letterhead={lh(s)}>
      <p className="mb-3 text-right">{fmtDate(s.bidDate)}</p>
      <H>Form EQU: Equipment</H>
      <p className="mb-3 text-justify">The Bidder shall provide adequate information to demonstrate clearly that it has the capability to meet the requirements for the key equipment listed in Section VI (Works Requirements).</p>
      <p className="mb-1 font-semibold">For the equipment under Bidder&apos;s ownership</p>
      <table className="w-full border-collapse text-[12px]">
        <thead><tr>{["No.", "Equipment type and characteristics", "Total nos. under Bidder's ownership", "Nos. engaged/proposed for ongoing/committed contracts", "Nos. proposed for this contract"].map((h) => <th key={h} className={th}>{h}</th>)}</tr></thead>
        <tbody>
          {rows.map((r, k) => (
            <tr key={k} className="h-9"><td className={td}>{k + 1}.</td><td className={td}>{r?.type}</td><td className={td}>{r?.owned}</td><td className={td}>{r?.engaged}</td><td className={td}>{r?.proposed}</td></tr>
          ))}
        </tbody>
      </table>
      <Sig s={s} />
    </Page>
  );
}

export function Exp1({ s, i }: F) {
  const f = s.firms[i];
  const rows = f.experience.length ? f.experience : Array.from({ length: 6 }, () => null);
  return (
    <Page letterhead={flh(s, i)}>
      <p className="mb-3 text-right">{fmtDate(s.bidDate)}</p>
      <H>Form EXP-1: General Construction Experience</H>
      <p className="mb-2 italic">Each Bidder or member of a JV must fill in this form.</p>
      <p className="mb-2">Bidder: <b>{f.name}</b></p>
      <table className="w-full border-collapse text-[12px]">
        <thead><tr>{["Starting month/year", "Ending month/year", "Years", "Contract identification, name and address of Employer, brief description of the works executed by the Bidder", "Role of Bidder"].map((h) => <th key={h} className={th}>{h}</th>)}</tr></thead>
        <tbody>
          {rows.map((r, k) => (
            <tr key={k} className="h-9"><td className={td}>{r?.from}</td><td className={td}>{r?.to}</td><td className={td}>{r?.year}</td><td className={td}>{r?.contract}</td><td className={td}>{r?.role}</td></tr>
          ))}
        </tbody>
      </table>
      <Sig s={s} i={i} />
    </Page>
  );
}

const roles = ["Contractor", "Management Contractor", "Subcontractor"];

export function Exp2({ s, i, k, kind }: F & { k: number; kind: "a" | "b" }) {
  const f = s.firms[i];
  const c = f.similar[k];
  const total = f.similar.length;
  return (
    <Page letterhead={flh(s, i)}>
      <H>{kind === "a" ? "Form EXP-2(a): Specific Construction Experience" : "Form EXP-2(b): Specific Construction Experience in Key Activities"}</H>
      <p className="mb-2 italic">Fill up one (1) form per contract.</p>
      <p className="mb-2">Bidder: <b>{f.name}</b>. Contract of similar size and nature, contract no. <b>{k + 1}</b> of <b>{total}</b>.</p>
      <table className="w-full border-collapse text-[12px]">
        <tbody>
          <tr><td className={td + " w-[40%]"}>Contract identification</td><td className={td}>{c.contractId}</td></tr>
          <tr><td className={td}>Award date</td><td className={td}>{c.awardDate}</td></tr>
          <tr><td className={td}>Completion date</td><td className={td}>{c.completionDate}</td></tr>
          <tr><td className={td}>Role in contract</td><td className={td}>{roles.map((r) => `${c.role === r ? "☑" : "☐"} ${r}`).join("   ")}</td></tr>
          <tr><td className={td}>Total contract amount</td><td className={td}>NRs. {money(num(c.amount)) || "………"}</td></tr>
          <tr><td className={td}>If partner in a JV or subcontractor, participation of total contract amount</td><td className={td}>Percent of total: {c.sharePct || "—"}%   Amount: {c.shareAmount || "—"}</td></tr>
          <tr><td className={td}>Employer&apos;s name, address, telephone/fax, e-mail</td><td className={td + " whitespace-pre-line"}>{c.employer}</td></tr>
          <tr>
            <td className={td}>{kind === "a" ? "Description of the similarity in accordance with Criteria 2.4.2(a) of Section III" : "Production rate(s) achieved for the key activity, in accordance with Criteria 2.4.2(a) of Section III"}</td>
            <td className={td + " min-h-[40mm] whitespace-pre-line"}>{kind === "a" ? c.similarity : c.production}</td>
          </tr>
        </tbody>
      </table>
      <Sig s={s} i={i} />
    </Page>
  );
}

export function PriceAdjust({ s }: P) {
  const tot = s.adjust.reduce((a, r) => a + num(r.weight), 0);
  return (
    <Page letterhead={lh(s)}>
      <H>Table of Price Adjustment Data</H>
      <p className="mb-3 italic">[To be used if Price Adjustment is applicable as per GCC 53.1]</p>
      <table className="w-full border-collapse text-[12px]">
        <thead><tr>{["Code", "Index description", "Source of index*", "Base value and date", "Employer's proposed weighting range (coefficient)", "Bidder's proposed weighting (coefficient)**"].map((h) => <th key={h} className={th}>{h}</th>)}</tr></thead>
        <tbody>
          {s.adjust.map((r) => (
            <tr key={r.code}><td className={td}>{r.code}</td><td className={td}>{r.desc}</td><td className={td + " text-[11px]"}>{r.source}</td><td className={td}>{r.base}</td><td className={td}>{r.range}</td><td className={td}>{r.weight}</td></tr>
          ))}
          <tr className="font-bold"><td className={td} colSpan={4}>Total</td><td className={td}>1.00</td><td className={td}>{tot ? tot.toFixed(2) : ""}</td></tr>
        </tbody>
      </table>
      <p className="mt-3 text-[11px]">* Public Entity shall choose the applicable index for each item. ** Bidder&apos;s proposed weightings should be within the range specified by the Employer in column 5.</p>
      <Sig s={s} />
    </Page>
  );
}

export function BidSecurity({ s }: P) {
  const amt = s.bidSecurityAmount ? `NRs. ${money(num(s.bidSecurityAmount))}` : "";
  return (
    <Page>
      <H>Bid Security: Bank Guarantee</H>
      <p className="mb-3 text-center italic">Bank&apos;s name and address of issuing branch or office (on letterhead of the Bank)</p>
      <p>Beneficiary: <b>{s.entity || "…………………"}</b>{s.entityAddress && <>, {s.entityAddress}</>}</p>
      <p className="mb-3">Date: <Blank w="w-40" /> &nbsp; Bid Security No.: <Blank w="w-48" /></p>
      <div className="space-y-2 text-justify text-[12px]">
        <p>We have been informed that <b>{bidderName(s) || "…………"}</b> (hereinafter called &ldquo;the Bidder&rdquo;) intends to submit its bid (hereinafter called &ldquo;the Bid&rdquo;) to you for the execution of <b>{s.contractName || "…………"}</b> under Invitation for Bids No. <b>{s.ifbNo || "…………"}</b> (&ldquo;the IFB&rdquo;).</p>
        <p>Furthermore, we understand that, according to your conditions, bids must be supported by a bid guarantee.</p>
        <p>At the request of the Bidder, we <b>{s.bankName || "…………"}</b> hereby irrevocably undertake to pay you any sum or sums not exceeding in total an amount of Nepalese Rupees <b>{amt || "…………"}</b> upon receipt by us of your first demand in writing accompanied by a written statement stating that the Bidder:</p>
        <ol className="list-[lower-alpha] space-y-1 pl-6">
          <li>has withdrawn or modifies its Bid: (i) during the period of bid validity specified by the Bidder on the Letter of Technical and Price Bid, in case of electronic submission; (ii) from the period twenty-four hours prior to bid submission deadline up to the period of bid validity specified by the Bidder, in case of hard copy submission; or</li>
          <li>does not accept the correction of errors in accordance with the Instructions to Bidders (hereinafter &ldquo;the ITB&rdquo;); or</li>
          <li>changes the prices or substance of the bid while providing information pursuant to clause 27.1 of ITB; or</li>
          <li>having been notified of the acceptance of its Bid by the Employer during the period of bid validity, (i) fails or refuses to execute the Contract Agreement, or (ii) fails or refuses to furnish the performance security, in accordance with the ITB; or</li>
          <li>is involved in fraud and corruption in accordance with the ITB; or</li>
          <li>fails to inform about the saturation of the maximum number of contracts as per ITB 4.10.</li>
        </ol>
        <p>This guarantee will remain in force up to and including the date <Blank w="w-16" /> number <Blank w="w-16" /> days after the deadline for submission of Bids as stated in the Instructions to Bidders or as it may be extended by the Employer, notice of which extension(s) to the Bank is hereby waived. Any demand in respect of this guarantee should reach the Bank not later than the above date.</p>
        <p>This Bank guarantee shall not be withdrawn or released merely upon return of the original guarantee by the Bidder unless notified by you for the release of the guarantee.</p>
        <p>This guarantee is subject to the Uniform Rules for Demand Guarantees (URDG), 2010 Revisions, ICC Publication No. 758, except that the supporting statement under Article 15(a) is hereby excluded.</p>
      </div>
      <p className="mt-10 text-center">. . . Bank&apos;s seal and authorized signature(s) . . .</p>
      <p className="mt-6 text-[11px]">Note: The bid security of ………… has been counter guaranteed by the Bank ………… on ………… (applicable for bid security of foreign banks).</p>
    </Page>
  );
}
