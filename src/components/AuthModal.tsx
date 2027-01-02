"use client";
import { useState } from "react";
import clsx from "clsx";
import { X } from "lucide-react";
import { useAuth } from "@/lib/auth-store";

export default function AuthModal({ onClose }: { onClose: () => void }) {
  const [mode, setMode] = useState<"login" | "register" | "reset">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const { submit, google, error, notice, configured } = useAuth();

  const go = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const ok = await submit(mode, mode === "register" ? { name, email, password } : { email, password });
    setBusy(false);
    if (ok) onClose();
  };

  const withGoogle = async () => {
    setBusy(true);
    const ok = await google();
    setBusy(false);
    if (ok) onClose();
  };

  const input = "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-gov-navy focus:ring-2 focus:ring-gov-navy/20";

  return (
    <div className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
      <form onSubmit={go} className="w-full max-w-sm rounded-xl border border-slate-200 bg-white p-6 shadow-2xl">
        <div className="mb-4 flex items-start justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900">{mode === "login" ? "Log in" : mode === "register" ? "Create account" : "Reset password"}</h3>
            <p className="text-xs text-slate-500">Your bid drafts and rates are saved to your account and open on any computer you log in from.</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="text-slate-400 hover:text-slate-700"><X size={18} /></button>
        </div>
        {!configured && <p className="mb-3 rounded-lg bg-amber-50 p-2 text-xs text-amber-800">Firebase is not set up yet. Add the NEXT_PUBLIC_FIREBASE_* values to .env.local and restart.</p>}
        {mode !== "reset" && (
        <div className="mb-4 flex gap-1 rounded-lg bg-slate-100 p-1">
          {(["login", "register"] as const).map((m) => (
            <button key={m} type="button" onClick={() => setMode(m)} className={clsx("flex-1 rounded-md py-1.5 text-xs font-semibold", mode === m ? "bg-white text-gov-navy shadow-sm" : "text-slate-600")}>
              {m === "login" ? "Log in" : "Register"}
            </button>
          ))}
        </div>
        )}
        <div className="space-y-3">
          {mode === "register" && <input className={input} placeholder="Full name" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" required />}
          <input className={input} type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required />
          {mode !== "reset" && <input className={input} type="password" placeholder={mode === "register" ? "Password (8+ characters)" : "Password"} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete={mode === "register" ? "new-password" : "current-password"} required minLength={mode === "register" ? 8 : 1} />}
        </div>
        {notice && <p className="mt-3 rounded-lg bg-emerald-50 p-2 text-xs text-emerald-800">{notice}</p>}
        {error && <p className="mt-3 rounded-lg bg-rose-50 p-2 text-xs text-rose-700">{error}</p>}
        <button disabled={busy || !configured} className="mt-4 w-full rounded-lg bg-gov-navy py-2 text-sm font-semibold text-white hover:bg-blue-900 disabled:opacity-60">
          {busy ? "Please wait…" : mode === "login" ? "Log in" : mode === "register" ? "Create account" : "Send reset email"}
        </button>
        {mode !== "reset" && (
          <>
            <div className="my-3 flex items-center gap-3 text-[11px] text-slate-400"><span className="h-px flex-1 bg-slate-200" /> or <span className="h-px flex-1 bg-slate-200" /></div>
            <button type="button" disabled={busy || !configured} onClick={withGoogle} className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60">
              <svg viewBox="0 0 48 48" className="size-4" aria-hidden><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.6 5.9c4.5-4.2 7-10.3 7-17.6z"/><path fill="#FBBC05" d="M10.5 28.7c-.5-1.4-.8-3-.8-4.7s.3-3.2.8-4.7l-7.9-6.1C1 16.4 0 20.1 0 24s1 7.6 2.6 10.8l7.9-6.1z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.6-5.9c-2.1 1.4-4.9 2.3-8.3 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z"/></svg>
              Continue with Google
            </button>
          </>
        )}
        <div className="mt-3 text-[11px] text-slate-500">
          {mode === "login" && <button type="button" onClick={() => setMode("reset")} className="font-medium text-gov-navy hover:underline">Forgot password?</button>}
          {mode === "reset" && <button type="button" onClick={() => setMode("login")} className="font-medium text-gov-navy hover:underline">Back to log in</button>}
        </div>
      </form>
    </div>
  );
}
