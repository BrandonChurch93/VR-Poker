// THE GAME AS ITS OWN PAGE (the lead's asks of Dec 16, 2026; kit/05-ARCHITECTURE.md, Hosting and the live address:
// "A headset can start the game only from a page that is allowed the browser feature named in `host.xrCheck`").
// A site that shows the game inside a frame decides whether that frame is allowed the feature; where it is
// not, the browser refuses the game's question and no headset session can start from there. What the page does
// then, by where it is served from:
//   - on a host that serves the game only inside its own frame (a private preview: PRIVATE_HOSTS), one plain
//     sentence, that the headset cannot enter inside this page. No link and no address: the address would
//     lead to a page that is not served, and it is not ours to hand out;
//   - on any other http or https address, a small link to this document's own address, opened as a page of
//     its own by the visitor's own press. The address is the document's scheme, host and path only: what
//     follows a "?" or a "#" is never passed along, since a key or a grant may sit there.
// Nothing here guesses an address, and nothing here moves the visitor without a press.
//
// Plain objects in, plain answers out: tests/ui.ownpage.test.ts runs all of it with no browser.

/** The browser feature a headset session needs. The same word as config host.xrCheck (the test holds them equal). */
export const HEADSET_FEATURE = "xr-spatial-tracking";

/**
 * Hosts known to serve the game only inside their own site's frame. MEASURED Dec 16, 2026, 12:08 AM MT: the
 * build chat's preview host (preview--p--….pplx.app) answers its own address 401 as a top page and 403 to
 * another site. Every host under pplx.app is held to be one: a sentence too few costs less than a dead page.
 */
export const PRIVATE_HOSTS: readonly RegExp[] = [/(^|\.)pplx\.app$/i];

export interface FrameRead {
  /** True when this document is not the top page. */
  framed: boolean;
  /** Whether the feature is allowed in this document; null where the browser has no way to say. */
  allowed: boolean | null;
}
interface PolicyLike {
  allowsFeature?(feature: string): boolean;
}
interface DocumentLike {
  featurePolicy?: PolicyLike | null;
  permissionsPolicy?: PolicyLike | null;
}
export interface WindowLike {
  top?: unknown;
  document?: unknown;
}

/** Where this document stands. Never throws: a browser that will not say is `allowed: null`. */
export const readFrame = (win: WindowLike, feature: string = HEADSET_FEATURE): FrameRead => {
  let framed = false;
  try {
    framed = win.top !== undefined && win.top !== null && win.top !== win;
  } catch {
    framed = true;
  }
  let allowed: boolean | null = null;
  try {
    const doc = win.document as DocumentLike | null | undefined;
    const policy = doc?.featurePolicy ?? doc?.permissionsPolicy;
    if (policy && typeof policy.allowsFeature === "function") allowed = policy.allowsFeature(feature) === true;
  } catch {
    allowed = null;
  }
  return { framed, allowed };
};

/**
 * This document's own address with nothing after the path: scheme, host and path. Null when the address is
 * not an http or https one (a frame written in place has no address to open).
 */
export const bareAddress = (href: string): string | null => {
  try {
    const u = new URL(href);
    if (u.protocol !== "http:" && u.protocol !== "https:") return null;
    return `${u.protocol}//${u.host}${u.pathname}`;
  } catch {
    return null;
  }
};

export type OwnPage =
  /** The top page, a frame that is allowed the feature, or a browser that does not say: the page as it was. */
  | { kind: "none" }
  /** Inside a frame without the feature, on a host that serves nothing as a top page: the sentence only. */
  | { kind: "unavailable" }
  /** Inside a frame without the feature, elsewhere: the link to `address`. */
  | { kind: "link"; address: string };

/** What the page offers. The link only where the browser itself says the frame is not allowed the feature. */
export const ownPageOf = (read: FrameRead, href: string, privateHosts: readonly RegExp[] = PRIVATE_HOSTS): OwnPage => {
  if (!read.framed || read.allowed !== false) return { kind: "none" };
  const address = bareAddress(href);
  if (!address) return { kind: "unavailable" };
  const host = new URL(address).hostname;
  if (privateHosts.some((h) => h.test(host))) return { kind: "unavailable" };
  return { kind: "link", address };
};

export interface OpenerLike {
  open(address: string, target: string): unknown;
}
/**
 * Opens `address` in a new tab. Called from the visitor's press and nowhere else. True when the browser gave
 * a window; false when it gave none (pop-ups blocked, a frame that may open nothing) or threw. This page is
 * never moved.
 */
export const openOwnPage = (win: OpenerLike, address: string): boolean => {
  try {
    const opened = win.open(address, "_blank") as { opener?: unknown } | null | undefined;
    if (!opened) return false;
    try {
      opened.opener = null;
    } catch {
      // The new page is another site's by now: it holds no way back here anyway.
    }
    return true;
  } catch {
    return false;
  }
};
