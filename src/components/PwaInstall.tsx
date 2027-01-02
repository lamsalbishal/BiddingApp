"use client";
import { useEffect, useState } from "react";
import { Download, Share, X } from "lucide-react";

interface InstallEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

const BASE = process.env.NEXT_PUBLIC_BASE_PATH || "";
const HIDE_KEY = "bd.install.hidden";

/** Registers the service worker and offers "install app": native prompt on Android/desktop, instructions on iPhone. */
export default function PwaInstall() {
  const [evt, setEvt] = useState<InstallEvent | null>(null);
  const [ios, setIos] = useState(false);
  const [hidden, setHidden] = useState(true);

  useEffect(() => {
    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") {
      navigator.serviceWorker.register(`${BASE}/sw.js`).catch(() => {});
    }
    const standalone = window.matchMedia("(display-mode: standalone)").matches || (navigator as unknown as { standalone?: boolean }).standalone === true;
    if (standalone) return;
    const ua = navigator.userAgent;
    const iosDevice = /iPad|iPhone|iPod/.test(ua) || (ua.includes("Mac") && "ontouchend" in document);
    const t = setTimeout(() => {
      setIos(iosDevice);
      setHidden(localStorage.getItem(HIDE_KEY) === "1");
    }, 0);
    const onPrompt = (e: Event) => { e.preventDefault(); setEvt(e as InstallEvent); };
    const onInstalled = () => { setEvt(null); setHidden(true); };
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      clearTimeout(t);
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  const close = () => { localStorage.setItem(HIDE_KEY, "1"); setHidden(true); };
  const install = async () => {
    if (!evt) return;
    await evt.prompt();
    const { outcome } = await evt.userChoice;
    setEvt(null);
    if (outcome === "accepted") setHidden(true);
  };

  if (hidden || (!evt && !ios)) return null;
  return (
    <div className="no-print fixed inset-x-3 bottom-3 z-50 mx-auto flex max-w-md items-center gap-3 rounded-xl border border-slate-200 bg-white p-3 shadow-2xl">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`${BASE}/icons/icon-192.png`} alt="" className="size-11 shrink-0 rounded-lg" />
      <div className="min-w-0 flex-1 text-xs text-slate-600">
        <p className="text-sm font-bold text-slate-900">Install Bid Desk</p>
        {evt ? (
          <p>Add it to your home screen. Opens like an app and works offline.</p>
        ) : (
          <p>Tap <Share className="inline size-3.5 align-text-bottom" /> Share, then <b>Add to Home Screen</b>.</p>
        )}
      </div>
      {evt && (
        <button onClick={install} className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-gov-navy px-3 py-2 text-xs font-semibold text-white hover:bg-blue-900">
          <Download className="size-3.5" /> Install
        </button>
      )}
      <button onClick={close} aria-label="Dismiss" className="shrink-0 text-slate-400 hover:text-slate-700"><X size={16} /></button>
    </div>
  );
}
