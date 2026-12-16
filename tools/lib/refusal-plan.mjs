// A HEADSET SESSION THAT THE BROWSER REFUSES (the lead's B8082, B8086): what the page must then do, as plain
// reckoning with no browser. tools/refusal.mjs gives a page a `navigator.xr` that says a headset is there and
// refuses the session when "Sit down" asks for it, and reads what the page did; tests/tools.refusal.test.ts
// reads this file alone. The stand-in `navigator.xr` is not a headset and not a browser's own refusal: what a
// real headset's browser does when a frame or a visitor refuses it is UNKNOWN.

/** The names a browser gives a refused session (the WebXR Device API): each can be asked for with --error. */
export const REFUSALS = ["NotAllowedError", "SecurityError", "NotSupportedError", "InvalidStateError"];

/**
 * The script run in the page before any of its own: a `navigator.xr` that says "immersive-vr" is supported and
 * rejects every `requestSession` with a DOMException of the given name. What was asked is kept for the read.
 */
export const refusingXr = (name) => `(() => {
  const asked = (window.__xrAsked = []);
  const xr = {
    isSessionSupported: (mode) => Promise.resolve(mode === "immersive-vr"),
    requestSession: (mode, init) => {
      asked.push({ mode, required: (init && init.requiredFeatures) || [], optional: (init && init.optionalFeatures) || [] });
      return Promise.reject(new DOMException("the session was refused (a stand-in for the browser's refusal)", ${JSON.stringify(name)}));
    },
    addEventListener() {},
    removeEventListener() {},
  };
  Object.defineProperty(Navigator.prototype, "xr", { configurable: true, get: () => xr });
})()`;

/**
 * The faults of what the page did, [] is none. `read` is what tools/refusal.mjs read:
 *   asked        the sessions asked for ([{ mode, required, optional }])
 *   seated       whether the player was seated after the press
 *   said         the page's status sentence once seated
 *   links        the links a seated visitor can see ([{ text, href }])
 *   buttons      the buttons a seated visitor can see (their words)
 *   tookGlass    whether a real press of the mouse then took the player's own glass
 *   pageErrors   what the page threw
 * `want` is { sentence, mode }: the game's own sentence (copy.seated.noSession) and the session's mode.
 */
export const faultsOf = (read, want) => {
  const faults = [];
  const asked = read.asked ?? [];
  if (asked.length !== 1) faults.push(`"Sit down" asked for ${asked.length} headset sessions, not 1`);
  else if (asked[0].mode !== want.mode) faults.push(`the session asked for was "${asked[0].mode}", not "${want.mode}"`);
  if (!read.seated) faults.push("the player was not seated after the refusal");
  if (read.said !== want.sentence) faults.push(`the seated page says ${JSON.stringify(read.said)}, not the game's sentence ${JSON.stringify(want.sentence)}`);
  for (const l of read.links ?? []) faults.push(`the seated page shows a link (${JSON.stringify(l.text)} to ${l.href}): the refusal offers no way out that nobody has tried`);
  if (read.tookGlass !== true) faults.push("a real press of the mouse did not take the player's own glass: the night is not played on the page");
  for (const e of read.pageErrors ?? []) faults.push(`the page threw: ${e}`);
  return faults;
};

/** The printed lines of a read. */
export const linesOf = (read, want, faults) => [
  `refusal: the stand-in navigator.xr refused with ${read.error}. Asked for: ${(read.asked ?? []).map((a) => `${a.mode} (required ${a.required.join(", ") || "nothing"}; optional ${a.optional.join(", ") || "nothing"})`).join("; ") || "nothing"}.`,
  `  seated: ${read.seated}. The page says: ${JSON.stringify(read.said)}. The game's sentence: ${JSON.stringify(want.sentence)}.`,
  `  links a seated visitor sees: ${(read.links ?? []).length}; buttons: ${(read.buttons ?? []).map((b) => JSON.stringify(b)).join(", ") || "none"}; the sentence's box covers ${read.coverPercent ?? "?"}% of the picture.`,
  `  a real press on the player's own glass: ${read.tookGlass ? "the hand took it" : "the hand did not take it"}. Page errors: ${(read.pageErrors ?? []).length}.`,
  ...faults.map((f) => `FAIL: ${f}`),
  faults.length ? `refusal: ${faults.length} fault${faults.length === 1 ? "" : "s"}. A real headset's refusal is NOT MEASURED.` : "refusal: MEASURED with a stand-in navigator.xr: the night goes on on the page with mouse hands, and the page says so in the game's one sentence, with no link. A real headset's refusal is NOT MEASURED.",
];
