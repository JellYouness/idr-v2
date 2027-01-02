"use client";

import { useEffect, useRef } from "react";

type ProjectLoopProps = {
  src: string;
  poster: string;
  /** Shape to take; fills its frame without one */
  ratio?: number;
};

/** A short silent loop: fetched when it comes on screen, paused when it leaves. */
export function ProjectLoop({ src, poster, ratio }: ProjectLoopProps) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    if (!video || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const play = () => void video.play().catch(() => {});
    const pause = () => video.pause();
    const io = new IntersectionObserver(([entry]) => (entry?.isIntersecting ? play() : pause()), { threshold: 0.2 });
    io.observe(video);
    return () => io.disconnect();
  }, []);

  return (
    <video
      ref={ref}
      src={src}
      poster={poster}
      muted
      loop
      playsInline
      disablePictureInPicture
      preload="none"
      aria-hidden
      tabIndex={-1}
      className="block size-full object-cover"
      style={{ aspectRatio: ratio }}
    />
  );
}
