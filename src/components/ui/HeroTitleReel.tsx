"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ClipPlayer } from "@/components/ui/ClipPlayer";
import type { Clip } from "@/lib/types";

/**
 * One word set very large, with a project clip sitting between two letters.
 * Every two seconds that gap closes while another opens elsewhere in the word
 * with the next project, so the line keeps its total width. Slots are numbered
 * by the letter they follow. A click opens the clip large, with sound; the
 * turns wait a moment while the mouse or keyboard focus is on a clip. The font size in globals.css is fitted to
 * "PORTFOLIO"; another word needs its own ratio.
 */

const HOLD_MS = 2000; // from one change to the next, including the 0.6s move
const WAIT_MS = 3000; // a clip under a mouse that has stopped moving waits this long at most
const LETTER_STAGGER_MS = 45;

type HeroTitleReelProps = { id?: string; text: string; clips: Clip[] };

type Turn = { slot: number; clip: number };

/**
 * Gaps to open in turn. Fixed, not random, so server and client agree. Seven
 * gaps for eight clips, so a project lands in a new place each round.
 */
const SLOTS = [3, 6, 1, 4, 7, 2, 5];

export function HeroTitleReel({ id, text, clips }: HeroTitleReelProps) {
  const rootRef = useRef<HTMLHeadingElement>(null);
  const [turn, setTurn] = useState(0);
  const [started, setStarted] = useState(false);
  const [ready, setReady] = useState(false); // the first clip has arrived
  const [player, setPlayer] = useState<{ clip: Clip; origin: HTMLVideoElement } | null>(null);
  const playerOpen = useRef(false);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setStarted(true);
    let visible = true;
    const io = new IntersectionObserver(([entry]) => {
      visible = !!entry?.isIntersecting;
    });
    io.observe(root);
    let lastInput = -Infinity;
    const onInput = () => {
      lastInput = performance.now();
    };
    root.addEventListener("pointermove", onInput, { passive: true });
    root.addEventListener("focusin", onInput);
    // Asked of the page each time, not remembered: a clip that closes under the
    // mouse never reports that the mouse left, which would stop the turns.
    const held = () =>
      performance.now() - lastInput < WAIT_MS &&
      !!root.querySelector(".title-reel-slot.is-open .title-reel-card:is(:hover, :focus-visible)");
    let turnedAt = performance.now();
    const timer = window.setInterval(() => {
      if (performance.now() - turnedAt < HOLD_MS) return;
      if (!visible || document.hidden || playerOpen.current || held()) return;
      turnedAt = performance.now();
      setTurn((t) => t + 1);
    }, 100);
    return () => {
      window.clearInterval(timer);
      root.removeEventListener("pointermove", onInput);
      root.removeEventListener("focusin", onInput);
      io.disconnect();
    };
  }, []);

  const openPlayer = (button: HTMLButtonElement, clip: Clip) => {
    const origin = button.querySelector("video");
    if (!origin) return;
    playerOpen.current = true;
    setPlayer({ clip, origin });
  };
  const closePlayer = useCallback(() => {
    playerOpen.current = false;
    setPlayer(null);
  }, []);

  const at = (t: number): Turn => ({ slot: SLOTS[t % SLOTS.length]!, clip: t % clips.length });
  const current = at(turn);
  const leaving = turn > 0 ? at(turn - 1) : null;
  // The first clip gets the whole connection, then the next ones follow
  const upcoming = (turn > 0 ? [1, 2] : ready ? [1] : []).map((ahead) => clips[(turn + ahead) % clips.length]!);

  return (
    <>
      <h1 ref={rootRef} id={id} aria-label={text} className="title-reel">
        <span className="title-reel-word">
          {[...text.toUpperCase()].map((letter, slot) => {
            const open = slot === current.slot;
            const shown = open ? current : leaving?.slot === slot ? leaving : null;
            const clip = shown ? clips[shown.clip]! : null;
            return (
              <span key={slot} className="contents">
                <span
                  aria-hidden
                  className="intro-rise inline-block"
                  style={{ "--delay": `${200 + slot * LETTER_STAGGER_MS}ms` } as React.CSSProperties}
                >
                  {letter}
                </span>
                <span className={`title-reel-slot ${open ? "is-open" : ""}`}>
                  {clip ? (
                    <button
                      key={clip.src}
                      type="button"
                      aria-label={`Play ${clip.title}`}
                      disabled={!open}
                      className="title-reel-card"
                      onClick={(e) => openPlayer(e.currentTarget, clip)}
                    >
                      <video
                        src={started ? clip.src : undefined}
                        poster={clip.poster}
                        onCanPlayThrough={() => setReady(true)}
                        autoPlay
                        muted
                        loop
                        playsInline
                        disablePictureInPicture
                        tabIndex={-1}
                      />
                      <span className="title-reel-caption">
                        <span className="title-reel-name">
                          <svg viewBox="0 0 8 10" aria-hidden>
                            <path d="M0 0L8 5L0 10Z" />
                          </svg>
                          {clip.title}
                        </span>
                        <span className="title-reel-year">{clip.year}</span>
                      </span>
                    </button>
                  ) : null}
                </span>
              </span>
            );
          })}
        </span>
        {/* Fetch the next two clips ahead of their turn */}
        {started
          ? upcoming.map((clip) => <video key={clip.src} src={clip.src} poster={clip.poster} preload="auto" muted hidden />)
          : null}
      </h1>
      {player ? <ClipPlayer clip={player.clip} origin={player.origin} onClosed={closePlayer} /> : null}
    </>
  );
}
