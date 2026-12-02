// Waiting on a sign the page gives, never on a length of time (AGENTS.md: a wait of a set length is slow on
// a quick day and too short under load). The game's page gives `window.vrPoker` and its promise `ready`, or
// `vrPoker.failed` with the words of what went wrong (src/main.ts); the emulator's test page gives
// `window.emuHarness` and its `ready` (tools/emulator/harness.ts). A page that fails says so through a page
// error, and that ends the wait at once. `mostMs` is only a ceiling for a page that never speaks: reaching it
// is always said as a failure with the seconds waited, never taken for the sign.

/** How often the page is looked at again while no sign is there, in milliseconds. Not a wait for anything: only how fine the look is. */
export const LOOK_EVERY_MS = 100;

/** The most any helper waits for a sign before it says the page never spoke, in milliseconds. */
export const MOST_MS = 600000;

/**
 * What a frame says of the game, by the signs of src/main.ts. Run inside the page. One of:
 *   { state: "none" }                 no game's page here
 *   { state: "starting" }             the game's page is here (its #note box, or vrPoker) and has not said ready
 *   { state: "ready" }                vrPoker.ready has come true
 *   { state: "failed", failed }       the page said it failed, with its words
 */
export const gameSign = () => {
  const v = window.vrPoker;
  if (!v) return { state: document.querySelector("#note") ? "starting" : "none" };
  if (v.failed) return { state: "failed", failed: String(v.failed) };
  // `ready` is asked without waiting on it: an answer now if it has settled, "starting" if it has not.
  return Promise.race([
    Promise.resolve(v.ready).then(() => ({ state: "ready" }), (e) => ({ state: "failed", failed: String(e && e.message ? e.message : e) })),
    new Promise((r) => setTimeout(() => r({ state: "starting" }), 0)),
  ]);
};

/**
 * Which of the states of the frames ends the wait, and why. Pure.
 * `quiet` is true once the page has loaded and no request is under way (for a page the server refused: once it has loaded).
 * Returns null while the wait goes on, else { sign, state, failed? }.
 */
export const verdict = (states, quiet) => {
  const failed = states.find((s) => s.state === "failed");
  if (failed) return { sign: "the game's page said it failed (vrPoker.failed)", state: "failed", failed: failed.failed };
  if (states.some((s) => s.state === "ready")) return { sign: "the game said it is ready (vrPoker.ready)", state: "ready" };
  if (quiet && !states.some((s) => s.state === "starting")) return { sign: "the page has loaded and has nothing more to ask for, and no frame holds the game's page", state: "none" };
  return null;
};

/**
 * Waits until the page that was opened gives one of the signs of `verdict`, looking at every frame.
 * Returns { sign, state, failed?, seconds, timedOut }.
 */
export const waitForGame = async (page, { mostMs = MOST_MS, look = LOOK_EVERY_MS, refused = false } = {}) => {
  const started = process.hrtime.bigint();
  const seconds = () => Number(process.hrtime.bigint() - started) / 1e9;
  let quiet = false;
  // A page the server refused (a wall, a bot check: HTTP 400 and over) may never fall quiet, for it keeps
  // asking. Its sign is its own `load`: it has shown all it was given, and that is not the game.
  // MEASURED Dec 2, 2026, 5:01 AM MT on the live address: HTTP 403, "Just a moment...", never quiet in 120 s.
  page.waitForLoadState(refused ? "load" : "networkidle", { timeout: mostMs }).then(() => (quiet = true), () => {});
  for (;;) {
    const states = await Promise.all(page.frames().map((f) => f.evaluate(gameSign).catch(() => ({ state: "none" }))));
    const v = verdict(states, quiet);
    if (v) return { ...v, seconds: Number(seconds().toFixed(2)), timedOut: false };
    if (seconds() * 1000 >= mostMs) return { sign: `no sign in ${(mostMs / 1000).toFixed(0)} s`, state: states.some((s) => s.state === "starting") ? "starting" : "none", seconds: Number(seconds().toFixed(2)), timedOut: true };
    await new Promise((r) => setTimeout(r, look));
  }
};

/**
 * Waits for a sign of the page's own: `sign` runs in the page and gives something true once it is there.
 * A page error ends the wait at once with the page's words. Returns the seconds it took.
 */
export const waitForSign = async (page, sign, { what = "the page's sign", mostMs = MOST_MS } = {}) => {
  const started = process.hrtime.bigint();
  let fail;
  const broke = new Promise((_, rej) => (fail = (e) => rej(new Error(`The page failed before it gave ${what}: ${String(e && e.message ? e.message : e).split("\n")[0]}`))));
  broke.catch(() => {});
  page.on("pageerror", fail);
  try {
    await Promise.race([
      page.waitForFunction(sign, null, { timeout: mostMs }).catch((e) => {
        throw new Error(/Timeout/.test(e.message) ? `The page did not give ${what} in ${(mostMs / 1000).toFixed(0)} s.` : e.message.split("\n")[0]);
      }),
      broke,
    ]);
  } finally {
    page.off("pageerror", fail);
  }
  return Number((Number(process.hrtime.bigint() - started) / 1e9).toFixed(2));
};
