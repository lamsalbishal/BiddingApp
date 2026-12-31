"use client";
import { useRef } from "react";
import { ImageUp, Trash2 } from "lucide-react";

/** Upload a company seal/stamp image; shrunk to 480px so it stays light in browser storage. */
export default function StampUpload({ value, onChange }: { value?: string; onChange: (v: string) => void }) {
  const file = useRef<HTMLInputElement>(null);

  const load = (f?: File) => {
    if (!f) return;
    const r = new FileReader();
    r.onload = () => {
      const img = new Image();
      img.onload = () => {
        const k = Math.min(1, 480 / Math.max(img.width, img.height));
        const c = document.createElement("canvas");
        c.width = Math.round(img.width * k);
        c.height = Math.round(img.height * k);
        c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
        onChange(c.toDataURL("image/png"));
      };
      img.src = String(r.result);
    };
    r.readAsDataURL(f);
  };

  return (
    <div className="flex items-center gap-4">
      <div className="grid size-24 shrink-0 place-items-center overflow-hidden rounded-lg border border-dashed border-slate-400 bg-slate-50">
        {value ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={value} alt="Company stamp" className="max-h-full max-w-full object-contain" />
        ) : (
          <span className="px-2 text-center text-[11px] text-slate-400">No stamp</span>
        )}
      </div>
      <div className="space-y-2 text-xs font-medium">
        <p className="font-normal text-slate-500">Upload a photo or scan of the company seal. White background is dropped when printed. It prints beside the signature.</p>
        <div className="flex gap-3">
          <button type="button" onClick={() => file.current?.click()} className="flex items-center gap-1 text-blue-900 hover:underline">
            <ImageUp size={13} /> {value ? "Replace stamp" : "Upload stamp"}
          </button>
          {value && (
            <button type="button" onClick={() => onChange("")} className="flex items-center gap-1 text-slate-600 hover:text-red-600">
              <Trash2 size={13} /> Remove
            </button>
          )}
        </div>
        <input ref={file} type="file" accept="image/png,image/jpeg" hidden onChange={(e) => { load(e.target.files?.[0]); e.target.value = ""; }} />
      </div>
    </div>
  );
}
