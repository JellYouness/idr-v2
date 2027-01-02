"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * Animated drawings for the three kinds of work, each showing the craft itself:
 * a ribbon of film that is cut and joined, a shape on its motion path, a cube
 * from wireframe to render. Drawn around (0, 0): what matters stays within 85 units of the middle,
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

/* ---------- Video editing: a ribbon of film turns, is cut, and is joined again ---------- */

const RADIUS = 62;
const PER_TURN = 13; // frames in one turn
const FRAMES = 30;
const PITCH = 56; // from one turn down to the next
const FILM = 43; // width of the ribbon
const FILM_LOOP = 10; // one turn, so the cut always comes round to the front
const CUT_AT = FRAMES / 2;
const FRAME_ANGLE = (Math.PI * 2) / PER_TURN;

const film: Art = {
  rest: 4.6,
  scene: (
    <>
      {/* The sound, far behind */}
      {range(-320, 320, 6).map((x) => {
        const h = 5 + 62 * Math.abs(Math.sin(x * 0.043) * Math.cos(x * 0.017 + 0.6) * Math.sin(x * 0.31 + 1));
        return <rect key={x} x={x} y={(-h / 2).toFixed(2)} width={1.5} height={h.toFixed(2)} fill="#303030" />;
      })}
      <g transform="rotate(-13)">
        {/* Each frame is in both layers and shows in one of them */}
        {["behind", "front"].map((layer) => (
          <g key={layer}>
            {range(1, FRAMES).map((i) => (
              <g key={i} data-part={layer}>
                <path strokeWidth={0.6} />
                <path fill="#0a0a0a" />
                <path />
                <path />
              </g>
            ))}
          </g>
        ))}
        <rect data-part="blade" x={-0.6} y={-44} width={1.2} height={88} fill="#f5f5f5" />
      </g>
    </>
  ),
  draw(root, seconds) {
    const t = seconds % FILM_LOOP;
    const apart = during(t, 4, 4.7) - during(t, 6.1, 7);
    const spin = ((t - 4.4) / FILM_LOOP) * Math.PI * 2;
    const behind = all(root, "behind");

    /** From a place on the ribbon (frames along it, units across it) to the drawing */
    const at = (along: number, across: number, half: number): Point => {
      const angle = (along - CUT_AT) * FRAME_ANGLE + spin + half * apart * 0.2;
      const y = ((along - CUT_AT) / PER_TURN) * PITCH + across + half * apart * 9;
      return project(see([RADIUS * Math.sin(angle), y, -RADIUS * Math.cos(angle)], 0));
    };
    const shape = (points: Point[]) => `M${points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L")}Z`;
    /** A rectangle on the ribbon, bent along with it */
    const patch = (from: number, to: number, top: number, bottom: number, half: number, steps = 3) => {
      const stops = range(0, steps).map((s) => from + ((to - from) * s) / steps);
      return shape([...stops.map((a) => at(a, top, half)), ...stops.reverse().map((a) => at(a, bottom, half))]);
    };

    all(root, "front").forEach((front, i) => {
      const half = i < CUT_AT ? -1 : 1;
      const middle = (i + 0.5 - CUT_AT) * FRAME_ANGLE + spin + half * apart * 0.2;
      const out = see([Math.sin(middle), 0, -Math.cos(middle)], 0);
      const outside = Math.cos(middle) > -0.12; // which side of the ribbon is seen
      const el = outside ? front : behind[i]!;
      front.setAttribute("visibility", outside ? "visible" : "hidden");
      behind[i]!.setAttribute("visibility", outside ? "hidden" : "visible");

      const side = outside ? 1 : -1;
      const lit = Math.max(0, side * (out[0] * LIGHT[0] + out[1] * LIGHT[1] + out[2] * LIGHT[2]));
      const tone = (from: number, gain: number) => {
        const grey = Math.min(245, Math.round(from + gain * lit));
        return `rgb(${grey} ${grey} ${grey})`;
      };
      const base = outside ? tone(48, 50) : tone(24, 14);
      const [body, holes, picture, ball] = Array.from(el.children) as [Element, Element, Element, Element];

      const edge = FILM / 2;
      body.setAttribute("d", patch(i, i + 1, -edge, edge, half));
      body.setAttribute("fill", base);
      body.setAttribute("stroke", base);
      const punched = [0.13, 0.46, 0.79].flatMap((h) => [
        patch(i + h, i + h + 0.13, -edge + 2.2, -edge + 5.2, half, 1),
        patch(i + h, i + h + 0.13, edge - 5.2, edge - 2.2, half, 1),
      ]);
      holes.setAttribute("d", punched.join(""));
      // Lit from behind, like a slide
      picture.setAttribute("d", patch(i + 0.06, i + 0.94, -edge + 7.4, edge - 7.4, half));
      picture.setAttribute("fill", outside ? tone(150, 150) : tone(50, 50));

      // A ball that bounces from frame to frame, as in a flip book
      const beat = (((i - seconds * 5) / 8) % 1) + 1;
      const height = 7.5 - 15 * Math.abs(Math.sin(beat * Math.PI));
      const round = range(0, 11).map((s): Point => {
        const a = (s / 12) * Math.PI * 2;
        return at(i + 0.5 + (Math.cos(a) * 4.6) / (RADIUS * FRAME_ANGLE), height + Math.sin(a) * 4.6, half);
      });
      ball.setAttribute("d", shape(round));
      ball.setAttribute("fill", outside ? "#0a0a0a" : base);
    });

    // The blade comes down just before the two ends part
    const blade = all(root, "blade")[0]!;
    const [x, y] = at(CUT_AT, 0, 0);
    move(blade, x, y + 26 * during(t, 3.5, 4) - 26);
    blade.setAttribute("opacity", (during(t, 3.3, 3.6) - during(t, 4, 4.4)).toFixed(2));
  },
};

const ART: Record<string, Art> = { "video-editing": film, "motion-graphics": motion, "3d": cube };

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
