"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";

/**
 * The portrait as an ID badge on a strap: grab it to swing it, click it to
 * turn it over. The 3D code loads only when this badge is about to scroll
 * into view, so the copy hidden at the current screen size costs nothing.
 */

const Lanyard = dynamic(() => import("@/components/ui/Lanyard"), { ssr: false });

type ProfileBadgeProps = { front: string; back: string; strap: string; alt: string; className?: string };

export function ProfileBadge({ front, back, strap, alt, className = "" }: ProfileBadgeProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  const [flat, setFlat] = useState(false); // no WebGL: just the picture

  useEffect(() => {
    if (!ref.current) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        io.disconnect();
        setNear(true);
      },
      { rootMargin: "300px 0px" },
    );
    io.observe(ref.current);
    return () => io.disconnect();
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
