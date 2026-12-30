import { BidState, Firm } from "@/lib/types";
import { bidderName, fmtDate, lead } from "@/lib/helpers";
import { Blank, H, Page, Row, Sign, SigLine } from "./ui";

type P = { s: BidState };

export function Letterhead({ f, title }: { f: Firm; title?: string }) {
  return (
    <header className="mb-5 border-b-2 border-black pb-2 text-center">
      <p className="text-lg font-bold uppercase">{f.name || "Bidder name"}</p>
      <p>{f.address || "Address"}</p>
      <p className="text-[12px]">
        {[f.regNo && `Reg. No.: ${f.regNo}`, f.pan && `PAN/VAT: ${f.pan}`, f.phone && `Phone: ${f.phone}`, f.email && `Email: ${f.email}`]
          .filter(Boolean)
          .join("  |  ")}
      </p>
      {title && <p className="mt-1 text-[11px] uppercase tracking-widest text-slate-500">{title}</p>}
    </header>
  );
}

const jvLetterhead = (s: BidState) => (
  <Letterhead f={{ ...lead(s), name: bidderName(s) }} />
);
const head = (s: BidState) => (s.bidderType === "jv" ? jvLetterhead(s) : <Letterhead f={lead(s)} />);

function Meta({ s }: P) {
  return (
    <div className="mb-4 space-y-1">
      <p>Date: <Blank v={fmtDate(s.bidDate)} /></p>
      <p>Name of the contract: <Blank v={s.contractName} w="w-80" /></p>
      <p>Invitation for Bid No.: <Blank v={s.ifbNo} w="w-72" /></p>
      <p className="pt-2">To: <Blank v={s.entity} w="w-80" /></p>
      {s.entityAddress && <p className="pl-6">{s.entityAddress}</p>}
    </div>
  );
}

function Items({ items }: { items: [string, React.ReactNode][] }) {
  return (
    <ol className="space-y-1.5">
      {items.map(([l, t]) => (
        <li key={l} className="flex gap-2 text-justify">
          <span className="w-5 shrink-0">{l}.</span>
          <span>{t}</span>
        </li>
      ))}
    </ol>
  );
}

const common = {
  a: "We have examined and have no reservations to the Bidding Documents, including Addenda issued in accordance with Instructions to Bidders (ITB) Clause 8.",
};

export function LetterOfTechnicalBid({ s }: P) {
  const rep = lead(s);
  return (
    <Page letterhead={head(s)}>
      <H>Letter of Technical Bid</H>
      <Meta s={s} />
      <p className="mb-2">We, the undersigned, declare that:</p>
      <Items
        items={[
          ["a", common.a],
          ["b", <>We offer to execute in conformity with the Bidding Documents the following Works: <Blank v={s.contractName} w="w-64" /> ({s.ifbNo || "IFB no."}).</>],
          ["c", <>Our Bid consisting of the Technical Bid and the Price Bid shall be valid for a period of <b>{s.validityDays || "___"}</b> days from the date fixed for the bid submission deadline in accordance with the Bidding Documents, and it shall remain binding upon us and may be accepted at any time before the expiration of that period.</>],
          ["d", "Our firm, including any subcontractors or suppliers for any part of the Contract, have nationalities from eligible countries in accordance with ITB 4.2 and meet the requirements of ITB 3.4 & ITB 3.5."],
          ["e", "We are not participating, as a Bidder or as a subcontractor, in more than one Bid in this bidding process in accordance with ITB 4.3(e), other than alternative offers submitted in accordance with ITB 13."],
          ["f", "Our firm, its affiliates or subsidiaries, including any Subcontractors or Suppliers for any part of the contract, has not been declared ineligible by DP, under the Employer's country laws or official regulations or by an act of compliance with a decision of the United Nations Security Council."],
          ["g", s.govOwned ? "We are a government owned entity but meet the requirements of ITB 4.5." : "We are not a government owned entity."],
          ["h", "We declare that we, including any subcontractors or suppliers for any part of the contract, do not have any conflict of interest in accordance with ITB 4.3 and we have not been punished for an offense relating to the concerned profession or business."],
          ["i", "We declare that we are solely responsible for the authenticity of the documents submitted by us. The documents and information submitted by us are true and correct. If any document/information given is found to be concealed at a later date, we shall accept any legal actions by the Employer."],
          ["j", "We agree to permit the Employer/DP or its representative to inspect our accounts and records and other documents relating to the bid submission and to have them audited by auditors appointed by the Employer."],
          ["k", "If our Bid is accepted, we commit to mobilizing key equipment and personnel in accordance with the requirements set forth in Section VI (Works Requirement) and our technical proposal, or as otherwise agreed with the Employer."],
          ["l", "We declare that we have not yet secured five (5) number of construction contracts (in open competitive bidding) as described in ITB Sub-Clause 4.9."],
        ]}
      />
      <Sign sig={rep.signature} name={rep.signatory} capacity={rep.designation + (s.bidderType === "jv" ? " (JV Representative)" : "")} on={bidderName(s)} />
      <p className="mt-4">Date: <Blank v={fmtDate(s.bidDate)} /></p>
    </Page>
  );
}

export function LetterOfPriceBid({ s }: P) {
  const rep = lead(s);
  const price =
    s.priceMode === "boq" ? (
      <>The total price of our Bid, excluding any discounts offered in item (d) below, is the Bid Price indicated in the Bill of Quantities.</>
    ) : (
      <>The total price of our Bid, excluding any discounts offered in item (d) below, is: <b>NRs. {s.priceFigures || "________"}</b> (in words: <b>{s.priceWords || "________________"}</b>).</>
    );
  return (
    <Page letterhead={head(s)}>
      <H>Letter of Price Bid</H>
      <Meta s={s} />
      <p className="mb-2">We, the undersigned, declare that:</p>
      <Items
        items={[
          ["a", common.a],
          ["b", <>We offer to execute in conformity with the Bidding Documents the following Works: <Blank v={s.contractName} w="w-64" />.</>],
          ["c", price],
          ["d", <>The discounts offered and the methodology for their application are: {s.discount.trim() ? <b>{s.discount}</b> : "None."}</>],
          ["e", <>Our bid shall be valid for a period of <b>{s.validityDays || "___"}</b> days from the date fixed for the bid submission deadline in accordance with the Bidding Documents, and it shall remain binding upon us and may be accepted at any time before the expiration of that period.</>],
          ["f", "If our bid is accepted, we commit to obtain a performance security in accordance with the Bidding Document."],
          ["g", <>We have paid, or will pay, the following commissions, gratuities, or fees with respect to the bidding process or execution of the Contract: <b>{s.commissions || "None"}</b>.</>],
          ["h", "We understand that this bid, together with your written acceptance thereof included in your notification of award, shall constitute a binding contract between us, until a formal contract is prepared and executed."],
          ["i", "We understand that you are not bound to accept the bid closest to the Average Bid Price or any other bid that you may receive."],
          ["j", "We declare that we are solely responsible for the authenticity of the documents submitted by us."],
          ["k", "We agree to permit the Employer/DP or its representative to inspect our accounts and records and other documents relating to the bid submission and to have them audited by auditors appointed by the Employer."],
        ]}
      />
      <Sign sig={rep.signature} name={rep.signatory} capacity={rep.designation + (s.bidderType === "jv" ? " (JV Representative)" : "")} on={bidderName(s)} />
      <p className="mt-4">Date: <Blank v={fmtDate(s.bidDate)} /></p>
    </Page>
  );
}

export function LetterOfBid({ s }: P) {
  const rep = lead(s);
  const price =
    s.priceMode === "boq"
      ? <>The total price of our Bid, excluding any discounts offered in item (d) below is: As per BOQ.</>
      : <>The total price of our Bid, excluding any discounts offered in item (d) below is: <b>NRs. {s.priceFigures || "________"}</b> ({s.priceWords || "in words"}).</>;
  return (
    <Page letterhead={head(s)}>
      <H>Letter of Bid</H>
      <Meta s={s} />
      <p className="mb-2">We, the undersigned, declare that:</p>
      <Items
        items={[
          ["a", common.a],
          ["b", <>We offer to execute in conformity with the Bidding Documents the following Works: <Blank v={s.contractName} w="w-64" /> ({s.ifbNo || "IFB no."}).</>],
          ["c", price],
          ["d", <>The discounts offered and the methodology for their application are: {s.discount.trim() ? <b>{s.discount}</b> : "None."}</>],
          ["e", <>Our bid shall be valid for <b>{s.validityDays || "___"}</b> days from the date fixed for the bid submission deadline, and shall remain binding upon us and may be accepted at any time before the expiration of that period.</>],
          ["f", "If our bid is accepted, we commit to obtain a performance security in accordance with the Bidding Document."],
          ["g", "Our firm, including any subcontractors or suppliers, have nationalities from eligible countries in accordance with ITB 4.2."],
          ["h", "We, including any subcontractors or suppliers, do not have any conflict of interest in accordance with ITB 4.3."],
          ["i", "We are not participating, as a Bidder or as a subcontractor, in more than one bid in this bidding process in accordance with ITB 4.3."],
          ["j", "Our firm, its affiliates or subsidiaries has not been declared ineligible under the Employer's country laws or by a decision of the United Nations Security Council."],
          ["k", s.govOwned ? "We are a government owned entity but meet the requirements of ITB 4.5." : "We are not a government owned entity."],
          ["l", "We understand that this bid, together with your written acceptance, shall constitute a binding contract between us until a formal contract is prepared and executed."],
          ["m", "We have not been black listed as per ITB 3.4, and have not been punished for an offense relating to the concerned profession or business."],
          ["n", "We have not yet secured five (5) construction contracts (in open competitive bidding) as described in ITB Sub-Clause 4.9."],
          ["o", "We understand that you are not bound to accept the bid closest to the Average Bid Price or any other bid that you may receive."],
          ["p", <>If awarded the contract, the person named below shall act as Contractor&apos;s Representative: <b>{rep.signatory || "________"}</b>.</>],
          ["q", "We agree to permit the Employer/DP or its representatives to inspect our accounts and records relating to the bid submission and to have them audited."],
          ["r", "We are solely responsible for the authenticity of the documents submitted by us. If any document/information is found to be concealed at a later date, we shall accept any legal actions by the Employer."],
        ]}
      />
      <Sign sig={rep.signature} name={rep.signatory} capacity={rep.designation} on={bidderName(s)} />
    </Page>
  );
}

export function PowerOfAttorney({ s, i }: P & { i: number }) {
  const f = s.firms[i];
  return (
    <Page letterhead={<Letterhead f={f} />}>
      <H>Power of Attorney</H>
      <Meta s={s} />
      <p className="mb-3 text-justify">
        As mentioned in the Memorandum of Articles of this Company, we, the Board of Directors, hereby delegate Power of Attorney to the Managing Director / Project Manager of this Company, <b>{f.signatory || "________"}</b> (hereby called the Authorized Representative), to do and execute all or any of the acts and things mentioned below in connection with the referenced Project.
      </p>
      <Items
        items={[
          ["a", "To sign, submit, deliver, rectify errors, correct the rates, and withdraw bidding documents for and on behalf of the company, along with such other documents as may be required from time to time."],
          ["b", "To discuss, negotiate, and finalize the contract agreement if the contract is awarded."],
          ["c", "To act on behalf of the company in all matters connected with the execution of the Project Packages."],
        ]}
      />
      <p className="mt-3 text-justify">
        The company agrees that all aforesaid acts, deeds, and things done by the Authorized Representative shall be treated as acts, deeds, and things done by the company, and undertakes to ratify and confirm whatever the Authorized Representative lawfully does or causes to be done by virtue of the power hereby given.
      </p>
      <p className="mt-3">
        In witness whereof the company has executed this deed on <b>{fmtDate(s.bidDate) || "________"}</b> at its registered office. The specimen signature of <b>{f.signatory || "________"}</b> ({f.designation || "designation"}) is shown below.
      </p>
      <div className="mt-8 grid grid-cols-2 gap-10">
        <div>
          <SigLine sig={f.signature} />
          <p className="mt-1">Specimen signature</p>
          <p className="font-semibold">{f.signatory}</p>
          <p>{f.designation}</p>
        </div>
        <div>
          <div className="h-16 border-b border-black" />
          <p className="mt-1">Chairman / Director</p>
          <p className="text-slate-500">(signature and company stamp)</p>
        </div>
      </div>
      <p className="mt-6">For and on behalf of: <b>{f.name}</b></p>
    </Page>
  );
}

export function Declaration({ s, i }: P & { i: number }) {
  const f = s.firms[i];
  return (
    <Page letterhead={<Letterhead f={f} />}>
      <H>Declaration by the Bidder</H>
      <Meta s={s} />
      <div className="space-y-3 text-justify">
        <p>We, <b>{f.name || "________"}</b>, hereby represent that we have gone through and understood the bidding document and that our bid has been prepared accordingly in compliance with the requirements stipulated in the said document.</p>
        <p>We are submitting the master index of the bidding document as part of our bid, signed and stamped on each paper in token of our acceptance. We undertake that the bidding document shall be deemed to form part of our bid and, in the event of award of work to us, the same shall be considered for constitution of the contract agreement. Further, we shall sign and stamp each page of the bid document as a token of acceptance and as a part of the contract agreement in the event of award of contract to us.</p>
        <p>We further confirm that we have indicated prices in the schedule of rates, considering the detailed description of items given therein, and that the rates quoted include the price for all works, activities and supply mentioned in the item descriptions.</p>
        <p>We declare that our firm has never been declared ineligible for procurement proceedings, has no conflict of interest in the proposed procurement proceedings, and has not been punished by any authority in the related profession or business to date.</p>
      </div>
      <div className="mt-8 space-y-1">
        <p>Name: <b>{f.signatory}</b></p>
        <p>Designation: <b>{f.designation}</b></p>
        <div className="flex items-end gap-2 pt-4"><span>Signature and stamp:</span><SigLine sig={f.signature} h="h-14" className="w-56" /></div>
        <p>For and on behalf of <b>{f.name}</b></p>
      </div>
    </Page>
  );
}

export function JvAgreement({ s }: P) {
  const [l, ...subs] = s.firms;
  const label = (i: number) => (i === 0 ? "Lead Partner" : i === 1 ? "Sub Partner" : "Third Partner");
  return (
    <Page letterhead={jvLetterhead(s)}>
      <H>Joint Venture Agreement</H>
      <p className="mb-3 text-justify">
        This Agreement is made on <b>{fmtDate(s.bidDate) || "________"}</b> between{" "}
        {s.firms.map((f, i) => (
          <span key={i}>
            M/S <b>{f.name || "________"}</b> ({f.address || "address"}), hereinafter &ldquo;the {label(i).toLowerCase()}&rdquo;{i < s.firms.length - 1 ? ", and " : "."}
          </span>
        ))}
      </p>
      <p className="mb-3 text-justify">
        WHEREAS, <b>{s.entity || "the Employer"}</b> (the &ldquo;Employer&rdquo;) invites bids from registered eligible bidders for the construction of Contract Identification No. <b>{s.ifbNo || "________"}</b>, <b>{s.contractName || "________"}</b> (the &ldquo;Works&rdquo;).
      </p>
      <p className="mb-1">The participation of each partner as a percentage of the total contract value is:</p>
      <ul className="mb-3 list-inside list-disc">
        {s.firms.map((f, i) => (
          <li key={i}>{label(i)} ({f.name || "—"}): <b>{f.sharePercent || "___"}%</b> of total Works</li>
        ))}
      </ul>
      <p className="mb-1">The Joint Venture Partners agree as follows:</p>
      <Items
        items={[
          ["1", "The purpose of this Agreement is to supplement and enhance the technical, financial, and administrative capability of the partners to participate in the bidding process, enter into a contract, and execute the Works if the Contract is awarded."],
          ["2", "All partners shall be jointly and severally liable for the execution of the Works under the contract."],
          ["3", <><b>{l.signatory || "________"}</b>, {l.designation || "JV Representative"} of M/S {l.name || "________"}, is nominated as the authorized representative of this JV with exclusive authority to deal with the Employer, incur liabilities, receive instructions and payments on behalf of all partners, and shall be overall responsible for execution of the Contract.</>],
          ["4", <>The bid shall be submitted in the name of the joint venture: <b>{bidderName(s)}</b>.</>],
          ["5", "All correspondence shall be addressed in this name."],
        ]}
      />
      <p className="mt-3 text-justify">This Agreement comes into force from the date of signing and remains enforced until the issuance of the Defect Liability Certificate, if the Contract is awarded to the joint venture.</p>
      <p className="mt-2">IN WITNESS whereof the parties have caused this Agreement to be executed on the day and year first written above.</p>
      <div className="mt-8 grid grid-cols-2 gap-x-10 gap-y-8">
        {s.firms.map((f, i) => (
          <div key={i}>
            <SigLine sig={f.signature} h="h-14" />
            <p className="mt-1 font-semibold">Binding signature of {label(i)}</p>
            <p>Name: {f.signatory}</p>
            <p>Designation: {f.designation}</p>
            <p className="text-slate-500">M/S {f.name}</p>
          </div>
        ))}
      </div>
      {subs.length === 0 && null}
    </Page>
  );
}

export function JvPoa({ s }: P) {
  const l = lead(s);
  return (
    <Page letterhead={jvLetterhead(s)}>
      <H>Joint Venture Power of Attorney</H>
      <Meta s={s} />
      <p className="mb-3 text-justify">
        As mentioned in the Joint Venture (JV) agreement, we, the partners{" "}
        {s.firms.map((f) => `M/S ${f.name || "________"}`).join(", ")}, hereby delegate Power of Attorney to <b>{l.signatory || "________"}</b>, JV Representative of M/S {l.name || "________"} (the &ldquo;Authorized Representative&rdquo;), to do and execute all or any of the acts below for Contract Identification No. <b>{s.ifbNo || "________"}</b>, <b>{s.contractName || "________"}</b>.
      </p>
      <Items
        items={[
          ["1", "To check related project information."],
          ["2", "To discuss, negotiate, finalize, and sign the Contract Agreement."],
          ["3", "If the contract is awarded to the JV: sign the agreement, submit the performance guarantee and letter of commitment for the bank's line of credit and advance payment guarantee, execute and maintain the contract, submit Interim and Final Payment Certificates, and receive retention money after completion."],
          ["4", "To open a bank account, operate it by his/her signature or by a person authorized by him/her, and obtain VAT/PAN if the tender is awarded to the JV."],
        ]}
      />
      <p className="mt-3 text-justify">The firms agree that all aforesaid acts, deeds and things done by the Authorized Representative shall be construed as acts, deeds and things done by each partner.</p>
      <div className="mt-8 grid grid-cols-2 gap-x-10 gap-y-8">
        {s.firms.map((f, i) => (
          <div key={i}>
            <SigLine sig={f.signature} h="h-14" />
            <p className="mt-1">{f.signatory} ({f.designation})</p>
            <p className="text-slate-500">M/S {f.name}</p>
          </div>
        ))}
      </div>
    </Page>
  );
}

export function Eli1({ s }: P) {
  const l = lead(s);
  return (
    <Page letterhead={head(s)}>
      <H>Form ELI-1: Bidder&apos;s Information Sheet</H>
      <table className="w-full border-collapse">
        <tbody>
          {s.bidderType === "jv" && <Row k="Joint Venture name" v={bidderName(s)} />}
          <Row k="Bidder's legal name" v={s.bidderType === "jv" ? l.name : l.name} />
          {s.bidderType === "jv" && <Row k="In case of JV, legal name of each partner" v={s.firms.map((f) => f.name).join(", ")} />}
          <Row k="Bidder's country of constitution" v={l.country} />
          <Row k="Bidder's year of constitution" v={l.yearOfConstitution} />
          <Row k="Bidder's legal address in country of constitution" v={l.address} />
          <Row k="Bidder's authorized representative" v={[l.signatory, l.designation, l.address, l.phone && `Tel: ${l.phone}`, l.email].filter(Boolean).join(", ")} />
          <Row k="Employer SSF No. (mandatory for eligibility)" v={l.ssfNo} />
        </tbody>
      </table>
      <p className="mt-4 font-semibold">Attached are copies of the following original documents:</p>
      <ol className="mt-1 list-inside list-decimal space-y-1">
        <li>In case of single entity, articles of incorporation or constitution of the legal entity named above, in accordance with ITB 4.1 and 4.2.</li>
        <li>Authorization to represent the firm or JV named above, in accordance with ITB 20.2.</li>
        <li>In case of JV, letter of intent to form JV or JV agreement, in accordance with ITB 4.1.</li>
        <li>In case of a government-owned entity, any additional documents required to comply with ITB 4.5.</li>
      </ol>
    </Page>
  );
}

export function Eli2({ s }: P) {
  return (
    <Page letterhead={head(s)}>
      <H>Form ELI-2: JV Information Sheet</H>
      <p className="mb-3">Joint Venture name: <b>{bidderName(s)}</b></p>
      {s.firms.map((f, i) => (
        <table key={i} className="mb-5 w-full border-collapse">
          <caption className="mb-1 text-left font-semibold">Partner {i + 1}{i === 0 ? " (Lead)" : ""}</caption>
          <tbody>
            <Row k="Partner's legal name" v={f.name} />
            <Row k="Country of constitution" v={f.country} />
            <Row k="Year of constitution" v={f.yearOfConstitution} />
            <Row k="Legal address" v={f.address} />
            <Row k="Authorized representative" v={[f.signatory, f.designation, f.phone && `Tel: ${f.phone}`, f.email].filter(Boolean).join(", ")} />
            <Row k="Share in the JV" v={f.sharePercent && `${f.sharePercent}%`} />
          </tbody>
        </table>
      ))}
    </Page>
  );
}

export function EnvelopeLabel({ s, title, tech }: P & { title: string; tech?: boolean }) {
  const f = lead(s);
  return (
    <Page>
      <div className="flex min-h-[250mm] flex-col justify-between border-2 border-dashed border-slate-400 p-8">
        <div>
          <p className="text-[11px] uppercase tracking-widest text-slate-500">From (Bidder)</p>
          <p className="text-base font-bold">{bidderName(s) || "—"}</p>
          <p>{f.address}</p>
          <p>{f.phone}</p>
        </div>
        <div className="text-center">
          <p className="text-2xl font-extrabold uppercase">{title}</p>
          <p className="mt-2 text-base">{s.contractName}</p>
          <p className="mt-1">IFB No.: <b>{s.ifbNo}</b></p>
          <p className="mt-6 text-lg font-bold uppercase text-red-700">
            {tech ? "Do not open before the bid opening" : "Do not open — to be opened only after technical evaluation"}
          </p>
        </div>
        <div className="text-right">
          <p className="text-[11px] uppercase tracking-widest text-slate-500">To (Employer)</p>
          <p className="text-base font-bold">{s.entity}</p>
          <p>{s.entityAddress}</p>
        </div>
      </div>
    </Page>
  );
}
