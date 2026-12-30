"use client";
import dynamic from "next/dynamic";

const RatesApp = dynamic(() => import("./RatesApp"), { ssr: false, loading: () => <div className="grid min-h-screen place-items-center text-sm text-slate-500">Loading…</div> });

export default function RatesLoader() {
  return <RatesApp />;
}
