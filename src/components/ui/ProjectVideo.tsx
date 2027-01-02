"use client";

import { useRef, useState } from "react";

type ProjectVideoProps = { src: string; poster: string; ratio: number; title: string; playLabel: string; loop?: boolean };

/** The whole video, with sound. Nothing is fetched until Play is pressed. */
export function ProjectVideo({ src, poster, ratio, title, playLabel, loop = false }: ProjectVideoProps) {
  const ref = useRef<HTMLVideoElement>(null);
  const [started, setStarted] = useState(false);

  return (
    <div
      className="relative mx-auto bg-surface"
      // Tall videos are as tall as the screen allows, wide ones fill the line
      style={{ aspectRatio: ratio, width: ratio < 1.5 ? `min(100%, ${(88 * ratio).toFixed(2)}svh)` : "100%" }}
    >
      <video
        ref={ref}
        src={src}
        poster={poster}
        controls={started}
        playsInline
        loop={loop}
        preload="none"
        aria-label={title}
        className="absolute inset-0 size-full object-cover"
      />
      {started ? null : (
        <button
          type="button"
          aria-label={`${playLabel} ${title}`}
          data-cursor="play"
          className="absolute inset-0 grid place-items-center"
          onClick={() => {
            setStarted(true);
            ref.current?.focus();
            void ref.current?.play().catch(() => {});
          }}
        >
          <span className="project-play">
            <svg viewBox="0 0 8 10" aria-hidden>
              <path d="M0 0L8 5L0 10Z" />
            </svg>
          </span>
        </button>
      )}
    </div>
  );
}
