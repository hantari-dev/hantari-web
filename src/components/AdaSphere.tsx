"use client";

import { useEffect, useRef } from "react";

export type AdaMode = "idle" | "thinking" | "answering";

// Blue → violet → pink → orange and back, with a touch of teal
const COLORS = [
  [46, 79, 196], [124, 76, 224], [226, 66, 142], [244, 128, 46], [226, 66, 142],
  [124, 76, 224], [46, 79, 196], [16, 156, 178], [46, 79, 196],
];

function color(u: number, light: number) {
  const x = (((u % 1) + 1) % 1) * 8;
  const i = Math.floor(x);
  return COLORS[i]
    .map((v, k) => v + (COLORS[i + 1][k] - v) * (x - i))
    .map((v) => Math.round(v + (255 - v) * light)) // lighter dots on dark backgrounds
    .join(",");
}

/** Evenly spread points on a sphere */
function spherePoints(n: number) {
  const golden = Math.PI * (3 - Math.sqrt(5));
  return Array.from({ length: n }, (_, i) => {
    const y = 1 - (2 * (i + 0.5)) / n;
    const r = Math.sqrt(1 - y * y);
    return [Math.cos(golden * i) * r, y, Math.sin(golden * i) * r];
  });
}

/** Ada: a small sphere of moving dots. Turns slowly, swirls while she thinks, ripples while she answers. */
export function AdaSphere({ size, mode = "idle", dark = false }: { size: number; mode?: AdaMode; dark?: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const current = useRef<AdaMode>(mode);

  useEffect(() => {
    current.current = mode;
  }, [mode]);

  useEffect(() => {
    const el = canvas.current;
    const ctx = el?.getContext("2d");
    if (!el || !ctx) return;

    const small = size < 64;
    const points = spherePoints(size < 30 ? 38 : small ? 84 : Math.round(Math.min(460, 90 + size * 1.55)));
    const R = size * (small ? 0.43 : 0.41);
    const dot = size < 30 ? 1.25 : small ? size * 0.036 : size * 0.0135 + 0.45;
    const dpr = Math.min(3, Math.max(2, window.devicePixelRatio || 1));
    el.width = el.height = Math.round(size * dpr);

    let t = 0;
    let angle = 0.6;
    let energy = 0; // thinking
    let pulse = 0; // answering

    const draw = () => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, size, size);
      const ca = Math.cos(angle), sa = Math.sin(angle);
      const tilt = 0.42 + 0.12 * Math.sin(t * 0.5);
      const ct = Math.cos(tilt), st = Math.sin(tilt);
      const dots = points.map(([x0, y0, z0]) => {
        const wave = energy * 0.06 * Math.sin(y0 * 6 - t * 6);
        const ripple = pulse * 0.075 * Math.sin(Math.acos(z0) * 5 - t * 5);
        const twist = energy * 0.5 * Math.sin(y0 * 2.5 + t * 2);
        const cw = Math.cos(twist), sw = Math.sin(twist);
        const a = x0 * cw + z0 * sw, b = z0 * cw - x0 * sw;
        const x1 = a * ca + b * sa, z1 = b * ca - a * sa;
        const m = 1 + 0.025 * Math.sin(t * 1.3) + wave + ripple;
        return [x1 * m, (y0 * ct - z1 * st) * m, z1 * ct + y0 * st, 0.5 + 0.28 * y0 + 0.12 * x0 + t * 0.03];
      });
      dots.sort((p, q) => p[2] - q[2]);
      for (const [x, y, z, u] of dots) {
        const d = (z + 1) / 2;
        ctx.beginPath();
        ctx.fillStyle = `rgba(${color(u, dark ? 0.32 : 0)},${(small ? 0.22 + 0.78 * d * d : 0.14 + 0.86 * d * d).toFixed(3)})`;
        ctx.arc(size / 2 + x * R, size / 2 + y * R, dot * (0.5 + 0.75 * d), 0, 6.2832);
        ctx.fill();
      }
    };

    let frame = 0;
    let last = 0;
    let visible = false;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");

    const tick = (now: number) => {
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
      last = now;
      const k = Math.min(1, dt * 4);
      energy += ((current.current === "thinking" ? 1 : 0) - energy) * k;
      pulse += ((current.current === "answering" ? 1 : 0) - pulse) * k;
      t += dt;
      angle += dt * (0.45 + 1.5 * energy);
      draw();
      frame = requestAnimationFrame(tick);
    };
    const update = () => {
      cancelAnimationFrame(frame);
      last = 0;
      if (visible && !still.matches) frame = requestAnimationFrame(tick);
    };
    // Only moves while it's on screen
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    });

    draw();
    observer.observe(el);
    still.addEventListener("change", update);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      still.removeEventListener("change", update);
    };
  }, [size, dark]);

  return <canvas ref={canvas} aria-hidden style={{ width: size, height: size }} className="block shrink-0" />;
}
