"use client";
import { useEffect } from "react";
import { useAccess } from "@/lib/access";

/** Ad banner at the very top. Image, link and on/off come from Firestore `config/site`. */
export default function AdBanner() {
  const { site, loadSite } = useAccess();
  useEffect(() => { loadSite(); }, [loadSite]);
  if (!site.bannerEnabled) return null;
  if (!site.bannerImage) {
    const box = (
      <div className="flex items-center justify-center gap-3 bg-gradient-to-r from-indigo-700 via-violet-700 to-fuchsia-700 px-4 py-3 text-white">
        <span className="rounded bg-white/20 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide">Ad</span>
        <span className="text-base font-bold tracking-tight sm:text-lg">{site.bannerTitle}</span>
        {site.bannerText && <span className="hidden text-sm text-white/85 sm:inline">{site.bannerText}</span>}
      </div>
    );
    return <div className="no-print">{site.bannerLink ? <a href={site.bannerLink} target="_blank" rel="noopener noreferrer sponsored">{box}</a> : box}</div>;
  }
  // eslint-disable-next-line @next/next/no-img-element
  const img = <img src={site.bannerImage} alt={site.bannerAlt || "Advertisement"} className="mx-auto max-h-28 w-full object-contain" />;
  return (
    <div className="no-print bg-white">
      <div className="mx-auto max-w-[1600px]">
        {site.bannerLink ? <a href={site.bannerLink} target="_blank" rel="noopener noreferrer sponsored">{img}</a> : img}
      </div>
    </div>
  );
}
