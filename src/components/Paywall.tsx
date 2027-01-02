"use client";
import { X } from "lucide-react";
import { useAccess } from "@/lib/access";

export default function Paywall({ onClose }: { onClose: () => void }) {
  const { site } = useAccess();
  return (
    <div className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
      <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-2xl">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900">Subscription needed</h3>
            <p className="mt-1 text-sm text-slate-600">Your {site.freePrints} free print / PDF has been used. Subscribe to print and download more.</p>
          </div>
          <button onClick={onClose} aria-label="Close" className="text-slate-400 hover:text-slate-700"><X size={18} /></button>
        </div>
        <ol className="mt-4 list-decimal space-y-2 pl-5 text-sm text-slate-700">
          <li>Pay{site.price ? ` ${site.price}` : ""} by <b>eSewa</b> to <b className="whitespace-nowrap">{site.esewaNumber}</b>.</li>
          <li>Write <b>{site.contactEmail}</b> in the eSewa remarks.</li>
          <li>Send the payment screenshot to <b className="whitespace-nowrap">{site.contactPhone}</b>{site.contactEmail ? <> or <b>{site.contactEmail}</b></> : null}.</li>
          <li>We switch on your subscription, then reopen this page and press Print again.</li>
        </ol>
        <div className="mt-5 flex justify-end gap-2">
          <a href={`tel:${site.contactPhone.replace(/[^+\d]/g, "")}`} className="rounded-lg bg-slate-100 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-200">Call</a>
          <button onClick={onClose} className="rounded-lg bg-gov-navy px-4 py-2 text-sm font-medium text-white hover:bg-blue-900">Close</button>
        </div>
      </div>
    </div>
  );
}
