"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * Animated drawings for the three kinds of work, each showing the craft itself:
 * a cursor at work on an edit, a shape on its motion path, a cube from
 * wireframe to render. Drawn around (0, 0): what matters stays within 85 units of the middle,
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

/* ---------- Video editing: a cursor reframes the shot, cuts the clip and adds the music ---------- */

const SHOT = { x: -82, y: -106, w: 168, h: 108 };
const UPRIGHT = 60; // width of the shot once it is 9:16
const CLIP = { from: -100, to: 118, y: 32, h: 28 };
const MUSIC = { from: -46, to: 118, y: 66, h: 19 };
const CUT_X = 14; // where the playhead waits
const EDIT_LOOP = 12.5;
const TOOLS = [
  "M-3 -4.500L3.5 1L0.5 1.200L-1 4Z",
  "M-3.5 -4L2.2 2.400M3.5 -4L-2.2 2.400M-1.6 3.300a1.5 1.5 0 1 1-3 0a1.5 1.5 0 1 1 3 0M4.6 3.300a1.5 1.5 0 1 1-3 0a1.5 1.5 0 1 1 3 0",
  "M-2.5 -5V2.500H5M-5 -2.500H2.500V5",
  "M-1.2 3.200V-3.800L3.8 -4.800V2.200M-1.2 3.200a1.6 1.3 0 1 1-3.2 0a1.6 1.3 0 1 1 3.2 0M3.8 2.200a1.6 1.3 0 1 1-3.2 0a1.6 1.3 0 1 1 3.2 0",
];
/** The shot being edited: a perfume bottle in front of a light, 168 by 108 */
const PRODUCT = (
  <>
    <rect width={168} height={108} fill="#4a4a4a" />
    <circle cx={84} cy={50} r={37} fill="#d4d4d4" />
    <rect y={88} width={168} height={20} fill="#2b2b2b" />
    <ellipse cx={84} cy={92.5} rx={34} ry={3} fill="#0a0a0a" opacity={0.55} />
    <rect x={74} y={18} width={20} height={17} rx={1} fill="url(#case-art-cap)" />
    <rect x={78} y={35} width={12} height={6} fill="#8a8a8a" />
    <rect x={61} y={41} width={46} height={51} rx={4} fill="url(#case-art-glass)" />
    <rect x={65} y={45} width={38} height={43} rx={2} fill="none" stroke="#8a8a8a" strokeWidth={0.7} />
    <rect x={72} y={56} width={24} height={22} fill="#f5f5f5" />
    <path d="M78 64H90M75.5 69H92.5M80 72.5H88" stroke="#0a0a0a" strokeWidth={1.3} />
    <path d="M67 48V85" stroke="#f5f5f5" strokeWidth={1.6} strokeLinecap="round" opacity={0.8} />
  </>
);

const toolY = (i: number) => -83 + i * 19;

/** Cursor: [second, x, y]; it eases from one place to the next and waits in between */
const CURSOR: [number, number, number][] = [
  [0, 52, -28], [0.4, 52, -28], [1.1, -79, toolY(2) + 2], [1.4, -79, toolY(2) + 2], [2.1, SHOT.x + SHOT.w, -52],
  [2.3, SHOT.x + SHOT.w, -52], [3.4, 2 + UPRIGHT / 2, -52], [3.7, 2 + UPRIGHT / 2, -52], [4.4, -79, toolY(1) + 2],
  [4.7, -79, toolY(1) + 2], [5.3, CUT_X, 46], [5.7, CUT_X, 46], [6.3, 140, 22], [6.5, 140, 22], [7.5, 36, 76],
  [7.9, 36, 76], [8.5, 3, 16], [8.9, 3, 16], [9.6, 52, -28], [EDIT_LOOP, 52, -28],
];
const CLICKS = [1.2, 4.5, 5.45, 8.7]; // and it stays pressed while it drags
const DRAGS = [[2.2, 3.5], [6.4, 7.6]] as const;

function cursorAt(t: number): Point {
  const next = Math.max(1, CURSOR.findIndex(([when]) => when > t));
  const [from, to] = [CURSOR[next - 1]!, CURSOR[next]!];
  const p = during(t, from[0], to[0]);
  return [from[1] + (to[1] - from[1]) * p, from[2] + (to[2] - from[2]) * p];
}

const editing: Art = {
  rest: 8.6,
  scene: (
    <g transform="translate(0 9) scale(0.92)">
      <linearGradient id="case-art-cap">
        <stop stopColor="#8a8a8a" />
        <stop offset={0.3} stopColor="#f5f5f5" />
        <stop offset={0.65} stopColor="#b5b5b5" />
        <stop offset={1} stopColor="#5c5c5c" />
      </linearGradient>
      <linearGradient id="case-art-glass">
        <stop stopColor="#3d3d3d" />
        <stop offset={0.35} stopColor="#141414" />
        <stop offset={0.8} stopColor="#1f1f1f" />
        <stop offset={1} stopColor="#5c5c5c" />
      </linearGradient>
      {/* Two shots of it: the whole bottle, then closer after the cut */}
      <symbol id="case-art-wide" viewBox="0 0 168 108" preserveAspectRatio="xMidYMid slice">
        {PRODUCT}
      </symbol>
      <symbol id="case-art-close" viewBox="36 21 96 61.7" preserveAspectRatio="xMidYMid slice">
        {PRODUCT}
      </symbol>
      <clipPath id="case-art-shot">
        <rect x={SHOT.x} y={SHOT.y} width={SHOT.w} height={SHOT.h} />
      </clipPath>
      <g clipPath="url(#case-art-shot)">
        <use data-part="picture" href="#case-art-wide" x={SHOT.x} y={SHOT.y} width={SHOT.w} height={SHOT.h} />
        <use data-part="picture" href="#case-art-close" x={SHOT.x} y={SHOT.y} width={SHOT.w} height={SHOT.h} visibility="hidden" />
        <path data-part="outside" fill="#0a0a0a" fillRule="evenodd" opacity={0.72} />
      </g>
      <path data-part="thirds" stroke="#f5f5f5" strokeWidth={0.6} strokeDasharray="2.5 2.5" opacity={0.7} fill="none" />
      <path data-part="crop" stroke="#f5f5f5" strokeWidth={1} fill="none" />
      <path data-part="handles" stroke="#f5f5f5" strokeWidth={3} fill="none" />
      <g data-part="ratio">
        <rect width={22} height={10} fill="#f5f5f5" />
        <text x={11} y={7.4} textAnchor="middle" fontSize={7} fontWeight={600} fill="#0a0a0a" />
      </g>

      <rect x={-89} y={-94} width={20} height={79} fill="#f5f5f5" />
      <rect data-part="tool" x={-87} y={-8} width={16} height={16} fill="#0a0a0a" />
      {TOOLS.map((d, i) => (
        <path key={d} data-part="icon" d={d} transform={`translate(-79 ${toolY(i)})`} fill="none" strokeWidth={1.1} strokeLinejoin="round" strokeLinecap="round" />
      ))}

      <text data-part="time" x={SHOT.x} y={18.5} fontSize={8} fontWeight={500} fill="#a3a3a3" />
      <path data-part="play" d="M0 11.500V19.500L7 15.500Z" fill="#f5f5f5" />
      <path data-part="pause" d="M0.5 11.500V19.500M5 11.500V19.5" stroke="#f5f5f5" strokeWidth={2.2} />
      <path d="M-13 12V19M-5.5 12L-11.5 15.500L-5.5 19ZM20 12V19M12.5 12L18.5 15.500L12.5 19Z" fill="#737373" stroke="#737373" strokeWidth={1} />
      {range(-180, 300, 6).map((x) => (
        <rect key={x} x={x} y={25} width={0.8} height={x % 30 ? 1.5 : 3.5} fill="#737373" />
      ))}

      {["left", "right"].map((side) => (
        <g key={side} data-part="clip">
          <clipPath id={`case-art-clip-${side}`}>
            <rect
              x={side === "left" ? CLIP.from : CUT_X}
              y={CLIP.y}
              width={side === "left" ? CUT_X - CLIP.from : CLIP.to - CUT_X}
              height={CLIP.h}
            />
          </clipPath>
          <g clipPath={`url(#case-art-clip-${side})`}>
            {range(0, 5).map((i) => (
              <use key={i} href={side === "left" ? "#case-art-wide" : "#case-art-close"} x={CLIP.from + i * 38} y={CLIP.y} width={37.4} height={CLIP.h} />
            ))}
          </g>
          <rect
            data-part="outline"
            x={(side === "left" ? CLIP.from : CUT_X) + 0.6}
            y={CLIP.y + 0.6}
            width={(side === "left" ? CUT_X - CLIP.from : CLIP.to - CUT_X) - 1.2}
            height={CLIP.h - 1.2}
            fill="none"
            stroke="#f5f5f5"
            strokeWidth={1.2}
          />
        </g>
      ))}
      <rect data-part="later" x={CLIP.to + 3} y={CLIP.y} width={200} height={CLIP.h} fill="#262626" />

      <rect data-part="slot" x={MUSIC.from} y={MUSIC.y} width={MUSIC.to - MUSIC.from} height={MUSIC.h} fill="none" stroke="#f5f5f5" strokeWidth={0.8} strokeDasharray="2.5 2.5" />
      <clipPath id="case-art-music">
        <rect data-part="music" y={MUSIC.y} height={MUSIC.h} />
      </clipPath>
      <g clipPath="url(#case-art-music)">
        <rect x={MUSIC.from} y={MUSIC.y} width={MUSIC.to - MUSIC.from} height={MUSIC.h} fill="#f5f5f5" />
        {range(MUSIC.from + 4, MUSIC.to - 3, 3).map((x) => (
          <rect key={x} data-part="bar" x={x} width={1.4} fill="#0a0a0a" />
        ))}
      </g>

      <g data-part="playhead">
        <path d="M0 24V92" stroke="#0a0a0a" strokeWidth={3.4} />
        <path d="M0 24V92" stroke="#f5f5f5" strokeWidth={1.4} />
        <path d="M-4.5 20H4.500V26L0 30.500L-4.5 26Z" fill="#f5f5f5" stroke="#0a0a0a" strokeWidth={0.8} />
      </g>

      <g data-part="file">
        <path d="M-15 -20H8L15 -13V20H-15Z" fill="#f5f5f5" />
        <path d="M8 -20V-13H15Z" fill="#a3a3a3" />
        <path d="M-3.5 10V-5L8 -8V7" fill="none" stroke="#0a0a0a" strokeWidth={2.2} />
        <ellipse cx={-6.5} cy={10} rx={3.8} ry={3.1} fill="#0a0a0a" />
        <ellipse cx={5} cy={7} rx={3.8} ry={3.1} fill="#0a0a0a" />
      </g>
      <circle data-part="ring" fill="none" stroke="#f5f5f5" strokeWidth={1} />
      <g data-part="cursor">
        <path d="M0 0L4.2 15L7.6 9L14.2 7.200Z" fill="#0a0a0a" stroke="#f5f5f5" strokeWidth={1.5} strokeLinejoin="round" />
      </g>
    </g>
  ),
  draw(root, seconds) {
    const t = seconds % EDIT_LOOP;
    const one = (name: string) => all(root, name)[0]!;
    const show = (name: string, amount: number) => one(name).setAttribute("opacity", clamp(amount).toFixed(2));
    const undone = during(t, 11.4, 12.3); // everything goes back for the next round
    const playing = during(t, 8.8, 11.4) - undone;

    // The shot, and the frame around what is kept of it
    const upright = during(t, 2.3, 3.4) - undone;
    const w = SHOT.w - (SHOT.w - UPRIGHT) * upright;
    const [l, r, top, bottom] = [2 - w / 2, 2 + w / 2, SHOT.y, SHOT.y + SHOT.h];
    const zoom = 1 + 0.07 * playing;
// Past the cut, the playhead is on the second shot
    all(root, "picture").forEach((el, i) => {
      el.setAttribute("transform", `translate(2 -50) scale(${zoom.toFixed(4)}) translate(-2 50)`);
      el.setAttribute("visibility", (playing > 0.01) === (i === 1) ? "visible" : "hidden");
    });
    const box = `M${l.toFixed(2)} ${top}H${r.toFixed(2)}V${bottom}H${l.toFixed(2)}Z`;
    one("crop").setAttribute("d", box);
    one("outside").setAttribute("d", `M-200 -200H200V200H-200Z${box}`);
    const at = (f: number) => (l + w * f).toFixed(2);
    const down = (f: number) => (top + SHOT.h * f).toFixed(2);
    one("thirds").setAttribute("d", `M${at(1 / 3)} ${top}V${bottom}M${at(2 / 3)} ${top}V${bottom}M${at(0)} ${down(1 / 3)}H${at(1)}M${at(0)} ${down(2 / 3)}H${at(1)}`);
    show("thirds", 0.75 * (during(t, 1.1, 1.5) - during(t, 3.7, 4.3)));
    const arm = 9;
    const [x0, x1, y0, y1] = [l + 0.5, r - 0.5, top + 0.5, bottom - 0.5];
    one("handles").setAttribute(
      "d",
      `M${x0} ${y0 + arm}V${y0}H${x0 + arm}M${x1 - arm} ${y0}H${x1}V${y0 + arm}M${x1} ${y1 - arm}V${y1}H${x1 - arm}M${x0 + arm} ${y1}H${x0}V${y1 - arm}M${x0} -57V-47M${x1} -57V-47`,
    );
    move(one("ratio"), r - 27, top + 5);
    one("ratio").lastElementChild!.textContent = upright > 0.5 ? "9:16" : "16:9";

    // Tools: select, cut, crop, music
    const tool = t < 1.2 ? 0 : t < 4.5 ? 2 : t < 5.9 ? 1 : t < 7.9 ? 3 : 0;
    move(one("tool"), 0, toolY(tool));
    all(root, "icon").forEach((el, i) => el.setAttribute("stroke", i === tool ? "#f5f5f5" : "#0a0a0a"));

    // The clip, cut where the playhead stands
    const cut = during(t, 5.45, 5.8) - undone;
    all(root, "clip").forEach((el, i) => move(el, (i ? 2.5 : -2.5) * cut));
    move(one("later"), 2.5 * cut);
    all(root, "outline").forEach((el, i) => el.setAttribute("opacity", i || cut < 0.05 ? "1" : "0.55"));

    const [x, y] = cursorAt(t);
    const dragged = t > 6.4;
    const dropped = during(t, 7.5, 7.8);
    const music = during(t, 7.55, 8.4) - undone;
    const waits = t > 11.4 ? undone : 1 - dropped;
    const home = !dragged || t > 11.4;
    const size = home ? 1 : 1 - 0.6 * dropped;
    move(
      one("file"),
      home ? 138 : x - 2,
      (home ? 12 + Math.sin(seconds * 1.6) * 1.5 : y - 10) ,
      `rotate(${(home ? 6 : 6 - 14 * during(t, 6.4, 7.1)).toFixed(1)}) scale(${size.toFixed(3)})`,
    );
    show("file", waits);
    show("slot", during(t, 6.4, 6.8) - during(t, 7.5, 7.9));
    // The music spreads both ways from where it was dropped
    const spread = (to: number) => 36 + (to - 36) * clamp(music);
    one("music").setAttribute("x", spread(MUSIC.from).toFixed(2));
    one("music").setAttribute("width", (spread(MUSIC.to) - spread(MUSIC.from)).toFixed(2));

    const head = CUT_X + 96 * playing;
    const live = t > 8.8 && t < 11.4;
    move(one("playhead"), head);
    all(root, "bar").forEach((el, i) => {
      const near = live ? Math.max(0, 1 - Math.abs(MUSIC.from + 4 + i * 3 - head) / 14) : 0;
      const h = Math.min(16, (2.5 + 11 * Math.abs(Math.sin(i * 0.62) * Math.cos(i * 0.23 + 0.5))) * (1 + 0.7 * near));
      el.setAttribute("y", (MUSIC.y + MUSIC.h / 2 - h / 2).toFixed(2));
      el.setAttribute("height", h.toFixed(2));
    });
    const frames = Math.round(112 + (head - CUT_X) * 1.5);
    const two = (n: number) => String(n).padStart(2, "0");
    one("time").textContent = `00:${two(Math.floor(frames / 25))}:${two(frames % 25)}`;
    show("play", live ? 0 : 1);
    show("pause", live ? 1 : 0);

    // The cursor dips when it presses, and a ring marks the click
    const click = CLICKS.find((when) => t >= when && t < when + 0.5);
    const pressed = click !== undefined ? Math.max(0, 1 - (t - click) / 0.25) : DRAGS.some(([from, to]) => t > from && t < to) ? 0.7 : 0;
    move(one("cursor"), x, y, `scale(${(1 - 0.16 * pressed).toFixed(3)})`);
    move(one("ring"), x, y);
    one("ring").setAttribute("r", click === undefined ? "0" : (3 + 24 * (t - click)).toFixed(2));
    show("ring", click === undefined ? 0 : 1 - (t - click) / 0.5);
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
