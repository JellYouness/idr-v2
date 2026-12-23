"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { ClipPlayer, type ClipOrigin } from "@/components/ui/ClipPlayer";
import type { Clip } from "@/lib/types";

/**
 * Projects in one endless row, each in its own shape: portrait clips stand
 * upright, landscape clips lie wide. Pictures slide inside their frames as the
 * row moves; the one in the middle shows its whole picture and plays. Drag,
 * swipe or use the arrow keys, click a side clip to bring it to the middle.
 */

const PARALLAX = 0.12; // how far a picture slides, as a share of its frame
const SPRING = 60;
const REST_MS = 5000; // how long a clip stays in the middle
const DRAG_PX = 5;

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;
const mod = (n: number, by: number) => ((n % by) + by) % by;
const pad = (n: number) => String(n).padStart(2, "0");

type Press = { id: number; pointerX: number; x: number; moved: boolean; samples: { t: number; x: number }[] };

type ProjectCarouselProps = { clips: Clip[] };

export function ProjectCarousel({ clips }: ProjectCarouselProps) {
  const count = clips.length;
  const rootRef = useRef<HTMLDivElement>(null);
  const cards = useRef<(HTMLDivElement | null)[]>([]);
  const videos = useRef<(HTMLVideoElement | null)[]>([]);
  const wake = useRef<() => void>(() => {});
  const front = useRef(0);
  const motion = useRef({
    x: 0,
    velocity: 0,
    target: 0,
    hover: false,
    open: false,
    dragged: false,
    press: null as Press | null,
  });
  const [view, setView] = useState({ width: 1440, height: 520 });
  const [active, setActive] = useState(0);
  const [hovered, setHovered] = useState(-1);
  const [visible, setVisible] = useState(false);
  const [near, setNear] = useState(false); // pictures wait until the row is close
  const [player, setPlayer] = useState<{ clip: Clip; origin: ClipOrigin } | null>(null);

  // Same height for all, unless a wide clip would then be wider than the screen allows
  const row = useMemo(() => {
    const widest = view.width * (view.width < 640 ? 0.84 : 0.6);
    const widths = clips.map((clip) => Math.round(Math.min(view.height * clip.ratio, widest)));
    // With few clips the gaps open up, so a clip only changes ends while off screen
    const spare = view.width + Math.max(...widths) - widths.reduce((sum, width) => sum + width, 0);
    const gap = Math.max(view.width < 640 ? 16 : 32, Math.ceil(spare / clips.length));
    let end = 0;
    const items = clips.map((clip, i) => {
      const width = widths[i]!;
      const center = end + width / 2;
      end += width + gap;
      return { width, height: Math.round(width / clip.ratio), center };
    });
    return { items, length: end };
  }, [clips, view]);

  /** The clip nearest to a point of the row, and where its middle is */
  const nearest = useCallback(
    (x: number) => {
      let best = { index: 0, at: Infinity };
      row.items.forEach(({ center }, index) => {
        const at = center + Math.round((x - center) / row.length) * row.length;
        if (Math.abs(at - x) < Math.abs(best.at - x)) best = { index, at };
      });
      return best;
    },
    [row],
  );

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const measure = () => {
      const width = root.clientWidth;
      const height = Math.round(Math.min(window.innerHeight * 0.7, width < 640 ? width * 1.25 : 720));
      // Phones change the window height while scrolling: ignore small changes
      setView((v) => (v.width === width && Math.abs(v.height - height) < 60 ? v : { width, height }));
    };
    const ro = new ResizeObserver(measure);
    ro.observe(root);
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        io.disconnect();
        setNear(true);
      },
      { rootMargin: "1200px 0px" },
    );
    io.observe(root);
    return () => {
      ro.disconnect();
      io.disconnect();
    };
  }, []);

  useIsoLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const m = motion.current;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let timer = 0;
    let last = 0;
    let onScreen = false;

    // New sizes: keep the same clip in the middle
    m.x = m.target = row.items[front.current]!.center;
    m.velocity = 0;

    const place = () => {
      row.items.forEach(({ width, center }, i) => {
        const card = cards.current[i];
        const video = videos.current[i];
        if (!card || !video) return;
        const from = mod(center - m.x + row.length / 2, row.length) - row.length / 2;
        const seen = Math.abs(from) < (view.width + width) / 2 + 40;
        card.style.visibility = seen ? "visible" : "hidden";
        if (!seen) return;
        card.style.transform = `translate3d(${from - width / 2}px, -50%, 0)`;
        // Zoomed only as much as the slide needs, so the middle clip is uncropped
        const k = reduce ? 0 : Math.max(-1, Math.min(1, from / (view.width * 0.6)));
        video.style.transform = `translate3d(${-k * PARALLAX * width}px, 0, 0) scale(${1 + 2 * PARALLAX * Math.abs(k)})`;
      });
    };

    const frame = (now: number) => {
      raf = 0;
      const dt = last ? Math.min((now - last) / 1000, 0.05) : 1 / 60;
      last = now;
      const dragging = !!m.press?.moved;
      if (!dragging) {
        if (reduce) m.x = m.target;
        for (let left = dt; left > 0; left -= 1 / 240) {
          const h = Math.min(left, 1 / 240);
          m.velocity += (SPRING * (m.target - m.x) - 2 * Math.sqrt(SPRING) * m.velocity) * h;
          m.x += m.velocity * h;
        }
      }
      const still = !dragging && Math.abs(m.target - m.x) < 0.3 && Math.abs(m.velocity) < 2;
      if (still) {
        m.x = m.target;
        m.velocity = 0;
      }
      place();
      const { index } = nearest(m.x);
      if (index !== front.current) {
        front.current = index;
        setActive(index);
      }
      if (!onScreen) return;
      if (!still) {
        raf = requestAnimationFrame(frame);
        return;
      }
      last = 0;
      if (!reduce) rest();
    };

    // At rest nothing is computed; a timer moves on to the next clip.
    const rest = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        if (m.hover || m.open || m.press || document.hidden) return rest();
        m.target = nearest(m.target).at;
        const { index } = nearest(m.target);
        m.target += mod(row.items[(index + 1) % count]!.center - row.items[index]!.center, row.length);
        start();
      }, REST_MS);
    };
    const start = () => {
      window.clearTimeout(timer);
      if (!raf) raf = requestAnimationFrame(frame);
    };
    wake.current = start;
    place();

    const io = new IntersectionObserver(([entry]) => {
      onScreen = !!entry?.isIntersecting;
      setVisible(onScreen);
      start();
    });
    io.observe(root);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(timer);
      io.disconnect();
    };
  }, [count, nearest, row, view.width]);

  // One clip plays at a time: the one under the mouse, else the middle one
  const playing = visible && !player ? (hovered >= 0 ? hovered : active) : -1;
  useEffect(() => {
    const video = videos.current[playing];
    if (!video) return;
    void video.play().catch(() => {});
    return () => video.pause();
  }, [playing]);

  const goTo = (index: number) => {
    const m = motion.current;
    const { center } = row.items[index]!;
    m.target = center + Math.round((m.target - center) / row.length) * row.length;
    wake.current();
  };

  // Counted from where the row is heading, so quick key presses add up
  const step = (by: number) => goTo(mod(nearest(motion.current.target).index + by, count));

  const open = (index: number) => {
    const video = videos.current[index];
    if (!video) return;
    motion.current.open = true;
    setPlayer({ clip: clips[index]!, origin: video });
  };
  const closePlayer = useCallback(() => {
    motion.current.open = false;
    setPlayer(null);
  }, []);

  const onPointerMove = (e: React.PointerEvent) => {
    const m = motion.current;
    const press = m.press;
    if (e.pointerType === "mouse" && !press?.moved) {
      const card = (e.target as HTMLElement).closest<HTMLElement>("[data-index]");
      setHovered(card ? Number(card.dataset.index) : -1);
    }
    if (!press || press.id !== e.pointerId) return;
    if (!press.moved) {
      if (Math.abs(e.clientX - press.pointerX) < DRAG_PX) return;
      press.moved = m.dragged = true;
      press.pointerX = e.clientX;
      press.x = m.x;
      setHovered(-1);
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    m.x = press.x - (e.clientX - press.pointerX);
    press.samples.push({ t: e.timeStamp, x: m.x });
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
    const speed = b.t - a.t > 8 ? ((b.x - a.x) / (b.t - a.t)) * 1000 : 0;
    m.velocity = Math.max(-3500, Math.min(3500, speed));
    m.target = nearest(m.x + m.velocity * 0.25).at;
    wake.current();
  };

  const clip = clips[active]!;

  return (
    <div className="project-carousel">
      <div
        ref={rootRef}
        role="group"
        aria-roledescription="carousel"
        aria-label="Projects"
        tabIndex={0}
        data-cursor="ring"
        className="project-carousel-row"
        style={{ height: view.height }}
        onPointerDown={(e) => {
          if (e.button !== 0) return;
          const m = motion.current;
          m.dragged = false;
          m.press = { id: e.pointerId, pointerX: e.clientX, x: m.x, moved: false, samples: [{ t: e.timeStamp, x: m.x }] };
        }}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerEnd}
        onPointerCancel={onPointerEnd}
        onPointerEnter={(e) => {
          if (e.pointerType === "mouse") motion.current.hover = true;
        }}
        onPointerLeave={() => {
          motion.current.hover = false;
          if (!motion.current.press?.moved) motion.current.press = null;
          setHovered(-1);
        }}
        onClick={(e) => {
          if (motion.current.dragged) return;
          const card = (e.target as HTMLElement).closest<HTMLElement>("[data-index]");
          if (!card) return;
          const index = Number(card.dataset.index);
          if (index === active) open(index);
          else goTo(index);
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") step(1);
          else if (e.key === "ArrowLeft") step(-1);
          else if (e.key === "Enter" || e.key === " ") open(active);
          else return;
          e.preventDefault();
        }}
      >
        {clips.map((c, i) => (
          <div
            key={c.src}
            ref={(el) => {
              cards.current[i] = el;
            }}
            aria-hidden
            data-index={i}
            data-cursor={i === active ? "play" : "ring"}
            className={`project-carousel-card ${i === active || i === hovered ? "is-lit" : ""}`}
            style={{ width: row.items[i]!.width, height: row.items[i]!.height }}
          >
            <video
              ref={(el) => {
                videos.current[i] = el;
              }}
              src={c.src}
              poster={near ? c.poster : undefined}
              muted
              loop
              playsInline
              preload="none"
              tabIndex={-1}
            />
          </div>
        ))}
      </div>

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
