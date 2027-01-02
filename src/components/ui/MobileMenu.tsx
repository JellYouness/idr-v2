"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import type { NavLink } from "@/lib/types";
import type { UiText } from "@/lib/ui-text";

/**
 * Phone menu: one button, and a full-screen sheet that drops from the top in
 * two layers. The section names then rise into place one after the other. The
 * sheet has its own button in the same spot, so "Menu" seems to roll to "Close".
 */

const CLOSE_MS = 650; // matches the sheet's way out in globals.css

type MobileMenuProps = { links: NavLink[]; email: string; linkedinHref: string; t: UiText["menu"]; languages: ReactNode };

function ToggleLabel({ t }: { t: UiText["menu"] }) {
  return (
    <>
      <span className="menu-toggle-text">
        <span>{t.menu}</span>
        <span>{t.close}</span>
      </span>
      <svg viewBox="0 0 14 14" className="menu-toggle-icon">
        <path d="M7 0V14M0 7H14" />
      </svg>
    </>
  );
}

export function MobileMenu({ links, email, linkedinHref, t, languages }: MobileMenuProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [mounted, setMounted] = useState(false);
  const [open, setOpen] = useState(false);
  const goTo = useRef<string | null>(null);

  const close = useCallback((href?: string) => {
    goTo.current = href ?? null;
    setOpen(false);
  }, []);

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!mounted || !dialog) return;
    dialog.showModal();
    document.documentElement.style.overflow = "hidden";
    void dialog.offsetHeight; // lay out the closed sheet so it animates from there
    setOpen(true);
    const wide = window.matchMedia("(min-width: 768px)");
    const onWide = () => {
      if (wide.matches) close();
    };
    wide.addEventListener("change", onWide);
    return () => {
      wide.removeEventListener("change", onWide);
      document.documentElement.style.overflow = "";
    };
  }, [mounted, close]);

  // Once the sheet is up again, unmount it and move to the chosen section.
  const wasOpen = useRef(false);
  useEffect(() => {
    if (open) {
      wasOpen.current = true;
      return;
    }
    if (!wasOpen.current) return;
    wasOpen.current = false;
    // Move while the sheet still covers the page, so it lifts off the section.
    document.documentElement.style.overflow = "";
    if (goTo.current?.startsWith("/")) {
      // The sections are on another page: leave with the sheet still down
      window.location.assign(goTo.current);
    } else if (goTo.current) {
      document.querySelector(goTo.current)?.scrollIntoView({ behavior: "instant" });
      history.pushState(null, "", goTo.current);
    }
    const timer = window.setTimeout(() => {
      dialogRef.current?.close();
      setMounted(false);
    }, CLOSE_MS);
    return () => window.clearTimeout(timer);
  }, [open]);

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        aria-expanded={mounted}
        aria-label={t.open}
        className="menu-toggle"
        onClick={() => setMounted(true)}
      >
        <ToggleLabel t={t} />
      </button>

      {mounted ? (
        <dialog
          ref={dialogRef}
          aria-label={t.menu}
          className={`menu-sheet ${open ? "is-open" : ""}`}
          onCancel={(e) => {
            e.preventDefault();
            close();
          }}
        >
          <div aria-hidden className="menu-sheet-layer" />
          <div className="menu-sheet-panel">
            {languages}
            <button type="button" aria-label={t.shut} className="menu-toggle" onClick={() => close()}>
              <ToggleLabel t={t} />
            </button>
            <ul className="menu-sheet-links">
              {links.map(({ href, label }, i) => (
                <li key={href} style={{ "--i": i } as React.CSSProperties}>
                  <a
                    href={href}
                    onClick={(e) => {
                      e.preventDefault();
                      close(href);
                    }}
                  >
                    <span>{label}</span>
                  </a>
                </li>
              ))}
            </ul>
            <div className="menu-sheet-foot">
              <a href={`mailto:${email}`}>{email}</a>
              <a href={linkedinHref} target="_blank" rel="noopener noreferrer">
                LinkedIn
              </a>
            </div>
          </div>
        </dialog>
      ) : null}
    </>
  );
}
