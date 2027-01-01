import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Minus, Plus, RotateCcw, X } from 'lucide-react';

interface ZoomLightboxProps {
  images: string[];
  startIndex: number;
  open: boolean;
  onClose: () => void;
}

export function ZoomLightbox({ images, startIndex, open, onClose }: ZoomLightboxProps) {
  const [idx, setIdx] = useState(startIndex);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    setIdx(startIndex);
    setScale(1);
  }, [startIndex, open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') setIdx((prev) => (prev + 1) % images.length);
      if (e.key === 'ArrowLeft') setIdx((prev) => (prev - 1 + images.length) % images.length);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, images.length, onClose]);

  if (!open || !images.length) return null;

  return (
    <div className="fixed inset-0 z-[120] flex flex-col items-center justify-center bg-slate-950/95 p-4 backdrop-blur-sm">
      <div className="mb-4 flex items-center gap-1 rounded-lg border border-slate-700/70 bg-slate-900/90 px-2 py-1.5 text-slate-100">
        {images.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => {
                setIdx((prev) => (prev - 1 + images.length) % images.length);
                setScale(1);
              }}
              className="flex h-8 w-8 items-center justify-center rounded-md hover:bg-slate-800 transition-colors cursor-pointer"
              aria-label="Previous"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="min-w-[54px] text-center font-mono text-xs tabular-nums text-slate-300">
              {idx + 1} / {images.length}
            </span>
            <button
              type="button"
              onClick={() => {
                setIdx((prev) => (prev + 1) % images.length);
                setScale(1);
              }}
              className="flex h-8 w-8 items-center justify-center rounded-md hover:bg-slate-800 transition-colors cursor-pointer"
              aria-label="Next"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
            <span className="mx-1 h-4 w-px bg-slate-700" />
          </>
        )}
        <button
          type="button"
          onClick={() => setScale((s) => Math.max(0.75, +(s - 0.35).toFixed(2)))}
          className="flex h-8 w-8 items-center justify-center rounded-md hover:bg-slate-800 transition-colors cursor-pointer"
          aria-label="Zoom out"
        >
          <Minus className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => setScale(1)}
          className="flex h-8 items-center gap-1 rounded-md px-2 font-mono text-xs tabular-nums hover:bg-slate-800 transition-colors cursor-pointer"
          aria-label="Reset zoom"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          {Math.round(scale * 100)}%
        </button>
        <button
          type="button"
          onClick={() => setScale((s) => Math.min(3.5, +(s + 0.35).toFixed(2)))}
          className="flex h-8 w-8 items-center justify-center rounded-md hover:bg-slate-800 transition-colors cursor-pointer"
          aria-label="Zoom in"
        >
          <Plus className="h-4 w-4" />
        </button>
        <span className="mx-1 h-4 w-px bg-slate-700" />
        <button
          type="button"
          onClick={onClose}
          className="flex h-8 w-8 items-center justify-center rounded-md hover:bg-slate-800 transition-colors cursor-pointer"
          aria-label="Close"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div
        className="flex max-h-[82vh] w-full max-w-5xl flex-1 items-center justify-center overflow-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <img
          src={images[idx]}
          alt=""
          referrerPolicy="no-referrer"
          style={{ transform: `scale(${scale})` }}
          className="max-h-[80vh] max-w-full rounded-lg bg-white object-contain p-3 transition-transform duration-150"
        />
      </div>
    </div>
  );
}
