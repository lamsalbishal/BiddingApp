export type Method = "1S1E" | "1S2E";
/** nq = NCB 1S1E without qualification (up to NRs 20M), q = NCB 1S1E with qualification, 2e = NCB 1S2E */
export type Sbd = "nq" | "q" | "2e";

export interface Person {
  id: string; name: string; position: string; qualification: string; totalExp: string; similarExp: string;
  dob: string; employer: string; employerAddress: string; phone: string; email: string; jobTitle: string;
  yearsWithEmployer: string; history: string;
  contact?: string; fax?: string; jobs?: Job[];
}
export interface ExtraStamp { id: string; src: string; scale?: number }
export interface Board { id: string; name: string; designation: string; signature?: string; sigScale?: number }
export interface Job { id: string; from: string; to: string; desc: string }
export interface Equip {
  id: string; type: string; owned: string; engaged: string; proposed: string;
  /** "owned" fills table (i), "hired" fills table (ii) */
  kind?: "owned" | "hired";
  maker?: string; model?: string; capacity?: string; year?: string; status?: string; location?: string; commitments?: string;
  source?: "Owned" | "Rented" | "Leased" | "Specially manufactured";
  ownerName?: string; ownerAddress?: string; ownerPhone?: string; ownerContact?: string; ownerFax?: string; ownerEmail?: string; agreements?: string;
}
export interface AdjMat { id: string; material: string; unit: string; base: string; source: string }
export interface Exp1 { id: string; from: string; to: string; year: string; contract: string; employer?: string; works?: string; role: string }
export interface Exp2 {
  id: string; contractId: string; awardDate: string; completionDate: string; role: string; amount: string;
  sharePct: string; shareAmount: string; employer: string; similarity: string; production: string;
  /** Employer requirement shown in the left half of the description box */
  similarReq?: string; productionReq?: string;
  contractNo?: string; contractOf?: string;
  employerName?: string; employerAddress?: string; employerPhone?: string; employerEmail?: string;
}
export interface AdjRow { code: string; desc: string; source: string; base: string; range: string; weight: string }
export type BidderType = "single" | "jv";

export interface Firm {
  name: string;
  address: string;
  country: string;
  yearOfConstitution: string;
  regNo: string;
  pan: string;
  phone: string;
  email: string;
  ssfNo: string;
  signatory: string;
  designation: string;
  sharePercent: string;
  /** PNG data URL of the signatory signature, empty if none */
  signature?: string;
  /** PNG/JPEG data URL of the company seal or stamp */
  stamp?: string;
  /** signature print size, percent (100 = default) */
  sigScale?: number;
  /** stamp print size, percent (100 = default) */
  stampScale?: number;
  /** extra stamps printed beside the first one (e.g. engineer or JV seal) */
  stamps?: ExtraStamp[];
  finYears: FinYear[];
  turnover: TurnoverRow[];
  creditLine: string;
  otherResources: string;
  participation: Participation[];
  commitments: Commitment[];
  litigation: string; // empty = no pending litigation
  /** board members who also sign the Power of Attorney */
  board?: Board[];
  experience: Exp1[];
  similar: Exp2[];
}

export interface FinYear {
  label: string;
  totalAssets: string;
  totalLiabilities: string;
  currentAssets: string;
  currentLiabilities: string;
  revenue: string;
  pbt: string;
  pat: string;
}

export interface TurnoverRow {
  year: string;
  amount: string;
  index: string;
}

/** Form ELI-3: bids participated in since 2078-12-03 BS */
export interface Participation {
  id: string;
  office: string;
  contractId: string;
  fund: string;
  loaDate: string;
  status: string;
  takeoverDate: string;
}

/** Form FIN-5: current contract commitments */
export interface Commitment {
  id: string;
  name: string;
  contractor: string;
  employer: string;
  sharePct: string;
  amount: string; // NRs million
  date: string;
  duration: string; // months
  outstanding: string; // NRs million
  monthsLeft: string;
}

export interface BidState {
  sbd: Sbd;
  method: Method;
  bidderType: BidderType;
  entity: string;
  entityAddress: string;
  ifbNo: string;
  contractName: string;
  bidDate: string;
  validityDays: string;
  jvName: string;
  /** legal address of the JV; empty = use the lead partner address */
  jvAddress?: string;
  jvPhone?: string;
  jvEmail?: string;
  /** index of the partner who signs for the JV (POA holder), default lead */
  jvRep?: number;
  /** doc ids that print the stamps of every JV partner on their signing lines */
  jvStampDocs?: string[];
  firms: Firm[];
  govOwned: boolean;
  priceMode: "boq" | "amount";
  priceFigures: string;
  priceWords: string;
  discount: string;
  commissions: string;
  bidSecurityAmount: string;
  bankName: string;
  personnel: Person[];
  equipment: Equip[];
  adjustEnabled: boolean;
  adjust: AdjRow[];
  adjustMaterials?: AdjMat[];
  mobilization: string[];
  /** formatted mobilization schedule (HTML from the editor); falls back to `mobilization` */
  mobilizationHtml?: string;
  methodStatement: string;
  orgChart: string;
  checked: Record<string, boolean>;
}

const uid = () => crypto.randomUUID();

export const emptyFinYear = (label: string): FinYear => ({
  label, totalAssets: "", totalLiabilities: "", currentAssets: "", currentLiabilities: "", revenue: "", pbt: "", pat: "",
});

export const emptyParticipation = (): Participation => ({
  id: uid(), office: "", contractId: "", fund: "GoN", loaDate: "", status: "Running", takeoverDate: "",
});

export const emptyCommitment = (): Commitment => ({
  id: uid(), name: "", contractor: "", employer: "", sharePct: "100", amount: "", date: "", duration: "", outstanding: "", monthsLeft: "12",
});

export const defaultMobilization = [
  "Permits, licenses or documentation to fulfill before starting work will be obtained from municipal and federal bodies.",
  "As per agreement, after getting the mobilization advance, site clearance and other works will be done using the required equipment.",
  "Site office will be constructed and staff will be assigned as specified in the project schedule.",
  "Earthwork and embankment works are done by mobilizing the necessary resources as per schedule.",
  "Construction materials are purchased and stocked as per schedule.",
  "Skilled and unskilled manpower responsible for the project will be used at site as per schedule.",
];

export const emptyFirm = (): Firm => ({
  name: "",
  address: "",
  country: "Nepal",
  yearOfConstitution: "",
  regNo: "",
  pan: "",
  phone: "",
  email: "",
  ssfNo: "",
  signatory: "",
  designation: "",
  sharePercent: "",
  signature: "",
  finYears: [emptyFinYear("2081-82"), emptyFinYear("2080-81"), emptyFinYear("2079-80")],
  turnover: [
    ["2081/2082", "1.04"], ["2080/2081", "1.08"], ["2079/2080", "1.12"], ["2078/2079", "1.22"], ["2077/2078", "1.33"],
  ].map(([year, index]) => ({ year, amount: "", index })),
  creditLine: "",
  otherResources: "",
  participation: [],
  commitments: [],
  litigation: "",
  experience: [],
  similar: [],
});


export const emptyPerson = (): Person => ({
  id: crypto.randomUUID(), name: "", position: "", qualification: "", totalExp: "", similarExp: "", dob: "", employer: "",
  employerAddress: "", phone: "", email: "", jobTitle: "", yearsWithEmployer: "", history: "",
});
export const emptyEquip = (): Equip => ({ id: crypto.randomUUID(), type: "", owned: "", engaged: "", proposed: "", kind: "owned", source: "Owned" });
export const emptyBoard = (): Board => ({ id: crypto.randomUUID(), name: "", designation: "Director", signature: "" });
export const emptyJob = (): Job => ({ id: crypto.randomUUID(), from: "", to: "", desc: "" });
export const emptyAdjMat = (): AdjMat => ({ id: crypto.randomUUID(), material: "", unit: "", base: "", source: "" });
export const emptyExp1 = (): Exp1 => ({ id: crypto.randomUUID(), from: "", to: "", year: "", contract: "", role: "Contractor" });
export const emptyExp2 = (): Exp2 => ({
  id: crypto.randomUUID(), contractId: "", awardDate: "", completionDate: "", role: "Contractor", amount: "", sharePct: "",
  shareAmount: "", employer: "", similarity: "", production: "",
});
export const defaultAdjust = (): AdjRow[] => [
  { code: "A", desc: "Non-adjustable (A)", source: "", base: "", range: "0.15", weight: "0.15" },
  { code: "b", desc: "Labor (b)", source: "NRB National Salary and Wage Rate Index, Construction Labor, or District Rate Fixation Committee rate", base: "", range: "", weight: "" },
  { code: "c", desc: "Materials (c)", source: "NRB National Wholesale Price Index, Construction Materials", base: "", range: "", weight: "" },
  { code: "d", desc: "Equipment usage (d)", source: "NRB Wholesale Price Index, Machinery and Equipment, or fuel price fixed by Nepal Oil Corporation", base: "", range: "", weight: "" },
];
