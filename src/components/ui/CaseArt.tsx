"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * Animated drawings for the three kinds of work, each showing the craft itself:
 * a cut on a timeline, a shape on its motion path, a cube from wireframe to
 * render. Drawn around (0, 0): what matters stays within 85 units of the middle,
 * and the sides only show when the window around it opens wider.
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

/* ---------- Video editing: the middle of a shot is cut out and the gap closes ---------- */

const SHOT = 160; // length of a shot
const CUT = [90, 125] as const; // the part that goes
const START = -70;
const GAP = 4;
const STEP = SHOT - (CUT[1] - CUT[0]) + GAP; // from one shot to the next once cut
const EDIT_LOOP = 7;
const SEGMENTS: [number, number][] = [[0, CUT[0]], [CUT[0], CUT[1]], [CUT[1], SHOT]];

/** A stretch of a shot: frames of someone talking, with the sound under them */
function Segment({ from, to }: { from: number; to: number }) {
  const frame = 32;
  return (
    <svg data-part="segment" x={from} y={-34} width={to - from} height={96} viewBox={`${from} 0 ${to - from} 96`} overflow="hidden">
      <rect x={from} width={to - from} height={54} fill="#f5f5f5" />
      {range(0, SHOT / frame - 1).map((i) => (
        <g key={i} transform={`translate(${i * frame} 0)`}>
          <rect x={2} y={7} width={frame - 4} height={40} fill={i % 2 ? "#a3a3a3" : "#c4c4c4"} />
          <circle cx={frame / 2 + (i % 3) - 1} cy={22} r={6} fill="#0a0a0a" />
          <path d={`M${frame / 2 - 11} 47c0-18 22-18 22 0z`} fill="#0a0a0a" />
        </g>
      ))}
      <rect x={from} y={60} width={to - from} height={36} fill="#262626" />
      {range(2, SHOT - 2, 4).map((x) => {
        const h = 4 + 22 * Math.abs(Math.sin(x * 0.19) * Math.cos(x * 0.071 + 1));
        return <rect key={x} x={x} y={78 - h / 2} width={2} height={h.toFixed(2)} fill="#a3a3a3" />;
      })}
    </svg>
  );
}

const editing: Art = {
  rest: 3,
  scene: (
    <>
      <g data-part="ruler">
        {range(-360, 500, 10).map((x) => (
          <rect key={x} x={x} y={-78} width={1} height={x % 50 ? 5 : 11} fill="#737373" />
        ))}
      </g>
      <g data-part="titles">
        {range(-2, 3).map((k) => (
          <g key={k} transform={`translate(${-34 + k * STEP} -56)`}>
            <rect width={66} height={16} fill="#525252" />
            <rect x={6} y={7} width={30} height={2} fill="#f5f5f5" />
          </g>
        ))}
      </g>
      {range(-2, 2).map((k) => (
        <g key={k} data-part="shot">
          {SEGMENTS.map(([from, to]) => (
            <g key={from} data-part={`piece-${k}`}>
              <Segment from={from} to={to} />
            </g>
          ))}
        </g>
      ))}
      <g data-part="playhead" style={{ mixBlendMode: "difference" }}>
        <path d="M-5 -88H5V-80L0 -74L-5 -80Z" fill="#fff" />
        <rect x={-0.75} y={-78} width={1.5} height={150} fill="#fff" />
      </g>
    </>
  ),
  draw(root, seconds) {
    const t = seconds % EDIT_LOOP;
    const [a, b] = CUT;
    const firstCut = t > 1.5;
    const secondCut = t > 2.3;
    const lifted = during(t, 2.6, 3.3);
    const closed = during(t, 3.3, 4.1);
    const next = during(t, 5.6, 6.9); // on to the next shot, which looks the same
    const shift = -STEP * next;

    move(all(root, "titles")[0]!, shift);
    move(all(root, "ruler")[0]!, shift % 50);
    all(root, "shot").forEach((shot, i) => {
      const k = i - 2;
      const pieces = all(root, `piece-${k}`);
      const done = k < 0 ? 1 : 0;
      const x = START + (k <= 0 ? k * STEP : k * (SHOT + GAP) - (b - a) * closed);
      move(shot, x + shift);
      const close = k < 0 ? 1 : k === 0 ? closed : 0;
      const gone = k < 0 ? 1 : k === 0 ? lifted : 0;
      move(pieces[1]!, 0, 70 * gone);
      pieces[1]!.setAttribute("opacity", (1 - gone).toFixed(2));
      move(pieces[2]!, -(b - a) * close);
      // A hair of dark between two pieces makes the cut visible
      const trim = (piece: number, cut: boolean) => {
        const [from, to] = SEGMENTS[piece]!;
        pieces[piece]!.firstElementChild!.setAttribute("width", String(to - from - (cut ? 1.5 : 0)));
        pieces[piece]!.firstElementChild!.setAttribute("viewBox", `${from} 0 ${to - from - (cut ? 1.5 : 0)} 96`);
      };
      trim(0, done === 1 || (k === 0 && firstCut));
      trim(1, done === 1 || (k === 0 && secondCut));
    });

    const head =
      START - 10 + (a + 10) * during(t, 0, 1.4) + (b - a) * during(t, 1.7, 2.2) - (b - a) * during(t, 2.6, 3.3) + 50 * during(t, 4.1, 5.5);
    move(all(root, "playhead")[0]!, head + (START - 10 - (START + a + 50)) * next);
  },
};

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

/* ---------- 3D: a cube turns while the render passes over its wireframe ---------- */

type Vec = [number, number, number];
const HALF = 43;
const TILT = 0.5;
const CAMERA = 420;
const CORNERS: Vec[] = range(0, 7).map((i) => [i & 1 ? HALF : -HALF, i & 2 ? HALF : -HALF, i & 4 ? HALF : -HALF]);
const FACES: { corners: number[]; normal: Vec }[] = [
  { corners: [0, 1, 3, 2], normal: [0, 0, -1] },
  { corners: [4, 5, 7, 6], normal: [0, 0, 1] },
  { corners: [0, 1, 5, 4], normal: [0, -1, 0] },
  { corners: [2, 3, 7, 6], normal: [0, 1, 0] },
  { corners: [0, 2, 6, 4], normal: [-1, 0, 0] },
  { corners: [1, 3, 7, 5], normal: [1, 0, 0] },
];
const EDGES = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]] as const;
const LIGHT: Vec = [-0.45, -0.75, -0.49]; // from the top left, toward us
const CUBE_LOOP = 9;

/** Turned by `angle`, then seen from a little above; the viewer is at -z */
function see([x, y, z]: Vec, angle: number): Vec {
  const [s, c] = [Math.sin(angle), Math.cos(angle)];
  const [x1, z1] = [x * c - z * s, x * s + z * c];
  const [st, ct] = [Math.sin(TILT), Math.cos(TILT)];
  return [x1, y * ct + z1 * -st, y * st + z1 * ct];
}
const project = ([x, y, z]: Vec): Point => [(x * CAMERA) / (CAMERA + z), (y * CAMERA) / (CAMERA + z) - 4];
const line = (a: Point, b: Point) => `M${a[0].toFixed(2)} ${a[1].toFixed(2)}L${b[0].toFixed(2)} ${b[1].toFixed(2)}`;

const FLOOR = HALF + 22;
const floor = range(-240, 240, 30)
  .flatMap((v): [Vec, Vec][] => [
    [[v, FLOOR, -240], [v, FLOOR, 240]],
    [[-240, FLOOR, v], [240, FLOOR, v]],
  ])
  .map(([a, b]) => line(project(see(a, 0)), project(see(b, 0))))
  .join("");

const cube: Art = {
  rest: 2.1,
  scene: (
    <>
      <linearGradient id="case-art-floor" gradientUnits="userSpaceOnUse" x1={0} y1={-45} x2={0} y2={45}>
        <stop stopColor="#0a0a0a" />
        <stop offset={1} stopColor="#3a3a3a" />
      </linearGradient>
      <path d={floor} stroke="url(#case-art-floor)" strokeWidth={0.75} />
      <clipPath id="case-art-wire">
        <rect data-part="wire" x={0} y={-200} width={700} height={400} />
      </clipPath>
      <g clipPath="url(#case-art-wire)">
        {EDGES.map(([a, b]) => (
          <path key={`${a}-${b}`} data-part="edge" stroke="#f5f5f5" strokeWidth={1.25} strokeLinecap="round" />
        ))}
        {CORNERS.map((_, i) => (
          <rect key={i} data-part="corner" x={-2} y={-2} width={4} height={4} fill="#f5f5f5" />
        ))}
      </g>
      <clipPath id="case-art-render">
        <rect data-part="rendered" x={-330} y={-200} width={330} height={400} />
      </clipPath>
      <g clipPath="url(#case-art-render)">
        {FACES.map((_, i) => (
          <path key={i} data-part="face" strokeWidth={1.5} strokeLinejoin="round" />
        ))}
      </g>
      <rect data-part="scan" x={-0.5} y={-200} width={1} height={400} fill="#f5f5f5" />
    </>
  ),
  draw(root, seconds) {
    const angle = 0.5 + (seconds * Math.PI * 2) / (CUBE_LOOP * 1.5);
    const seen = CORNERS.map((v) => see(v, angle));
    const flat = seen.map(project);
    // A face is in view when it looks toward the camera from where it stands
    const facing = FACES.map(({ corners, normal }) => {
      const n = see(normal, angle);
      const p = seen[corners[0]!]!;
      return { n, inView: n[0] * p[0] + n[1] * p[1] + n[2] * (p[2] + CAMERA) < 0 };
    });
    all(root, "face").forEach((el, i) => {
      const { n, inView } = facing[i]!;
      el.setAttribute("visibility", inView ? "visible" : "hidden");
      if (!inView) return;
      const lit = Math.max(0, n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2]);
      const grey = Math.round(48 + 197 * clamp(lit * 1.15));
      const color = `rgb(${grey} ${grey} ${grey})`;
      el.setAttribute("d", `M${FACES[i]!.corners.map((c) => flat[c]!.map((v) => v.toFixed(2)).join(" ")).join("L")}Z`);
      el.setAttribute("fill", color);
      el.setAttribute("stroke", color);
    });
    all(root, "edge").forEach((el, i) => {
      const [a, b] = EDGES[i]!;
      el.setAttribute("d", line(flat[a]!, flat[b]!));
      const front = FACES.some(({ corners }, f) => facing[f]!.inView && corners.includes(a) && corners.includes(b));
      el.setAttribute("opacity", front ? "1" : "0.3");
    });
    all(root, "corner").forEach((el, i) => move(el, ...flat[i]!));

    // The render crosses, stays a while, then goes back
    const t = seconds % CUBE_LOOP;
    const x = -92 + 184 * (during(t, 0.6, 3.6) - during(t, 5.4, 8.4));
    all(root, "rendered")[0]!.setAttribute("width", (330 + x).toFixed(2));
    all(root, "wire")[0]!.setAttribute("x", x.toFixed(2));
    move(all(root, "scan")[0]!, x);
    all(root, "scan")[0]!.setAttribute("opacity", clamp((92 - Math.abs(x)) / 12).toFixed(2));
  },
};

const ART: Record<string, Art> = { "video-editing": editing, "motion-graphics": motion, "3d": cube };

export function CaseArt({ slug }: { slug: string }) {
  const ref = useRef<SVGSVGElement>(null);
  const art = ART[slug];

  useEffect(() => {
    const root = ref.current;
    if (!root || !art) return;
    art.draw(root, art.rest);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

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
