import { ReactNode, createContext, useContext } from "react";
import type { ExtraStamp } from "@/lib/types";

export function Page({ children, letterhead }: { children: ReactNode; letterhead?: ReactNode }) {
  return (
    <section className="a4 mx-auto mb-6 bg-white text-[12.5px] leading-[1.45] text-black shadow-md ring-1 ring-slate-200 print:mb-0 print:shadow-none print:ring-0">
      {letterhead}
      {children}
    </section>
  );
}

export function Blank({ v, w = "w-40" }: { v?: string; w?: string }) {
  return v?.trim() ? (
    <span className="font-semibold">{v}</span>
  ) : (
    <span className={`inline-block ${w} border-b border-dotted border-black align-baseline`}>&nbsp;</span>
  );
}

export function H({ children }: { children: ReactNode }) {
  return <h2 className="mb-3 text-center text-[15px] font-bold uppercase tracking-wide">{children}</h2>;
}

export function Row({ k, v, bold }: { k: string; v?: string; bold?: boolean }) {
  return (
    <tr className="align-top">
      <td className={"w-[45%] border border-black p-1.5" + (bold ? " font-bold" : "")}>{k}</td>
      <td className="whitespace-pre-line border border-black p-1.5">{v?.trim() ? v : <>&nbsp;</>}</td>
    </tr>
  );
}

/* eslint-disable @next/next/no-img-element */
export function SigImg({ sig, sigScale = 100 }: { sig?: string; sigScale?: number }) {
  const k = Math.min(250, Math.max(30, sigScale)) / 100;
  return sig ? (
    <img src={sig} alt="signature" style={{ maxHeight: `${22 * k}mm`, maxWidth: `${48 * k}mm` }} className="absolute bottom-0.5 left-1 object-contain mix-blend-multiply" />
  ) : null;
}

/** Set by the page wrapper in a JV: `all` = stamps of every partner for files the user chose. */
export const StampContext = createContext<{ jv: boolean; all: { src: string; scale: number }[] | null } | null>(null);

export function StampImg({ stamp, stampScale = 100, more }: { stamp?: string; stampScale?: number; more?: ExtraStamp[] }) {
  const ctx = useContext(StampContext);
  const own = [{ src: stamp, scale: stampScale }, ...(ctx?.jv ? [] : (more ?? []).map((m) => ({ src: m.src, scale: m.scale ?? 100 })))].filter((x) => x.src);
  const all = ctx?.all ?? own;
  if (!all.length) return null;
  return (
    <div className="pointer-events-none absolute -bottom-[5mm] left-[55%] flex items-end -space-x-[6mm]">
      {all.map((x, n) => {
        const k = Math.min(250, Math.max(30, x.scale)) / 100;
        return <img key={n} src={x.src} alt="company stamp" style={{ height: `${30 * k}mm`, width: `${30 * k}mm` }} className="max-w-none shrink-0 object-contain opacity-90 mix-blend-multiply" />;
      })}
    </div>
  );
}

export function SigLine({ sig, sigScale, stamp, stampScale, moreStamps, h = "h-16", className = "" }: { sig?: string; sigScale?: number; stamp?: string; stampScale?: number; moreStamps?: ExtraStamp[]; h?: string; className?: string }) {
  return (
    <div className={`relative border-b border-black ${h} ${className}`}>
      <SigImg sig={sig} sigScale={sigScale} />
      <StampImg stamp={stamp} stampScale={stampScale} more={moreStamps} />
    </div>
  );
}

export function Sign({ name, capacity, on, sig, sigScale, stamp, stampScale, moreStamps }: { name: string; capacity: string; on: string; sig?: string; sigScale?: number; stamp?: string; stampScale?: number; moreStamps?: ExtraStamp[] }) {
  return (
    <div className="mt-8 space-y-1.5">
      <p>Name: <Blank v={name} w="w-64" /></p>
      <p>In the capacity of: <Blank v={capacity} w="w-56" /></p>
      <div className="flex items-end gap-2 pt-4">
        <span>Signed:</span>
        <SigLine sig={sig} sigScale={sigScale} stamp={stamp} stampScale={stampScale} moreStamps={moreStamps} h="h-14" className="w-56" />
        <span className="text-slate-500">(signature and stamp)</span>
      </div>
      <p>Duly authorized to sign the Bid for and on behalf of <Blank v={on} w="w-56" /></p>
    </div>
  );
}
