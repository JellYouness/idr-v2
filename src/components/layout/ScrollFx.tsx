"use client";

import { useEffect } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/**
 * Scroll-linked motion, driven by GSAP ScrollTrigger and set up from data
 * attributes so the sections stay plain markup:
 *
 * - `data-speed="1.3"`   parallax: above 1 drifts faster than the page,
 *                        below 1 lags behind it.
 * - `data-marquee="1"`   a line of text slides sideways as you scroll
 *                        (-1 for the other way).
 * - `data-count="100"`   a number counts up the first time it shows.
 * - `data-scrub-words`   each word lights up in turn as you read down.
 * - `data-scrub-zoom`    the block grows into place as it scrolls in.
 * - `data-timeline`     clips are laid in one by one, a playhead sweeps.
 * - `data-parallax-img`  the picture inside a frame drifts slower than it.
 *
 * Nothing moves for visitors who ask for reduced motion.
 */
export function ScrollFx() {
  useEffect(() => {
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

      gsap.utils.toArray<HTMLElement>("[data-scrub-words]").forEach((el) => {
        const words = el.querySelectorAll("[data-word]");
        gsap.fromTo(
          words,
          { opacity: 0.16 },
          {
            opacity: 1,
            ease: "none",
            stagger: 0.1,
            scrollTrigger: { trigger: el, start: "top 82%", end: "bottom 52%", scrub: 1 },
          },
        );
      });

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

      gsap.utils.toArray<HTMLElement>("[data-timeline]").forEach((el) => {
        const clips = el.querySelectorAll("[data-clip]");
        const tl = gsap.timeline({
          scrollTrigger: { trigger: el, start: "top 95%", end: "bottom 45%", scrub: 1.2 },
        });
        tl.fromTo(
          clips,
          { clipPath: "inset(0% 100% 0% 0% round 999px)", x: 40 },
          {
            clipPath: "inset(0% 0% 0% 0% round 999px)",
            x: 0,
            ease: "power2.out",
            stagger: 0.08,
            duration: 0.5,
          },
          0,
        ).fromTo(
          el.querySelector("[data-playhead]"),
          { left: "0%" },
          { left: "100%", ease: "none", duration: tl.duration() || 1.5 },
          0,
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
  }, []);

  return null;
}
