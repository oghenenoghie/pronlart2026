"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

/**
 * Pigment flecks rather than party confetti: frame gilt, ink and ash from the
 * palette, plus a few classic paint pigments (vermilion, ultramarine,
 * viridian, ochre, madder) so the fall reads like flakes off a palette.
 */
const PIGMENTS = [
  "#B08D57", // gilt
  "#0B0A08", // ink
  "#A8A39A", // ash
  "#B4442C", // vermilion
  "#2B4C8C", // ultramarine
  "#2F6B55", // viridian
  "#C99A3B", // ochre
  "#9E4760", // madder
];

type Fleck = {
  x: number;
  y: number;
  w: number;
  h: number;
  round: boolean;
  color: string;
  vx: number;
  vy: number;
  rot: number;
  vr: number;
  /** Flip around the horizontal axis, faked by scaling y by cos(tilt). */
  tilt: number;
  vt: number;
  /** Side-to-side drift. */
  sway: number;
  swayRate: number;
  phase: number;
};

const rand = (min: number, max: number) => min + Math.random() * (max - min);

function makeFleck(width: number, y: number): Fleck {
  const strip = Math.random() < 0.3;
  const round = !strip && Math.random() < 0.18;
  return {
    x: rand(0, width),
    y,
    w: strip ? rand(2, 3.5) : rand(5, 10),
    h: strip ? rand(10, 15) : rand(3.5, 7),
    round,
    color: PIGMENTS[Math.floor(Math.random() * PIGMENTS.length)],
    vx: rand(-18, 18),
    vy: rand(70, 150),
    rot: rand(0, Math.PI * 2),
    vr: rand(-2.5, 2.5),
    tilt: rand(0, Math.PI * 2),
    vt: rand(3, 7.5),
    sway: rand(10, 32),
    swayRate: rand(0.8, 1.8),
    phase: rand(0, Math.PI * 2),
  };
}

/**
 * A full-bleed canvas of falling flecks that runs for as long as it is
 * mounted. Draws nothing under prefers-reduced-motion. Sized to its parent,
 * so give the parent a size and position.
 */
export function PaintConfetti({ className }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    // Flecks per second, scaled to the viewport so phones aren't buried.
    const rate = () => Math.max(10, Math.min(34, width / 40));

    const flecks: Fleck[] = [];
    // Opening flurry, staggered above the top edge so it pours in.
    const burst = Math.round(rate() * 1.6);
    for (let i = 0; i < burst; i++) flecks.push(makeFleck(width, rand(-height * 0.6, -10)));

    let frame = 0;
    let last = performance.now();
    let owed = 0;

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;

      owed += dt * rate();
      while (owed >= 1) {
        flecks.push(makeFleck(width, -20));
        owed -= 1;
      }

      ctx.clearRect(0, 0, width, height);
      for (let i = flecks.length - 1; i >= 0; i--) {
        const f = flecks[i];
        f.x += f.vx * dt;
        f.y += f.vy * dt;
        f.rot += f.vr * dt;
        f.tilt += f.vt * dt;
        f.phase += f.swayRate * dt;

        if (f.y > height + 30) {
          flecks.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.translate(f.x + Math.sin(f.phase) * f.sway, f.y);
        ctx.rotate(f.rot);
        ctx.scale(1, Math.cos(f.tilt));
        ctx.globalAlpha = 0.92;
        ctx.fillStyle = f.color;
        if (f.round) {
          ctx.beginPath();
          ctx.arc(0, 0, f.w / 2, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillRect(-f.w / 2, -f.h / 2, f.w, f.h);
        }
        ctx.restore();
      }

      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden className={cn("pointer-events-none", className)} />;
}
