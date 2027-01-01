"use client";
import { useEffect, useRef, useState } from "react";
import SignaturePadLib from "signature_pad";
import { Eraser, ImageUp, Trash2 } from "lucide-react";

/** Turn a photo or scan of a signature into a transparent PNG: white paper is removed and the empty margins are cropped. */
async function cleanSignature(src: string): Promise<string> {
  const img = new Image();
  img.src = src;
  await img.decode();
  const scale = Math.min(1, 900 / img.naturalWidth);
  const w = Math.max(1, Math.round(img.naturalWidth * scale));
  const h = Math.max(1, Math.round(img.naturalHeight * scale));
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d", { willReadFrequently: true })!;
  ctx.drawImage(img, 0, 0, w, h);
  const data = ctx.getImageData(0, 0, w, h);
  const px = data.data;
  // paper colour = bright background; fade pixels out as they get close to it
  const LOW = 150;
  const HIGH = 225;
  let minX = w, minY = h, maxX = -1, maxY = -1;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      const lum = 0.299 * px[i] + 0.587 * px[i + 1] + 0.114 * px[i + 2];
      const ink = Math.min(1, Math.max(0, (HIGH - lum) / (HIGH - LOW)));
      const a = Math.round(px[i + 3] * ink);
      px[i + 3] = a;
      if (a > 24) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (maxX < 0) return src; // nothing that looks like ink: keep the original
  ctx.putImageData(data, 0, 0);
  const pad = 6;
  const sx = Math.max(0, minX - pad);
  const sy = Math.max(0, minY - pad);
  const sw = Math.min(w - sx, maxX - minX + 1 + pad * 2);
  const sh = Math.min(h - sy, maxY - minY + 1 + pad * 2);
  const out = document.createElement("canvas");
  out.width = sw;
  out.height = sh;
  out.getContext("2d")!.drawImage(c, sx, sy, sw, sh, 0, 0, sw, sh);
  return out.toDataURL("image/png");
}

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
    r.onload = async () => {
      pad.current?.clear();
      setDrawing(false);
      const raw = String(r.result);
      try {
        onChange(await cleanSignature(raw));
      } catch {
        onChange(raw);
      }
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
          <img src={value} alt="Saved signature" className="pointer-events-none absolute inset-0 m-auto max-h-full max-w-full object-contain" />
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
