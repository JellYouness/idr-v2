"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

/**
 * 3D, shown as the work itself: a heart, a cursor and a duck drift in space
 * while a line sweeps over them. Ahead of it they are bare topology, behind it
 * the finished shapes in a plain white viewport. Drawn only while on screen,
 * faster under the mouse; with reduced motion it stays still, half and half.
 */

const SWEEP = 9; // seconds: the line goes over, waits a moment, and comes back
const VISIBLE = 130; // units from the middle to the top, as in the other drawings
const DISTANCE = 620;

/** Place, size and slant of each item, and how it drifts; they never cover each other */
const ITEMS = [
  { at: [-38, -65, 0], size: 40, tilt: [-0.2, 0.42, 0.14], drift: 4, every: 8, turn: 0.3, offset: 0 }, // heart
  { at: [-35, 68, 0], size: 42, tilt: [-0.42, -0.34, -0.62], drift: 4, every: 7, turn: 0.26, offset: 2 }, // cursor
  { at: [37, 11, 0], size: 40, tilt: [0.16, -2.45, 0], drift: 5, every: 9, turn: 0.34, offset: 4 }, // duck
] as const;

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const glide = (v: number) => v * v * (3 - 2 * v);
const swing = (t: number, every: number, offset = 0) => Math.sin((t / every) * Math.PI * 2 + offset);

/** Reads the items: for each, places, directions, faces, the edges to draw, and how open each point is to the light */
function read(data: ArrayBuffer) {
  const shapes: { solid: THREE.BufferGeometry; edges: THREE.BufferGeometry }[] = [];
  let o = 0;
  while (o < data.byteLength) {
    const [points, faces, lines] = new Uint32Array(data, o, 3) as unknown as [number, number, number];
    o += 12;
    const place = new THREE.BufferAttribute(Float32Array.from(new Int16Array(data, o, points * 3), (v) => (v / 32767) * 2), 3);
    o += points * 6;
    const normal = new THREE.BufferAttribute(new Int16Array(data, o, points * 3), 3, true);
    o += points * 6;
    const solid = new THREE.BufferGeometry();
    solid.setIndex(new THREE.BufferAttribute(new Uint16Array(data, o, faces * 3), 1));
    o += faces * 6;
    const edges = new THREE.BufferGeometry();
    edges.setIndex(new THREE.BufferAttribute(new Uint16Array(data, o, lines * 2), 1));
    o += lines * 4;
    solid.setAttribute("position", place);
    solid.setAttribute("normal", normal);
    solid.setAttribute("open", new THREE.BufferAttribute(new Uint8Array(data, o, points), 1, true));
    edges.setAttribute("position", place);
    o += points;
    o += (4 - (o % 4)) % 4;
    shapes.push({ solid, edges });
  }
  return shapes;
}

/** Frosted white: softly lit from above, brighter where the surface turns away. Points with no light at all are the eyes */
const clay = () =>
  new THREE.ShaderMaterial({
    vertexShader: `
      attribute float open; varying vec3 vNormal; varying vec3 vEye; varying float vOpen;
      void main() {
        vec4 p = modelViewMatrix * vec4(position, 1.0);
        vNormal = normalMatrix * normal; vEye = -p.xyz; vOpen = open;
        gl_Position = projectionMatrix * p;
      }`,
    fragmentShader: `
      varying vec3 vNormal; varying vec3 vEye; varying float vOpen;
      void main() {
        vec3 n = normalize(vNormal);
        vec3 eye = normalize(vEye);
        float key = 0.5 + 0.5 * dot(n, normalize(vec3(-0.35, 0.85, 0.4)));
        float side = pow(max(dot(n, normalize(vec3(0.9, 0.1, 0.25))), 0.0), 2.0);
        float rim = pow(1.0 - max(dot(n, eye), 0.0), 2.0);
        float c = (0.4 + 0.56 * key * key + 0.1 * side + 0.3 * rim) * mix(0.3, 1.0, vOpen);
        if (vOpen < 0.002) c = 0.05 + 0.8 * smoothstep(0.93, 0.97, dot(n, normalize(vec3(-0.35, 0.6, 0.75))));
        float grain = fract(52.98 * fract(dot(gl_FragCoord.xy, vec2(0.0671, 0.00584)))) - 0.5; // hides steps between greys
        gl_FragColor = vec4(vec3(min(c, 0.96) + grain / 255.0), 1.0);
      }`,
  });

export default function ItemsArt() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const box = canvas?.parentElement;
    if (!canvas || !box) return;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    } catch {
      return; // no 3D on this device: the window stays plain
    }
    renderer.autoClear = false;
    renderer.outputColorSpace = THREE.LinearSRGBColorSpace; // the greys are written as seen

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(30, 1, 10, 2000);
    const finished = clay();
    // Hides the lines at the back, so the topology reads as a surface
    const cover = new THREE.MeshBasicMaterial({ color: 0x0a0a0a, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 });
    const wire = new THREE.LineBasicMaterial({ color: 0xd4d4d4 });
    let shapes: ReturnType<typeof read> = [];
    let items: { group: THREE.Group; mesh: THREE.Mesh; lines: THREE.LineSegments }[] = [];
    let width = 0;
    let height = 0;

    const draw = (t: number) => {
      if (!width || !height) return;
      items.forEach(({ group }, i) => {
        const { at, tilt, drift, every, turn, offset } = ITEMS[i]!;
        group.position.set(
          at[0] + drift * 0.5 * swing(t, every * 1.4, offset),
          at[1] + drift * swing(t, every, offset),
          at[2],
        );
        group.rotation.set(
          tilt[0] + 0.16 * swing(t, every * 1.2, offset + 1),
          tilt[1] + turn * swing(t, every * 1.5, offset),
          tilt[2] + 0.1 * swing(t, every * 1.1, offset + 2),
        );
      });
      const s = (t % SWEEP) / SWEEP;
      const over = glide(clamp(s / 0.44)) - glide(clamp((s - 0.5) / 0.44));
      // The line crosses the middle of the window, where the items are, and rests out of sight
      const reach = Math.min(width, (height / VISIBLE) * 110) / 2 + 12;
      const x = Math.round(width / 2 - reach + 2 * reach * over);

      renderer.setScissorTest(false);
      renderer.clear();
      renderer.setScissorTest(true);
      const pass = (from: number, to: number, done: boolean) => {
        if (to <= from) return;
        renderer.setScissor(from, 0, to - from, height);
        items.forEach(({ mesh, lines }) => {
          mesh.material = done ? finished : cover;
          lines.visible = !done;
        });
        renderer.render(scene, camera);
      };
      pass(0, Math.min(width, Math.max(0, x)), true);
      pass(Math.min(width, Math.max(0, x)), width, false);
      box.style.setProperty("--line", `${x}px`);
      box.style.setProperty("--line-on", over > 0.001 && over < 0.999 ? "1" : "0");
    };

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const link = box.closest("a");
    let clock = still ? SWEEP * 0.2 : 0;
    let speed = 1;
    let last = 0;
    let frame = 0;
    const tick = (now: number) => {
      const passed = last ? Math.min(0.05, (now - last) / 1000) : 0;
      last = now;
      speed += ((link?.matches(":hover") ? 1.6 : 1) - speed) * Math.min(1, passed * 4);
      clock += passed * speed;
      draw(clock);
      frame = requestAnimationFrame(tick);
    };

    const size = new ResizeObserver(() => {
      width = box.clientWidth;
      height = box.clientHeight;
      if (!width || !height) return;
      renderer.setPixelRatio(Math.min(2, window.devicePixelRatio));
      renderer.setSize(width, height, false);
      // The same scale as the drawings beside it: 260 units over the shorter side
      const units = 260 * Math.max(1, height / width);
      camera.aspect = width / height;
      camera.fov = (2 * Math.atan(units / 2 / DISTANCE) * 180) / Math.PI;
      camera.position.z = DISTANCE;
      camera.updateProjectionMatrix();
      draw(clock);
    });
    const io = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      last = 0;
      if (entry?.isIntersecting && !still) frame = requestAnimationFrame(tick);
    });

    const stop = new AbortController();
    const load = () =>
      fetch("/models/items.bin", { signal: stop.signal })
      .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(`items.bin: ${r.status}`))))
      .then((data) => {
        shapes = read(data);
        items = shapes.map(({ solid, edges }, i) => {
          const group = new THREE.Group();
          const mesh = new THREE.Mesh(solid, finished);
          const lines = new THREE.LineSegments(edges, wire);
          group.add(mesh, lines);
          group.scale.setScalar(ITEMS[i]!.size);
          scene.add(group);
          return { group, mesh, lines };
        });
        size.observe(box);
        io.observe(box);
      })
      .catch((error: unknown) => {
        if (!stop.signal.aborted) console.error(error);
      });

    // The items are only fetched once the visitor comes near
    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        near.disconnect();
        void load();
      },
      { rootMargin: "1000px" },
    );
    near.observe(box);

    return () => {
      stop.abort();
      near.disconnect();
      size.disconnect();
      io.disconnect();
      cancelAnimationFrame(frame);
      shapes.forEach(({ solid, edges }) => {
        solid.dispose();
        edges.dispose();
      });
      [finished, cover, wire].forEach((m) => m.dispose());
      renderer.dispose();
    };
  }, []);

  return (
    <span aria-hidden className="absolute inset-0 block">
      <canvas ref={ref} className="block size-full" />
      <span className="items-line" />
    </span>
  );
}
