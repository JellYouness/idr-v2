"use client";

/*
 * Adapted from Drift Wall by React Bits (https://reactbits.dev/components/drift-wall),
 * MIT + Commons Clause License Condition v1.0, Copyright (c) 2026 David Haz.
 * Changes for this site: tiles keep the clips' own upright or wide shape, play
 * on hover and open the player.
 */

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ClipPlayer, type ClipOrigin } from "@/components/ui/ClipPlayer";
import type { Clip } from "@/lib/types";

/**
 * Projects on a tilted wall whose columns drift up and down in turn and lean
 * with the mouse. The tile under the mouse stops, lifts and plays; when nobody
 * points at the wall, the tile in the middle plays instead.
 */

const TILT = 16;
const TURN = -14;
const DEPTH = 120;
const SCALE = 1.18;
const LEAN = 4.8; // degrees the wall turns toward the mouse
const SPEED = 42; // px per second
const VARIANCE = 0.45; // how much columns differ in speed
const FEATURE_MS = 4500;

type Layout = { columns: number; tile: number; gap: number; copies: number };

const speedOf = (column: number) =>
  SPEED * (1 + VARIANCE * (((column * 0.618 + 0.35) % 1) * 2 - 1)) * (column % 2 ? -1 : 1);

const tileHeight = (clip: Clip, width: number) => Math.round(clip.ratio > 1 ? width * 0.625 : width * 1.25);

type ProjectWallProps = { clips: Clip[] };

export function ProjectWall({ clips }: ProjectWallProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const planeRef = useRef<HTMLDivElement>(null);
  const tracks = useRef<(HTMLDivElement | null)[]>([]);
  const offsets = useRef<number[]>([]);
  const hoveredColumn = useRef(-1);
  const open = useRef(false);
  const [layout, setLayout] = useState<Layout>({ columns: 6, tile: 240, gap: 16, copies: 3 });
  const [active, setActive] = useState<string | null>(null);
  const [player, setPlayer] = useState<{ clip: Clip; origin: ClipOrigin } | null>(null);

  // Every column holds two wide and two upright clips, so all are equally tall.
  const columns = useMemo(() => {
    const wide = clips.filter((c) => c.ratio > 1);
    const upright = clips.filter((c) => c.ratio <= 1);
    return Array.from({ length: layout.columns }, (_, c) => {
      const w = (i: number) => wide[(c + i) % wide.length]!;
      const u = (i: number) => upright[(c + i) % upright.length]!;
      const set = [w(0), u(0), w(2), u(3)];
      return c % 2 ? [set[1]!, set[2]!, set[3]!, set[0]!] : set;
    });
  }, [clips, layout.columns]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const measure = () => {
      const { clientWidth: w, clientHeight: h } = root;
      const count = w < 640 ? 3 : w < 1024 ? 4 : 6;
      const gap = w < 640 ? 10 : 16;
      const tile = Math.max(150, Math.round((w * 1.06) / count) - gap);
      const loop = 2 * (Math.round(tile * 0.625) + Math.round(tile * 1.25)) + 4 * gap;
      setLayout({ columns: count, tile, gap, copies: Math.ceil((h * 1.7) / loop) + 1 });
    };
    const ro = new ResizeObserver(measure);
    ro.observe(root);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    const plane = planeRef.current;
    if (!root || !plane) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const loop = 2 * (Math.round(layout.tile * 0.625) + Math.round(layout.tile * 1.25)) + 4 * layout.gap;
    const speeds = columns.map(() => 0);
    offsets.current = columns.map((_, c) => offsets.current[c] ?? loop * ((c * 0.37) % 1));
    const mouse = { x: 0, y: 0 };
    const lean = { x: 0, y: 0 };
    let over = false;
    let raf = 0;
    let last = 0;
    let featuredAt = 0;

    const tileAt = (x: number, y: number) =>
      document.elementFromPoint(x, y)?.closest<HTMLElement>("[data-tile]") ?? null;

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, Math.max(0, now - last) / 1000);
      last = now;
      const soft = 1 - Math.exp(-dt / 0.12);
      lean.x += (mouse.x * LEAN * 2 - lean.x) * soft;
      lean.y += (-mouse.y * LEAN * 2 - lean.y) * soft;
      plane.style.transform = `translate(-50%, -50%) scale(${SCALE}) rotateX(${TILT + lean.y}deg) rotateY(${TURN + lean.x}deg) translateZ(${-DEPTH}px)`;

      columns.forEach((_, c) => {
        const still = reduce || open.current || hoveredColumn.current === c;
        const goal = still ? 0 : speedOf(c);
        speeds[c] = speeds[c]! + (goal - speeds[c]!) * (1 - Math.exp(-dt / (goal ? 0.28 : 0.16)));
        const next = (offsets.current[c] ?? 0) + speeds[c]! * dt;
        offsets.current[c] = ((next % loop) + loop) % loop;
        const track = tracks.current[c];
        if (track) track.style.transform = `translate3d(0, ${-offsets.current[c]!}px, 0)`;
      });

      if (!over && !open.current && !reduce && now - featuredAt > FEATURE_MS) {
        const r = root.getBoundingClientRect();
        const tile = tileAt(r.left + r.width / 2, r.top + r.height / 2);
        // The middle may be a gap or off screen: look again on the next frame
        if (tile) {
          featuredAt = now;
          setActive(tile.dataset.tile!);
        }
      }
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      over = true;
      const r = root.getBoundingClientRect();
      if (!reduce) {
        mouse.x = (e.clientX - r.left) / r.width - 0.5;
        mouse.y = (e.clientY - r.top) / r.height - 0.5;
      }
      const tile = tileAt(e.clientX, e.clientY);
      if (!tile) return; // between two tiles: keep the last one
      hoveredColumn.current = Number(tile.dataset.column);
      setActive(tile.dataset.tile!);
    };
    const onLeave = () => {
      over = false;
      mouse.x = mouse.y = 0;
      hoveredColumn.current = -1;
      featuredAt = last;
      if (!open.current) setActive(null);
    };
    root.addEventListener("pointermove", onMove);
    root.addEventListener("pointerleave", onLeave);

    const io = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(raf);
      if (entry?.isIntersecting) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      } else {
        setActive(null);
      }
    });
    io.observe(root);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      root.removeEventListener("pointermove", onMove);
      root.removeEventListener("pointerleave", onLeave);
    };
  }, [columns, layout]);

  const play = (clip: Clip, el: HTMLElement) => {
    open.current = true;
    setPlayer({
      clip,
      origin: {
        currentTime: el.querySelector("video")?.currentTime ?? 0,
        getBoundingClientRect: () => el.getBoundingClientRect(),
      },
    });
  };
  const closePlayer = useCallback(() => {
    open.current = false;
    setPlayer(null);
  }, []);

  return (
    <div className="relative">
      {/* Keyboard and screen readers get a plain list instead of moving tiles */}
      <ul className="project-wall-list">
        {clips.map((clip) => (
          <li key={clip.src}>
            <button type="button" onClick={(e) => play(clip, e.currentTarget)}>
              Play {clip.title}
            </button>
          </li>
        ))}
      </ul>
      <div ref={rootRef} aria-hidden className="project-wall">
        <div ref={planeRef} className="project-wall-plane">
          {columns.map((column, c) => (
            <div key={c} style={{ width: layout.tile + layout.gap }}>
              <div
                ref={(el) => {
                  tracks.current[c] = el;
                }}
                className="project-wall-track"
              >
                {Array.from({ length: layout.copies }, (_, copy) =>
                  column.map((clip, i) => {
                    const id = `${c}-${copy}-${i}`;
                    const on = id === active;
                    return (
                      <button
                        key={id}
                        type="button"
                        tabIndex={-1}
                        data-tile={id}
                        data-column={c}
                        onClick={(e) => play(clip, e.currentTarget)}
                        className={`project-wall-tile ${on ? "is-active" : ""}`}
                        style={{ height: tileHeight(clip, layout.tile) + layout.gap, padding: layout.gap / 2 }}
                      >
                        <span className="project-wall-card">
                          {/* eslint-disable-next-line @next/next/no-img-element -- already sized, dozens of small copies */}
                          <img src={clip.poster} alt="" loading="lazy" decoding="async" draggable={false} />
                          {on ? <video src={clip.src} autoPlay muted loop playsInline tabIndex={-1} /> : null}
                          <span className="project-wall-name">
                            <svg viewBox="0 0 8 10">
                              <path d="M0 0L8 5L0 10Z" />
                            </svg>
                            {clip.title}
                          </span>
                        </span>
                      </button>
                    );
                  }),
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
      {player ? <ClipPlayer clip={player.clip} origin={player.origin} onClosed={closePlayer} /> : null}
    </div>
  );
}
