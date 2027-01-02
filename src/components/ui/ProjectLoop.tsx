"use client";

import { useEffect, useRef, useState } from "react";

type ProjectLoopProps = {
  src: string;
  poster: string;
  /** Shape to take; fills its frame without one */
  ratio?: number;
  /** With a mouse, plays only while the link around it is pointed at */
  onHover?: boolean;
};

/**
 * A short silent loop. Its picture is fetched shortly before it scrolls into
 * view, the clip itself only when it plays.
 */
export function ProjectLoop({ src, poster, ratio, onHover = false }: ProjectLoopProps) {
  const ref = useRef<HTMLVideoElement>(null);
  const [near, setNear] = useState(false);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        setNear(true);
        io.disconnect();
      },
      { rootMargin: "60% 0px" },
    );
    io.observe(video);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const video = ref.current;
    if (!video || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const play = () => void video.play().catch(() => {});
    const pause = () => video.pause();
    const link = onHover && window.matchMedia("(hover: hover)").matches ? video.closest("a") : null;
    if (link) {
      const events = { pointerenter: play, focus: play, pointerleave: pause, blur: pause };
      Object.entries(events).forEach(([name, run]) => link.addEventListener(name, run));
      return () => Object.entries(events).forEach(([name, run]) => link.removeEventListener(name, run));
    }
    const io = new IntersectionObserver(([entry]) => (entry?.isIntersecting ? play() : pause()), { threshold: 0.2 });
    io.observe(video);
    return () => io.disconnect();
  }, [onHover]);

  return (
    <video
      ref={ref}
      src={src}
      poster={near ? poster : undefined}
      muted
      loop
      playsInline
      disablePictureInPicture
      preload="none"
      aria-hidden
      tabIndex={-1}
      className="block size-full bg-surface object-cover"
      style={{ aspectRatio: ratio }}
    />
  );
}
