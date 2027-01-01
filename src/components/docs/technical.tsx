import { BidState, Firm } from "@/lib/types";
import { avgTurnover, bidCapacity, commitmentsB, indexed, money, netWorth, num, workingCapital } from "@/lib/fin";
import { bidderName, fmtDate, lead } from "@/lib/helpers";
import { Letterhead } from "./documents";
import { H, Page, SigLine } from "./ui";
import { cleanHtml, linesToHtml, toHtml } from "@/lib/rich";

type P = { s: BidState };
type F = P & { i: number };

const th = "border border-black bg-slate-100 p-1.5 text-left font-bold";
const td = "border border-black p-1.5 align-top";

function Dated({ s }: P) {
  return <p className="mb-3 text-right">{fmtDate(s.bidDate)}</p>;
}

function Addressee({ s }: P) {
  return (
    <div className="mb-4">
      <p>To,</p>
      <p className="font-semibold">{s.entity || "The Employer"}</p>
      {s.entityAddress && <p>{s.entityAddress}</p>}
    </div>
  );
}

function SignBlock({ f }: { f: Firm }) {
  return (
    <div className="mt-8 w-64">
      <SigLine sig={f.signature} sigScale={f.sigScale} stamp={f.stamp} stampScale={f.stampScale} moreStamps={f.stamps} h="h-14" />
      <p className="font-semibold">{f.signatory}</p>
      <p>({f.designation})</p>
    </div>
  );
}

const head = (s: BidState, f: Firm) => <Letterhead f={f} />;
const eachFirm = (s: BidState) => (s.bidderType === "jv" ? s.firms : [s.firms[0]]);

export function Eli3({ s, i }: F) {
  const f = s.firms[i];
  const rows = f.participation.length ? f.participation : Array.from({ length: 4 }, () => null);
  return (
    <Page letterhead={head(s, f)}>
      <H>Form ELI-3: Bidder&apos;s Running Contracts<sup>8</sup></H>
      <p className="mb-2 italic">Each member of a JV must fill in this form</p>
      <p className="mb-2">Bidder: <b>{f.name}</b></p>
      <table className="w-full border-collapse text-[11.5px]">
        <thead>
          <tr><th colSpan={6} className={th + " text-center"}>Bidder&apos;s Running Contracts</th></tr>
          <tr>
            {["Name of office", "Contract Identification no.", "Source of Fund*", "Date of issuance of Letter of Acceptance", "Status of contract**", "Date of Issuance of Taking Over Certificate***"].map((h) => (
              <th key={h} className={th}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, k) => (
            <tr key={k} className="h-8">
              <td className={td}>{r?.office}</td><td className={td}>{r?.contractId}</td><td className={td}>{r?.fund}</td>
              <td className={td}>{r?.loaDate}</td><td className={td}>{r?.status}</td><td className={td}>{r?.takeoverDate}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="mt-3 space-y-1 text-[11px]">
        <p>* Mention GON funded or DP funded or Other PE (Insert name) funded</p>
        <p>** Mention &quot;Yet to sign&quot; if contract is not signed, &quot;Running&quot; if contract has been signed and contract is running and &quot;Substantially completed&quot; if taking over certificate has been issued.</p>
        <p>*** Insert date of issuance of taking over certificate if the awarded contract has been substantially completed and taking over certificate has been issued.</p>
        <p className="pt-2"><sup>8</sup> Note: Following Procurement of Works contracts shall not be counted for this purpose</p>
        <p>a) The works for which tender were invited or contracts accepted before 2078-12-03 B.S (March 17, 2022 A.D).</p>
        <p>b) The works for which tender have been invited and contracts accepted after 2078-12-03 B.S (March 17, 2022 A.D) but the work acceptance report has been approved according to Rule 117 of PPR.</p>
        <p>c) The works for which tenders were invited or contracts accepted under all types of foreign assistance</p>
      </div>
      <SignBlock f={f} />
    </Page>
  );
}

export function Lit1({ s, i }: F) {
  const f = s.firms[i];
  const none = !f.litigation.trim();
  return (
    <Page letterhead={head(s, f)}>
      <Dated s={s} />
      <H>Form LIT-1: Pending Litigation</H>
      <p className="mb-2 italic">Each member of a JV must fill in this form</p>
      <p className="mb-3">Bidder: <b>{f.name}</b></p>
      <p className="mb-2 text-center font-bold">Pending Litigation</p>
      <p className="mb-2">{none ? "☑" : "☐"} No pending litigation in accordance with Criteria 2.2 of Section III (Evaluation and Qualification Criteria).</p>
      <p className="mb-3">{none ? "☐" : "☑"} Pending litigation in accordance with Criteria 2.2 of Section III (Evaluation and Qualification Criteria).</p>
      <table className="w-full border-collapse">
        <thead>
          <tr>{["Year", "Matter in Dispute", "Value of Pending Claim in NRS", "Value of Pending Claim as a Percentage on Net Worth"].map((h) => <th key={h} className={th}>{h}</th>)}</tr>
        </thead>
        <tbody>
          {none ? (
            <tr className="h-10"><td className={td + " text-center font-bold"} colSpan={4}>NONE</td></tr>
          ) : (
            <tr className="h-10"><td className={td} colSpan={4}>{f.litigation}</td></tr>
          )}
        </tbody>
      </table>
      <SignBlock f={f} />
    </Page>
  );
}

export function FraudDeclaration({ s }: P) {
  const f = lead(s);
  return (
    <Page letterhead={head(s, { ...f, name: bidderName(s) })}>
      <Dated s={s} />
      <Addressee s={s} />
      <H>Letter of Declaration</H>
      <p className="mb-2">Dear Sir/Madam,</p>
      <div className="space-y-3 text-justify">
        <p>We, the undersigned, declare the importance of a free, fair and competitive procurement process that precludes fraudulent use. In this respect we have not associated, nor been associated in the past, directly or indirectly, with any inadmissible advantage to any public servant or other person in connection with our tender, nor will we offer or grant any such incentives or conditions in the present procurement process or, in the event that we are awarded the contract, in the subsequent execution of the contract. We are not ineligible to participate in the Bid and have no profession or business related offence.</p>
        <p>We will inform our staff about their respective obligations and about their obligation to fulfill this declaration of undertaking and to obey the laws of Nepal.</p>
      </div>
      <SignBlock f={f} />
    </Page>
  );
}

function FinHead({ s, f, title, note }: { s: BidState; f: Firm; title: string; note?: string }) {
  return (
    <>
      <Dated s={s} />
      <H>{title}</H>
      {note && <p className="mb-3 italic">{note}</p>}
      <p className="mb-2">Name of Bidder: <b>{f.name}</b></p>
    </>
  );
}

export function Fin1({ s, i }: F) {
  const f = s.firms[i];
  const Y = f.finYears;
  const row = (label: string, g: (y: (typeof Y)[number]) => string, bold = false) => (
    <tr className={bold ? "font-bold" : ""}>
      <td className={td}>{label}</td>
      {Y.map((y, k) => <td key={k} className={td + " text-right"}>{g(y)}</td>)}
    </tr>
  );
  return (
    <Page letterhead={head(s, f)}>
      <FinHead s={s} f={f} title="Form FIN-1: Financial Situation" note="Each Bidder or member of a JV must fill in this form." />
      <p className="mb-2 text-center font-bold">Financial Data for Previous 3 Years [in NRS]</p>
      <table className="w-full border-collapse text-[12px]">
        <thead>
          <tr><th className={th}>&nbsp;</th>{Y.map((y, k) => <th key={k} className={th + " text-right"}>Year {k + 1} : {y.label}</th>)}</tr>
        </thead>
        <tbody>
          <tr><td className={td + " font-bold"} colSpan={4}>Information from Balance Sheet</td></tr>
          {row("Total Assets", (y) => money(num(y.totalAssets)))}
          {row("Total Liabilities", (y) => money(num(y.totalLiabilities)))}
          {row("Net Worth", (y) => money(netWorth(y)), true)}
          {row("Current Assets", (y) => money(num(y.currentAssets)))}
          {row("Current Liabilities", (y) => money(num(y.currentLiabilities)))}
          <tr><td className={td + " font-bold"} colSpan={4}>Information from Income Statement</td></tr>
          {row("Total Revenues", (y) => money(num(y.revenue)))}
          {row("Profit Before Tax", (y) => money(num(y.pbt)))}
          {row("Profit After Tax", (y) => money(num(y.pat)))}
        </tbody>
      </table>
      <ul className="mt-4 list-disc space-y-1 pl-5 text-[12px]">
        <li>Attached are copies of financial statements (balance sheets including all related notes, and income statements) for the last three or more years, as indicated above, complying with the following conditions.</li>
        <li>All such documents reflect the financial situation of the Bidder or partner to a JV, and not sister or parent companies.</li>
        <li>Historic financial statements must be audited by a certified auditor.</li>
        <li>Historic financial statements must be complete, including all notes to the financial statements.</li>
        <li>Historic financial statements must correspond to accounting periods already completed and audited (no statements for partial periods shall be requested or accepted).</li>
      </ul>
      <SignBlock f={f} />
    </Page>
  );
}

export function Fin2({ s, i }: F) {
  const f = s.firms[i];
  const avg = avgTurnover(f);
  return (
    <Page letterhead={head(s, f)}>
      <FinHead s={s} f={f} title="Form FIN-2: Average Annual Construction Turnover" note="Each Bidder or member of a JV must fill in this form." />
      <p className="mb-3 text-justify">The information supplied should be the Annual Turnover of the Bidder or each member of a JV in terms of the amounts billed to clients for each year for work in progress or completed, in NRs, at the end of the period reported.</p>
      <p className="mb-0 text-center font-bold">Annual Turnover Data for the Last 10 Years</p>
      <p className="mb-2 text-center font-bold">(Construction only)</p>
      <table className="w-full border-collapse text-[12px]">
        <thead>
          <tr>{["Year", "Amount (NRS), without index", "Index", "Amount (NRS), with index"].map((h, k) => <th key={h} className={th + (k ? " text-right" : "")}>{h}</th>)}</tr>
        </thead>
        <tbody>
          {f.turnover.map((r, k) => (
            <tr key={k}>
              <td className={td}>{r.year}</td>
              <td className={td + " text-right"}>{money(num(r.amount))}</td>
              <td className={td + " text-right"}>{r.index}</td>
              <td className={td + " text-right"}>{money(indexed(r))}</td>
            </tr>
          ))}
          <tr className="font-bold">
            <td className={td} colSpan={3}>Average Annual Construction Turnover (Best three years within the last 10 years)</td>
            <td className={td + " text-right"}>{money(avg)}</td>
          </tr>
        </tbody>
      </table>
      <SignBlock f={f} />
    </Page>
  );
}

export function Fin3({ s, i }: F) {
  const f = s.firms[i];
  const wc = workingCapital(f);
  const cl = num(f.creditLine), ot = num(f.otherResources);
  return (
    <Page letterhead={head(s, f)}>
      <FinHead s={s} f={f} title="Form FIN-3: Financial Resources" />
      <p className="mb-3 text-justify">Specify proposed sources of financing, such as liquid assets, unencumbered real assets and other financial means, net of current commitments, available to meet the total construction cash flow demands of the subject contract or contracts as indicated in Section III (Evaluation and Qualification Criteria).</p>
      <table className="w-full border-collapse">
        <thead><tr><th colSpan={3} className={th + " text-center"}>Financial Resources</th></tr><tr><th className={th + " w-12"}>No.</th><th className={th}>Source of financing</th><th className={th + " text-right"}>Amount (in NRS)</th></tr></thead>
        <tbody>
          <tr><td className={td}>1</td><td className={td}>Working capital (taken from FIN-1)</td><td className={td + " text-right"}>{money(wc)}</td></tr>
          <tr><td className={td}>2</td><td className={td}>Credit line</td><td className={td + " text-right"}>{money(cl)}</td></tr>
          <tr><td className={td}>3</td><td className={td}>Other financial resources</td><td className={td + " text-right"}>{money(ot)}</td></tr>
          <tr className="font-bold"><td className={td} colSpan={2}>Total</td><td className={td + " text-right"}>{money(wc + cl + ot)}</td></tr>
        </tbody>
      </table>
      <SignBlock f={f} />
    </Page>
  );
}

export function Fin4({ s }: P) {
  const firms = eachFirm(s);
  const total = firms.reduce((a, f) => a + bidCapacity(f), 0);
  return (
    <Page letterhead={head(s, { ...lead(s), name: bidderName(s) })}>
      <Dated s={s} />
      <H>Form FIN-4: Bid Capacity</H>
      <p className="mb-2 italic">Each Bidder or member of a JV must fill in this form</p>
      <table className="w-full border-collapse text-[12px]">
        <thead>
          <tr>{["SN", "Name of Bidder", "Pan No.", "A, in Million", "B, in Million", "Bid Capacity, in Million"].map((h) => <th key={h} className={th}>{h}</th>)}</tr>
        </thead>
        <tbody>
          {firms.map((f, k) => (
            <tr key={k}>
              <td className={td}>{k + 1}</td><td className={td}>{f.name}</td><td className={td}>{f.pan}</td>
              <td className={td + " text-right"}>{money(avgTurnover(f) / 1e6)}</td>
              <td className={td + " text-right"}>{money(commitmentsB(f))}</td>
              <td className={td + " text-right"}>{money(bidCapacity(f))}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="mt-4 space-y-1 text-[12px]">
        <p className="font-semibold">Bid Capacity = [(5 × A) − B]</p>
        <p>A = Average Annual Turnover of best three years out of last ten fiscal years.</p>
        <p>B = Annual Value of the existing commitments and works (ongoing) to be completed, calculated from FIN-4.</p>
      </div>
      <p className="mt-6 text-base font-bold">Total Bid Capacity: NRs. {money(total)} Million</p>
      <SignBlock f={lead(s)} />
    </Page>
  );
}

export function Fin5({ s, i }: F) {
  const f = s.firms[i];
  const rows = f.commitments.length ? f.commitments : Array.from({ length: 3 }, () => null);
  return (
    <Page letterhead={head(s, f)}>
      <FinHead
        s={s}
        f={f}
        title="Form FIN- 5: Current Contract Commitments / Works in Progress"
        note="Bidders and each partner to a JV should provide information on their current commitments on all contracts that have been awarded, or for which a letter of intent or acceptance has been received, or for contracts approaching completion but for which an unqualified, full completion certificate has yet to be issued."
      />
      <p className="mb-1 text-center font-bold">Current Contract Commitments (For Calculation of B with reference of FIN-3)</p>
      <table className="w-full border-collapse text-[10.5px]">
        <thead>
          <tr>
            {["No.", "Name of Contract", "Name of the Contractor/s", "Employer's Contact Address, Tel, Fax", "Contract Share in % (a)", "Contract Amount in Millions (b)", "Contract Date (yyyy-mm) (c)", "Initial or Revised Contract Duration (months) (d)", "Value of outstanding works [In Millions, NRS]# (e)", "Estimated Time in Month to Complete the outstanding works (f) = (c) + (d) – Date of Invitation of Bid (f)"].map((h) => (
              <th key={h} className={th}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((c, k) => (
            <tr key={k} className="h-9">
              <td className={td}>{k + 1}</td><td className={td}>{c?.name}</td><td className={td}>{c?.contractor}</td><td className={td}>{c?.employer}</td>
              <td className={td}>{c?.sharePct && `${c.sharePct}%`}</td><td className={td}>{c?.amount}</td><td className={td}>{c?.date}</td>
              <td className={td}>{c?.duration}</td><td className={td}>{c?.outstanding}</td><td className={td}>{c?.monthsLeft}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-3 text-[11px]"># The Outstanding Works means Contract Price (excluding Vat) minus Work Evaluated by Employer till the reference date. Bidder shall have to submit the relevant documentary evidence to substantiate the facts/figures.</p>
      <p className="mt-1 text-[11px]">Note 1: “B” shall be calculated as B = Σ [(e × a) ÷ f] × 12. If (f) is less than 12, then value of (f) shall be taken as 12.</p>
      <p className="mt-1 text-[11px]">Note 2: If Initial or Revised Contract Date is run out with respect to Date of Invitation of Bid, the Estimated Time in Month to Complete the outstanding works shall be taken equal to 12 months.</p>
      <p className="mt-3 font-semibold">B (this bidder) = {money(commitmentsB(f))} million</p>
      <SignBlock f={f} />
    </Page>
  );
}

export function Mobilization({ s }: P) {
  const f = lead(s);
  return (
    <Page letterhead={head(s, { ...f, name: bidderName(s) })}>
      <Dated s={s} />
      <H>Subject: Mobilization Schedule</H>
      <div className="rich-doc text-justify" dangerouslySetInnerHTML={{ __html: cleanHtml(s.mobilizationHtml ?? linesToHtml(s.mobilization)) }} />
      <p className="mt-4">So that we are able to finish the whole construction work within the completion date provided.</p>
      <div className="mt-8 space-y-1">
        <p>Name: <b>{f.signatory}</b></p>
        <p>In the capacity of: <b>{f.designation}</b></p>
        <div className="flex items-end gap-2 pt-2"><span>Signed:</span><SigLine sig={f.signature} sigScale={f.sigScale} stamp={f.stamp} stampScale={f.stampScale} moreStamps={f.stamps} h="h-14" className="w-56" /></div>
        <p>Duly authorized to sign the Bid for and on behalf of <b>{bidderName(s)}</b></p>
      </div>
    </Page>
  );
}

export function SiteOrg({ s }: P) {
  const f = lead(s);
  return (
    <Page letterhead={head(s, { ...f, name: bidderName(s) })}>
      <Dated s={s} />
      <H>Site Organisation Chart</H>
      <div className="relative flex min-h-[200mm] items-center justify-center rounded border border-dashed border-slate-300">
        {s.orgChart ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={s.orgChart} alt="Site organisation chart" className="max-h-[200mm] max-w-full object-contain" />
        ) : (
          <p className="text-slate-400">Upload the site organisation chart in the Technical step.</p>
        )}
      </div>
    </Page>
  );
}

export function Method({ s }: P) {
  const f = lead(s);
  const html = toHtml(s.methodStatement);
  return (
    <Page letterhead={head(s, { ...f, name: bidderName(s) })}>
      <Dated s={s} />
      <H>Method Statement</H>
      {html.trim() ? (
        <div className="rich-doc text-justify" dangerouslySetInnerHTML={{ __html: cleanHtml(html) }} />
      ) : (
        <p className="text-slate-400">Write the method statement in the Technical step.</p>
      )}
      <div className="mt-8 space-y-1">
        <p>Name: <b>{f.signatory}</b></p>
        <p>In the capacity of: <b>{f.designation}</b></p>
        <div className="flex items-end gap-2 pt-2"><span>Signed:</span><SigLine sig={f.signature} sigScale={f.sigScale} stamp={f.stamp} stampScale={f.stampScale} moreStamps={f.stamps} h="h-14" className="w-56" /></div>
        <p>Duly authorized to sign the Bid for and on behalf of <b>{bidderName(s)}</b></p>
      </div>
    </Page>
  );
}
