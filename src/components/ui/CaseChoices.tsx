"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { CaseArt } from "@/components/ui/CaseArt";
import { markProjectClip } from "@/lib/open-project";
import type { Clip } from "@/lib/types";

// If the code cannot be fetched, the card stays black and the page lives on
const ItemsArt = dynamic(() => import("@/components/ui/ItemsArt").catch(() => ({ default: () => null })), { ssr: false });

/** The 3D drawing, whose code and models are only fetched when it is about to scroll into view */
function LateItemsArt() {
  const ref = useRef<HTMLSpanElement>(null);
  const [near, setNear] = useState(false);

  useEffect(() => {
    if (!ref.current) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        io.disconnect();
        setNear(true);
      },
      { rootMargin: "1000px" },
    );
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);

  return (
    <span ref={ref} className="absolute inset-0 block">
      {near ? <ItemsArt /> : null}
    </span>
  );
}

type CaseChoicesProps = { items: (Clip & { href: string; text: string; count: number })[]; countWord: string };

/**
 * The kinds of work, side by side and all in view. Each picture is a window
 * onto its drawing: the one under the mouse opens wider while the others close a
 * little, the way the gap in the hero title does. Stacked on phones.
 */
export function CaseChoices({ items, countWord }: CaseChoicesProps) {
  return (
    <ul className="case-choices">
      {items.map(({ slug, href, title, text, count }) => (
        <li key={slug}>
          <a
            href={href}
            data-cursor="view"
            className="case-choice"
            onClick={(e) => markProjectClip(e.currentTarget.querySelector<HTMLElement>(".case-choice-window"))}
          >
            <span className="case-choice-window">
              <span className="case-choice-clip">
                {slug === "3d" ? <LateItemsArt /> : <CaseArt slug={slug} />}
              </span>
            </span>
            <h3 className="case-choice-title">
              {title.split(" ").map((word, i) => (
                <span key={word}>
                  {i ? " " : ""}
                  {word}
                </span>
              ))}
            </h3>
            <span className="case-choice-foot">
              <span className="truncate">{text}</span>
              <span className="whitespace-nowrap text-foreground">
                {count} {countWord} <span aria-hidden className="case-choice-arrow">→</span>
              </span>
            </span>
          </a>
        </li>
      ))}
    </ul>
  );
}
