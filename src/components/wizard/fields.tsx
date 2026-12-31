import clsx from "clsx";
import { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

export function Field({
  label, value, onChange, placeholder, type = "text", hint, className,
}: {
  label: string; value: string; onChange: (v: string) => void; placeholder?: string;
  type?: string; hint?: string; className?: string;
}) {
  return (
    <label className={clsx("block", className)}>
      <span className="mb-1 block text-xs font-semibold text-slate-700">{label}</span>
      <input
        type={type}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs sm:text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-gov-navy focus:ring-2 focus:ring-gov-navy/20"
      />
      {hint && <span className="mt-1 block text-xs text-slate-500">{hint}</span>}
    </label>
  );
}

export function Segmented<T extends string>({
  value, onChange, options,
}: { value: T; onChange: (v: T) => void; options: { v: T; label: string; sub?: string }[] }) {
  return (
    <div className={clsx("grid gap-2", options.length === 3 ? "sm:grid-cols-3" : "sm:grid-cols-2")}>
      {options.map((o) => (
        <button
          key={o.v}
          type="button"
          onClick={() => onChange(o.v)}
          className={clsx(
            "rounded-xl border px-4 py-3 text-left transition",
            value === o.v ? "border-gov-navy bg-blue-50 ring-2 ring-gov-navy/20" : "border-slate-300 bg-white hover:border-slate-400",
          )}
        >
          <span className="block text-sm font-semibold text-slate-900">{o.label}</span>
          {o.sub && <span className="block text-xs text-slate-500">{o.sub}</span>}
        </button>
      ))}
    </div>
  );
}

/** Ask the preview to show a form: first id that exists in the current package wins. */
export const gotoDoc = (...ids: string[]) => window.dispatchEvent(new CustomEvent("goto-doc", { detail: ids }));

export function Card({ title, children, action, icon: Icon, sub, doc }: { title: string; children: ReactNode; action?: ReactNode; icon?: LucideIcon; sub?: string; doc?: string[] }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          {Icon && (doc ? (
            <button
              type="button"
              onClick={() => gotoDoc(...doc)}
              title="Show this form in the preview"
              aria-label={`Show ${title} in the preview`}
              className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-gov-navy transition hover:bg-gov-navy hover:text-white"
            >
              <Icon className="size-5" />
            </button>
          ) : (
            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-gov-navy">
              <Icon className="size-5" />
            </div>
          ))}
          <div>
            <h3 className="text-sm font-bold text-slate-900">{title}</h3>
            {sub && <p className="text-[11px] text-slate-500">{sub}</p>}
          </div>
        </div>
        {action}
      </div>
      {children}
    </div>
  );
}
