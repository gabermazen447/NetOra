import { useEffect, useRef } from 'react';
import type { Theme } from '../types/store';

interface AmbientBackdropProps {
  theme: Theme;
}

interface Flake {
  x: number;
  y: number;
  r: number;
  vy: number;
  vx: number;
  phase: number;
  amp: number;
  alpha: number;
  crystal: boolean;
}

interface Star {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  baseAlpha: number;
  twinklePhase: number;
  twinkleSpeed: number;
  tint: [number, number, number];
  glow: boolean;
}

const STAR_TINTS: [number, number, number][] = [
  [255, 255, 255],
  [186, 230, 253], // sky-200
  [165, 180, 252], // indigo-300
  [125, 211, 252], // sky-300
  [224, 242, 254], // sky-100
];

export function AmbientBackdrop({ theme }: AmbientBackdropProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const isDark = theme === 'dark';

    // Initialize particles
    const flakes: Flake[] = !isDark
      ? Array.from({ length: width < 640 ? 40 : 62 }, () => {
          const depth = Math.random();
          return {
            x: Math.random() * width,
            y: Math.random() * height,
            r: 1.5 + depth * 3.4,
            vy: 0.38 + depth * 0.85,
            vx: (Math.random() - 0.5) * 0.25,
            phase: Math.random() * Math.PI * 2,
            amp: 0.25 + depth * 0.55,
            alpha: 0.32 + depth * 0.42,
            crystal: depth > 0.72,
          };
        })
      : [];

    const stars: Star[] = isDark
      ? Array.from({ length: width < 640 ? 55 : 92 }, () => {
          const big = Math.random() > 0.78;
          return {
            x: Math.random() * width,
            y: Math.random() * height,
            r: big ? 1.45 + Math.random() * 1.45 : 0.65 + Math.random() * 0.9,
            vx: -0.09 - Math.random() * 0.14,
            vy: 0.045 + Math.random() * 0.09,
            baseAlpha: big ? 0.55 + Math.random() * 0.38 : 0.25 + Math.random() * 0.5,
            twinklePhase: Math.random() * Math.PI * 2,
            twinkleSpeed: 0.009 + Math.random() * 0.018,
            tint: STAR_TINTS[Math.floor(Math.random() * STAR_TINTS.length)],
            glow: big,
          };
        })
      : [];

    const drawSnow = (tick: number) => {
      ctx.clearRect(0, 0, width, height);
      for (const f of flakes) {
        if (!prefersReduced) {
          f.y += f.vy;
          f.x += f.vx + Math.sin(tick * 0.012 + f.phase) * f.amp;
          if (f.y > height + 10) {
            f.y = -10;
            f.x = Math.random() * width;
          }
          if (f.x > width + 10) f.x = -10;
          if (f.x < -10) f.x = width + 10;
        }

        // Soft icy-blue outer halo so snowflakes stay gently visible on light white/slate surfaces
        const grad = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r * 2.1);
        grad.addColorStop(0, `rgba(255, 255, 255, ${Math.min(0.92, f.alpha + 0.18)})`);
        grad.addColorStop(0.42, `rgba(186, 230, 253, ${f.alpha * 0.72})`);
        grad.addColorStop(1, 'rgba(125, 211, 252, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r * 2.1, 0, Math.PI * 2);
        ctx.fill();

        if (f.crystal) {
          ctx.save();
          ctx.translate(f.x, f.y);
          ctx.rotate(tick * 0.006 + f.phase);
          ctx.strokeStyle = `rgba(125, 211, 252, ${f.alpha * 0.55})`;
          ctx.lineWidth = 0.85;
          const arm = f.r * 1.15;
          for (let i = 0; i < 3; i++) {
            ctx.beginPath();
            ctx.moveTo(-arm, 0);
            ctx.lineTo(arm, 0);
            ctx.stroke();
            ctx.rotate(Math.PI / 3);
          }
          ctx.restore();
        }
      }
    };

    const drawSpace = (tick: number) => {
      ctx.clearRect(0, 0, width, height);
      for (const s of stars) {
        if (!prefersReduced) {
          s.x += s.vx;
          s.y += s.vy;
          if (s.x < -12) s.x = width + 12;
          if (s.y > height + 12) s.y = -12;
        }

        const twinkle =
          0.62 + 0.38 * Math.sin(tick * s.twinkleSpeed + s.twinklePhase);
        const alpha = s.baseAlpha * twinkle;
        const [r, g, b] = s.tint;

        if (s.glow) {
          const halo = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.r * 5.2);
          halo.addColorStop(0, `rgba(${r}, ${g}, ${b}, ${alpha * 0.85})`);
          halo.addColorStop(0.28, `rgba(${r}, ${g}, ${b}, ${alpha * 0.32})`);
          halo.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);
          ctx.fillStyle = halo;
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.r * 5.2, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${Math.min(1, alpha + 0.12)})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    let rafId = 0;
    let tick = 0;

    if (prefersReduced) {
      if (isDark) drawSpace(0);
      else drawSnow(0);
    } else {
      const loop = () => {
        tick += 1;
        if (isDark) drawSpace(tick);
        else drawSnow(tick);
        rafId = window.requestAnimationFrame(loop);
      };
      rafId = window.requestAnimationFrame(loop);
    }

    return () => {
      window.removeEventListener('resize', resize);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [theme]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[35]"
    />
  );
}
