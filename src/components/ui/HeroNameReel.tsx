"use client";

import { useEffect, useRef, useState } from "react";
import type { TitleClip } from "@/lib/types";

/**
 * The name set very large, with a project clip sitting between two letters.
 * Every few seconds that gap closes while another opens elsewhere in the name
 * with the next project, so the line keeps its total width. Slots are numbered
 * by the letter they follow, counted across the whole name.
 */

const HOLD_MS = 3600;
const LETTER_STAGGER_MS = 45;

type HeroNameReelProps = { id?: string; name: string; clips: TitleClip[] };

type Turn = { slot: number; clip: number };

/** Fixed order (not random) so server and client agree: starts between the words. */
function slotOrder(words: string[]) {
  const first = words[0]?.length ?? 0;
  const total = words.join("").length;
  const slots = [first - 1, 2, first + 2, 4, total - 2, 0, first + 4, 3, first];
  return slots.filter((slot, i) => slot >= 0 && slot < total - 1 && slots.indexOf(slot) === i);
}

export function HeroNameReel({ id, name, clips }: HeroNameReelProps) {
  const words = name.toUpperCase().split(/\s+/);
  const order = slotOrder(words);
  const orderLength = order.length;
  const rootRef = useRef<HTMLHeadingElement>(null);
  const [turn, setTurn] = useState(0);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setStarted(true);
    let visible = true;
    const io = new IntersectionObserver(([entry]) => {
      visible = !!entry?.isIntersecting;
    });
    io.observe(root);
    const timer = window.setInterval(() => {
      if (visible && !document.hidden) setTurn((t) => t + 1);
    }, HOLD_MS);
    return () => {
      window.clearInterval(timer);
      io.disconnect();
    };
  }, []);

  const at = (t: number): Turn => ({ slot: order[t % orderLength]!, clip: t % clips.length });
  const current = at(turn);
  const leaving = turn > 0 ? at(turn - 1) : null;
  const next = clips[(turn + 1) % clips.length]!;

  let letterIndex = -1;
  return (
    <h1 ref={rootRef} id={id} aria-label={name} className="name-reel">
      {words.map((word, w) => (
        <span key={w} aria-hidden className="name-reel-word">
          {[...word].map((letter) => {
            const slot = ++letterIndex;
            const open = slot === current.slot;
            const shown = open ? current : leaving?.slot === slot ? leaving : null;
            const clip = shown ? clips[shown.clip]! : null;
            return (
              <span key={slot} className="contents">
                <span
                  className="intro-rise inline-block"
                  style={{ "--delay": `${200 + slot * LETTER_STAGGER_MS}ms` } as React.CSSProperties}
                >
                  {letter}
                </span>
                <span className={`name-reel-slot ${open ? "is-open" : ""}`}>
                  {clip ? (
                    <span key={clip.src} className="name-reel-card">
                      <video
                        src={started ? clip.src : undefined}
                        poster={clip.poster}
                        autoPlay
                        muted
                        loop
                        playsInline
                        disablePictureInPicture
                        tabIndex={-1}
                      />
                      <span className="name-reel-caption">
                        <span>{clip.title}</span>
                        <span className="name-reel-year">{clip.year}</span>
                      </span>
                    </span>
                  ) : null}
                </span>
              </span>
            );
          })}
        </span>
      ))}
      {/* Fetch the next clip ahead of its turn */}
      {started ? <video key={next.src} src={next.src} preload="auto" muted hidden /> : null}
    </h1>
  );
}
