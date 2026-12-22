"use client";

/*
 * Adapted from Circular Carousel by React Bits
 * (https://reactbits.dev/components/circular-carousel),
 * MIT + Commons Clause License Condition v1.0, Copyright (c) 2026 David Haz.
 * Changes for this site: only the cylinder shape, the front card plays its clip,
 * and clicking it opens the player.
 */

import { useCallback, useEffect, useRef, useState } from "react";
import { ClipPlayer, type ClipOrigin } from "@/components/ui/ClipPlayer";
import type { Clip } from "@/lib/types";

/**
 * Projects on a slowly turning ring. It moves on by one card at a time; the
 * card that comes to rest at the front plays. Drag, swipe or use the arrow keys
 * to turn it, click a side card to bring it forward.
 */

const RATIO = 4 / 5; // every card has the same shape
const GAP = 0.14; // of a card's width
const SLICES = 6; // flat strips that make up one bent card
const OVERLAP = 2; // px, hides seams between strips
const TILT = -5; // degrees
const PERSPECTIVE = 9; // in card widths
const SPRING = 60;
const REST_MS = 5000; // how long a card stays at the front
const DRAG_PX = 5;

const wrap = (deg: number) => ((((deg + 180) % 360) + 360) % 360) - 180;
const pad = (n: number) => String(n).padStart(2, "0");

type Press = { id: number; x: number; y: number; angle: number; moved: boolean; samples: { t: number; angle: number }[] };

type ProjectCarouselProps = { clips: Clip[] };

export function ProjectCarousel({ clips }: ProjectCarouselProps) {
  const count = clips.length;
  const step = 360 / count;
  const rootRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const cards = useRef<(HTMLDivElement | null)[]>([]);
  const wake = useRef<() => void>(() => {});
  const motion = useRef({
    angle: 0,
    velocity: 0,
    target: 0,
    hover: false,
    open: false,
    dragged: false,
    press: null as Press | null,
  });
  const [width, setWidth] = useState(280);
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(false); // front card at rest and on screen
  const [player, setPlayer] = useState<{ clip: Clip; origin: ClipOrigin } | null>(null);

  const height = width / RATIO;
  const radius = (count * width * (1 + GAP)) / (2 * Math.PI);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const measure = () => {
      const w = root.clientWidth;
      const wanted = w < 640 ? w * 0.6 : Math.min(w * 0.21, 330);
      setWidth(Math.round(Math.max(150, Math.min(wanted, window.innerHeight * 0.55 * RATIO))));
    };
    const ro = new ResizeObserver(measure);
    ro.observe(root);
    return () => ro.disconnect();
  }, []);

  // Turning
  useEffect(() => {
    const root = rootRef.current;
    const ring = ringRef.current;
    if (!root || !ring) return;
    const m = motion.current;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let timer = 0;
    let last = 0;
    let visible = false;
    let front = -1;

    const frame = (now: number) => {
      raf = 0;
      let left = last ? Math.min((now - last) / 1000, 0.05) : 1 / 60;
      last = now;
      const dragging = !!m.press?.moved;
      if (!dragging) {
        if (reduce) m.angle = m.target;
        for (; left > 0; left -= 1 / 240) {
          const h = Math.min(left, 1 / 240);
          m.velocity += (SPRING * (m.target - m.angle) - 2 * Math.sqrt(SPRING) * m.velocity) * h;
          m.angle += m.velocity * h;
        }
      }
      const still = !dragging && Math.abs(m.target - m.angle) < 0.02 && Math.abs(m.velocity) < 0.1;
      if (still) {
        m.angle = m.target;
        m.velocity = 0;
      }

      ring.style.transform = `rotateY(${m.angle}deg)`;
      cards.current.forEach((card, i) => {
        const facing = Math.cos((wrap(i * step + m.angle) * Math.PI) / 180);
        card?.style.setProperty("--fade", (0.92 * Math.pow((1 - facing) / 2, 0.8)).toFixed(3));
      });
      const index = ((Math.round(-m.angle / step) % count) + count) % count;
      if (index !== front) {
        front = index;
        setActive(index);
      }
      setPlaying(still && visible);

      if (!visible) return;
      if (!still) {
        raf = requestAnimationFrame(frame);
        return;
      }
      last = 0;
      if (!reduce) rest();
    };

    // At rest nothing is drawn; a timer moves on to the next card.
    const rest = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        if (m.hover || m.open || m.press || document.hidden) return rest();
        m.target -= step;
        start();
      }, REST_MS);
    };
    const start = () => {
      window.clearTimeout(timer);
      if (!raf) raf = requestAnimationFrame(frame);
    };
    wake.current = start;

    const io = new IntersectionObserver(([entry]) => {
      visible = !!entry?.isIntersecting;
      start();
    });
    io.observe(root);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(timer);
      io.disconnect();
    };
  }, [count, step]);

  // The front card's clip, drawn over its strips
  useEffect(() => {
    const video = videoRef.current;
    const card = cards.current[active];
    if (!playing || player || !video || !card) return;
    const strips = [...card.querySelectorAll("canvas")];
    // One copy per frame: the video can move on between two strips
    const still = document.createElement("canvas");
    const copy = still.getContext("2d");
    const paint = () => {
      const { videoWidth: vw, videoHeight: vh } = video;
      if (!vw || !copy) return;
      const sw = Math.min(vw, vh * RATIO);
      const sh = sw / RATIO;
      if (still.width !== Math.round(sw)) {
        still.width = Math.round(sw);
        still.height = Math.round(sh);
      }
      copy.drawImage(video, (vw - sw) / 2, (vh - sh) / 2, sw, sh, 0, 0, still.width, still.height);
      for (const strip of strips) {
        const from = Number(strip.dataset.from);
        const size = Number(strip.dataset.size);
        strip
          .getContext("2d")
          ?.drawImage(still, from * still.width, 0, size * still.width, still.height, 0, 0, strip.width, strip.height);
        strip.style.opacity = "1";
      }
    };
    let raf = 0;
    let drawn = -1;
    const loop = () => {
      raf = requestAnimationFrame(loop);
      if (video.readyState < 2 || video.currentTime === drawn) return;
      drawn = video.currentTime;
      paint();
    };
    void video.play().catch(() => {});
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      video.pause();
      // Back to the still picture once the card has left the front
      for (const strip of strips) strip.style.opacity = "0";
    };
  }, [playing, active, player, width]);

  const turn = useCallback(
    (by: number) => {
      motion.current.target -= by * step;
      wake.current();
    },
    [step],
  );

  const open = (index: number) => {
    const card = cards.current[index];
    if (!card) return;
    motion.current.open = true;
    setPlayer({
      clip: clips[index]!,
      origin: {
        currentTime: videoRef.current?.currentTime ?? 0,
        getBoundingClientRect: () => {
          const boxes = [...card.querySelectorAll("[data-front]")].map((el) => el.getBoundingClientRect());
          const left = Math.min(...boxes.map((b) => b.left));
          const top = Math.min(...boxes.map((b) => b.top));
          return new DOMRect(
            left,
            top,
            Math.max(...boxes.map((b) => b.right)) - left,
            Math.max(...boxes.map((b) => b.bottom)) - top,
          );
        },
      },
    });
  };
  const closePlayer = useCallback(() => {
    motion.current.open = false;
    setPlayer(null);
  }, []);

  const onPointerMove = (e: React.PointerEvent) => {
    const m = motion.current;
    const press = m.press;
    if (!press || press.id !== e.pointerId) return;
    const dx = e.clientX - press.x;
    if (!press.moved) {
      if (Math.abs(dx) < DRAG_PX) return;
      press.moved = m.dragged = true;
      press.x = e.clientX;
      press.angle = m.angle;
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    m.angle = press.angle + ((e.clientX - press.x) * 180) / (Math.PI * radius);
    press.samples.push({ t: e.timeStamp, angle: m.angle });
    while (press.samples.length > 2 && e.timeStamp - press.samples[0]!.t > 110) press.samples.shift();
    wake.current();
  };

  const onPointerEnd = (e: React.PointerEvent) => {
    const m = motion.current;
    const press = m.press;
    if (!press || press.id !== e.pointerId) return;
    m.press = null;
    if (!press.moved) return;
    const a = press.samples[0]!;
    const b = press.samples[press.samples.length - 1]!;
    const speed = b.t - a.t > 8 ? ((b.angle - a.angle) / (b.t - a.t)) * 1000 : 0;
    m.velocity = Math.max(-500, Math.min(500, speed));
    m.target = Math.round((m.angle + m.velocity * 0.25) / step) * step;
    wake.current();
  };

  const onClick = (e: React.MouseEvent) => {
    const m = motion.current;
    if (m.dragged) return;
    const card = (e.target as HTMLElement).closest<HTMLElement>("[data-index]");
    if (!card) return;
    const index = Number(card.dataset.index);
    if (index === active) return open(index);
    m.target += wrap(-index * step - m.target);
    wake.current();
  };

  const clip = clips[active]!;
  const slice = width / SLICES;

  return (
    <div className="project-carousel">
      <div
        ref={rootRef}
        role="group"
        aria-roledescription="carousel"
        aria-label="Projects"
        tabIndex={0}
        data-cursor="drag"
        className="project-carousel-stage"
        style={{ height: height * 1.3, perspective: width * PERSPECTIVE }}
        onPointerDown={(e) => {
          if (e.button !== 0) return;
          const m = motion.current;
          m.dragged = false;
          m.press = { id: e.pointerId, x: e.clientX, y: e.clientY, angle: m.angle, moved: false, samples: [{ t: e.timeStamp, angle: m.angle }] };
        }}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerEnd}
        onPointerCancel={onPointerEnd}
        onPointerEnter={(e) => {
          if (e.pointerType === "mouse") motion.current.hover = true;
        }}
        onPointerLeave={(e) => {
          motion.current.hover = false;
          if (!motion.current.press?.moved) motion.current.press = null;
          else onPointerEnd(e);
        }}
        onClick={onClick}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") turn(1);
          else if (e.key === "ArrowLeft") turn(-1);
          else if (e.key === "Enter" || e.key === " ") open(active);
          else return;
          e.preventDefault();
        }}
      >
        <div
          aria-hidden
          className="project-carousel-3d"
          style={{ transform: `translateZ(${-radius}px) rotateX(${TILT}deg)` }}
        >
          <div ref={ringRef} className="project-carousel-3d">
            {clips.map((c, i) => (
              <div
                key={c.src}
                ref={(el) => {
                  cards.current[i] = el;
                }}
                data-index={i}
                className="project-carousel-3d"
                style={{ transform: `rotateY(${i * step}deg) translateZ(${radius}px)` }}
              >
                {[false, true].map((back) =>
                  Array.from({ length: SLICES }, (_, s) => {
                    const start = s * slice;
                    const size = slice + (s < SLICES - 1 ? OVERLAP : 0);
                    const bend = (start + size / 2 - width / 2) / radius;
                    // Seen from behind, the picture is mirrored back to normal
                    const from = back ? width - start - size : start;
                    return (
                      <div
                        key={`${back}${s}`}
                        data-front={back ? undefined : ""}
                        className="project-carousel-strip"
                        style={{
                          left: -size / 2,
                          top: -height / 2,
                          width: size,
                          height,
                          transform: `translate3d(${radius * Math.sin(bend)}px, 0, ${-radius * (1 - Math.cos(bend))}px) rotateY(${(bend * 180) / Math.PI + (back ? 180 : 0)}deg)`,
                        }}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element -- strips of one already sized picture */}
                        <img src={c.poster} alt="" draggable={false} decoding="async" style={{ left: -from, width, height }} />
                        {!back && i === active ? (
                          <canvas
                            data-from={from / width}
                            data-size={size / width}
                            width={Math.round(size * 1.5)}
                            height={Math.round(height * 1.5)}
                          />
                        ) : null}
                      </div>
                    );
                  }),
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      <video ref={videoRef} src={clip.src} muted loop playsInline preload="metadata" aria-hidden tabIndex={-1} className="hidden" />

      <button type="button" onClick={() => open(active)} aria-label={`Play ${clip.title}`} className="project-carousel-caption">
        <span key={active} className="status-in text-xl font-medium text-foreground">
          {clip.title}
        </span>
        <span className="text-sm tabular-nums text-muted">
          {pad(active + 1)} / {pad(count)}
        </span>
      </button>

      {player ? <ClipPlayer clip={player.clip} origin={player.origin} onClosed={closePlayer} /> : null}
    </div>
  );
}
