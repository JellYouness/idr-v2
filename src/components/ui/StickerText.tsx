"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Large text to stick things on. The next sticker follows the mouse; a click
 * or tap leaves it there. A moment after the last one they peel off, newest
 * first, curl and fall. Two land by themselves the first time the text
 * scrolls into view, past the words so they stay readable.
 */

export type StickerArt = { name: string; front: string; back: string };

const MAX = 12;
const PEEL_AFTER_MS = 2600;
const PEEL_EVERY_MS = 110;
const FLIGHT_S = 1.7;
const GRAVITY = 520; // px/s²
const WIND = 90; // px/s²
const STRIPS = 10; // a peeling sticker is a chain of strips, each bent from the one above

/** Where stickers land when there is no pointer to say: share of the text box, then tilt */
const SPOTS = [
  [0.14, 0.42, -12],
  [0.52, 0.62, 9],
  [0.87, 0.38, -7],
  [0.33, 0.68, 14],
  [0.7, 0.3, -10],
  [0.97, 0.66, 8],
] as const;

/** The two that land by themselves */
const HINTS = [
  { x: 0.92, y: 0.3 },
  { x: 1.12, y: 0.68 },
];

type Placed = { id: number; art: StickerArt; x: number; y: number; tilt: number; peeling: boolean };

const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function Sticker({ sticker, onGone }: { sticker: Placed; onGone: (id: number) => void }) {
  const { id, art, x, y, tilt, peeling } = sticker;
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!peeling || !el) return;
    if (reduced()) {
      onGone(id);
      return;
    }
    const side = id % 2 ? 1 : -1;
    const spin = side * (50 + ((id * 37) % 60));
    let raf = 0;
    let start = 0;
    const frame = (now: number) => {
      start ||= now;
      const t = (now - start) / 1000;
      if (t >= FLIGHT_S) {
        onGone(id);
        return;
      }
      // First the lower edge lifts off the text, then the whole sticker lets go
      const lift = Math.min(t / 0.45, 1);
      const free = Math.max(t - 0.3, 0);
      const bend = 125 * lift * lift * (3 - 2 * lift) - 90 * Math.min(free / 0.8, 1) + 18 * Math.sin(free * 9);
      const dx = 0.5 * WIND * free * free + side * 14 * Math.sin(free * 4);
      const dy = 0.5 * GRAVITY * free * free - 40 * free;
      el.style.transform = `translate3d(${dx}px, ${dy}px, ${40 * lift}px) rotateZ(${tilt + spin * free}deg) rotateX(${40 * free}deg) rotateY(${side * 45 * free}deg)`;
      el.style.setProperty("--bend", `${bend / STRIPS}deg`);
      el.style.setProperty("--fade", `${Math.min((FLIGHT_S - t) / 0.4, 1)}`);
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [peeling, id, tilt, onGone]);

  // Built from the lowest strip up, each hanging from the one above
  let chain: React.ReactNode = null;
  if (peeling) {
    for (let i = STRIPS - 1; i >= 0; i--) {
      const at = { backgroundPositionY: `${(i / (STRIPS - 1)) * 100}%` };
      chain = (
        <span className={`sticker-strip ${i ? "" : "is-first"}`}>
          <span className="sticker-face" style={{ ...at, backgroundImage: `url(${art.back})` }} />
          <span className="sticker-face is-front" style={{ ...at, backgroundImage: `url(${art.front})` }} />
          {chain}
        </span>
      );
    }
  }

  return (
    <span
      ref={ref}
      className="sticker"
      style={{ left: x, top: y, transform: `rotateZ(${tilt}deg)`, "--strips": STRIPS } as React.CSSProperties}
    >
      {chain ?? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={art.front} alt="" draggable={false} className="sticker-flat" />
      )}
    </span>
  );
}

type StickerTextProps = { text: string; stickers: StickerArt[]; className?: string };

export function StickerText({ text, stickers, className = "" }: StickerTextProps) {
  const rootRef = useRef<HTMLSpanElement>(null);
  const handRef = useRef<HTMLSpanElement>(null);
  const count = useRef(0);
  const [placed, setPlaced] = useState<Placed[]>([]);
  const [next, setNext] = useState(0);
  const [inHand, setInHand] = useState(false);
  const [said, setSaid] = useState("");

  /** `point` is in pixels from the corner of the text */
  const place = useCallback(
    (point?: { x: number; y: number }) => {
      const root = rootRef.current;
      if (!root) return;
      const id = count.current++;
      const [sx, sy, tilt] = SPOTS[id % SPOTS.length]!;
      const art = stickers[id % stickers.length]!;
      const x = point?.x ?? sx * root.offsetWidth;
      const y = point?.y ?? sy * root.offsetHeight;
      setPlaced((all) => {
        const list = [...all, { id, art, x, y, tilt, peeling: false }];
        // Too many: the oldest one still stuck lets go
        const stuck = list.filter((s) => !s.peeling);
        return stuck.length > MAX ? list.map((s) => (s === stuck[0] ? { ...s, peeling: true } : s)) : list;
      });
      setNext((id + 1) % stickers.length);
      return art;
    },
    [stickers],
  );

  const remove = useCallback((id: number) => setPlaced((all) => all.filter((s) => s.id !== id)), []);

  // A pause after the last click, then they come off one by one, newest first
  const newest = placed.length ? placed[placed.length - 1]!.id : -1;
  const latest = useRef(-1);
  const timers = useRef({ wait: 0, every: 0 });
  useEffect(() => {
    if (newest <= latest.current) return;
    latest.current = newest;
    const wait = window.setTimeout(() => {
      timers.current.every = window.setInterval(() => {
        setPlaced((all) => {
          const top = all.findLast((s) => !s.peeling);
          return top ? all.map((s) => (s === top ? { ...s, peeling: true } : s)) : all;
        });
      }, PEEL_EVERY_MS);
    }, PEEL_AFTER_MS);
    window.clearTimeout(timers.current.wait);
    window.clearInterval(timers.current.every);
    timers.current.wait = wait;
  }, [newest]);
  useEffect(() => {
    if (!placed.length) window.clearInterval(timers.current.every);
  }, [placed.length]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const t = timers.current;
    const hints: number[] = [];
    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        near.disconnect();
        for (const { front, back } of stickers) for (const src of [front, back]) new Image().src = src;
      },
      { rootMargin: "400px" },
    );
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        seen.disconnect();
        if (count.current) return;
        HINTS.forEach(({ x, y }, i) => {
          const land = () => place({ x: x * root.offsetWidth, y: y * root.offsetHeight });
          hints.push(window.setTimeout(land, 900 + i * 260));
        });
      },
      { threshold: 1, rootMargin: "0px 0px -12% 0px" },
    );
    near.observe(root);
    if (!reduced()) seen.observe(root);
    return () => {
      near.disconnect();
      seen.disconnect();
      hints.forEach((h) => window.clearTimeout(h));
      window.clearTimeout(t.wait);
      window.clearInterval(t.every);
    };
  }, [place, stickers]);

  const pointIn = (e: { clientX: number; clientY: number }) => {
    const box = rootRef.current!.getBoundingClientRect();
    return { x: e.clientX - box.left, y: e.clientY - box.top };
  };

  const hand = stickers[next]!;
  return (
    <span ref={rootRef} className={`sticker-text ${className}`}>
      <button
        type="button"
        data-cursor="sticker"
        onPointerMove={(e) => {
          if (e.pointerType !== "mouse" || !handRef.current) return;
          const { x, y } = pointIn(e);
          handRef.current.style.translate = `${x}px ${y}px`;
          setInHand(true);
        }}
        onPointerLeave={() => setInHand(false)}
        onClick={(e) => {
          // A key press has no position
          const art = place(e.detail ? pointIn(e) : undefined);
          if (art) setSaid(art.name);
        }}
      >
        {text}
      </button>
      <span className="sticker-layer" aria-hidden>
        {placed.map((s) => (
          <Sticker key={s.id} sticker={s} onGone={remove} />
        ))}
        <span ref={handRef} className={`sticker-hand ${inHand ? "is-held" : ""}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            key={next}
            src={hand.front}
            alt=""
            loading="lazy"
            draggable={false}
            style={{ rotate: `${SPOTS[next % SPOTS.length]![2]}deg` }}
          />
        </span>
      </span>
      <span className="sr-only" aria-live="polite">
        {said}
      </span>
    </span>
  );
}
