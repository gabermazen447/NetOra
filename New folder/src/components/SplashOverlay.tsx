import { useMemo } from 'react';
import { X } from 'lucide-react';

interface SplashOverlayProps {
  open: boolean;
  media: string;
  blend: boolean;
  onClose: () => void;
}

export function SplashOverlay({ open, media, blend, onClose }: SplashOverlayProps) {
  const stars = useMemo(
    () =>
      Array.from({ length: 140 }).map((_, i) => ({
        id: i,
        size: i % 3 === 0 ? 2.4 : 1.2,
        left: `${((i * 37) % 100).toFixed(2)}%`,
        top: `${((i * 53) % 100).toFixed(2)}%`,
        delay: `${((i * 19) % 1400) / 1000}s`,
      })),
    []
  );

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="NetOra Store Intro"
      className="fixed inset-0 z-[200] flex items-center justify-center overflow-hidden bg-[radial-gradient(circle_at_center,#071326_0%,#020617_60%,#000000_100%)]"
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Close"
        className="absolute top-5 end-5 z-20 flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white hover:bg-white/20 transition-colors cursor-pointer"
      >
        <X className="h-5 w-5" />
      </button>

      <div className="splash-drift pointer-events-none fixed -inset-1/3 z-0">
        {stars.map((s) => (
          <span
            key={s.id}
            className="splash-star absolute rounded-full bg-white shadow-[0_0_8px_rgba(56,189,248,0.85)]"
            style={{
              width: `${s.size}px`,
              height: `${s.size}px`,
              left: s.left,
              top: s.top,
              animationDelay: s.delay,
            }}
          />
        ))}
      </div>

      <div className="relative z-10 flex flex-col items-center justify-center px-6 text-center">
        {media ? (
          <img
            src={media}
            alt="NETORA Store"
            referrerPolicy="no-referrer"
            className={`max-h-[72vh] w-auto max-w-[90vw] object-contain ${
              blend ? 'mix-blend-screen contrast-125 saturate-125 brightness-105' : ''
            }`}
          />
        ) : (
          <div className="space-y-3">
            <div className="font-display text-5xl md:text-6xl font-bold tracking-[0.18em] text-white">
              NETORA
            </div>
            <div className="font-mono text-xs tracking-[0.28em] text-sky-300/80 uppercase">
              Networking Hardware
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
