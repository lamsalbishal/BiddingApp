import { BidState } from "@/lib/types";
import * as D from "./documents";
import * as T from "./technical";
import * as B from "./sbd";

export function renderDoc(id: string, s: BidState) {
  if (id === "lob") return <D.LetterOfBid s={s} />;
  if (id === "lotb") return <D.LetterOfTechnicalBid s={s} />;
  if (id === "lopb") return <D.LetterOfPriceBid s={s} />;
  if (id === "jv-agreement") return <D.JvAgreement s={s} />;
  if (id === "jv-poa") return <D.JvPoa s={s} />;
  if (id.startsWith("poa-")) return <D.PowerOfAttorney s={s} i={Number(id.slice(4))} />;
  if (id.startsWith("decl-")) return <D.Declaration s={s} i={Number(id.slice(5))} />;
  if (id === "eli1") return <D.Eli1 s={s} />;
  if (id === "eli2") return <D.Eli2 s={s} />;
  if (id.startsWith("eli3-")) return <T.Eli3 s={s} i={Number(id.slice(5))} />;
  if (id.startsWith("lit1-")) return <T.Lit1 s={s} i={Number(id.slice(5))} />;
  if (id.startsWith("fin1-")) return <T.Fin1 s={s} i={Number(id.slice(5))} />;
  if (id.startsWith("fin2-")) return <T.Fin2 s={s} i={Number(id.slice(5))} />;
  if (id.startsWith("fin3-")) return <T.Fin3 s={s} i={Number(id.slice(5))} />;
  if (id.startsWith("fin5-")) return <T.Fin5 s={s} i={Number(id.slice(5))} />;
  if (id === "per1") return <B.Per1 s={s} />;
  if (id.startsWith("per2-")) return <B.Per2 s={s} i={Number(id.slice(5))} />;
  if (id === "equ") return <B.Equ s={s} />;
  if (id.startsWith("equ-")) return <B.Equ s={s} i={Number(id.slice(4))} />;
  if (id.startsWith("exp1-")) return <B.Exp1 s={s} i={Number(id.slice(5))} />;
  if (id.startsWith("exp2a-") || id.startsWith("exp2b-")) {
    const [, f, k] = id.split("-");
    return <B.Exp2 s={s} i={Number(f)} k={Number(k)} kind={id[4] as "a" | "b"} />;
  }
  if (id === "adj") return <B.PriceAdjust s={s} />;
  if (id === "bsec") return <B.BidSecurity s={s} />;
  if (id === "fin4") return <T.Fin4 s={s} />;
  if (id === "fraud") return <T.FraudDeclaration s={s} />;
  if (id === "mobil") return <T.Mobilization s={s} />;
  if (id === "siteorg") return <T.SiteOrg s={s} />;
  if (id === "method") return <T.Method s={s} />;
  return null;
}
