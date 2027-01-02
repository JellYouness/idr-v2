"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * Animated drawings for the kinds of work, each showing the craft itself: a
 * floating figure above its timeline, and a shape on its motion path (3D has its
 * own, ItemsArt). Drawn around (0, 0): what matters stays within 85 units of the
 * middle, and the sides only show when the window around it opens wider.
 * They move only while on screen, faster under the mouse; with reduced motion
 * each one rests on a telling moment.
 */

type Draw = (root: SVGSVGElement, seconds: number) => void;
type Art = { rest: number; draw: Draw; scene: ReactNode };

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const ease = (v: number) => (v < 0.5 ? 4 * v ** 3 : 1 - (-2 * v + 2) ** 3 / 2);
/** Eased 0 to 1 between two moments */
const during = (t: number, from: number, to: number) => ease(clamp((t - from) / (to - from)));
const range = (from: number, to: number, step = 1) =>
  Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, i) => from + i * step);
const all = (root: SVGSVGElement, name: string) => root.querySelectorAll<SVGElement>(`[data-part="${name}"]`);
const move = (el: Element, x: number, y = 0, rest = "") =>
  el.setAttribute("transform", `translate(${x.toFixed(2)} ${y.toFixed(2)}) ${rest}`);

/* ---------- Motion graphics: a shape on its path, between three keyframes ---------- */

type Point = [number, number];
const PATHS: [Point, Point, Point, Point][] = [
  [[-72, 42], [-66, -50], [-20, -66], [0, -12]],
  [[0, -12], [20, 42], [64, 32], [72, -58]],
];
const KEYS = [
  { x: -72, y: 42, size: 34, round: 0.5, turn: 0 },
  { x: 0, y: -12, size: 46, round: 0, turn: 135 },
  { x: 72, y: -58, size: 26, round: 0.5, turn: 270 },
];
const GHOSTS = 7;
const MOTION_LOOP = 6;

function bezier([p0, p1, p2, p3]: [Point, Point, Point, Point], t: number): Point {
  const u = 1 - t;
  const at = (i: 0 | 1) => u ** 3 * p0[i] + 3 * u * u * t * p1[i] + 3 * u * t * t * p2[i] + t ** 3 * p3[i];
  return [at(0), at(1)];
}

/** Where the time marker is: there and back, 0 to 2, with a rest at both ends */
function marker(seconds: number) {
  const t = ((seconds % MOTION_LOOP) + MOTION_LOOP) % MOTION_LOOP;
  return t < 3 ? 2 * clamp((t - 0.25) / 2.5) : 2 - 2 * clamp((t - 3.25) / 2.5);
}

function pose(seconds: number) {
  const time = marker(seconds);
  const leg = time < 1 ? 0 : 1;
  const p = ease(clamp(time - leg));
  const [from, to] = [KEYS[leg]!, KEYS[leg + 1]!];
  const mix = (k: "size" | "round" | "turn") => from[k] + (to[k] - from[k]) * p;
  return { at: bezier(PATHS[leg]!, p), size: mix("size"), round: mix("round"), turn: mix("turn") };
}

const motion: Art = {
  rest: 1.05,
  scene: (
    <>
      {range(-320, 320, 20).flatMap((x) =>
        range(-220, 220, 20).map((y) => <rect key={`${x},${y}`} x={x - 0.5} y={y - 0.5} width={1} height={1} fill="#404040" />),
      )}
      {PATHS.map(([a, b, c, d]) => (
        <g key={a[0]} fill="none" stroke="#737373">
          <path d={`M${a}C${b} ${c} ${d}`} strokeWidth={1.25} strokeDasharray="1 5" strokeLinecap="round" stroke="#d4d4d4" />
          <path d={`M${a}L${b}M${d}L${c}`} strokeWidth={0.75} />
          {[b, c].map(([x, y]) => (
            <circle key={x} cx={x} cy={y} r={2.5} fill="#0a0a0a" />
          ))}
        </g>
      ))}
      {range(1, GHOSTS).map((i) => (
        <rect key={i} data-part="ghost" fill="none" stroke="#f5f5f5" strokeWidth={0.75} opacity={(0.55 * (1 - i / (GHOSTS + 1))).toFixed(2)} />
      ))}
      <rect data-part="shape" fill="#f5f5f5" />
      {KEYS.map(({ x, y }) => (
        <rect key={x} x={-3} y={-3} width={6} height={6} transform={`translate(${x} ${y}) rotate(45)`} fill="#f5f5f5" stroke="#0a0a0a" strokeWidth={1.5} />
      ))}
      {/* The keyframes again, on a line of time */}
      <rect x={-320} y={87.5} width={640} height={1} fill="#525252" />
      {KEYS.map(({ x }) => (
        <rect key={x} data-part="key" x={-4} y={-4} width={8} height={8} transform={`translate(${x} 88) rotate(45)`} fill="#0a0a0a" stroke="#f5f5f5" />
      ))}
      <rect data-part="time" x={-0.75} y={76} width={1.5} height={24} fill="#f5f5f5" />
    </>
  ),
  draw(root, seconds) {
    const place = (el: Element, when: number) => {
      const { at, size, round, turn } = pose(when);
      const set = (k: string, v: number) => el.setAttribute(k, v.toFixed(2));
      set("x", -size / 2);
      set("y", -size / 2);
      set("width", size);
      set("height", size);
      set("rx", size * round);
      move(el, at[0], at[1], `rotate(${turn.toFixed(1)})`);
    };
    place(all(root, "shape")[0]!, seconds);
    all(root, "ghost").forEach((el, i) => place(el, seconds - (i + 1) * 0.07));
    const x = -72 + 72 * marker(seconds);
    move(all(root, "time")[0]!, x);
    all(root, "key").forEach((el, i) => el.setAttribute("fill", Math.abs(KEYS[i]!.x - x) < 3 ? "#f5f5f5" : "#0a0a0a"));
  },
};

/* ---------- Video editing: a floating figure with a screen for a head, above its timeline ---------- */

/** Pieces that drift around the figure, placed by their pixels in the original picture */
const DRIFTING = [
  { name: "floppy", x: 216, y: 498, w: 126, h: 108, sway: 26, turn: 9, every: 6.5 },
  { name: "key-small", x: 378, y: 570, w: 39, h: 36, sway: 30, turn: 40, every: 5 },
  { name: "key-large", x: 341, y: 1034, w: 122, h: 116, sway: 24, turn: 12, every: 7.5 },
  { name: "key-low", x: 689, y: 1280, w: 36, h: 36, sway: 34, turn: 50, every: 5.5 },
];
/** Clips of the timeline, from and to; the outer ones only show when the window opens wider */
const CLIPS: [number, number][] = [[-250, -162], [-159, -88], [-85, -48], [-45, 2], [5, 46], [49, 85], [88, 150], [153, 250]];
const FIRST = 2; // the clip the playhead starts on
const TIMELINE_Y = 96;
const EDIT_LOOP = 9;
const BACK = 0.8; // seconds for the playhead to return

/** What the camera looks at, and how close, from the start to the end of each clip: [x, y, zoom] */
type View = [number, number, number];
const SHOTS: [View, View][] = [
  [[0, -18, 1], [0, -18, 1.1]], // the whole figure
  [[-20, -72, 2.2], [-20, -76, 2.9]], // close on the screen
  [[0, -18, 1.06], [0, -18, 1.06]], // cropped to an upright frame
  [[-12, 44, 2.2], [14, 44, 2.2]], // along the shoes
];

/** A slow swing between -1 and 1 */
const swing = (seconds: number, every: number, offset = 0) => Math.sin((seconds / every) * Math.PI * 2 + offset);

const editing: Art = {
  rest: 1.6,
  scene: (
    <>
      <radialGradient id="case-art-glow">
        <stop stopColor="#3a3a3a" />
        <stop offset={1} stopColor="#0a0a0a" />
      </radialGradient>
      <circle r={125} fill="url(#case-art-glow)" />
      <clipPath id="case-art-view">
        <rect x={-400} y={-500} width={800} height={580} />
      </clipPath>
      <g clipPath="url(#case-art-view)">
        <g data-part="camera">
          <g transform="translate(0 -18) scale(0.162) translate(-574 -800)">
            {DRIFTING.map(({ name, x, y, w, h }) => (
              <image key={name} data-part="drifting" data-src={`/images/editing/${name}.webp`} x={x} y={y} width={w} height={h} />
            ))}
            <g data-part="figure">
              <image data-src="/images/editing/figure.webp" x={103} y={260} width={942} height={1079} />
              <clipPath id="case-art-screen">
                <rect width={100} height={100} rx={12} />
              </clipPath>
              <g transform="matrix(1.07 0.83 -0.74 1.1 428 335)" clipPath="url(#case-art-screen)">
                <rect width={100} height={100} fill="#0a0a0a" />
                <g data-part="glitch">
                  <path d="M34 26V74L76 50Z" fill="#f5f5f5" />
                </g>
                <rect data-part="scan" width={100} height={16} fill="#f5f5f5" opacity={0.14} />
              </g>
            </g>
          </g>
        </g>
        <g data-part="crop">
          <path fill="#0a0a0a" fillRule="evenodd" opacity={0.75} />
          <path stroke="#f5f5f5" strokeWidth={0.8} fill="none" />
          <path stroke="#f5f5f5" strokeWidth={3} fill="none" />
        </g>
      </g>
      {CLIPS.map(([from, to]) => (
        <rect key={from} data-part="clip" x={from} y={TIMELINE_Y - 7} width={to - from} height={14} />
      ))}
      <rect data-part="playhead" x={-1.75} y={TIMELINE_Y - 14} width={3.5} height={28} fill="#f5f5f5" stroke="#0a0a0a" strokeWidth={1.5} />
    </>
  ),
  draw(root, seconds) {
    all(root, "figure")[0]!.setAttribute(
      "transform",
      `translate(${(8 * swing(seconds, 9)).toFixed(2)} ${(20 * swing(seconds, 6)).toFixed(2)}) rotate(${(2.6 * swing(seconds, 8, 1)).toFixed(3)} 620 760)`,
    );
    all(root, "drifting").forEach((el, i) => {
      const { x, y, w, h, sway, turn, every } = DRIFTING[i]!;
      el.setAttribute(
        "transform",
        `translate(${(sway * 0.5 * swing(seconds, every * 1.4, i)).toFixed(2)} ${(sway * swing(seconds, every, i * 1.7)).toFixed(2)}) rotate(${(turn * swing(seconds, every * 1.2, i + 2)).toFixed(2)} ${x + w / 2} ${y + h / 2})`,
      );
    });

    // The playhead goes along the clips, lights up the one it is on, and glides back
    const t = seconds % EDIT_LOOP;
    const end = EDIT_LOOP - BACK;
    const returning = t >= end;
    const head = -83 + 167 * (returning ? 1 - during(t, end, EDIT_LOOP) : t / end);
    move(all(root, "playhead")[0]!, head);
    const on = CLIPS.findIndex(([, to]) => head < to + 1.5);
    all(root, "clip").forEach((el, i) => el.setAttribute("fill", i === on ? "#f5f5f5" : "#4a4a4a"));

    // Each clip is its own shot, and the picture changes right at the cut
    const shot = returning ? 0 : on - FIRST;
    const [from, to] = CLIPS[on]!;
    const along = returning ? 0 : clamp((head - from) / (to - from));
    const [a, b] = SHOTS[shot]!;
    const settle = returning ? 0.5 * (1 - during(t, end, EDIT_LOOP)) : 0;
    const [x, y, zoom] = [0, 1, 2].map((k) => a[k]! + (b[k]! - a[k]!) * along) as View;
    all(root, "camera")[0]!.setAttribute(
      "transform",
      `translate(0 -20) scale(${(zoom + settle).toFixed(4)}) translate(${(-x).toFixed(2)} ${(-y).toFixed(2)})`,
    );

    // The crop closes in from the full picture to an upright one
    const crop = all(root, "crop")[0]!;
    crop.setAttribute("visibility", shot === 2 ? "visible" : "hidden");
    if (shot === 2) {
      const close = during(along, 0.12, 0.6);
      const w = 76 - 31 * close;
      const [top, bottom] = [-112 + 12 * close, 74 - 14 * close];
      const box = `M${-w} ${top}H${w}V${bottom}H${-w}Z`;
      const [outside, line, corners] = Array.from(crop.children) as [Element, Element, Element];
      outside.setAttribute("d", `M-400 -500H400V80H-400Z${box}`);
      line.setAttribute("d", box);
      corners.setAttribute(
        "d",
        [[-1, top, 1], [1, top, 1], [-1, bottom, -1], [1, bottom, -1]]
          .map(([side, edge, inward]) => `M${side! * w} ${edge! + inward! * 11}V${edge}H${side! * (w - 11)}`)
          .join(""),
      );
    }
    move(all(root, "scan")[0]!, 0, ((seconds * 45) % 130) - 16);
    // At each cut the picture on the screen jumps
    const since = ((head - from) / 167) * end;
    const jump = !returning && since < 0.18 ? (since < 0.09 ? 9 : -6) : 0;
    move(all(root, "glitch")[0]!, jump, jump / 3);
  },
};

const ART: Record<string, Art> = { "video-editing": editing, "motion-graphics": motion };

export function CaseArt({ slug }: { slug: string }) {
  const ref = useRef<SVGSVGElement>(null);
  const art = ART[slug];

  useEffect(() => {
    const root = ref.current;
    if (!root || !art) return;
    art.draw(root, art.rest);
    // Pictures in a drawing can't load lazily by themselves
    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        near.disconnect();
        root.querySelectorAll<SVGElement>("[data-src]").forEach((el) => el.setAttribute("href", el.dataset.src!));
      },
      { rootMargin: "800px" },
    );
    near.observe(root);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return () => near.disconnect();

    const link = root.closest("a");
    let clock = 0;
    let speed = 1;
    let last = 0;
    let frame = 0;
    const tick = (now: number) => {
      const passed = last ? Math.min(0.05, (now - last) / 1000) : 0;
      last = now;
      speed += ((link?.matches(":hover") ? 1.6 : 1) - speed) * Math.min(1, passed * 4);
      clock += passed * speed;
      art.draw(root, clock);
      frame = requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      last = 0;
      if (entry?.isIntersecting) frame = requestAnimationFrame(tick);
    });
    io.observe(root);
    return () => {
      near.disconnect();
      io.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [art]);

  return (
    <svg ref={ref} viewBox="-130 -130 260 260" aria-hidden className="block size-full overflow-visible">
      {art?.scene}
    </svg>
  );
}
