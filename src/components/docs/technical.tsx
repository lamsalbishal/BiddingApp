import { BidState, Firm } from "@/lib/types";
import { avgTurnover, bidCapacity, commitmentsB, indexed, money, netWorth, num, workingCapital } from "@/lib/fin";
import { bidderName, fmtDate, lead } from "@/lib/helpers";
import { Letterhead } from "./documents";
import { H, Page, SigLine } from "./ui";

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
      <SigLine sig={f.signature} h="h-14" />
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
      <Dated s={s} />
      <H>Form ELI-3: Bidder&apos;s Running Contracts</H>
      <p className="mb-2 text-[11px] italic">
        Each member of a JV must fill in this form. * Mention GoN funded, DP funded or other PE funded. ** Mention &ldquo;Yet to sign&rdquo; if the contract is not signed, &ldquo;Running&rdquo; if signed and running, and &ldquo;Substantially completed&rdquo; if a taking over certificate has been issued. *** Insert date of issuance of the taking over certificate. Works contracts tendered or accepted before 2078-12-03 BS, works with an approved work acceptance report (Rule 117 of PPR), and foreign-assisted works are not counted.
      </p>
      <p className="mb-2">Bidder: <b>{f.name}</b></p>
      <table className="w-full border-collapse text-[11.5px]">
        <thead>
          <tr>
            {["Name of office", "Contract identification no.", "Source of fund*", "Date of issuance of Letter of Acceptance", "Status of contract**", "Date of taking over certificate***"].map((h) => (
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
      <p className="mb-3 italic">Each member of a JV must fill in this form.</p>
      <p className="mb-3">Bidder: <b>{f.name}</b></p>
      <p className="mb-2">{none ? "☑" : "☐"} No pending litigation in accordance with Criteria 2.2 of Section III (Evaluation and Qualification Criteria).</p>
      <p className="mb-3">{none ? "☐" : "☑"} Pending litigation in accordance with Criteria 2.2 of Section III (Evaluation and Qualification Criteria).</p>
      <table className="w-full border-collapse">
        <thead>
          <tr>{["Year", "Matter in dispute", "Value of pending claim in NRs", "Value of pending claim as % of net worth"].map((h) => <th key={h} className={th}>{h}</th>)}</tr>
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
      <p className="mb-2 font-semibold">Financial data for previous 3 years [in NRs]</p>
      <table className="w-full border-collapse text-[12px]">
        <thead>
          <tr><th className={th}>&nbsp;</th>{Y.map((y, k) => <th key={k} className={th + " text-right"}>Year {k + 1}: {y.label}</th>)}</tr>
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
      <p className="mb-2 font-semibold">Annual Turnover Data for the Last 10 Years (construction only)</p>
      <table className="w-full border-collapse text-[12px]">
        <thead>
          <tr>{["Year", "Total amount without index", "Index", "Total amount with index"].map((h, k) => <th key={h} className={th + (k ? " text-right" : "")}>{h}</th>)}</tr>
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
            <td className={td} colSpan={3}>Average Annual Construction Turnover (best three years within the last 10 years)</td>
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
        <thead><tr><th className={th + " w-12"}>No.</th><th className={th}>Source of financing</th><th className={th + " text-right"}>Amount (in NRs)</th></tr></thead>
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
      <table className="w-full border-collapse text-[12px]">
        <thead>
          <tr>{["S.N.", "Name of Bidder", "PAN No.", "A, in million", "B, in million", "Bid capacity, in million"].map((h) => <th key={h} className={th}>{h}</th>)}</tr>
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
        <p>A = Average annual turnover of the best three years out of the last ten fiscal years.</p>
        <p>B = Annual value of the existing commitments and works (ongoing) to be completed, calculated from FIN-5.</p>
      </div>
      <p className="mt-6 text-base font-bold">Total Bid Capacity in million: NRs. {money(total)} Million</p>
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
        title="Form FIN-5: Current Contract Commitments / Works in Progress"
        note="Bidders and each partner to a JV should provide information on their current commitments on all contracts that have been awarded, or for which a letter of intent or acceptance has been received, or for contracts approaching completion but for which an unqualified, full completion certificate has yet to be issued."
      />
      <table className="w-full border-collapse text-[10.5px]">
        <thead>
          <tr>
            {["S.N.", "Name of contract", "Contractor", "Employer's contact address", "Share % (a)", "Contract amount, NRs million (b)", "Contract date (c)", "Duration, months (d)", "Outstanding works, NRs million (e)", "Est. months to complete (f)"].map((h) => (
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
      <p className="mt-3 text-[11px]"># Outstanding works means Contract Price (excluding VAT) minus work evaluated by the Employer till the reference date. The bidder shall submit relevant documentary evidence to substantiate the facts and figures.</p>
      <p className="mt-1 text-[11px]">Note 1: B = Σ (e × a ÷ f) × 12. If (f) is less than 12, the value of (f) shall be taken as 12.</p>
      <p className="mt-1 text-[11px]">Note 2: If the initial or revised contract date has run out with respect to the date of invitation of bid, the estimated time to complete the outstanding works shall be taken as 12 months.</p>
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
      <ol className="list-decimal space-y-2 pl-6 text-justify">
        {s.mobilization.filter((t) => t.trim()).map((t, k) => <li key={k}>{t}</li>)}
      </ol>
      <p className="mt-4">So that we are able to finish the whole construction work within the completion date provided.</p>
      <div className="mt-8 space-y-1">
        <p>Name: <b>{f.signatory}</b></p>
        <p>In the capacity of: <b>{f.designation}</b></p>
        <div className="flex items-end gap-2 pt-2"><span>Signed:</span><SigLine sig={f.signature} h="h-14" className="w-56" /></div>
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
  const paras = s.methodStatement.split(/\n{2,}/).filter((p) => p.trim());
  return (
    <Page letterhead={head(s, { ...f, name: bidderName(s) })}>
      <Dated s={s} />
      <H>Method Statement</H>
      <div className="space-y-3 text-justify">
        {paras.length ? paras.map((p, k) => <p key={k} className="whitespace-pre-line">{p}</p>) : <p className="text-slate-400">Write the method statement in the Technical step.</p>}
      </div>
      <div className="mt-8 space-y-1">
        <p>Name: <b>{f.signatory}</b></p>
        <p>In the capacity of: <b>{f.designation}</b></p>
        <div className="flex items-end gap-2 pt-2"><span>Signed:</span><SigLine sig={f.signature} h="h-14" className="w-56" /></div>
        <p>Duly authorized to sign the Bid for and on behalf of <b>{bidderName(s)}</b></p>
      </div>
    </Page>
  );
}
