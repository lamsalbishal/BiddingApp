"use client";
import { useState } from "react";
import clsx from "clsx";
import { X } from "lucide-react";
import { useAuth } from "@/lib/auth-store";

export default function AuthModal({ onClose }: { onClose: () => void }) {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const { submit, error } = useAuth();

  const go = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const ok = await submit(mode, mode === "register" ? { name, email, password } : { email, password });
    setBusy(false);
    if (ok) onClose();
  };

  const input = "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-gov-navy focus:ring-2 focus:ring-gov-navy/20";

  return (
    <div className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
      <form onSubmit={go} className="w-full max-w-sm rounded-xl border border-slate-200 bg-white p-6 shadow-2xl">
        <div className="mb-4 flex items-start justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900">{mode === "login" ? "Log in" : "Create account"}</h3>
            <p className="text-xs text-slate-500">Your details are saved on this computer only, encrypted with your password.</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="text-slate-400 hover:text-slate-700"><X size={18} /></button>
        </div>
        <div className="mb-4 flex gap-1 rounded-lg bg-slate-100 p-1">
          {(["login", "register"] as const).map((m) => (
            <button key={m} type="button" onClick={() => setMode(m)} className={clsx("flex-1 rounded-md py-1.5 text-xs font-semibold", mode === m ? "bg-white text-gov-navy shadow-sm" : "text-slate-600")}>
              {m === "login" ? "Log in" : "Register"}
            </button>
          ))}
        </div>
        <div className="space-y-3">
          {mode === "register" && <input className={input} placeholder="Full name" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" required />}
          <input className={input} type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required />
          <input className={input} type="password" placeholder={mode === "register" ? "Password (8+ characters)" : "Password"} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete={mode === "register" ? "new-password" : "current-password"} required minLength={mode === "register" ? 8 : 1} />
        </div>
        {error && <p className="mt-3 rounded-lg bg-rose-50 p-2 text-xs text-rose-700">{error}</p>}
        <button disabled={busy} className="mt-4 w-full rounded-lg bg-gov-navy py-2 text-sm font-semibold text-white hover:bg-blue-900 disabled:opacity-60">
          {busy ? "Please wait…" : mode === "login" ? "Log in" : "Create account"}
        </button>
        <p className="mt-3 text-[11px] text-slate-500">No server. A forgotten password cannot be recovered, so keep a backup (Export in the account menu).</p>
      </form>
    </div>
  );
}
