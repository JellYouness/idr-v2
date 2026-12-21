"use client";

import { useEffect, useRef, useState } from "react";

/**
 * A small dot that trails the mouse; over links and buttons a ring with an
 * arrow turns into place around it. Difference blending keeps it visible on
 * the light and the dark sections. Mouse users only, and never when the
 * visitor asks for reduced motion: everyone else keeps the system cursor.
 */
export function CustomCursor() {
  const ref = useRef<HTMLDivElement>(null);
  const [enabled, setEnabled] = useState(false);
  const [over, setOver] = useState(false);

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
    let raf = 0;

    const onMove = (e: PointerEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
      const el = e.target as Element | null;
      setOver(!!el?.closest?.("a, button"));
      if (ref.current) ref.current.style.opacity = "1";
    };
    const onLeave = () => {
      if (ref.current) ref.current.style.opacity = "0";
    };
    const tick = () => {
      x += (targetX - x) * 0.18;
      y += (targetY - y) * 0.18;
      if (ref.current) ref.current.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      raf = requestAnimationFrame(tick);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    raf = requestAnimationFrame(tick);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      cancelAnimationFrame(raf);
      document.documentElement.classList.remove("has-custom-cursor");
    };
  }, []);

  if (!enabled) return null;

  return (
    <div ref={ref} aria-hidden className={`custom-cursor ${over ? "is-over" : ""}`}>
      <span className="custom-cursor-dot" />
      <svg className="custom-cursor-ring" viewBox="0 0 48 48">
        <circle cx="24" cy="24" r="23" />
        <path d="M18 30 L30 18 M20.5 18 H30 V27.5" />
      </svg>
    </div>
  );
}
