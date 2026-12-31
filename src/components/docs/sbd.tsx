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
      <SigLine sig={f.signature} stamp={f.stamp} h="h-14" />
      <p className="font-semibold">{f.signatory}</p>
      <p>({f.designation})</p>
    </div>
  );
};

const hd = "border border-black bg-slate-100 p-1.5 text-center font-bold";
const lab = "border border-black p-1.5 align-top w-[22%] font-semibold";

export function Per1({ s }: P) {
  const rows = s.personnel.length ? s.personnel : Array.from({ length: 5 }, () => null);
  return (
    <Page letterhead={lh(s)}>
      <H>Personnel</H>
      <p className="mb-2 font-bold">Form PER-1: Proposed Personnel</p>
      <p className="mb-3 text-justify">Bidders should provide the names of suitably qualified personnel to meet the specified requirements for each of the positions listed in Section VI (Work Requirements). The data on their experience should be supplied using the Form below for each candidate.</p>
      <table className="w-full border-collapse text-[12px]">
        <thead><tr>{["No.", "Name", "Position*", "Academic Qualification", "Total Work Experience [Years]", "Experience in Similar Works [years]"].map((h) => <th key={h} className={th}>{h}</th>)}</tr></thead>
        <tbody>
          {rows.map((r, k) => (
            <tr key={k} className="h-9"><td className={td}>{k + 1}.</td><td className={td}>{r?.name}</td><td className={td}>{r?.position}</td><td className={td}>{r?.qualification}</td><td className={td}>{r?.totalExp}</td><td className={td}>{r?.similarExp}</td></tr>
          ))}
        </tbody>
      </table>
      <p className="mt-2 text-[11px]">* As listed in Section VI (Work Requirements).</p>
      <Sig s={s} />
    </Page>
  );
}

export function Per2({ s, i }: F) {
  const p = s.personnel[i];
  const jobs = p.jobs?.length ? p.jobs : p.history ? [{ id: "h", from: "", to: "", desc: p.history }] : [];
  return (
    <Page letterhead={lh(s)}>
      <p className="mb-2 font-bold">Form PER-2: Resume of Proposed Personnel</p>
      <p className="mb-3">The Bidder shall provide all the information requested below.</p>
      <table className="w-full border-collapse text-[12px]">
        <tbody>
          <tr><td className={lab}>Position*</td><td className={td} colSpan={3}>{p.position}</td></tr>
          <tr><td className={lab} rowSpan={3}>Personal Information</td><td className={td + " w-[22%]"}>Name</td><td className={td}>{p.name}</td><td className={td + " w-[30%]"}>Date of Birth: {p.dob}</td></tr>
          <tr><td className={td} colSpan={3}>Professional qualifications: {p.qualification}</td></tr>
          <tr><td className={td} colSpan={3}>&nbsp;</td></tr>
          <tr><td className={lab} rowSpan={4}>Present employment</td><td className={td} colSpan={3}>Name of employer: {p.employer}</td></tr>
          <tr><td className={td} colSpan={3}>Address of employer: {p.employerAddress}</td></tr>
          <tr><td className={td} colSpan={2}>Telephone: {p.phone}</td><td className={td}>Contact (manager/personnel officer): {p.contact}</td></tr>
          <tr><td className={td} colSpan={2}>Fax: {p.fax}</td><td className={td}>E-mail: {p.email}</td></tr>
          <tr><td className={lab}>&nbsp;</td><td className={td} colSpan={2}>Job title: {p.jobTitle}</td><td className={td}>Years with present employer: {p.yearsWithEmployer}</td></tr>
        </tbody>
      </table>
      <p className="mb-1 mt-3 font-semibold">Summarize professional experience over the last twenty years in reverse chronological order. Indicate particular technical and managerial experience relevant to the project.</p>
      <table className="w-full border-collapse text-[12px]">
        <thead><tr><th className={hd + " w-[14%]"}>From</th><th className={hd + " w-[14%]"}>To</th><th className={hd}>Company, Project, Position and Relevant Technical and Management Experience</th></tr></thead>
        <tbody>
          {jobs.length ? jobs.map((j) => (
            <tr key={j.id}><td className={td}>{j.from}</td><td className={td}>{j.to}</td><td className={td + " whitespace-pre-line"}>{j.desc}</td></tr>
          )) : Array.from({ length: 8 }, (_, k) => <tr key={k} className="h-8"><td className={td}></td><td className={td}></td><td className={td}></td></tr>)}
        </tbody>
      </table>
      <p className="mt-2 text-[11px]">* As listed in Section VI (Works Requirements).</p>
      <Sig s={s} />
    </Page>
  );
}

const emptyRows = (n: number) => Array.from({ length: n }, () => null);

export function Equ({ s, i }: P & { i?: number }) {
  const all = s.equipment;
  const it = i === undefined ? undefined : all[i];
  const owned = it ? (it.kind === "hired" ? [] : [it]) : emptyRows(5);
  const hired = it ? (it.kind === "hired" ? [it] : []) : emptyRows(5);
  const rowsOwned = owned.length ? owned : emptyRows(5);
  const rowsHired = hired.length ? hired : emptyRows(5);
  const src = ["Owned", "Rented", "Leased", "Specially manufactured"] as const;
  const notOwned = !it || it.kind === "hired" || (it.source && it.source !== "Owned");
  return (
    <>
      <Page letterhead={lh(s)}>
        <H>Equipment</H>
        <p className="mb-2 font-bold">Form EQU: Equipment</p>
        <p className="mb-3 text-justify">The Bidder shall provide adequate information to demonstrate clearly that it has the capability to meet the requirements for the key equipment listed in Section VI (Work Requirements). A separate Form shall be prepared for each item of equipment listed, or for alternative equipment proposed by the Bidder.</p>
        <p className="mb-1 font-semibold">(i) For the equipment under Bidder&apos;s ownership</p>
        <table className="w-full border-collapse text-[12px]">
          <thead><tr>{["No.", "Equipment Type and Characteristics", "Total Nos. of Equipment under Bidder's Ownership", "No. of Equipment engaged/proposed for ongoing/committed contracts", "Nos. of Equipment proposed for this contract"].map((h) => <th key={h} className={th}>{h}</th>)}</tr></thead>
          <tbody>{rowsOwned.map((r, k) => <tr key={k} className="h-7"><td className={td}>{k + 1}.</td><td className={td}>{r?.type}</td><td className={td}>{r?.owned}</td><td className={td}>{r?.engaged}</td><td className={td}>{r?.proposed}</td></tr>)}</tbody>
        </table>
        <p className="mb-1 mt-3 font-semibold">(ii) For the Equipment to be leased/hired</p>
        <table className="w-full border-collapse text-[12px]">
          <thead><tr>{["No.", "Equipment Type and Characteristics", "Total Nos. of Equipment under the ownership of lease/hire provider", "No. of Equipment engaged/committed for other works", "Nos. of Equipment proposed to be leased/hired for this contract"].map((h) => <th key={h} className={th}>{h}</th>)}</tr></thead>
          <tbody>{rowsHired.map((r, k) => <tr key={k} className="h-7"><td className={td}>{k + 1}.</td><td className={td}>{r?.type}</td><td className={td}>{r?.owned}</td><td className={td}>{r?.engaged}</td><td className={td}>{r?.proposed}</td></tr>)}</tbody>
        </table>
        <table className="mt-3 w-full border-collapse text-[12px]">
          <tbody>
            <tr><td className={lab} colSpan={2}>Type of Equipment</td><td className={td} colSpan={2}>{it?.type}</td></tr>
            <tr><td className={lab} rowSpan={2}>Equipment Information</td><td className={td} colSpan={2}>Name of manufacturer: {it?.maker}</td><td className={td}>Model and power rating: {it?.model}</td></tr>
            <tr><td className={td} colSpan={2}>Capacity: {it?.capacity}</td><td className={td}>Year of manufacture: {it?.year}</td></tr>
            <tr><td className={lab} rowSpan={2}>Current Status</td><td className={td} colSpan={3}>Current location: {it?.location}</td></tr>
            <tr><td className={td} colSpan={3}>Details of current commitments: {it?.commitments}</td></tr>
            <tr><td className={lab}>Source</td><td className={td} colSpan={3}>Indicate source of the equipment: {src.map((x) => `${it?.source === x ? "☑" : "☐"} ${x}`).join("   ")}</td></tr>
          </tbody>
        </table>
        <Sig s={s} />
      </Page>
      {notOwned && (
        <Page letterhead={lh(s)}>
          <p className="mb-3 font-semibold">The following information shall be provided only for equipment not owned by the Bidder.</p>
          <table className="w-full border-collapse text-[12px]">
            <tbody>
              <tr><td className={lab} rowSpan={4}>Owner</td><td className={td} colSpan={2}>Name of owner: {it?.ownerName}</td></tr>
              <tr><td className={td} colSpan={2}>Address of owner: {it?.ownerAddress}</td></tr>
              <tr><td className={td}>Telephone: {it?.ownerPhone}</td><td className={td}>Contact name and title: {it?.ownerContact}</td></tr>
              <tr><td className={td}>Fax: {it?.ownerFax}</td><td className={td}>email: {it?.ownerEmail}</td></tr>
              <tr><td className={lab}>Agreements</td><td className={td + " h-24 whitespace-pre-line"} colSpan={2}>Details of rental / lease / manufacture agreements specific to the project: {it?.agreements}</td></tr>
            </tbody>
          </table>
          <p className="mt-4 text-justify">The Bidder shall be solely responsible for the data provided. However, this shall not limit the right of Employer to verify the authenticity of submitted information.</p>
          <Sig s={s} />
        </Page>
      )}
    </>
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
  const mats = s.adjustMaterials?.length ? s.adjustMaterials : Array.from({ length: 4 }, () => null);
  return (
    <>
      <Page letterhead={lh(s)}>
        <H>Table of Price Adjustment Data<sup>6</sup></H>
        <p className="mb-3 text-center italic">[To be used if Price Adjustment is applicable as per GCC 53.1]</p>
        <table className="w-full border-collapse text-[12px]">
          <thead>
            <tr>{["Code", "Index Description", "Source of Index*", "Base Value and Date", "Employer's Proposed Weighting Range (coefficient)", "Bidder's Proposed Weighting (coefficient)**"].map((h) => <th key={h} className={th}>{h}</th>)}</tr>
            <tr>{[1, 2, 3, 4, 5, 6].map((n) => <th key={n} className={th + " text-center"}>{n}</th>)}</tr>
          </thead>
          <tbody>
            {s.adjust.map((r) => (
              <tr key={r.code}><td className={td}></td><td className={td}>{r.desc}</td><td className={td + " text-[11px]"}>{r.source}</td><td className={td}>{r.base}</td><td className={td}>{r.range}</td><td className={td}>{r.weight}</td></tr>
            ))}
            <tr className="font-bold"><td className={td} colSpan={4}>Total</td><td className={td}></td><td className={td}>{tot ? tot.toFixed(2) : "1.00"}</td></tr>
          </tbody>
        </table>
        <div className="mt-3 space-y-1 text-[11px]">
          <p>*Normally following source of index shall apply. Public Entity shall choose applicable Index for each item.</p>
          <p>(a) Labor: &quot;National Salary and Wage Rate Index&quot; - &quot;Construction Labor&quot; of Nepal Rastra Bank or rate fixed by District Rate Fixation Committee</p>
          <p>(b) Material: &quot;National Wholesale Price Index&quot; - Construction Materials&quot; of Nepal Rastra Bank</p>
          <p>(c) Equipment usage: &quot;National Wholesale Price Index&quot; - Machinery and Equipment&quot; of Nepal Rastra Bank or &quot;Fuel&quot; Price fixed by Nepal Oil Corporation.</p>
          <p>** Bidders proposed weightings should be within the range specified by the Employer in column - 5</p>
          <p>*** The materials can be broken down into major construction materials if necessary. In this case the source of index shall be the specified by Employer, preferably as per the published ex-factory price or published price from the sole authorized seller.</p>
          <p className="pt-1"><sup>6</sup> Non-compliance of the data (stipulated by the bidder in this table) with requirements described here shall not be grounds for bid rejection and such non-compliance will be subject to clarification and rectification prior to contract award.</p>
        </div>
        <Sig s={s} />
      </Page>
      <Page letterhead={lh(s)}>
        <H>Table of Price Adjustment Data<sup>7</sup></H>
        <p className="mb-3 text-center italic">[To be used if Price Adjustment is applicable as per GCC 53.6]</p>
        <table className="w-full border-collapse text-[12px]">
          <thead>
            <tr>{["Code", "Construction Material*", "Unit", "Base Price (NRs/Unit) (Ex-factory)", "Source (Factory)**"].map((h) => <th key={h} className={th}>{h}</th>)}</tr>
            <tr>{[1, 2, 3, 4, 5].map((n) => <th key={n} className={th + " text-center"}>{n}</th>)}</tr>
          </thead>
          <tbody>
            {mats.map((r, k) => (
              <tr key={k} className="h-8"><td className={td}>{r ? k + 1 : ""}</td><td className={td}>{r?.material}</td><td className={td}>{r?.unit}</td><td className={td}>{r?.base}</td><td className={td}>{r?.source}</td></tr>
            ))}
          </tbody>
        </table>
        <div className="mt-3 space-y-1 text-[11px]">
          <p>* Major construction materials to be specified by Employer in column - 2.</p>
          <p>** Base Price and source normally to be specified by Employer (or alternatively informed to be proposed by bidder) in column 4 and 5.</p>
          <p>Note: The base prices of the construction materials shall be taken as of 30 days before the deadline for submission of the Bid as quoted by the Bidder and verified by the Employer. For the purpose of calculation of price adjustment, the Ex-factory price of the same source shall be taken into consideration.</p>
          <p className="pt-1"><sup>7</sup> Non-compliance of the data (stipulated by the bidder in this table) with requirements described here shall not be grounds for bid rejection and such non-compliance will be subject to clarification and rectification prior to contract award.</p>
        </div>
        <Sig s={s} />
      </Page>
    </>
  );
}

export function BidSecurity({ s }: P) {
  const amt = s.bidSecurityAmount ? `NRs. ${money(num(s.bidSecurityAmount))}` : "";
  return (
    <Page>
      <H>Bid Security</H>
      <p className="mb-1 text-center font-bold">Bank Guarantee</p>
      <p className="mb-3 text-center">Bank&apos;s Name, and Address of Issuing Branch or Office<br />(On Letter head of the Bank)</p>
      <p>Beneficiary: <b>{s.entity || "…………………"}</b>{s.entityAddress && <>, {s.entityAddress}</>}</p>
      <p className="mb-3">Date: <Blank w="w-40" /> &nbsp; Bid Security No.: <Blank w="w-48" /></p>
      <div className="space-y-2 text-justify text-[12px]">
        <p>We have been informed that <b>{bidderName(s) || "…………"}</b> (hereinafter called &ldquo;the Bidder&rdquo;) intends to submit its bid (hereinafter called &ldquo;the Bid&rdquo;) to you for the execution of <b>{s.contractName || "…………"}</b> under Invitation for Bids No. <b>{s.ifbNo || "…………"}</b> (&ldquo;the IFB&rdquo;).</p>
        <p>Furthermore, we understand that, according to your conditions, bids must be supported by a bid guarantee.</p>
        <p>At the request of the Bidder, we <b>{s.bankName || "…………"}</b> hereby irrevocably undertake to pay you any sum or sums not exceeding in total an amount of Nepalese Rupees <b>{amt || "…………"}</b> upon receipt by us of your first demand in writing accompanied by a written statement stating that the Bidder is in breach of its obligation(s) under the bid conditions, because the Bidder:</p>
        <ol className="list-[lower-alpha] space-y-1 pl-6">
          <li>has withdrawn or modifies its Bid:<br />i) during the period of bid validity specified by the Bidder on the Letter of Technical and Price Bid, in case of electronic submission<br />(ii) from the period twenty-four hours prior to bid submission deadline up to the period of bid validity specified by the Bidder on the Letter of Technical Bid and Price Bid, in case of hard copy submission; or</li>
          <li>does not accept the correction of errors in accordance with the Instructions to Bidders (hereinafter &ldquo;the ITB&rdquo;); or</li>
          <li>changes the prices or substance of the bid while providing information pursuant to clause 27.1 of ITB; or</li>
          <li>having been notified of the acceptance of its Bid by the Employer during the period of bid validity, (i) fails or refuses to execute the Contract Agreement, or (ii) fails or refuses to furnish the performance security, in accordance with the ITB; or</li>
          <li>is involved in fraud and corruption in accordance with the ITB; or</li>
          <li>if the bidder fails to inform about the saturation of the maximum number of contracts as per ITB 4.10.</li>
        </ol>
        <p>This guarantee will remain in force up to and including the date <Blank w="w-16" /> number <Blank w="w-16" /> days after the deadline for submission of Bids as such deadline is stated in the instructions to Bidders or as it may be extended by the Employer, notice of which extension(s) to the Bank is hereby waived. Any demand in respect of this guarantee should reach the Bank not letter than the above date.</p>
        <p>This Bank guarantee shall not be withdrawn or released merely upon return of the original guarantee by the Bidder unless notified by you for the release of the guarantee.</p>
        <p>This guarantee is subject to the Uniform Rules for Demand Guarantees (URDG), 2010 Revisions, ICC Publication No. 758, except that the supporting statement under Article 15(a) is hereby excluded.</p>
      </div>
      <p className="mt-10 text-center">. . . Bank&apos;s seal and authorized signature(s) . . .</p>
      <p className="mt-6 text-[11px]">Note: The bid security of ………… has been counter guaranteed by the Bank ………… on ………… (applicable for bid security of foreign banks).</p>
    </Page>
  );
}
