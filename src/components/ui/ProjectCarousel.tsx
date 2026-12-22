"use client";

/*
 * Adapted from Flex Carousel by React Bits (https://reactbits.dev/components/flex-carousel),
 * MIT + Commons Clause License Condition v1.0, Copyright (c) 2026 David Haz.
 * Changes for this site: cards play video, only the "liquid" bend and "rise"
 * entrance are kept, and choosing the middle card opens the player.
 */

import { useCallback, useEffect, useRef, useState } from "react";
import { Mesh, Plane, Program, Renderer, RenderTarget, Texture, Triangle } from "ogl";
import { ClipPlayer, type ClipOrigin } from "@/components/ui/ClipPlayer";
import type { Clip } from "@/lib/types";

/**
 * Projects in an endless row that bends through invisible liquid glass at its
 * edges. Drag, swipe or use the arrow keys to move; the card in the middle
 * opens large with sound. Only cards on screen play.
 */

/** The "liquid" glass: sizes are shares of the row's width */
const LENS = { width: 0.74, height: 1.18, tilt: 62, bend: 0.34, reach: 0.38, dispersion: 0.45 };
const GAP = 12;
const SQUEEZE = 0.2; // cards shrink by this much while the row moves fast
const CARD_HEIGHT = 0.58; // share of the row's height
const MAX_CARD_WIDTH = 0.82; // share of the row's width, for wide clips on phones
const MAX_RATIO = 16 / 9; // wider clips are cropped to this in the row
const INTRO_S = 2.1;
const AUTO_STEP_MS = 4000;
const TAPS = 12;
const PIXEL_BUDGET = 1.6e6; // keeps integrated graphics near 60 fps

type Slot = {
  clip: Clip;
  texture: Texture;
  video: HTMLVideoElement;
  /** Size of the picture now in the texture */
  size: [number, number];
  /** Fade-in once the poster is loaded, 0 to 1 */
  ready: number;
  loaded: boolean;
  /** Video time already sent to the texture */
  shownAt: number;
};

type Metrics = { cardH: number; widths: number[]; centers: number[]; loop: number };
type Placed = { index: number; x0: number; x1: number; y0: number; y1: number };

const wrap = (v: number, size: number) => ((((v + size / 2) % size) + size) % size) - size / 2;
const clamp01 = (v: number) => Math.min(Math.max(v, 0), 1);
const easeOutQuint = (v: number) => 1 - Math.pow(1 - clamp01(v), 5);
const easeInOut = (v: number) => {
  const t = clamp01(v);
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
};

const cardVertex = `#version 300 es
in vec3 position;
in vec2 uv;
uniform vec4 uRect;
uniform vec2 uResolution;
out vec2 vUv;
out vec2 vLocal;
void main() {
  vUv = uv;
  vLocal = vec2(position.x, -position.y) * uRect.zw;
  vec2 px = uRect.xy + vLocal;
  gl_Position = vec4(px.x / uResolution.x * 2.0 - 1.0, 1.0 - px.y / uResolution.y * 2.0, 0.0, 1.0);
}
`;

const cardFragment = `#version 300 es
precision highp float;
uniform sampler2D tMap;
uniform vec2 uSize;
uniform vec2 uImage;
uniform float uRadius;
uniform float uAlpha;
uniform float uReady;
uniform float uShift;
uniform float uDpr;
uniform vec3 uPlaceholder;
in vec2 vUv;
in vec2 vLocal;
out vec4 fragColor;

float roundedBox(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

void main() {
  float sd = roundedBox(vLocal, uSize * 0.5, min(uRadius, min(uSize.x, uSize.y) * 0.5));
  float mask = clamp(0.5 - sd * uDpr, 0.0, 1.0);
  vec2 local = vLocal / uSize + 0.5;
  float cardAspect = uSize.x / uSize.y;
  float imageAspect = uImage.x / max(uImage.y, 1.0);
  vec2 scale = imageAspect > cardAspect ? vec2(cardAspect / imageAspect, 1.0) : vec2(1.0, imageAspect / cardAspect);
  scale /= 1.08;
  vec2 uv = vec2(local.x, 1.0 - local.y);
  uv = (uv - 0.5) * scale + 0.5;
  uv.x += uShift * (1.0 - scale.x) * 0.5;
  vec3 image = texture(tMap, uv).rgb;
  vec3 color = mix(uPlaceholder, image, uReady);
  float alpha = mask * uAlpha;
  fragColor = vec4(color * alpha, alpha);
}
`;

const lensVertex = `#version 300 es
in vec2 position;
void main() {
  gl_Position = vec4(position, 0.0, 1.0);
}
`;

const lensFragment = `#version 300 es
precision highp float;
uniform sampler2D tScene;
uniform vec2 uResolution;
uniform float uDpr;
uniform vec2 uCenter;
uniform vec2 uHalf;
uniform float uAngle;
uniform float uExponent;
uniform float uInner;
uniform float uOuter;
uniform float uFlow;
uniform float uCurl;
uniform float uDispersion;
uniform float uStrength;
uniform float uSceneAlpha;
out vec4 fragColor;

void main() {
  vec2 frag = gl_FragCoord.xy / uDpr;
  vec2 uv = frag / uResolution;
  vec2 rel = frag - vec2(uCenter.x, uResolution.y - uCenter.y);
  float ca = cos(uAngle);
  float sa = sin(uAngle);
  vec2 local = vec2(ca * rel.x + sa * rel.y, -sa * rel.x + ca * rel.y);
  vec2 k = max(abs(local) / uHalf, vec2(1e-5));
  float nd = pow(pow(k.x, uExponent) + pow(k.y, uExponent), 1.0 / uExponent);
  vec2 grad = pow(k, vec2(uExponent - 1.0)) * sign(local) / uHalf * pow(nd, 1.0 - uExponent);
  float glen = max(length(grad), 1e-6);
  float edge = (nd - 1.0) / glen;
  vec2 outward = grad / glen;
  vec2 normal = vec2(ca * outward.x - sa * outward.y, sa * outward.x + ca * outward.y);
  vec2 along = vec2(-normal.y, normal.x);

  float t = clamp((edge + uInner) / (uInner + uOuter), 0.0, 1.0);
  float ramp = t * t * t * (t * (t * 6.0 - 15.0) + 10.0);
  float slope = 16.0 * t * t * (1.0 - t) * (1.0 - t);
  float reachX = rel.x / (uResolution.x * 0.5);
  float side = smoothstep(0.02, 0.3, abs(reachX)) * (uCurl == 0.0 ? sign(reachX) : uCurl);
  float lift = ramp * side * uFlow * uStrength;
  vec2 swirl = along * along.y * side * slope * uFlow * uStrength * 0.35;
  vec2 drift = vec2(0.0, -lift) - swirl;
  vec2 shifted = uv + drift / uResolution;

  vec2 texels = uResolution * uDpr;
  vec2 gx = dFdx(shifted);
  vec2 gy = dFdy(shifted);
  gx *= min(1.0, 3.0 / max(length(gx * texels), 1e-4));
  gy *= min(1.0, 3.0 / max(length(gy * texels), 1e-4));

  vec4 color = textureGrad(tScene, shifted, gx, gy);
  vec2 spread = vec2(0.0, side * slope * uFlow * uStrength) / uResolution * uDispersion;
  float spreadPx = length(spread * texels);
  if (color.a > 0.002 && spreadPx > 0.25) {
    vec3 base = color.rgb / color.a;
    vec3 sumColor = vec3(0.0);
    vec3 sumWeight = vec3(0.0);
    for (int i = 0; i < ${TAPS}; i++) {
      float s = (float(i) + 0.5) / float(${TAPS});
      vec4 c = textureGrad(tScene, shifted + spread * (s - 0.5), gx, gy);
      vec3 w = max(1.0 - abs(vec3(s) - vec3(0.15, 0.5, 0.85)) * 2.6, 0.0) * c.a;
      sumColor += c.rgb * (w / max(c.a, 0.002));
      sumWeight += w;
    }
    vec3 split = mix(base, sumColor / max(sumWeight, vec3(1e-4)), clamp(sumWeight * 2.0, 0.0, 1.0));
    color.rgb = mix(color.rgb, clamp(split, 0.0, 1.0) * color.a, smoothstep(0.25, 1.5, spreadPx));
  }

  fragColor = color * uSceneAlpha;
}
`;

type ProjectCarouselProps = { clips: Clip[] };

export function ProjectCarousel({ clips }: ProjectCarouselProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [plain, setPlain] = useState(false); // no WebGL2: a simple scrolling row
  const [player, setPlayer] = useState<{ clip: Clip; origin: ClipOrigin } | null>(null);
  const paused = useRef(false);
  const wake = useRef<() => void>(() => {});

  const closePlayer = useCallback(() => {
    paused.current = false;
    setPlayer(null);
    wake.current();
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || plain) return;

    const renderer = new Renderer({ alpha: true, premultipliedAlpha: true, depth: false });
    const gl = renderer.gl;
    if (!renderer.isWebgl2) {
      setPlain(true);
      return;
    }
    gl.clearColor(0, 0, 0, 0);
    const canvas = gl.canvas as HTMLCanvasElement;
    canvas.style.cssText = "display:block;width:100%;height:100%";
    canvas.setAttribute("aria-hidden", "true");
    root.prepend(canvas);

    const card = {
      tMap: { value: new Texture(gl) },
      uRect: { value: [0, 0, 1, 1] },
      uResolution: { value: [1, 1] },
      uSize: { value: [1, 1] },
      uImage: { value: [1, 1] },
      uRadius: { value: 0 },
      uAlpha: { value: 1 },
      uReady: { value: 0 },
      uShift: { value: 0 },
      uDpr: { value: 1 },
      uPlaceholder: { value: [0.1, 0.1, 0.1] },
    };
    const cardProgram = new Program(gl, {
      vertex: cardVertex,
      fragment: cardFragment,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      uniforms: card,
    });
    cardProgram.setBlendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    const cardMesh = new Mesh(gl, { geometry: new Plane(gl), program: cardProgram });
    const target = new RenderTarget(gl, {
      width: 2,
      height: 2,
      depth: false,
      minFilter: gl.LINEAR_MIPMAP_LINEAR,
      magFilter: gl.LINEAR,
    });
    const glass = {
      tScene: { value: target.texture },
      uResolution: { value: [1, 1] },
      uDpr: { value: 1 },
      uCenter: { value: [0, 0] },
      uHalf: { value: [1, 1] },
      uAngle: { value: 0 },
      uExponent: { value: 2 },
      uInner: { value: 60 },
      uOuter: { value: 80 },
      uFlow: { value: 0 },
      uCurl: { value: 0 },
      uDispersion: { value: LENS.dispersion * 0.12 },
      uStrength: { value: 0 },
      uSceneAlpha: { value: 1 },
    };
    const lensMesh = new Mesh(gl, {
      geometry: new Triangle(gl),
      program: new Program(gl, {
        vertex: lensVertex,
        fragment: lensFragment,
        uniforms: glass,
        depthTest: false,
        depthWrite: false,
      }),
    });

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let alive = true;
    let visible = false;
    let raf = 0;
    let last = 0;
    let width = 1;
    let height = 1;
    let resized = true;
    let pos = 0;
    let goal = 0;
    let vel = 0;
    let lastPos = 0;
    let energy = 0;
    let intro = 0; // 0 to 1, starts when the row first scrolls into view
    let activeIndex = -1;
    let wheelAt = 0;
    let restedAt = 0;
    let layout: Metrics | null = null;
    let placed: Placed[] = [];
    let over = false;
    const drag = { down: false, moving: false, touch: false, id: -1, x: 0, y: 0, pos: 0 };
    let samples: { x: number; t: number }[] = [];

    const slots: Slot[] = clips.map((clip) => {
      const video = document.createElement("video");
      video.muted = true;
      video.loop = true;
      video.playsInline = true;
      video.preload = "none";
      const texture = new Texture(gl, {
        generateMipmaps: false,
        minFilter: gl.LINEAR,
        magFilter: gl.LINEAR,
      });
      return { clip, texture, video, size: [1, 1], ready: 0, loaded: false, shownAt: -1 };
    });

    const loadPosters = () => {
      for (const slot of slots) {
        const image = new Image();
        image.onload = () => {
          if (!alive || slot.shownAt >= 0) return;
          slot.texture.image = image;
          slot.size = [image.naturalWidth, image.naturalHeight];
          slot.loaded = true;
        };
        image.src = slot.clip.poster;
      }
    };

    const metrics = (): Metrics => {
      const cardH = height * CARD_HEIGHT;
      const widths = clips.map((c) =>
        Math.min(Math.min(c.ratio, MAX_RATIO) * cardH, width * MAX_CARD_WIDTH),
      );
      const centers: number[] = [];
      let cursor = 0;
      for (const w of widths) {
        centers.push(cursor + w / 2);
        cursor += w + GAP;
      }
      return { cardH, widths, centers, loop: Math.max(cursor, 1) };
    };

    const nearest = (m: Metrics, at: number) => {
      let best = 0;
      let bestDist = Infinity;
      m.centers.forEach((c, i) => {
        const d = Math.abs(wrap(c - at, m.loop));
        if (d < bestDist) {
          bestDist = d;
          best = i;
        }
      });
      return best;
    };
    const snap = (m: Metrics, at: number) => at + wrap(m.centers[nearest(m, at)]! - at, m.loop);

    const step = (dir: 1 | -1) => {
      const m = layout;
      if (!m) return;
      const at = snap(m, goal);
      const i = nearest(m, at);
      const n = clips.length;
      const next = (i + dir + n) % n;
      goal = at + dir * (m.widths[i]! / 2 + GAP + m.widths[next]! / 2);
    };

    const place = (m: Metrics) => {
      const shrink = 1 - SQUEEZE * energy;
      const draws: { i: number; rel: number; y: number; w: number; h: number; alpha: number }[] = [];
      m.widths.forEach((w, i) => {
        const base = wrap(m.centers[i]! - pos, m.loop);
        for (let k = -3; k <= 3; k++) {
          const rel = base + k * m.loop;
          let y = 0;
          let scale = shrink;
          let alpha = 1;
          if (intro < 1) {
            // Cards rise in from below, the middle one first.
            const delay = Math.min(Math.abs(rel) / (width * 0.6), 1) * 0.34;
            const t = clamp01((intro - delay) / 0.6);
            y = (1 - easeOutQuint(t)) * height * 0.62;
            scale *= 0.5 + 0.5 * easeInOut((t - 0.18) / 0.82);
            alpha = clamp01(t * 4);
          }
          if (alpha <= 0.001 || Math.abs(rel) - w / 2 > width / 2 + 40) continue;
          draws.push({ i, rel, y, w: w * scale, h: m.cardH * scale, alpha });
        }
      });
      return draws.sort((a, b) => Math.abs(b.rel) - Math.abs(a.rel));
    };

    const syncVideos = (shown: Set<number>) => {
      slots.forEach((slot, i) => {
        const { video } = slot;
        if (!visible || paused.current || reduce || !shown.has(i)) {
          if (!video.paused) video.pause();
          return;
        }
        if (!video.src) video.src = slot.clip.src;
        if (video.paused) void video.play().catch(() => {});
        if (video.readyState >= 2 && video.currentTime !== slot.shownAt) {
          slot.shownAt = video.currentTime;
          slot.size = [video.videoWidth, video.videoHeight];
          slot.texture.image = video as unknown as HTMLImageElement;
          slot.texture.needsUpdate = true;
          slot.loaded = true;
        }
      });
    };

    const frame = (now: number) => {
      raf = 0;
      if (!alive || !visible) return;
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;

      if (resized) {
        resized = false;
        width = Math.max(1, root.clientWidth);
        height = Math.max(1, root.clientHeight);
        renderer.dpr = Math.min(
          window.devicePixelRatio || 1,
          2,
          Math.sqrt(PIXEL_BUDGET / (width * height)),
        );
        renderer.setSize(width, height);
        target.setSize(
          Math.max(2, Math.round(width * renderer.dpr)),
          Math.max(2, Math.round(height * renderer.dpr)),
        );
        glass.tScene.value = target.texture;
        // Keep the same card in the middle at the new size.
        const i = layout ? nearest(layout, goal) : 0;
        layout = metrics();
        goal = pos = lastPos = layout.centers[i]!;
        vel = 0;
      }
      const m = layout!;

      intro = reduce ? 1 : Math.min(1, intro + dt / INTRO_S);
      if (wheelAt && now - wheelAt > 150) {
        wheelAt = 0;
        goal = snap(m, goal);
      }
      if (!drag.moving) {
        // Critically damped spring, in small steps so it stays stable.
        const stiffness = wheelAt ? 80 : 55;
        const steps = Math.ceil(dt * 240);
        const h = dt / steps;
        for (let i = 0; i < steps; i++) {
          vel += (stiffness * (goal - pos) - 2 * Math.sqrt(stiffness) * vel) * h;
          pos += vel * h;
        }
        if (reduce || (Math.abs(goal - pos) < 0.05 && Math.abs(vel) < 0.5)) {
          pos = goal;
          vel = 0;
        }
      }
      const speed = reduce ? 0 : Math.min(Math.abs(pos - lastPos) / dt / 2600, 1);
      lastPos = pos;
      energy += (speed - energy) * (1 - Math.exp(-dt / (speed > energy ? 0.07 : 0.35)));

      const busy =
        over || drag.down || paused.current || pos !== goal || root.matches(":focus-visible");
      if (busy || reduce || intro < 1) restedAt = now;
      else if (now - restedAt > AUTO_STEP_MS) step(1);

      const current = nearest(m, pos);
      if (current !== activeIndex) {
        activeIndex = current;
        setActive(current);
      }

      const draws = place(m);
      syncVideos(new Set(draws.map((d) => d.i)));

      const dpr = renderer.dpr;
      card.uResolution.value = [width, height];
      card.uDpr.value = dpr;
      placed = [];
      draws.forEach((d, order) => {
        const slot = slots[d.i]!;
        if (slot.loaded) slot.ready = Math.min(1, slot.ready + dt / 0.45);
        const x = width / 2 + d.rel;
        const y = height / 2 + d.y;
        card.tMap.value = slot.texture;
        card.uRect.value = [x, y, d.w + 2, d.h + 2];
        card.uSize.value = [d.w, d.h];
        card.uImage.value = slot.size;
        card.uAlpha.value = d.alpha;
        card.uReady.value = slot.ready;
        card.uShift.value = reduce ? 0 : Math.max(-1, Math.min(1, d.rel / (width * 0.75)));
        renderer.render({ scene: cardMesh, target, clear: order === 0 });
        placed.push({
          index: d.i,
          x0: x - d.w / 2,
          x1: x + d.w / 2,
          y0: y - d.h / 2,
          y1: y + d.h / 2,
        });
      });
      if (!draws.length) {
        renderer.bindFramebuffer(target);
        gl.clear(gl.COLOR_BUFFER_BIT);
      }
      renderer.bindFramebuffer();
      target.texture.bind();
      gl.generateMipmap(gl.TEXTURE_2D);

      // On a tall screen the tilted glass would twist the middle card, so
      // phones get an upright one that only bends the sides.
      const tall = width < height * 1.2;
      const halfW = width * (tall ? 0.62 : LENS.width / 2);
      const halfH = width * (tall ? 1.6 : LENS.height / 2);
      const inner = tall ? width * 0.38 : LENS.reach * (halfW + halfH) * 0.5;
      glass.uResolution.value = [width, height];
      glass.uDpr.value = dpr;
      glass.uCenter.value = [width / 2, height / 2];
      glass.uHalf.value = [halfW, halfH];
      glass.uInner.value = inner;
      glass.uOuter.value = inner * (tall ? 0.6 : 1.6);
      glass.uFlow.value = tall ? width * 0.35 : LENS.bend * (halfW + halfH) * 0.45;
      glass.uAngle.value = tall ? 0 : (LENS.tilt * Math.PI) / 180;
      glass.uStrength.value = easeInOut((intro - 0.3) / 0.65);
      renderer.render({ scene: lensMesh });
    };

    const start = () => {
      if (raf || !visible || !alive) return;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };
    wake.current = start;

    const open = (index: number) => {
      const box = placed.find((p) => p.index === index && p.x0 < width / 2 && p.x1 > width / 2);
      const slot = slots[index];
      if (!box || !slot) return;
      paused.current = true;
      setPlayer({
        clip: slot.clip,
        origin: {
          currentTime: slot.video.currentTime,
          // Read again on closing: the page may have been resized meanwhile.
          getBoundingClientRect: () => {
            const r = root.getBoundingClientRect();
            const now = placed.find((p) => p.index === index && p.x0 < width / 2 && p.x1 > width / 2) ?? box;
            return new DOMRect(r.left + now.x0, r.top + now.y0, now.x1 - now.x0, now.y1 - now.y0);
          },
        },
      });
    };

    const onDown = (e: PointerEvent) => {
      if (e.button > 0) return;
      const r = root.getBoundingClientRect();
      intro = Math.max(intro, 0.999);
      Object.assign(drag, {
        down: true,
        moving: false,
        touch: e.pointerType === "touch",
        id: e.pointerId,
        x: e.clientX - r.left,
        y: e.clientY - r.top,
        pos,
      });
      samples = [{ x: drag.x, t: performance.now() }];
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "mouse") over = true;
      if (!drag.down || e.pointerId !== drag.id) return;
      const r = root.getBoundingClientRect();
      const x = e.clientX - r.left;
      const dx = x - drag.x;
      const dy = e.clientY - r.top - drag.y;
      const slop = drag.touch ? 10 : 5;
      if (!drag.moving) {
        if (drag.touch && Math.abs(dy) > slop && Math.abs(dy) > Math.abs(dx)) {
          drag.down = false; // scrolling the page, not the row
          return;
        }
        if (Math.abs(dx) <= slop) return;
        drag.moving = true;
        drag.x = x;
        drag.pos = pos;
        try {
          root.setPointerCapture(e.pointerId);
        } catch {
          // Pointer already released: the drag still works without capture.
        }
      }
      pos = goal = drag.pos - (x - drag.x);
      vel = 0;
      const now = performance.now();
      samples.push({ x, t: now });
      while (samples.length > 2 && now - samples[0]!.t > 100) samples.shift();
    };
    const onUp = (e: PointerEvent) => {
      if (!drag.down || e.pointerId !== drag.id) return;
      drag.down = false;
      const m = layout;
      if (!m) return;
      if (drag.moving) {
        drag.moving = false;
        const a = samples[0]!;
        const b = samples[samples.length - 1]!;
        const fresh = b.t > a.t && performance.now() - b.t < 70;
        vel = fresh ? (-(b.x - a.x) / (b.t - a.t)) * 1000 : 0;
        const landing = snap(m, pos + vel * 0.32);
        goal = landing;
        if (Math.abs(vel) > 400 && Math.abs(landing - pos) < 1) step(vel > 0 ? 1 : -1);
        return;
      }
      const hit = placed.find((p) => drag.x >= p.x0 && drag.x <= p.x1 && drag.y >= p.y0 && drag.y <= p.y1);
      if (!hit) return;
      if (hit.index === activeIndex && Math.abs(goal - pos) < 2) open(hit.index);
      else goal = snap(m, pos + (hit.x0 + hit.x1) / 2 - width / 2);
    };
    const onCancel = () => {
      drag.down = drag.moving = false;
      if (layout) goal = snap(layout, pos);
    };
    const onLeave = () => {
      over = false;
    };
    const onWheel = (e: WheelEvent) => {
      // Sideways only, so the page keeps scrolling normally over the row.
      const dx = e.shiftKey && !e.deltaX ? e.deltaY : e.deltaX;
      if (e.ctrlKey || Math.abs(dx) <= Math.abs(e.shiftKey ? 0 : e.deltaY)) return;
      e.preventDefault();
      goal += Math.max(-120, Math.min(120, dx * (e.deltaMode === 1 ? 16 : 1))) * 1.25;
      wheelAt = performance.now();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") step(1);
      else if (e.key === "ArrowLeft") step(-1);
      else if (e.key === "Enter" || e.key === " ") open(activeIndex);
      else return;
      e.preventDefault();
    };

    root.addEventListener("pointerdown", onDown);
    root.addEventListener("pointermove", onMove);
    root.addEventListener("pointerup", onUp);
    root.addEventListener("pointercancel", onCancel);
    root.addEventListener("pointerleave", onLeave);
    root.addEventListener("wheel", onWheel, { passive: false });
    root.addEventListener("keydown", onKey);

    const ro = new ResizeObserver(() => {
      resized = true;
    });
    ro.observe(root);
    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        near.disconnect();
        loadPosters();
      },
      { rootMargin: "600px 0px" },
    );
    near.observe(root);
    const onScreen = new IntersectionObserver(
      ([entry]) => {
        visible = !!entry?.isIntersecting;
        if (visible) start();
        else slots.forEach((s) => s.video.pause());
      },
      { threshold: 0.15 },
    );
    onScreen.observe(root);

    return () => {
      alive = false;
      wake.current = () => {};
      cancelAnimationFrame(raf);
      ro.disconnect();
      near.disconnect();
      onScreen.disconnect();
      root.removeEventListener("pointerdown", onDown);
      root.removeEventListener("pointermove", onMove);
      root.removeEventListener("pointerup", onUp);
      root.removeEventListener("pointercancel", onCancel);
      root.removeEventListener("pointerleave", onLeave);
      root.removeEventListener("wheel", onWheel);
      root.removeEventListener("keydown", onKey);
      slots.forEach((s) => {
        s.video.pause();
        s.video.removeAttribute("src");
        s.video.load();
      });
      gl.getExtension("WEBGL_lose_context")?.loseContext();
      canvas.remove();
    };
  }, [clips, plain]);

  const current = clips[active]!;

  if (plain) {
    return (
      <div className="flex snap-x gap-3 overflow-x-auto px-6">
        {clips.map((clip) => (
          <button
            key={clip.src}
            type="button"
            aria-label={`Play ${clip.title}`}
            className="h-96 shrink-0 snap-center"
            style={{ aspectRatio: clip.ratio }}
            onClick={(e) => setPlayer({ clip, origin: e.currentTarget.querySelector("video")! })}
          >
            <video src={clip.src} poster={clip.poster} muted playsInline preload="none" className="h-full w-full object-cover" />
          </button>
        ))}
        {player ? <ClipPlayer clip={player.clip} origin={player.origin} onClosed={closePlayer} /> : null}
      </div>
    );
  }

  return (
    <div>
      <div
        ref={rootRef}
        data-cursor="drag"
        role="region"
        aria-roledescription="carousel"
        aria-label="Projects. Use the arrow keys to move and Enter to play."
        tabIndex={0}
        className="project-carousel cursor-grab touch-pan-y select-none overflow-hidden outline-none active:cursor-grabbing"
      />
      <div className="mt-2 flex flex-col items-center gap-2 px-6 text-center">
        <p key={active} className="nav-swap text-lg font-semibold text-foreground">
          {current.title}
          {current.year ? <span className="ml-2 font-normal text-muted">{current.year}</span> : null}
        </p>
        <p className="text-sm text-muted">
          <span className="tabular-nums">
            {active + 1} / {clips.length}
          </span>
          <span className="mx-2" aria-hidden>
            ·
          </span>
          Drag to browse, press to play with sound
        </p>
        <p className="sr-only" aria-live="polite">
          {`${current.title}, ${active + 1} of ${clips.length}`}
        </p>
      </div>
      {player ? <ClipPlayer clip={player.clip} origin={player.origin} onClosed={closePlayer} /> : null}
    </div>
  );
}
