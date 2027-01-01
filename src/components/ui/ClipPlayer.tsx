"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import type { Clip } from "@/lib/types";

/**
 * Full-screen player for a project clip. The clip grows from where it sat on the
 * page to its real shape, then fades into the full video, which plays with
 * sound. Closing (button, Escape or a click beside the video) sends it back.
 */

const GROW = { duration: 850, easing: "cubic-bezier(0.83, 0, 0.17, 1)" };

/** Where a clip sits on the page: its small video, or a card drawn on a canvas */
export type ClipOrigin = Pick<HTMLVideoElement, "currentTime" | "getBoundingClientRect">;

type ClipPlayerProps = {
  clip: Clip;
  /** What it grows out of and returns to */
  origin: ClipOrigin;
  onClosed: () => void;
};

const boxOf = (el: Pick<Element, "getBoundingClientRect">): Keyframe => {
  const { left, top, width, height } = el.getBoundingClientRect();
  return {
    left: `${left}px`,
    top: `${top}px`,
    width: `${width}px`,
    height: `${height}px`,
    right: "auto",
    bottom: "auto",
    margin: "0px",
  };
};

export function ClipPlayer({ clip, origin, onClosed }: ClipPlayerProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const previewRef = useRef<HTMLVideoElement>(null);
  const fullRef = useRef<HTMLVideoElement>(null);
  const [grown, setGrown] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [closing, setClosing] = useState(false);

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    const frame = frameRef.current;
    const preview = previewRef.current;
    const full = fullRef.current;
    if (!dialog || !frame || !preview || !full) return;

    const from = boxOf(origin);
    preview.currentTime = origin.currentTime;
    void preview.play().catch(() => {});
    if (!dialog.open) dialog.showModal();
    document.documentElement.style.overflow = "hidden";
    // Started inside the click so browsers allow sound; if one refuses, play muted.
    full.play().catch((error: DOMException) => {
      if (error.name !== "NotAllowedError") return;
      full.muted = true;
      void full.play().catch(() => {});
    });

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const grow = frame.animate([from, boxOf(frame)], reduce ? 0 : GROW);
    grow.onfinish = () => setGrown(true);
    return () => {
      grow.cancel();
      document.documentElement.style.overflow = "";
    };
  }, [origin]);

  const close = useCallback(() => setClosing(true), []);

  useEffect(() => {
    const dialog = dialogRef.current;
    const frame = frameRef.current;
    if (!closing || !dialog || !frame) return;
    fullRef.current?.pause();
    const from = boxOf(frame);
    document.documentElement.style.overflow = "";
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const shrink = frame.animate([from, boxOf(origin)], {
      ...GROW,
      duration: reduce ? 0 : 700,
      fill: "forwards",
    });
    shrink.onfinish = () => {
      dialog.close();
      onClosed();
    };
    return () => shrink.cancel();
  }, [closing, origin, onClosed]);

  const showFull = grown && playing && !closing;

  return (
    <dialog
      ref={dialogRef}
      aria-label={clip.title}
      className={`clip-player ${closing ? "is-closing" : ""}`}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <div className="clip-player-bar">
        <p>
          {clip.title}{" "}
          {clip.year ? <span className="text-[#a3a3a3]">{clip.year}</span> : null}
        </p>
        <button type="button" onClick={close} className="clip-player-close">
          Close
        </button>
      </div>
      <div
        ref={frameRef}
        className="clip-player-frame"
        style={{ "--ratio": clip.ratio } as React.CSSProperties}
      >
        {/* Gone once the full video has faded in, or its edge shows around it */}
        <video
          ref={previewRef}
          src={clip.src}
          poster={clip.poster}
          muted
          loop
          playsInline
          aria-hidden
          tabIndex={-1}
          style={showFull ? { visibility: "hidden", transition: "visibility 0s 0.6s" } : undefined}
        />
        <video
          ref={fullRef}
          src={clip.full}
          controls={showFull}
          loop
          playsInline
          preload="auto"
          onPlaying={() => setPlaying(true)}
          className="clip-player-full"
          style={{ opacity: showFull ? 1 : 0 }}
        />
      </div>
    </dialog>
  );
}
