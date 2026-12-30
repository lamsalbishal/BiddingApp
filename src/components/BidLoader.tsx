"use client";
import dynamic from "next/dynamic";

const BidApp = dynamic(() => import("./BidApp"), {
  ssr: false,
  loading: () => <div className="grid min-h-screen place-items-center text-sm text-stone-500">Loading draft…</div>,
});

export default function BidLoader() {
  return <BidApp />;
}
