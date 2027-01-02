"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";

/**
 * The portrait as an ID badge on a strap: grab it to swing it, click it to
 * turn it over. The 3D code loads only when this badge is about to scroll
 * into view, so the copy hidden at the current screen size costs nothing. On
 * tall screens it is near from the start: then it waits for the first scroll,
 * or for the hero to have settled.
 */

const SETTLE_MS = 2500;

/** Stands in when the 3D code cannot be fetched: asks for the flat picture */
function Missing({ onFail }: { onFail?: () => void }) {
  useEffect(() => onFail?.(), [onFail]);
  return null;
}

const Lanyard = dynamic(() => import("@/components/ui/Lanyard").catch(() => ({ default: Missing })), { ssr: false });

type ProfileBadgeProps = { front: string; back: string; strap: string; alt: string; className?: string };

export function ProfileBadge({ front, back, strap, alt, className = "" }: ProfileBadgeProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  const [flat, setFlat] = useState(false); // no WebGL: just the picture

  useEffect(() => {
    if (!ref.current) return;
    let timer = 0;
    const show = () => setNear(true);
    const waitForLoad = () => {
      timer = window.setTimeout(show, SETTLE_MS);
    };
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        io.disconnect();
        if (window.scrollY > 0) return show();
        window.addEventListener("scroll", show, { once: true, passive: true });
        if (document.readyState === "complete") waitForLoad();
        else window.addEventListener("load", waitForLoad, { once: true });
      },
      { rootMargin: "300px 0px" },
    );
    io.observe(ref.current);
    return () => {
      io.disconnect();
      window.clearTimeout(timer);
      window.removeEventListener("scroll", show);
      window.removeEventListener("load", waitForLoad);
    };
  }, []);

  return (
    <div ref={ref} role="img" aria-label={alt} className={`profile-badge ${className}`}>
      {flat ? (
        <Image src={front} alt="" width={1024} height={1440} className="mx-auto h-full w-auto object-contain pt-24" />
      ) : near ? (
        <Lanyard
          frontImage={front}
          backImage={back}
          strapImage={strap}
          cardColor="#0a0a0a"
          strapColor="#0a0a0a"
          cornerRadius={0.2}
          size={0.66}
          strapLength={0.35}
          strapWidth={0.8}
          breeze={0.3}
          onFail={() => setFlat(true)}
        />
      ) : null}
    </div>
  );
}
