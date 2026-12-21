"use client";

import { useEffect, useRef } from "react";

/**
 * A thin playhead across the top of the page that tracks scroll position,
 * like the progress line on an editing timeline. Difference blending keeps
 * it visible over both the light and the dark sections.
 */
export function ScrollPlayhead() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, window.scrollY / max) : 0;
      if (ref.current) ref.current.style.transform = `scaleX(${p})`;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[2px] mix-blend-difference"
    >
      <div ref={ref} className="h-full origin-left bg-white" style={{ transform: "scaleX(0)" }} />
    </div>
  );
}
