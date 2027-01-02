"use client";

import { useEffect, useRef } from "react";

/**
 * Letters thicken under the mouse and ease back as it moves on.
 * Works with any font (Futura has no variable weight): each letter gets a
 * text stroke in its own colour, a touch of width, and side padding so it
 * never crowds its neighbours. Mouse users only; off for reduced motion.
 */

const MAX_STROKE = 0.06; // em, at the letter right under the cursor
const RADIUS = 2.1; // em, how far the effect reaches
const EASE = 0.2;

type HoverWeightProps = { text: string };

export function HoverWeight({ text }: HoverWeightProps) {
  const rootRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const letters = Array.from(root.querySelectorAll<HTMLSpanElement>("[data-l]"));
    const current = new Float32Array(letters.length);
    let mx = -1e5;
    let my = -1e5;
    let raf = 0;

    const tick = () => {
      raf = 0;
      const fs = parseFloat(getComputedStyle(root).fontSize) || 16;
      let moving = false;
      letters.forEach((el, i) => {
        const r = el.getBoundingClientRect();
        const d = Math.hypot(mx - (r.left + r.width / 2), my - (r.top + r.height / 2)) / fs;
        const target = Math.max(0, 1 - d / RADIUS) * MAX_STROKE;
        const next = current[i]! + (target - current[i]!) * EASE;
        current[i] = Math.abs(next - target) < 0.0002 ? target : next;
        if (current[i] !== target) moving = true;
        const s = current[i]!;
        if (s === 0) {
          el.style.cssText = "";
        } else {
          el.style.webkitTextStroke = `${s.toFixed(4)}em currentColor`;
          el.style.paddingInline = `${(s * 0.714).toFixed(4)}em`;
          el.style.transform = `scaleX(${(1 + s * 2.857).toFixed(4)}) scaleY(${(1 - s * 0.714).toFixed(4)})`;
        }
      });
      if (moving) raf = requestAnimationFrame(tick);
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };

    const onMove = (e: PointerEvent) => {
      mx = e.clientX;
      my = e.clientY;
      kick();
    };
    const onLeave = () => {
      mx = -1e5;
      my = -1e5;
      kick();
    };

    root.addEventListener("pointermove", onMove);
    root.addEventListener("pointerleave", onLeave);
    return () => {
      root.removeEventListener("pointermove", onMove);
      root.removeEventListener("pointerleave", onLeave);
      cancelAnimationFrame(raf);
    };
  }, [text]);

  const words = text.split(" ");

  return (
    <span ref={rootRef} className="inline">
      <span className="sr-only">{text}</span>
      {words.map((word, w) => (
        <span key={w} aria-hidden>
          <span className="inline-block whitespace-nowrap">
            {Array.from(word).map((ch, i) => (
              <span key={i} data-l className="inline-block">
                {ch}
              </span>
            ))}
          </span>
          {w < words.length - 1 ? " " : null}
        </span>
      ))}
    </span>
  );
}
