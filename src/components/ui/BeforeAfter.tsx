"use client";

import { useEffect, useRef, useState } from "react";
import type { UiText } from "@/lib/ui-text";

/**
 * One shot before and after editing, split by a line that follows the mouse
 * (or a finger, or the arrow keys). Both versions live in a single video, raw
 * on top and edited below, so they can never drift apart; a canvas draws the
 * raw half left of the line and the edited half right of it.
 */

const REST = 0.5;
const KEY_STEP = 0.05;

type BeforeAfterProps = { src: string; poster: string; title: string; t: UiText["compare"] };

export function BeforeAfter({ src, poster, title, t }: BeforeAfterProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const lineRef = useRef<HTMLDivElement>(null);
  const [muted, setMuted] = useState(true);

  useEffect(() => {
    const frame = frameRef.current;
    const canvas = canvasRef.current;
    const video = videoRef.current;
    const line = lineRef.current;
    const ctx = canvas?.getContext("2d");
    if (!frame || !canvas || !video || !line || !ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let at = reduce ? REST : 1;
    let goal = REST;
    let raf = 0;
    let last = 0;
    let dragging = false;
    let still: HTMLImageElement | null = null;

    const draw = (now: number) => {
      raf = requestAnimationFrame(draw);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      at += (goal - at) * (reduce ? 1 : 1 - Math.exp(-dt * 11));
      line.style.transform = `translateX(${at * frame.clientWidth}px)`;
      line.setAttribute("aria-valuenow", String(Math.round(goal * 100)));
      frame.style.setProperty("--before", String(Math.min(1, Math.max(0, (at - 0.08) * 12))));
      frame.style.setProperty("--after", String(Math.min(1, Math.max(0, (0.92 - at) * 12))));

      const live = video.readyState >= 2;
      const source = live ? video : still;
      if (!source) return;
      const w = live ? video.videoWidth : still!.naturalWidth;
      const h = (live ? video.videoHeight : still!.naturalHeight) / 2;
      const { width: W, height: H } = canvas;
      const x = Math.round(at * W);
      // One pixel is left out at the seam so the halves never bleed together.
      if (x > 0) ctx.drawImage(source, 0, 0, (x / W) * w, h - 1, 0, 0, x, H);
      if (x < W) ctx.drawImage(source, (x / W) * w, h + 1, ((W - x) / W) * w, h - 1, x, 0, W - x, H);
    };

    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        near.disconnect();
        const image = new Image();
        image.onload = () => {
          still = image;
        };
        image.src = poster;
      },
      { rootMargin: "600px 0px" },
    );
    near.observe(frame);

    const onScreen = new IntersectionObserver(
      ([entry]) => {
        cancelAnimationFrame(raf);
        if (entry?.isIntersecting) {
          last = performance.now();
          raf = requestAnimationFrame(draw);
          if (!reduce) void video.play().catch(() => {});
        } else {
          video.pause();
        }
      },
      { threshold: 0.25 },
    );
    onScreen.observe(frame);

    const follow = (e: PointerEvent) => {
      const r = frame.getBoundingClientRect();
      goal = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
    };
    const onDown = (e: PointerEvent) => {
      dragging = true;
      if (e.pointerType !== "mouse") follow(e);
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "mouse" || dragging) follow(e);
    };
    const onEnd = () => {
      dragging = false;
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") goal = Math.max(0, goal - KEY_STEP);
      else if (e.key === "ArrowRight") goal = Math.min(1, goal + KEY_STEP);
      else return;
      e.preventDefault();
    };
    frame.addEventListener("pointerdown", onDown);
    frame.addEventListener("pointermove", onMove);
    frame.addEventListener("pointerup", onEnd);
    frame.addEventListener("pointercancel", onEnd);
    line.addEventListener("keydown", onKey);

    return () => {
      cancelAnimationFrame(raf);
      near.disconnect();
      onScreen.disconnect();
      frame.removeEventListener("pointerdown", onDown);
      frame.removeEventListener("pointermove", onMove);
      frame.removeEventListener("pointerup", onEnd);
      frame.removeEventListener("pointercancel", onEnd);
      line.removeEventListener("keydown", onKey);
    };
  }, [poster]);

  const toggleSound = () => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = !muted;
    void video.play().catch(() => {});
    setMuted(!muted);
  };

  return (
    <div className="relative">
      <div ref={frameRef} data-cursor="compare" className="before-after">
        <video ref={videoRef} src={src} muted loop playsInline preload="none" aria-hidden tabIndex={-1} />
        <canvas ref={canvasRef} width={1280} height={720} role="img" aria-label={`${title}, ${t.picture}`} />
        <span className="before-after-label left-4" style={{ opacity: "var(--before)" }}>
          {t.before}
        </span>
        <span className="before-after-label right-4" style={{ opacity: "var(--after)" }}>
          {t.after}
        </span>
        <div
          ref={lineRef}
          role="slider"
          tabIndex={0}
          aria-label={t.slider}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={50}
          className="before-after-line"
        >
          <svg viewBox="0 0 48 48" aria-hidden>
            <circle cx="24" cy="24" r="23" />
            <path d="M20 17L13 24L20 31M28 17L35 24L28 31" />
          </svg>
        </div>
      </div>
      <button
        type="button"
        onClick={toggleSound}
        aria-pressed={!muted}
        className="absolute bottom-3 right-3 bg-black/60 px-4 py-3 text-sm font-medium text-white transition-colors hover:bg-black"
      >
        {muted ? t.soundOn : t.soundOff}
      </button>
    </div>
  );
}
