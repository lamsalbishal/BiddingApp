"use client";
import { useEffect, useRef, useState } from "react";
import SignaturePadLib from "signature_pad";
import { Eraser, ImageUp, Trash2 } from "lucide-react";

/** Draw or upload a signature; emits a transparent PNG data URL. */
export default function SignaturePad({ value, onChange }: { value?: string; onChange: (v: string) => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const pad = useRef<SignaturePadLib | null>(null);
  const file = useRef<HTMLInputElement>(null);
  const [drawing, setDrawing] = useState(false);

  useEffect(() => {
    const c = canvas.current!;
    const ratio = Math.max(window.devicePixelRatio || 1, 1);
    c.width = c.offsetWidth * ratio;
    c.height = c.offsetHeight * ratio;
    c.getContext("2d")!.scale(ratio, ratio);
    const p = new SignaturePadLib(c, { penColor: "#111827", minWidth: 0.8, maxWidth: 2.4 });
    p.addEventListener("endStroke", () => {
      onChange(p.toDataURL("image/png"));
      setDrawing(true);
    });
    pad.current = p;
    return () => p.off();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const clear = () => {
    pad.current?.clear();
    setDrawing(false);
    onChange("");
  };

  const upload = (f?: File) => {
    if (!f) return;
    const r = new FileReader();
    r.onload = () => {
      pad.current?.clear();
      setDrawing(false);
      onChange(String(r.result));
    };
    r.readAsDataURL(f);
  };

  const showPreview = !!value && !drawing;

  return (
    <div>
      <div className="relative h-28 overflow-hidden rounded-lg border border-dashed border-slate-400 bg-slate-50">
        <canvas ref={canvas} className="absolute inset-0 h-full w-full touch-none" />
        {showPreview && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={value} alt="Saved signature" className="pointer-events-none absolute inset-0 m-auto max-h-full max-w-full bg-slate-50 object-contain" />
        )}
        {!value && <span className="pointer-events-none absolute inset-0 grid place-items-center text-xs text-slate-400">Sign here with mouse, finger or pen</span>}
      </div>
      <div className="mt-2 flex gap-3 text-xs font-medium">
        <button type="button" onClick={clear} className="flex items-center gap-1 text-slate-600 hover:text-red-600">
          {value ? <Trash2 size={13} /> : <Eraser size={13} />} {value ? "Remove" : "Clear"}
        </button>
        <button type="button" onClick={() => file.current?.click()} className="flex items-center gap-1 text-blue-900 hover:underline">
          <ImageUp size={13} /> Upload image
        </button>
        <input ref={file} type="file" accept="image/png,image/jpeg" hidden onChange={(e) => upload(e.target.files?.[0])} />
      </div>
    </div>
  );
}
