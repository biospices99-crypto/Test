import { useEffect, useRef } from 'react';

interface Helix {
  /** horizontal centre as a fraction of the width */
  cx: number;
  /** radius as a fraction of the shorter screen side */
  r: number;
  tilt: number;
  speed: number;
  phase: number;
  alpha: number;
}

const HELICES: Helix[] = [
  { cx: 0.82, r: 0.115, tilt: 0.22, speed: 0.35, phase: 0, alpha: 1 },
  { cx: 0.12, r: 0.07, tilt: -0.3, speed: -0.25, phase: 2, alpha: 0.55 },
  { cx: 0.5, r: 0.045, tilt: 0.12, speed: 0.2, phase: 4, alpha: 0.28 },
];

const STRAND_A = [212, 183, 121]; // gold
const STRAND_B = [86, 180, 233]; // sky blue
const RUNG = [25, 179, 136]; // teal

const rgba = (c: number[], a: number) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;

/** Slowly rotating 3D double helices with depth, glow and floating particles, drawn on one canvas. */
export function HelixBackground() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const particles = Array.from({ length: 46 }, (_, i) => ({
      x: (Math.sin(i * 12.9898) * 43758.5453) % 1,
      y: (Math.sin(i * 78.233) * 12345.6789) % 1,
      s: 0.6 + ((i * 37) % 10) / 6,
      v: 0.015 + ((i * 13) % 10) / 400,
    }));
    let w = 0;
    let h = 0;
    let raf = 0;
    let last = performance.now();
    let time = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const drawHelix = (hx: Helix, mobile: boolean) => {
      const r = hx.r * Math.min(w, h) * (mobile ? 1.25 : 1.6);
      const pitch = r * 3.6;
      const step = pitch / 10.5;
      const cx = hx.cx * w;
      const len = Math.hypot(w, h) * 1.2;
      const baseAlpha = hx.alpha * (mobile ? 0.5 : 0.85);
      const phase = hx.phase + time * hx.speed;

      ctx.save();
      ctx.translate(cx, h / 2);
      ctx.rotate(hx.tilt);
      ctx.globalCompositeOperation = 'lighter';

      const points: Array<{ x: number; y: number; z: number; strand: number }> = [];
      const rungs: Array<{ x1: number; y1: number; x2: number; y2: number; z: number }> = [];
      for (let u = -len / 2; u <= len / 2; u += step / 2) {
        const phi = phase + (Math.PI * 2 * u) / pitch;
        for (let k = 0; k < 2; k++) {
          const a = phi + k * Math.PI;
          const z = Math.sin(a);
          const sc = 1 / (1 - z / 5);
          points.push({ x: r * Math.cos(a) * sc, y: u * sc, z, strand: k });
        }
      }
      for (let u = -len / 2; u <= len / 2; u += step) {
        const phi = phase + (Math.PI * 2 * u) / pitch;
        const z = Math.sin(phi);
        const sc = 1 / (1 - z / 5);
        const sc2 = 1 / (1 + z / 5);
        rungs.push({ x1: r * Math.cos(phi) * sc, y1: u * sc, x2: -r * Math.cos(phi) * sc2, y2: u * sc2, z });
      }

      // back rungs and strands first, front last, so depth reads correctly
      ctx.lineCap = 'round';
      rungs.forEach((g) => {
        const depth = 0.35 + 0.25 * g.z;
        ctx.strokeStyle = rgba(RUNG, 0.28 * baseAlpha * depth * 2);
        ctx.lineWidth = Math.max(1, r * 0.035);
        ctx.beginPath();
        ctx.moveTo(g.x1, g.y1);
        ctx.lineTo(g.x2, g.y2);
        ctx.stroke();
      });

      [...points].sort((a, b) => a.z - b.z).forEach((p) => {
        const near = (p.z + 1) / 2; // 0 back .. 1 front
        const col = p.strand === 0 ? STRAND_A : STRAND_B;
        const size = r * (0.045 + 0.07 * near);
        const a = baseAlpha * (0.18 + 0.82 * near);
        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, size * 3.2);
        g.addColorStop(0, rgba(col, a));
        g.addColorStop(0.35, rgba(col, a * 0.35));
        g.addColorStop(1, rgba(col, 0));
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(p.x, p.y, size * 3.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = rgba([255, 250, 235], a * 0.9);
        ctx.beginPath();
        ctx.arc(p.x, p.y, size * 0.45, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.restore();
    };

    const frame = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.1);
      last = now;
      time += dt;
      ctx.clearRect(0, 0, w, h);
      const mobile = w < 700;
      HELICES.slice(0, mobile ? 2 : 3).forEach((hx) => drawHelix(hx, mobile));
      ctx.globalCompositeOperation = 'lighter';
      particles.forEach((p) => {
        const y = (((p.y - time * p.v) % 1) + 1) % 1;
        const x = ((p.x % 1) + 1) % 1;
        const tw = 0.5 + 0.5 * Math.sin(time * 0.8 + p.s * 5);
        ctx.fillStyle = `rgba(160,220,235,${0.05 + 0.22 * tw})`;
        ctx.beginPath();
        ctx.arc(x * w, y * h, p.s * 1.4, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalCompositeOperation = 'source-over';
      if (!reduced && !document.hidden) raf = requestAnimationFrame(frame);
    };

    const onVisibility = () => {
      if (!document.hidden && !reduced) {
        last = performance.now();
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(frame);
      }
    };

    resize();
    raf = requestAnimationFrame(frame);
    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-surface-base print:hidden" aria-hidden>
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_75%_20%,rgba(32,91,85,0.55),transparent_60%),radial-gradient(ellipse_at_10%_90%,rgba(40,70,120,0.35),transparent_55%)]" />
      <canvas ref={ref} className="absolute inset-0 h-full w-full" />
      <div className="absolute inset-0 bg-[linear-gradient(to_bottom,rgba(16,43,53,0.55),rgba(16,43,53,0.25)_40%,rgba(16,43,53,0.7))]" />
    </div>
  );
}
