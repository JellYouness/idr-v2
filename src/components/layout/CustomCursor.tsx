"use client";

import { useEffect, useRef, useState } from "react";

/**
 * A small dot that trails the mouse. Over the badge,
 * the projects ring and the before/after video (`data-cursor="drag"`) it opens into a small ring with a left/right arrow
 * that swings smoothly toward the way the mouse is moving. Buttons marked
 * `data-magnetic` lean toward the mouse as it comes near and settle back
 * when it leaves. Difference blending keeps the dot visible on light and
 * dark sections. Mouse users only, and never with reduced motion.
 */

const MAGNET_REACH = 16; // px around a button where it starts to lean
const MAGNET_PULL = 0.16; // share of the mouse's offset from the centre
const MAGNET_MAX = 8; // px, and never more than 8% of the button's own size

type Magnet = { el: HTMLElement; x: number; y: number; gx: number; gy: number };

export function CustomCursor() {
  const ref = useRef<HTMLDivElement>(null);
  const arrowRef = useRef<SVGGElement>(null);
  const [enabled, setEnabled] = useState(false);
  const [drag, setDrag] = useState(false);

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
    let angle = 0; // 0 points right, 180 points left
    let goalAngle = 0;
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
      const dx = e.clientX - targetX;
      // Only a clear sideways move turns the arrow, so small wobbles don't.
      if (Math.abs(dx) > 2) goalAngle = dx > 0 ? 0 : 180;
      targetX = e.clientX;
      targetY = e.clientY;
      const el = e.target as Element | null;
      setDrag(!!el?.closest?.('[data-cursor="drag"]'));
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
      if (ref.current) ref.current.style.opacity = "0";
      for (const m of magnets) {
        m.gx = 0;
        m.gy = 0;
      }
    };
    const tick = () => {
      x += (targetX - x) * 0.18;
      y += (targetY - y) * 0.18;
      angle += (goalAngle - angle) * 0.12;
      if (ref.current) ref.current.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      if (arrowRef.current) arrowRef.current.style.transform = `rotate(${angle.toFixed(2)}deg)`;
      for (const m of magnets) {
        if (Math.abs(m.gx - m.x) < 0.05 && Math.abs(m.gy - m.y) < 0.05) {
          if (m.x !== m.gx || m.y !== m.gy) {
            m.x = m.gx;
            m.y = m.gy;
            m.el.style.translate = m.x || m.y ? `${m.x}px ${m.y}px` : "";
          }
          continue;
        }
        m.x += (m.gx - m.x) * 0.14;
        m.y += (m.gy - m.y) * 0.14;
        m.el.style.translate = `${m.x.toFixed(2)}px ${m.y.toFixed(2)}px`;
      }
      raf = requestAnimationFrame(tick);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    raf = requestAnimationFrame(tick);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      cancelAnimationFrame(raf);
      for (const m of magnets) m.el.style.translate = "";
      document.documentElement.classList.remove("has-custom-cursor");
    };
  }, []);

  if (!enabled) return null;

  return (
    <div ref={ref} aria-hidden className={`custom-cursor ${drag ? "is-drag" : ""}`}>
      <span className="custom-cursor-dot" />
      <svg className="custom-cursor-ring" viewBox="0 0 48 48">
        <circle cx="24" cy="24" r="23" />
        <g ref={arrowRef} style={{ transformOrigin: "24px 24px" }}>
          <path d="M16 24 H32 M27 19 L32 24 L27 29" />
        </g>
      </svg>
    </div>
  );
}
