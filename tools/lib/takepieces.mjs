// A take stays in the page that made it (the lead's B8041, 3c).
// The take of one whole hand is over 100 MB of text. Handed out of the page and in again in one piece, the page
// closed ("page.evaluate: Target page, context or browser has been closed") and `npm run determinism -- --preset
// hand.whole` could not run. Here the page makes the take, keeps its text and loads it from where it is kept; the
// command reads the text in pieces of at most PIECE characters and hashes them itself, so "the same text" is still
// proved on every character, by a hash the page did not make.
import { createHash } from "node:crypto";

/** The most characters handed across in one piece. */
export const PIECE = 4 * 1024 * 1024;

/**
 * Makes a take in the page and keeps its text there. Gives what the page says of it (sha256, ticks, bytes), how many
 * characters it has, how many were read here, and the sha256 of the text as read here, piece by piece.
 */
export const makeTakeInPage = async (page, inputs, piece = PIECE) => {
  const made = await page.evaluate(async (inputs) => {
    const t = await window.vrPoker.makeTake(inputs);
    window.__keptTake = t.text;
    return { sha256: t.sha256, ticks: t.ticks, bytes: t.bytes, characters: t.text.length };
  }, inputs);
  const hash = createHash("sha256");
  let read = 0;
  for (let at = 0; at < made.characters; at += piece) {
    const part = await page.evaluate(([from, to]) => window.__keptTake.slice(from, to), [at, at + piece]);
    hash.update(part, "utf8");
    read += part.length;
  }
  return { ...made, read, textSha256: hash.digest("hex") };
};

/** Loads the take the page kept. */
export const loadKeptTake = (page) => page.evaluate(() => window.vrPoker.loadTake(window.__keptTake));

/** Two takes made by makeTakeInPage are the same text: each read whole, the same length, one hash here and one in the page. */
export const sameTakes = (one, two) =>
  one.characters > 0 && one.read === one.characters && two.read === two.characters && one.characters === two.characters && one.textSha256 === two.textSha256 && one.sha256 === two.sha256;
