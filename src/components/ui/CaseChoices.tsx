"use client";

import dynamic from "next/dynamic";
import { CaseArt } from "@/components/ui/CaseArt";
import { markProjectClip } from "@/lib/open-project";
import type { Clip } from "@/lib/types";

// Brings the 3D code, so it loads after the page
const ItemsArt = dynamic(() => import("@/components/ui/ItemsArt"), { ssr: false });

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
                {slug === "3d" ? <ItemsArt /> : <CaseArt slug={slug} />}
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
