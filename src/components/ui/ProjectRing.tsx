"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { SkillIcon } from "@/components/ui/SkillIcon";
import { toolLabels } from "@/lib/portfolio-content";
import type { PortfolioCard } from "@/lib/types";

/**
 * Projects on a turning ring (desktop only), one card per project.
 * The front video is large and sharp; its two neighbours sit half hidden
 * behind it, blurred, and come into focus as they turn to the front.
 * Drag to turn (with momentum, snapping to a card), it also turns on its
 * own. Clicking the front card toggles its sound.
 * Positions are written to the DOM from one rAF loop, so React only
 * re-renders when the front card changes.
 */

const CARD_W = 320;
const CARD_H = 568; // 9:16, the videos' own shape
// Neighbours sit on a wheel, like the rim of a turning reel: each step is
// ARC_DEG round it, on a radius that fits the stage (WHEEL_R at most).
const ARC_DEG = 24;
const WHEEL_R = 900;
const SIDE_SCALE = 0.84;
const SIDE_BLUR = 10; // px at a neighbour's resting place
const PX_PER_STEP = 260; // drag distance that turns one card
const FRICTION = 0.92; // per 60 fps frame while coasting after a flick
const SETTLE_S = 0.42; // seconds to glide onto a card: no overshoot, no bounce
const AUTO_STEP_MS = 4500;
const INTRO_MS = 1200;
const FPS = 25; // timecode frames

type RingProps = { cards: PortfolioCard[] };

/**
 * Critically damped glide toward a target (no overshoot), frame-rate
 * independent. Returns the new position; `v` carries the speed per second.
 */
function smoothDamp(cur: number, target: number, v: { vel: number }, smoothTime: number, dt: number) {
  const omega = 2 / smoothTime;
  const x = omega * dt;
  const exp = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x);
  const change = cur - target;
  const temp = (v.vel + omega * change) * dt;
  v.vel = (v.vel - omega * temp) * exp;
  let out = target + (change + temp) * exp;
  if (target - cur > 0 === out > target) {
    out = target;
    v.vel = 0;
  }
  return out;
}

const easeOutExpo = (t: number) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));
const pad = (n: number) => String(Math.floor(n)).padStart(2, "0");
const timecode = (s: number) => `${pad(s / 60)}:${pad(s % 60)}:${pad((s % 1) * FPS)}`;

export function ProjectRing({ cards }: RingProps) {
  const n = cards.length;
  const stageRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);
  const barRef = useRef<HTMLSpanElement>(null);
  const tcRef = useRef<HTMLSpanElement>(null);

  // Motion state: `pos` counts cards turned (fractional while moving).
  const sim = useRef({
    pos: 0,
    vel: 0,
    target: 0 as number | null,
    dragging: false,
    moved: false,
    lastX: 0,
    lastT: 0,
    hover: false,
    visible: false,
    introStart: 0,
    tiltX: 0,
    tiltY: 0,
    goalTiltX: 0,
    goalTiltY: 0,
    lastFrame: 0,
    radius: WHEEL_R,
    reduce: false,
  });

  const [front, setFront] = useState(0);
  const [muted, setMuted] = useState(true);
  const frontRef = useRef(0);

  // Nearest equivalent of card `i` from where the ring is headed.
  const goTo = useCallback(
    (i: number) => {
      const s = sim.current;
      const from = s.target ?? s.pos;
      let diff = (((i - from) % n) + n) % n;
      if (diff > n / 2) diff -= n;
      s.target = from + diff;
    },
    [n],
  );

  useEffect(() => {
    const s = sim.current;
    s.reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let lastAuto = performance.now();

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, s.lastFrame ? (now - s.lastFrame) / 1000 : 1 / 60);
      s.lastFrame = now;
      if (!s.visible) return;

      const idle = !s.dragging && !s.hover && !s.reduce;
      if (!idle) lastAuto = now;
      else if (now - lastAuto > AUTO_STEP_MS && now - s.introStart > INTRO_MS) {
        lastAuto = now;
        s.target = Math.round(s.target ?? s.pos) + 1;
      }

      if (!s.dragging) {
        if (s.target === null) {
          // Coast after a flick, then settle on the card it would reach.
          s.pos += s.vel * dt;
          s.vel *= Math.pow(FRICTION, dt * 60);
          if (Math.abs(s.vel) < 0.9) s.target = Math.round(s.pos);
        } else if (s.reduce) {
          s.pos = s.target;
          s.vel = 0;
        } else {
          s.pos = smoothDamp(s.pos, s.target, s, SETTLE_S, dt);
          if (Math.abs(s.target - s.pos) < 0.0005 && Math.abs(s.vel) < 0.005) {
            s.pos = s.target;
            s.vel = 0;
          }
        }
      }

      // The front card's lean follows the cursor softly.
      const k = 1 - Math.exp(-dt * 8);
      s.tiltX += (s.goalTiltX - s.tiltX) * k;
      s.tiltY += (s.goalTiltY - s.tiltY) * k;

      const intro = s.reduce ? 1 : easeOutExpo(Math.min(1, (now - s.introStart) / INTRO_MS));
      const frontIdx = ((Math.round(s.pos) % n) + n) % n;
      if (frontIdx !== frontRef.current) {
        frontRef.current = frontIdx;
        setFront(frontIdx);
      }

      for (let i = 0; i < n; i++) {
        const el = itemRefs.current[i];
        if (!el) continue;
        // Signed place relative to the front: 0 front, ±1 neighbours.
        let p = (((i - s.pos) % n) + n) % n;
        if (p > n / 2) p -= n;
        const a = Math.abs(p);
        const shown = Math.min(a, 1); // resting places stop at ±1
        const dir = Math.sign(p);
        const theta = ((dir * shown * ARC_DEG * Math.PI) / 180) * intro;
        const x = s.radius * Math.sin(theta);
        const y = s.radius * (1 - Math.cos(theta));
        const rotZ = (theta * 180) / Math.PI;
        const rotY = -dir * shown * 8 * intro;
        const scale = 1 - shown * (1 - SIDE_SCALE);
        // Past ±1 a card is travelling round the back: fade it out there.
        const opacity = (a <= 1 ? 1 : Math.max(0, 1 - (a - 1) * 2)) * Math.min(1, intro * 1.5);
        const blur = shown * SIDE_BLUR;
        const isFront = a < 0.5;
        const tilt = isFront ? ` rotateX(${s.tiltX}deg) rotateY(${s.tiltY}deg)` : "";
        el.style.transform = `translate3d(${x}px, ${y}px, ${-shown * 120}px) rotateY(${rotY}deg) rotateZ(${rotZ}deg) scale(${scale})${tilt}`;
        el.style.filter = blur > 0.2 ? `blur(${blur.toFixed(1)}px) brightness(${1 - shown * 0.12})` : "none";
        el.style.opacity = opacity.toFixed(3);
        el.style.zIndex = String(100 - Math.round(a * 10));
      }

      const v = videoRefs.current[frontRef.current];
      if (v && v.duration) {
        if (barRef.current) barRef.current.style.transform = `scaleX(${v.currentTime / v.duration})`;
        if (tcRef.current) tcRef.current.textContent = timecode(v.currentTime);
      }
    };
    raf = requestAnimationFrame(frame);

    const io = new IntersectionObserver(
      ([entry]) => {
        s.visible = !!entry?.isIntersecting;
        if (s.visible && !s.introStart) s.introStart = performance.now();
        const v = videoRefs.current[frontRef.current];
        if (!v) return;
        if (s.visible) void v.play().catch(() => {});
        else v.pause();
      },
      { threshold: 0.2 },
    );
    if (stageRef.current) io.observe(stageRef.current);

    // Fit the wheel to the stage: a neighbour's outer edge stays inside it.
    const fit = () => {
      const w = stageRef.current?.clientWidth ?? 0;
      const a = (ARC_DEG * Math.PI) / 180;
      const sin = Math.sin(a);
      // Half the width a tilted neighbour takes up, plus a small margin.
      const half = ((CARD_W * Math.cos(a) + CARD_H * sin) * SIDE_SCALE) / 2;
      const room = w / 2 - half - 24;
      s.radius = Math.max(500, Math.min(WHEEL_R, room / sin));
    };
    fit();
    const ro = new ResizeObserver(fit);
    if (stageRef.current) ro.observe(stageRef.current);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
    };
  }, [n]);

  // Only the front video plays; the neighbours rest on their first frame.
  useEffect(() => {
    videoRefs.current.forEach((v, i) => {
      if (!v) return;
      if (i === front) {
        v.muted = muted;
        if (sim.current.visible) void v.play().catch(() => {});
      } else {
        v.muted = true;
        v.pause();
      }
    });
  }, [front, muted]);

  const onPointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    const s = sim.current;
    s.dragging = true;
    s.moved = false;
    s.lastX = e.clientX;
    s.lastT = performance.now();
  };

  const onPointerMove = (e: React.PointerEvent) => {
    const s = sim.current;
    if (!s.dragging) {
      // The front card leans toward the cursor.
      const el = itemRefs.current[frontRef.current];
      if (!el) return;
      const r = el.getBoundingClientRect();
      const inside =
        e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom;
      s.goalTiltY = inside ? ((e.clientX - r.left) / r.width - 0.5) * 6 : 0;
      s.goalTiltX = inside ? -((e.clientY - r.top) / r.height - 0.5) * 6 : 0;
      return;
    }
    const dx = e.clientX - s.lastX;
    if (!s.moved) {
      if (Math.abs(dx) <= 3) return;
      s.moved = true;
      s.target = null;
      s.vel = 0;
      s.goalTiltX = 0;
      s.goalTiltY = 0;
      try {
        (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
      } catch {
        // Pointer already released: the drag still works without capture.
      }
    }
    const now = performance.now();
    const d = -dx / PX_PER_STEP;
    s.pos += d;
    // Speed per second, softened so one jerky sample can't fling the ring.
    const sample = (d / Math.max(1, now - s.lastT)) * 1000;
    s.vel = s.vel * 0.6 + sample * 0.4;
    s.lastX = e.clientX;
    s.lastT = now;
  };

  const onPointerUp = () => {
    sim.current.dragging = false;
  };

  const onCardClick = (i: number) => {
    const s = sim.current;
    if (s.moved) {
      s.moved = false;
      return;
    }
    if (i === frontRef.current) setMuted((m) => !m);
    else goTo(i);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      goTo(frontRef.current + 1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      goTo(frontRef.current - 1);
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      setMuted((m) => !m);
    }
  };

  const active = cards[front]!;

  return (
    <div className="relative">
      <div
        ref={stageRef}
        data-cursor="drag"
        role="region"
        aria-roledescription="carousel"
        aria-label="Projects. Drag or use the arrow keys to turn, Enter for sound."
        tabIndex={0}
        onKeyDown={onKeyDown}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onPointerEnter={() => {
          sim.current.hover = true;
        }}
        onPointerLeave={() => {
          const s = sim.current;
          s.hover = false;
          s.goalTiltX = 0;
          s.goalTiltY = 0;
        }}
        className="relative w-full cursor-grab touch-pan-y select-none outline-none active:cursor-grabbing"
        style={{ height: CARD_H + 110, perspective: "1400px" }}
      >
        <div
          className="absolute left-1/2"
          style={{ top: CARD_H / 2 + 10, transformStyle: "preserve-3d" }}
        >
          {cards.map((card, i) => {
            const isFront = i === front;
            return (
              <button
                key={card.videoSrc}
                ref={(el) => {
                  itemRefs.current[i] = el;
                }}
                type="button"
                tabIndex={-1}
                aria-label={
                  isFront ? `${card.title}: turn sound ${muted ? "on" : "off"}` : `Show ${card.title}`
                }
                onClick={() => onCardClick(i)}
                className={[
                  "group absolute overflow-hidden bg-card-placeholder will-change-transform",
                  isFront
                    ? "shadow-[0_40px_80px_-30px_rgba(0,0,0,0.55)]"
                    : "shadow-[0_24px_50px_-28px_rgba(0,0,0,0.4)]",
                ].join(" ")}
                style={{
                  width: CARD_W,
                  height: CARD_H,
                  left: -CARD_W / 2,
                  top: -CARD_H / 2,
                  opacity: 0,
                }}
              >
                <video
                  ref={(el) => {
                    videoRefs.current[i] = el;
                  }}
                  src={card.videoSrc}
                  poster={card.posterSrc}
                  muted
                  playsInline
                  loop
                  preload="metadata"
                  disablePictureInPicture
                  className="pointer-events-none absolute inset-0 h-full w-full object-cover"
                />
                {/* Sound badge on the front card */}
                <span
                  aria-hidden
                  className={[
                    "absolute bottom-4 right-4 flex items-center gap-2 bg-black/55 px-3 py-1.5 text-[11px] font-medium uppercase tracking-[0.14em] text-white backdrop-blur-sm transition-opacity duration-300",
                    isFront ? "opacity-0 group-hover:opacity-100" : "opacity-0",
                    isFront && !muted ? "opacity-100" : "",
                  ].join(" ")}
                >
                  <svg viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <path d="M2 6h3l4-3v10l-4-3H2z" strokeLinejoin="round" />
                    {muted ? (
                      <path d="M11 6l4 4M15 6l-4 4" strokeLinecap="round" />
                    ) : (
                      <path d="M11.5 5.5a3.5 3.5 0 010 5M13.5 3.5a6.5 6.5 0 010 9" strokeLinecap="round" />
                    )}
                  </svg>
                  {muted ? "Sound off" : "Sound on"}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Timeline readout: counter, title, tool, a playhead and timecode */}
      <div className="mx-auto mt-4 flex w-full max-w-md flex-col items-center gap-3">
        <div key={front} className="nav-swap flex items-center gap-3">
          <span className="font-mono text-xs tabular-nums text-muted">
            {pad(front + 1)} / {pad(n)}
          </span>
          <span className="text-lg font-semibold text-foreground">{active.title}</span>
          <span className="flex items-center gap-1.5 text-xs text-muted-light">
            <SkillIcon toolId={active.toolId} size={16} />
            {toolLabels[active.toolId]}
          </span>
        </div>
        <div className="flex w-full items-center gap-3">
          <span className="relative h-px flex-1 overflow-hidden bg-foreground/15">
            <span
              ref={barRef}
              className="absolute inset-0 origin-left bg-foreground"
              style={{ transform: "scaleX(0)" }}
            />
          </span>
          <span ref={tcRef} className="w-[5.5rem] text-right font-mono text-xs tabular-nums text-muted">
            00:00:00
          </span>
        </div>
        <p className="text-xs text-muted-light">Drag to turn · click the video for sound</p>
      </div>
    </div>
  );
}
