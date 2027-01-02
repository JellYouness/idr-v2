let named: HTMLElement | null = null;

/**
 * To call on the way to a project's page. In browsers that can animate from one page to the
 * next, the clicked clip grows into the picture at the top of the page (both
 * carry the same name, see `.project-hero` in globals.css).
 */
export function markProjectClip(clip: HTMLElement | null) {
  named?.style.removeProperty("view-transition-name");
  named = clip;
  clip?.style.setProperty("view-transition-name", "project");
}
