"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { SkillIcon } from "@/components/ui/SkillIcon";
import { toolLabels } from "@/lib/portfolio-content";
import type { PortfolioCard } from "@/lib/types";

/**
 * Projects as cards on the rim of a wheel (desktop only).
 * Drag to spin with momentum, it snaps to the nearest card, steps on its own
 * every few seconds, and the front card opens large on click.
 * Positions are written straight to the DOM from one rAF loop, so React only
 * re-renders when the front card changes.
 */

const MIN_SLOTS = 15;
const RADIUS = 640;
const CARD_W = 200;
const CARD_H = 300;
const TOP = 36; // front card distance from the stage top
const FADE_FROM = 70; // degrees: cards start fading out past this angle
const HIDE_AT = 86;
const DEG_PER_PX = 0.11;
const FRICTION = 0.93;
const AUTO_STEP_MS = 3800;
const INTRO_MS = 1300;
const FPS = 25; // timecode frames

type RingProps = { cards: PortfolioCard[] };

const wrap = (deg: number) => ((((deg + 180) % 360) + 360) % 360) - 180;
const easeOutExpo = (t: number) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));
const pad = (n: number) => String(Math.floor(n)).padStart(2, "0");
const timecode = (s: number) =>
  `${pad(s / 60)}:${pad(s % 60)}:${pad((s % 1) * FPS)}`;

export function ProjectRing({ cards }: RingProps) {
  const slots = useMemo(() => {
    const rounds = Math.ceil(MIN_SLOTS / cards.length);
    return Array.from({ length: cards.length * rounds }, (_, i) => ({
      key: i,
      card: cards[i % cards.length]!,
    }));
  }, [cards]);
  const step = 360 / slots.length;

  const stageRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const barRef = useRef<HTMLSpanElement>(null);
  const tcRef = useRef<HTMLSpanElement>(null);

  // Motion state lives in a ref: rotation (deg), velocity, snap target.
  const sim = useRef({
    rot: 0,
    vel: 0,
    target: 0 as number | null,
    dragging: false,
    moved: false,
    lastX: 0,
    lastT: 0,
    hover: false,
    visible: false,
    introStart: 0,
    open: false,
    openT: 0,
    tiltX: 0,
    tiltY: 0,
    reduce: false,
  });

  const [front, setFront] = useState(0);
  const [open, setOpen] = useState(false);
  const [muted, setMuted] = useState(true);
  const frontRef = useRef(0);

  const goTo = useCallback(
    (slot: number) => {
      const s = sim.current;
      const current = s.target ?? s.rot;
      const diff = wrap(slot * step - current);
      s.target = current + diff;
      s.vel = 0;
    },
    [step],
  );

  const close = useCallback(() => {
    sim.current.open = false;
    setOpen(false);
    setMuted(true);
  }, []);

  // Main loop.
  useEffect(() => {
    const s = sim.current;
    s.reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let lastAuto = performance.now();

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (!s.visible) return;

      // Gentle auto-advance, one card at a time.
      const idle = !s.dragging && !s.hover && !s.open && !s.reduce;
      if (!idle) lastAuto = now;
      else if (now - lastAuto > AUTO_STEP_MS && s.introStart && now - s.introStart > INTRO_MS) {
        lastAuto = now;
        s.target = (s.target ?? s.rot) + step;
      }

      if (!s.dragging) {
        if (s.target === null) {
          // Free spin after a flick, then settle on the card it would land on.
          s.rot += s.vel;
          s.vel *= FRICTION;
          if (Math.abs(s.vel) < 0.35) s.target = Math.round(s.rot / step) * step;
        } else if (s.reduce) {
          s.rot = s.target;
          s.vel = 0;
        } else {
          // Spring into place.
          s.vel = s.vel * 0.78 + (s.target - s.rot) * 0.07;
          s.rot += s.vel;
          if (Math.abs(s.target - s.rot) < 0.01 && Math.abs(s.vel) < 0.01) {
            s.rot = s.target;
            s.vel = 0;
          }
        }
      }

      const intro = s.reduce ? 1 : easeOutExpo(Math.min(1, (now - s.introStart) / INTRO_MS));
      s.openT = s.open ? Math.min(1, s.openT + 0.09) : Math.max(0, s.openT - 0.11);
      const openE = 1 - Math.pow(1 - s.openT, 3);

      const n = slots.length;
      const frontSlot = ((Math.round(s.rot / step) % n) + n) % n;
      if (frontSlot !== frontRef.current) {
        frontRef.current = frontSlot;
        setFront(frontSlot);
      }

      for (let i = 0; i < n; i++) {
        const el = itemRefs.current[i];
        if (!el) continue;
        const theta = wrap(i * step - s.rot) * intro;
        const abs = Math.abs(theta);
        let opacity =
          abs >= HIDE_AT ? 0 : abs <= FADE_FROM ? 1 : 1 - (abs - FADE_FROM) / (HIDE_AT - FADE_FROM);
        opacity *= Math.min(1, intro * 1.4);
        const rad = (theta * Math.PI) / 180;
        const x = RADIUS * Math.sin(rad);
        const y = RADIUS * (1 - Math.cos(rad));
        const isFront = i === frontSlot;
        let extra = "";
        if (isFront) {
          const lift = openE * 40;
          const scale = 1 + openE * 0.45 + (s.hover && !s.open ? 0.03 : 0);
          extra = ` translateY(${lift}px) rotateX(${s.tiltX * (1 - openE)}deg) rotateY(${s.tiltY * (1 - openE)}deg) scale(${scale})`;
        } else {
          opacity *= 1 - openE;
        }
        el.style.transform = `translate3d(${x}px, ${y}px, ${-abs * 0.6}px) rotateZ(${theta}deg)${extra}`;
        el.style.opacity = opacity.toFixed(3);
        el.style.visibility = opacity < 0.01 ? "hidden" : "visible";
        el.style.zIndex = String(isFront ? 100 : 100 - Math.round(abs));
      }

      const v = videoRef.current;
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
        const v = videoRef.current;
        if (v && !s.visible) v.pause();
        else if (v && s.visible) void v.play().catch(() => {});
      },
      { threshold: 0.2 },
    );
    if (stageRef.current) io.observe(stageRef.current);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, [slots.length, step]);

  // Front card video: play the new one whenever the front card changes.
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = muted;
    if (sim.current.visible) void v.play().catch(() => {});
  }, [front, open, muted]);

  // Escape closes the big view.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, close]);

  const onPointerDown = (e: React.PointerEvent) => {
    const s = sim.current;
    if (s.open || e.button !== 0) return;
    s.dragging = true;
    s.moved = false;
    s.lastX = e.clientX;
    s.lastT = performance.now();
  };

  const onPointerMove = (e: React.PointerEvent) => {
    const s = sim.current;
    if (!s.dragging) {
      // Front card leans toward the cursor.
      const el = itemRefs.current[frontRef.current];
      if (!el || s.open) return;
      const r = el.getBoundingClientRect();
      const inside =
        e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom;
      s.tiltY = inside ? ((e.clientX - r.left) / r.width - 0.5) * 12 : 0;
      s.tiltX = inside ? -((e.clientY - r.top) / r.height - 0.5) * 12 : 0;
      return;
    }
    const dx = e.clientX - s.lastX;
    if (!s.moved) {
      if (Math.abs(dx) <= 3) return;
      // A real drag: take the pointer and let go of any snap target.
      s.moved = true;
      s.target = null;
      s.vel = 0;
      try {
        (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
      } catch {
        // Pointer already gone (e.g. released outside the window): drag still works.
      }
    }
    const now = performance.now();
    const dt = Math.max(1, now - s.lastT);
    const d = -dx * DEG_PER_PX;
    s.rot += d;
    s.vel = (d / dt) * 16;
    s.lastX = e.clientX;
    s.lastT = now;
  };

  const onPointerUp = () => {
    sim.current.dragging = false;
  };

  const onCardClick = (slot: number) => {
    const s = sim.current;
    if (s.moved) {
      s.moved = false;
      return;
    }
    if (s.open) return;
    if (slot === frontRef.current) {
      s.open = true;
      setOpen(true);
    } else {
      goTo(slot);
    }
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      goTo(frontRef.current + 1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      goTo(frontRef.current - 1);
    } else if (e.key === "Enter" && !sim.current.open) {
      e.preventDefault();
      sim.current.open = true;
      setOpen(true);
    }
  };

  const active = slots[front]!.card;
  const unique = front % cards.length;

  return (
    <div className="relative">
      <div
        ref={stageRef}
        role="region"
        aria-roledescription="carousel"
        aria-label="Projects. Drag or use the arrow keys to turn, Enter to open."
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
          sim.current.hover = false;
          sim.current.tiltX = 0;
          sim.current.tiltY = 0;
        }}
        className={[
          "relative h-[560px] w-full touch-pan-y select-none overflow-hidden outline-none",
          open ? "cursor-default" : "cursor-grab active:cursor-grabbing",
        ].join(" ")}
        style={{
          perspective: "1200px",
          // Soft fade where the arc runs off the bottom edge.
          maskImage: "linear-gradient(to bottom, black 80%, transparent 100%)",
          WebkitMaskImage: "linear-gradient(to bottom, black 80%, transparent 100%)",
        }}
      >
        <div
          className="absolute left-1/2"
          style={{
            top: TOP + CARD_H / 2,
            transformStyle: "preserve-3d",
            transform: "rotateX(-8deg)",
          }}
        >
          {slots.map(({ key, card }, i) => {
            const isFront = i === front;
            return (
              <button
                key={key}
                ref={(el) => {
                  itemRefs.current[i] = el;
                }}
                type="button"
                tabIndex={-1}
                aria-label={isFront ? `Open ${card.title}` : `Show ${card.title}`}
                onClick={() => onCardClick(i)}
                className="absolute overflow-hidden bg-card-placeholder shadow-[0_18px_40px_-18px_rgba(0,0,0,0.35)] will-change-transform"
                style={{
                  width: CARD_W,
                  height: CARD_H,
                  left: -CARD_W / 2,
                  top: -CARD_H / 2,
                  opacity: 0,
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={card.posterSrc}
                  alt=""
                  draggable={false}
                  className="pointer-events-none absolute inset-0 h-full w-full object-cover"
                />
                {isFront && (
                  <video
                    key={card.videoSrc}
                    ref={videoRef}
                    src={card.videoSrc}
                    poster={card.posterSrc}
                    muted
                    playsInline
                    loop
                    preload="auto"
                    disablePictureInPicture
                    className="pointer-events-none absolute inset-0 h-full w-full object-cover"
                  />
                )}
              </button>
            );
          })}
        </div>

      </div>

      {/* Timeline readout: counter, title, tool, a playhead and timecode */}
      <div className="mx-auto mt-2 flex w-full max-w-md flex-col items-center gap-3">
        <div key={front} className="nav-swap flex items-center gap-3">
          <span className="font-mono text-xs tabular-nums text-muted">
            {pad(unique + 1)} / {pad(cards.length)}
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
          <span
            ref={tcRef}
            className="w-[5.5rem] text-right font-mono text-xs tabular-nums text-muted"
          >
            00:00:00
          </span>
        </div>
        {open ? (
          <div className="status-in flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMuted((m) => !m)}
              className="border border-foreground/30 bg-background px-4 py-2 text-xs font-medium uppercase tracking-[0.12em] text-foreground transition-colors duration-300 hover:bg-foreground hover:text-background"
            >
              {muted ? "Sound on" : "Sound off"}
            </button>
            <button
              type="button"
              onClick={close}
              className="border border-foreground bg-foreground px-4 py-2 text-xs font-medium uppercase tracking-[0.12em] text-background transition-colors duration-300 hover:bg-background hover:text-foreground"
            >
              Close
            </button>
          </div>
        ) : (
          <p className="text-xs text-muted-light">Drag to turn · click the front card to open it</p>
        )}
      </div>
    </div>
  );
}
