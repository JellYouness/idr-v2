let named: HTMLElement | null = null;

/**
 * Go to a project's page. In browsers that can animate from one page to the
 * next, the clicked clip grows into the picture at the top of the page (both
 * carry the same name, see `.project-hero` in globals.css).
 */
export function markProjectClip(clip: HTMLElement | null) {
  named?.style.removeProperty("view-transition-name");
  named = clip;
  clip?.style.setProperty("view-transition-name", "project");
}

export function openProject(slug: string, clip: HTMLElement | null) {
  markProjectClip(clip);
  window.location.assign(`/work/${slug}`);
}
