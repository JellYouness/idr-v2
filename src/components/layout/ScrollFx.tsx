"use client";

import { useEffect } from "react";
import type { gsap as Gsap } from "gsap";
import type { ScrollTrigger as ScrollTriggerPlugin } from "gsap/ScrollTrigger";

function setUp(gsap: typeof Gsap, ScrollTrigger: typeof ScrollTriggerPlugin) {
  gsap.registerPlugin(ScrollTrigger);
  const mm = gsap.matchMedia();

  mm.add("(prefers-reduced-motion: no-preference)", () => {
    gsap.utils.toArray<HTMLElement>("[data-speed]").forEach((el) => {
      const speed = parseFloat(el.dataset.speed ?? "1");
      const travel = (speed - 1) * 260;
      gsap.fromTo(
        el,
        { y: travel },
        {
          y: -travel,
          ease: "none",
          scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: 1.2 },
        },
      );
    });

    gsap.utils.toArray<HTMLElement>("[data-marquee]").forEach((el) => {
      const dir = parseFloat(el.dataset.marquee ?? "1");
      gsap.fromTo(
        el,
        { xPercent: dir > 0 ? 0 : -30 },
        {
          xPercent: dir > 0 ? -30 : 0,
          ease: "none",
          scrollTrigger: {
            trigger: el.parentElement ?? el,
            start: "top bottom",
            end: "bottom top",
            scrub: 1,
          },
        },
      );
    });

    gsap.utils.toArray<HTMLElement>("[data-count]").forEach((el) => {
      const end = parseFloat(el.dataset.count ?? "0");
      const counter = { v: 0 };
      el.textContent = "0";
      gsap.to(counter, {
        v: end,
        duration: 2,
        ease: "power3.out",
        onUpdate: () => {
          el.textContent = String(Math.round(counter.v));
        },
        scrollTrigger: { trigger: el, start: "top 85%", once: true },
      });
    });

    // Words light up in reading order: a paragraph finishes before the
    // next one starts, and the last word is lit while it is still well
    // inside the screen. Paragraphs in a `data-scrub-group` share one run.
    const scrubWords = (block: HTMLElement) => {
      const words = block.querySelectorAll("[data-word]");
      gsap.fromTo(
        words,
        { opacity: 0.2 },
        {
          opacity: 1,
          ease: "none",
          stagger: 0.1,
          scrollTrigger: { trigger: block, start: "top 90%", end: "bottom 86%", scrub: 0.5 },
        },
      );
    };
    gsap.utils.toArray<HTMLElement>("[data-scrub-group]").forEach(scrubWords);
    gsap.utils
      .toArray<HTMLElement>("[data-scrub-words]")
      .filter((el) => !el.closest("[data-scrub-group]"))
      .forEach(scrubWords);

    gsap.utils.toArray<HTMLElement>("[data-scrub-zoom]").forEach((el) => {
      gsap.fromTo(
        el,
        { scale: 0.82, rotateX: 14, opacity: 0.4, transformPerspective: 1400 },
        {
          scale: 1,
          rotateX: 0,
          opacity: 1,
          ease: "none",
          scrollTrigger: { trigger: el, start: "top 95%", end: "top 35%", scrub: 1 },
        },
      );
    });

    gsap.utils.toArray<HTMLElement>("[data-parallax-img]").forEach((el) => {
      gsap.fromTo(
        el,
        { yPercent: -7, scale: 1.14 },
        {
          yPercent: 7,
          scale: 1.14,
          ease: "none",
          scrollTrigger: {
            trigger: el.parentElement ?? el,
            start: "top bottom",
            end: "bottom top",
            scrub: 1,
          },
        },
      );
    });
  });

  // Fonts and videos can shift the page after load: measure again then.
  const refresh = () => ScrollTrigger.refresh();
  window.addEventListener("load", refresh);
  document.fonts?.ready.then(refresh).catch(() => {});

  return () => {
    window.removeEventListener("load", refresh);
    mm.revert();
  };
}

/**
 * Scroll-linked motion, driven by GSAP ScrollTrigger and set up from data
 * attributes so the sections stay plain markup:
 *
 * - `data-speed="1.3"`   parallax: above 1 drifts faster than the page,
 *                        below 1 lags behind it.
 * - `data-marquee="1"`   a line of text slides sideways as you scroll
 *                        (-1 for the other way).
 * - `data-count="100"`   a number counts up the first time it shows.
 * - `data-scrub-words`   each word lights up in turn as you read down;
 *                        `data-scrub-group` runs several paragraphs in order.
 * - `data-scrub-zoom`    the block grows into place as it scrolls in.
 * - `data-parallax-img`  the picture inside a frame drifts slower than it.
 *
 * GSAP is fetched once the page is up, so it never holds up the hero.
 * Nothing moves for visitors who ask for reduced motion.
 */
export function ScrollFx() {
  useEffect(() => {
    let timer = 0;
    const onLoad = () => {
      timer = window.setTimeout(() => document.documentElement.classList.add("is-loaded"), 300);
    };
    if (document.readyState === "complete") onLoad();
    else window.addEventListener("load", onLoad, { once: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("load", onLoad);
    };
  }, []);

  useEffect(() => {
    let gone = false;
    let tearDown: (() => void) | undefined;
    void Promise.all([import("gsap"), import("gsap/ScrollTrigger")])
      .then(([{ gsap }, { ScrollTrigger }]) => {
        if (!gone) tearDown = setUp(gsap, ScrollTrigger);
      })
      .catch(() => {});
    return () => {
      gone = true;
      tearDown?.();
    };
  }, []);

  return null;
}
