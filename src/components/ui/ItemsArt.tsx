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

/** Place, size and slant of each item, and how it drifts */
const ITEMS = [
  { at: [-34, -50, 0], size: 45, tilt: [0.12, 0.5, 0.2], drift: 7, every: 7, turn: 0.55, offset: 0 }, // heart
  { at: [-20, 60, -20], size: 43, tilt: [-0.35, -0.5, -0.75], drift: 6, every: 6, turn: 0.45, offset: 2 }, // cursor
  { at: [31, 9, 20], size: 45, tilt: [0.16, -2.45, 0], drift: 8, every: 8, turn: 0.5, offset: 4 }, // duck
] as const;

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const glide = (v: number) => v * v * (3 - 2 * v);
const swing = (t: number, every: number, offset = 0) => Math.sin((t / every) * Math.PI * 2 + offset);

/** Reads the items made in Blender: for each, places, quads, the edges to draw, and how open each point is to the light */
function read(data: ArrayBuffer) {
  const shapes: { solid: THREE.BufferGeometry; edges: THREE.BufferGeometry }[] = [];
  let o = 0;
  while (o < data.byteLength) {
    const [points, quads, edgeCount] = new Uint32Array(data, o, 3) as unknown as [number, number, number];
    o += 12;
    const place = Float32Array.from(new Int16Array(data, o, points * 3), (v) => (v / 32767) * 2);
    o += points * 6;
    const corners = new Uint16Array(data, o, quads * 4);
    o += quads * 8;
    const lines = new Uint16Array(data.slice(o, o + edgeCount * 4));
    o += edgeCount * 4;
    const open = Float32Array.from(new Uint8Array(data, o, points), (v) => v / 255);
    o += points;
    o += (4 - (o % 4)) % 4;

    const faces: number[] = [];
    for (let q = 0; q < corners.length; q += 4) {
      const [a, b, c, d] = corners.subarray(q, q + 4) as unknown as [number, number, number, number];
      faces.push(a, b, c);
      if (d !== c) faces.push(a, c, d);
    }
    const position = new THREE.BufferAttribute(place, 3);
    const solid = new THREE.BufferGeometry();
    solid.setAttribute("position", position);
    solid.setAttribute("open", new THREE.BufferAttribute(open, 1));
    solid.setIndex(faces);
    solid.computeVertexNormals();
    const edges = new THREE.BufferGeometry();
    edges.setAttribute("position", position);
    edges.setIndex(new THREE.BufferAttribute(lines, 1));
    shapes.push({ solid, edges });
  }
  return shapes;
}

/** Matte white with soft, bright rims, as a clean viewport shows it */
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
        float key = pow(0.5 + 0.5 * dot(n, normalize(vec3(-0.45, 0.8, 0.45))), 1.6);
        float fill = max(dot(n, normalize(vec3(0.8, -0.2, 0.4))), 0.0);
        float rim = pow(1.0 - max(dot(n, normalize(vEye)), 0.0), 2.2);
        float c = (0.2 + 0.78 * key + 0.1 * fill) * mix(0.35, 1.0, vOpen) + 0.35 * rim * vOpen;
        gl_FragColor = vec4(vec3(min(c, 0.96)), 1.0);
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

    return () => {
      stop.abort();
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
