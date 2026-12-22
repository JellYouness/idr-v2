"use client";

import { useEffect, useRef } from "react";

/**
 * Behind the landing: the inside of a slowly turning drum lined with frames
 * from the projects. Frames sit in grey and dim; every few seconds one near
 * the front lights up in colour. The mouse leans the drum a little. Edges
 * fade into the background so the hero text stays readable. Decorative.
 */

const FRAMES = Array.from({ length: 18 }, (_, i) => `/images/wall/${String(i + 1).padStart(2, "0")}.webp`);
const COLS = 22;
const ROWS = 3;
const STEP = 360 / COLS;
const SPEED = 2.2; // degrees per second
const LIGHT_EVERY_MS = 2600;

export function HeroWall() {
  const stageRef = useRef<HTMLDivElement>(null);
  const drumRef = useRef<HTMLDivElement>(null);
  const tileRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const stage = stageRef.current;
    const drum = drumRef.current;
    if (!stage || !drum) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let tileW = 200;
    let radius = 750;
    const layout = () => {
      tileW = Math.max(120, Math.min(220, window.innerWidth * 0.15));
      const tileH = tileW * 1.25;
      const gap = tileW * 0.07;
      radius = (COLS * (tileW + gap)) / (2 * Math.PI);
      stage.style.perspective = `${radius * 1.25}px`;
      tileRefs.current.forEach((el, i) => {
        if (!el) return;
        const col = Math.floor(i / ROWS);
        const row = (i % ROWS) - (ROWS - 1) / 2;
        el.style.width = `${tileW}px`;
        el.style.height = `${tileH}px`;
        el.style.margin = `${-tileH / 2}px 0 0 ${-tileW / 2}px`;
        el.style.transform = `rotateY(${col * STEP}deg) translateZ(${-radius}px) translateY(${row * (tileH + gap)}px)`;
      });
    };
    layout();
    window.addEventListener("resize", layout);

    let angle = 0;
    let tiltX = 0;
    let tiltY = 0;
    let goalX = 0;
    let goalY = 0;
    let last = performance.now();
    let lastLight = 0;
    let lit: HTMLDivElement | null = null;
    let visible = true;
    let raf = 0;
    const shown = new Array<boolean>(COLS).fill(true);

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (!visible) {
        last = now;
        return;
      }
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!reduce) angle = (angle + SPEED * dt) % 360;
      const k = 1 - Math.exp(-dt * 3);
      tiltX += (goalX - tiltX) * k;
      tiltY += (goalY - tiltY) * k;
      drum.style.transform = `translateZ(${radius}px) rotateX(${tiltX}deg) rotateY(${angle + tiltY}deg)`;

      // Only the half of the drum in front of the viewer is drawn.
      for (let c = 0; c < COLS; c++) {
        let a = (c * STEP + angle + tiltY) % 360;
        if (a > 180) a -= 360;
        const on = Math.abs(a) < 95;
        if (on !== shown[c]) {
          shown[c] = on;
          for (let r = 0; r < ROWS; r++) {
            const el = tileRefs.current[c * ROWS + r];
            if (el) el.style.visibility = on ? "visible" : "hidden";
          }
        }
      }

      // Every few seconds one frame near the front lights up.
      if (!reduce && now - lastLight > LIGHT_EVERY_MS) {
        lastLight = now;
        const front = Math.round(((360 - angle) % 360) / STEP) % COLS;
        const col = (front + (Math.floor(Math.random() * 5) - 2) + COLS) % COLS;
        const row = Math.floor(Math.random() * ROWS);
        lit?.classList.remove("is-lit");
        lit = tileRefs.current[col * ROWS + row] ?? null;
        lit?.classList.add("is-lit");
      }
    };
    raf = requestAnimationFrame(frame);

    const onMove = (e: PointerEvent) => {
      if (reduce) return;
      goalY = (e.clientX / window.innerWidth - 0.5) * 10;
      goalX = -(e.clientY / window.innerHeight - 0.5) * 6;
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    const io = new IntersectionObserver(([entry]) => {
      visible = !!entry?.isIntersecting;
    });
    io.observe(stage);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", layout);
      window.removeEventListener("pointermove", onMove);
      io.disconnect();
    };
  }, []);

  return (
    <div
      ref={stageRef}
      aria-hidden
      className="hero-wall pointer-events-none absolute inset-0 overflow-hidden"
    >
      <div ref={drumRef} className="absolute left-1/2 top-1/2 [transform-style:preserve-3d]">
        {Array.from({ length: COLS * ROWS }, (_, i) => {
          const col = Math.floor(i / ROWS);
          const row = i % ROWS;
          const src = FRAMES[(col * 5 + row * 7) % FRAMES.length]!;
          return (
            <div
              key={i}
              ref={(el) => {
                tileRefs.current[i] = el;
              }}
              className="hero-wall-tile absolute left-0 top-0 overflow-hidden rounded-2xl bg-[#151515] [backface-visibility:hidden]"
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- tiny decorative frames, reused across tiles */}
              <img src={src} alt="" decoding="async" className="size-full object-cover" />
            </div>
          );
        })}
      </div>
    </div>
  );
}
