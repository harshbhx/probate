// The words on the error pages. Fly answers 404 for a deleted Sprite, and that answer is the death
// certificate, so an unknown address gets one too. Kept apart from the component so it can be tested.

export const SITE_URL = "https://probate.dualmindlab.tech";

export interface Certificate {
  title: string;
  line: string;
  requested: string;
  cause: string;
  certifiedBy: string;
  footnote: string;
}

/** A path as it is shown on the certificate: always starts with a slash, never longer than `max` characters. */
export function shownPath(path: string, max = 120): string {
  const p = (path || "/").trim() || "/";
  const withSlash = p.startsWith("/") ? p : `/${p}`;
  return withSlash.length > max ? `${withSlash.slice(0, max - 1)}…` : withSlash;
}

/** Why nothing lives here: a generation number that never lived, or a route that does not exist. */
export function causeOfDeath(path: string): string {
  return /^\/(trial|gen|generation)\/[^/]+\/?$/.test(path) ? "no such generation" : "no such route";
}

export function certificate(path: string): Certificate {
  return {
    title: "Page not found",
    line: "This page has passed away.",
    requested: shownPath(path),
    cause: causeOfDeath(path),
    certifiedBy: "HTTP 404",
    footnote: "Fly answers 404 for the dead. So do we.",
  };
}
