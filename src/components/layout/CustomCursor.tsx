"use client";

import { useEffect, useRef, useState } from "react";

/**
 * A small dot that trails the mouse and stretches the way it moves. What it
 * turns into depends on what is under it (`data-cursor`):
 *   play     a disc that says Play (the video on a project page)
 *   view     a disc that says View (the middle project)
 *   grab     a disc that says Grab, squeezed while held (the photo badge)
 *   ring     an empty ring (the rest of the projects row)
 *   compare  a ring with a two-way arrow (the before/after line)
 * and over links and buttons it swells. Buttons marked `data-magnetic` lean
 * toward the mouse as it comes near and settle back when it leaves.
 * Difference blending keeps the dot visible on light and dark sections.
 * Mouse users only, and never with reduced motion.
 */

const LABELS: Record<string, string> = { play: "Play", view: "View", grab: "Grab" };

const MAGNET_REACH = 16; // px around a button where it starts to lean
const MAGNET_PULL = 0.16; // share of the mouse's offset from the centre
const MAGNET_MAX = 8; // px, and never more than 8% of the button's own size

type Magnet = { el: HTMLElement; x: number; y: number; gx: number; gy: number };

export function CustomCursor() {
  const ref = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLSpanElement>(null);
  const [enabled, setEnabled] = useState(false);
  const [mode, setMode] = useState("");
  const [label, setLabel] = useState("");
  const [down, setDown] = useState(false);

  useEffect(() => {
    const fine = window.matchMedia("(pointer: fine)").matches;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || reduce) return;

    setEnabled(true);
    document.documentElement.classList.add("has-custom-cursor");

    let targetX = window.innerWidth / 2;
    let targetY = window.innerHeight / 2;
    let x = targetX;
    let y = targetY;
    let stretch = 0;
    let raf = 0;

    let magnets: Magnet[] = [];
    let magnetsAt = 0;
    const getMagnets = () => {
      const now = performance.now();
      if (now - magnetsAt > 1000) {
        magnetsAt = now;
        const els = Array.from(document.querySelectorAll<HTMLElement>("[data-magnetic]"));
        magnets = els.map((el) => magnets.find((m) => m.el === el) ?? { el, x: 0, y: 0, gx: 0, gy: 0 });
      }
      return magnets;
    };

    const onMove = (e: PointerEvent) => {
      wake();
      targetX = e.clientX;
      targetY = e.clientY;
      const el = e.target as Element | null;
      const over = el?.closest?.<HTMLElement>("[data-cursor], a, button");
      const next = over ? (over.dataset.cursor ?? "link") : "";
      setMode(next);
      // Kept while the disc closes, so the word doesn't vanish before it
      if (LABELS[next]) setLabel(LABELS[next]);
      if (ref.current) ref.current.style.opacity = "1";

      // Only the button closest to the mouse leans, so neighbours never
      // drift into each other.
      let nearest: { m: Magnet; cx: number; cy: number; max: number; d: number } | null = null;
      for (const m of getMagnets()) {
        m.gx = 0;
        m.gy = 0;
        const r = m.el.getBoundingClientRect();
        // The box as it would sit without our lean.
        const cx = r.left + r.width / 2 - m.x;
        const cy = r.top + r.height / 2 - m.y;
        const near =
          Math.abs(e.clientX - cx) < r.width / 2 + MAGNET_REACH &&
          Math.abs(e.clientY - cy) < r.height / 2 + MAGNET_REACH;
        if (!near) continue;
        const d = Math.hypot(e.clientX - cx, e.clientY - cy);
        if (!nearest || d < nearest.d) {
          nearest = { m, cx, cy, d, max: Math.min(MAGNET_MAX, Math.min(r.width, r.height) * 0.08) };
        }
      }
      if (nearest) {
        const { m, cx, cy, max } = nearest;
        const clamp = (v: number) => Math.max(-max, Math.min(max, v));
        m.gx = clamp((e.clientX - cx) * MAGNET_PULL);
        m.gy = clamp((e.clientY - cy) * MAGNET_PULL);
      }
    };
    const onLeave = () => {
      wake();
      if (ref.current) ref.current.style.opacity = "0";
      for (const m of magnets) {
        m.gx = 0;
        m.gy = 0;
      }
    };
    // Runs only while something still has to move
    const tick = () => {
      raf = 0;
      let moving = false;
      const vx = (targetX - x) * 0.18;
      const vy = (targetY - y) * 0.18;
      x += vx;
      y += vy;
      stretch += (Math.min(Math.hypot(vx, vy) / 40, 0.7) - stretch) * 0.25;
      if (Math.abs(targetX - x) + Math.abs(targetY - y) > 0.1 || stretch > 0.002) moving = true;
      if (ref.current) ref.current.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      if (dotRef.current) {
        const turn = stretch > 0.01 ? Math.atan2(vy, vx) : 0;
        dotRef.current.style.transform = `rotate(${turn.toFixed(3)}rad) scale(${(1 + stretch).toFixed(3)}, ${(1 - stretch * 0.5).toFixed(3)})`;
      }
      for (const m of magnets) {
        if (Math.abs(m.gx - m.x) < 0.05 && Math.abs(m.gy - m.y) < 0.05) {
          if (m.x !== m.gx || m.y !== m.gy) {
            m.x = m.gx;
            m.y = m.gy;
            m.el.style.translate = m.x || m.y ? `${m.x}px ${m.y}px` : "";
          }
          continue;
        }
        moving = true;
        m.x += (m.gx - m.x) * 0.14;
        m.y += (m.gy - m.y) * 0.14;
        m.el.style.translate = `${m.x.toFixed(2)}px ${m.y.toFixed(2)}px`;
      }
      if (moving) raf = requestAnimationFrame(tick);
    };
    const wake = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };

    const onDown = () => setDown(true);
    const onUp = () => setDown(false);

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    window.addEventListener("pointercancel", onUp, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    wake();
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      cancelAnimationFrame(raf);
      for (const m of magnets) m.el.style.translate = "";
      document.documentElement.classList.remove("has-custom-cursor");
    };
  }, []);

  if (!enabled) return null;

  return (
    <div ref={ref} aria-hidden className={`custom-cursor ${mode ? `is-${mode}` : ""} ${down ? "is-down" : ""}`}>
      <span className="custom-cursor-swell">
        <span ref={dotRef} className="custom-cursor-dot" />
      </span>
      <svg className="custom-cursor-ring" viewBox="0 0 48 48">
        <circle cx="24" cy="24" r="23" />
        <path d="M20 17L13 24L20 31M28 17L35 24L28 31" />
      </svg>
      <span className="custom-cursor-disc">{label}</span>
    </div>
  );
}
