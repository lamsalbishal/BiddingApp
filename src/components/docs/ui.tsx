import { ReactNode } from "react";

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

export function Row({ k, v }: { k: string; v?: string }) {
  return (
    <tr className="align-top">
      <td className="w-[45%] border border-black p-1.5">{k}</td>
      <td className="border border-black p-1.5">{v?.trim() ? v : <>&nbsp;</>}</td>
    </tr>
  );
}

/* eslint-disable @next/next/no-img-element */
export function SigImg({ sig }: { sig?: string }) {
  return sig ? <img src={sig} alt="signature" className="absolute bottom-0.5 left-1 max-h-[90%] max-w-[90%] object-contain" /> : null;
}

export function StampImg({ stamp }: { stamp?: string }) {
  return stamp ? (
    <img src={stamp} alt="company stamp" className="pointer-events-none absolute -bottom-3 left-[55%] max-h-[26mm] max-w-[26mm] object-contain opacity-90 mix-blend-multiply" />
  ) : null;
}

export function SigLine({ sig, stamp, h = "h-16", className = "" }: { sig?: string; stamp?: string; h?: string; className?: string }) {
  return (
    <div className={`relative border-b border-black ${h} ${className}`}>
      <SigImg sig={sig} />
      <StampImg stamp={stamp} />
    </div>
  );
}

export function Sign({ name, capacity, on, sig, stamp }: { name: string; capacity: string; on: string; sig?: string; stamp?: string }) {
  return (
    <div className="mt-8 space-y-1.5">
      <p>Name: <Blank v={name} w="w-64" /></p>
      <p>In the capacity of: <Blank v={capacity} w="w-56" /></p>
      <div className="flex items-end gap-2 pt-4">
        <span>Signed:</span>
        <SigLine sig={sig} stamp={stamp} h="h-14" className="w-56" />
        <span className="text-slate-500">(signature and stamp)</span>
      </div>
      <p>Duly authorized to sign the Bid for and on behalf of <Blank v={on} w="w-56" /></p>
    </div>
  );
}
