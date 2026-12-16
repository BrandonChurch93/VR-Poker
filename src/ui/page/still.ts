// B2821 (1): The lobby's first picture is a real frame of the game captured from the same commit
// as the built folder (the three men from the seat, with heads made from Brandon's Tripo files) —
// never the old stand-in drawing.

/** Relative path of the lobby still image written into the built folder by tools/build.mjs. */
export const LOBBY_STILL_FILE = "./lobby-still.png";

/** Relative path of the lobby still metadata written beside the image by tools/build.mjs. */
export const LOBBY_STILL_META = "./lobby-still.json";

export interface LobbyStillMeta {
  commit: string;
  file: string;
  sha256: string;
  tier?: string;
  seed?: number;
  width?: number;
  height?: number;
}

const normCommit = (s: string | undefined | null): string => (s ?? "").trim().toLowerCase();

/**
 * Verifies that the lobby still's recorded commit matches the page's own commit.
 * Fails when the metadata is missing, empty, or built from a different commit.
 */
export const checkLobbyStillCommit = (
  pageCommit: string | undefined | null,
  meta: Partial<LobbyStillMeta> | null | undefined,
): { ok: true } | { ok: false; reason: string } => {
  const page = normCommit(pageCommit);
  const still = normCommit(meta?.commit);
  if (!page) return { ok: false, reason: "page commit is missing" };
  if (!still) return { ok: false, reason: "lobby-still.json commit is missing" };
  const match = page === still || (page.length >= 7 && still.length >= 7 && (page.startsWith(still) || still.startsWith(page)));
  if (!match) return { ok: false, reason: `lobby still commit (${still}) differs from page commit (${page})` };
  return { ok: true };
};

/** Builds the lobby's <img> element pointing at the real built still (no stand-in SVG men). */
export const lobbyStillImg = (alt: string): HTMLImageElement => {
  const opening = document.getElementById("opening-img");
  const img = opening instanceof HTMLImageElement ? opening : document.createElement("img");
  img.id = "still-img";
  if (!img.getAttribute("src")) img.src = LOBBY_STILL_FILE;
  img.alt = alt;
  img.decoding = "async";
  return img;
};
