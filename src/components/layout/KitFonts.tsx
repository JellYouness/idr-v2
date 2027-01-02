"use client";

import { useEffect } from "react";

/**
 * Registers the page with Adobe Fonts once it has loaded. The stylesheet names
 * the fonts "futura-pt": globals.css already has them as "futura-pt-first", so
 * these are only used if those addresses ever stop working.
 */
export function KitFonts({ href }: { href: string }) {
  useEffect(() => {
    const add = () => {
      if (document.querySelector(`link[href="${href}"]`)) return;
      const link = Object.assign(document.createElement("link"), { rel: "stylesheet", href });
      document.head.append(link);
    };
    if (document.readyState === "complete") {
      add();
      return;
    }
    window.addEventListener("load", add, { once: true });
    return () => window.removeEventListener("load", add);
  }, [href]);

  return null;
}
