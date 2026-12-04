"use client";

import { useEffect } from "react";

/**
 * Section titles marked `data-wipe` are revealed with a left-to-right wipe
 * the first time they scroll into view. Titles already on screen at load,
 * or any title when this script never runs, simply stay visible.
 */
export function RevealOnScroll() {
  useEffect(() => {
    const titles = Array.from(document.querySelectorAll<HTMLElement>("[data-wipe]"));
    if (!("IntersectionObserver" in window) || titles.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.remove("is-waiting");
          entry.target.classList.add("is-revealed");
          observer.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -15% 0px" },
    );

    for (const title of titles) {
      if (title.getBoundingClientRect().top < window.innerHeight * 0.85) continue;
      title.classList.add("is-waiting");
      observer.observe(title);
    }

    return () => observer.disconnect();
  }, []);

  return null;
}
