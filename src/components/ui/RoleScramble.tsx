"use client";

import { useEffect, useState } from "react";

/**
 * Shows one role at a time and moves to the next with a scramble: random
 * letters sweep in from the left, then the new word settles back in, letter
 * by letter. Screen readers get the full line once; with reduced motion the
 * roles simply swap.
 */

const HOLD_MS = 2600; // how long each role stays readable
const FRAME_MS = 45;
const LAG = 6; // frames between the scramble front and the settled letters
const LETTERS = "abcdefghijklmnopqrstuvwxyz";

function randomLike(ch: string) {
  const r = LETTERS[Math.floor(Math.random() * LETTERS.length)]!;
  return ch === ch.toUpperCase() && ch !== ch.toLowerCase() ? r.toUpperCase() : r;
}

type RoleScrambleProps = { roles: string[]; label: string };

export function RoleScramble({ roles, label }: RoleScrambleProps) {
  const [text, setText] = useState(roles[0] ?? "");

  useEffect(() => {
    if (roles.length < 2) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let index = 0;
    let frameTimer = 0;

    const scrambleTo = (from: string, to: string) => {
      const length = Math.max(from.length, to.length);
      let frame = 0;
      const step = () => {
        let out = "";
        for (let i = 0; i < length; i++) {
          if (i < frame - LAG) out += to[i] ?? "";
          else if (i <= frame) out += to[i] === " " ? " " : randomLike(to[i] ?? from[i] ?? "a");
          else out += from[i] ?? "";
        }
        setText(out);
        frame++;
        if (frame - LAG <= length) frameTimer = window.setTimeout(step, FRAME_MS);
        else setText(to);
      };
      step();
    };

    const cycle = window.setInterval(() => {
      const from = roles[index]!;
      index = (index + 1) % roles.length;
      const to = roles[index]!;
      if (reduce || document.hidden) setText(to);
      else scrambleTo(from, to);
    }, HOLD_MS);

    return () => {
      window.clearInterval(cycle);
      window.clearTimeout(frameTimer);
    };
  }, [roles]);

  return (
    <span aria-label={label} role="text">
      <span aria-hidden>{text}</span>
    </span>
  );
}
