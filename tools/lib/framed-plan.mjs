// The game inside another site's frame: the frames it is put in, and what the reads say (tools/framed.mjs). Pure.

/**
 * The frame the live address held the game in, as its HTML was read on Dec 16, 2026, 12:02 AM MT
 * (https://www.perplexity.ai/computer/a/vr-poker-EgE6xjsnSy.4aYr7ZJo5vg: one frame titled "Embedded App", its
 * source on another host, under pplx.app). It carried a sandbox list and no `allow` attribute at all.
 */
export const LIVE_FRAME = Object.freeze({
  sandbox: "allow-scripts allow-popups allow-popups-to-escape-sandbox allow-forms allow-downloads allow-same-origin",
  allow: null,
  referrerpolicy: "no-referrer",
});
/** The same frame with nothing that lets it open a tab: a browser or a site that opens nothing. */
export const NO_POPUP_SANDBOX = "allow-scripts allow-forms allow-downloads allow-same-origin";
/** A host name of the private preview's kind, pointed at this machine by the tool's own browser. */
export const PRIVATE_TEST_HOST = "preview--p--framedtest.pplx.app";
/** What the frame's address carries after its path in the link's cases: none of it may be passed along. */
export const SECRET_TAIL = "?grant=NOT-TO-BE-PASSED&seed=7#token=NOT-TO-BE-PASSED";
/** A name a headset's browser sends (src/ui/tuning.ts, page.headsetBrowsers). No headset is behind it here. */
export const HEADSET_AGENT = "Mozilla/5.0 (X11; Linux x86_64; Quest 3) AppleWebKit/537.36 (KHTML, like Gecko) OculusBrowser/36.0 Chrome/130.0.0.0 VR Safari/537.36";

const attr = (name, value) => (value === null || value === undefined ? "" : ` ${name}="${String(value).replace(/"/g, "&quot;")}"`);

/** The frame's tag: the attributes of `frame`, the game's address as its source. */
export const frameTag = (src, frame = LIVE_FRAME) =>
  `<iframe id="game" src="${String(src).replace(/&/g, "&amp;").replace(/"/g, "&quot;")}"${attr("sandbox", frame.sandbox)}${attr("allow", frame.allow)}${attr("referrerpolicy", frame.referrerpolicy)} title="Embedded App" width="100%" height="100%" style="border:0;display:block"></iframe>`;

/** The page of the other site: nothing but the frame. */
export const hostPage = (src, frame = LIVE_FRAME) =>
  `<!doctype html><html><head><meta charset="utf-8"><title>another site</title><style>html,body{margin:0;height:100%;overflow:hidden}</style></head><body>${frameTag(src, frame)}</body></html>`;

/**
 * The cases, in the order they are run. `host` is where the game is served from ("open": an address anybody
 * may open; "private": a host of the private preview's kind), `frame` the frame it sits in (null: its own
 * page), `agent` "desk" or "headset", and `want` what the page must offer there (src/ui/page/ownpage.ts).
 */
export const casesOf = (feature) => [
  { id: "own", words: "its own page, a desk browser with no headset", host: "open", frame: null, agent: "desk", want: "none" },
  { id: "allowed", words: `a frame with allow="${feature}", a desk browser`, host: "open", frame: { ...LIVE_FRAME, allow: feature }, agent: "desk", want: "none" },
  { id: "link", words: "a frame as the live address's (no allow), on an open host, a desk browser", host: "open", frame: LIVE_FRAME, agent: "desk", want: "link", press: true, sit: true },
  { id: "link-nothing-opens", words: "the same, in a frame that may open no tab", host: "open", frame: { ...LIVE_FRAME, sandbox: NO_POPUP_SANDBOX }, agent: "desk", want: "link", press: true },
  { id: "link-headset", words: "a frame as the live address's, on an open host, a headset browser's name", host: "open", frame: LIVE_FRAME, agent: "headset", want: "link" },
  { id: "private", words: "a frame as the live address's, on a host of the private preview's kind, a desk browser", host: "private", frame: LIVE_FRAME, agent: "desk", want: "unavailable" },
  { id: "private-headset", words: "the same, a headset browser's name", host: "private", frame: LIVE_FRAME, agent: "headset", want: "unavailable" },
];

/**
 * The faults of one case's read against the page's words. `r` is what tools/framed.mjs read in the game's own
 * document: { top, feature, kind, link: {href}|null, addressShown, say, how, helpShown, pictureHeight } and, after
 * a press on the link, r.pressed: { opened, popup: {href, top, feature, game}|null, say, address, helpShown };
 * after sitting down, r.seated: { helpShown, panelShown, linkShown }. `copy` holds the page's sentences.
 */
export const faultsOf = (c, r, copy, own = null) => {
  const f = [];
  if (!r) return ["no read"];
  if (c.frame === null && !r.top) f.push("the game was not the top page");
  if (c.frame !== null && r.top) f.push("the game was not in a frame");
  if ((r.kind ?? "none") !== c.want) f.push(`the page offered "${r.kind ?? "none"}", not "${c.want}"`);
  const tail = /NOT-TO-BE-PASSED|[?#]/;
  if (c.want === "link") {
    if (!r.link) f.push("no link in the page");
    else if (tail.test(r.link.href)) f.push(`the link carries what follows the path: ${r.link.href}`);
    if (r.helpShown) f.push("the words under the link were shown before any press");
    if (c.agent === "headset" && r.say !== copy.page.ownPageHeadset) f.push(`a headset's browser was told "${r.say}"`);
    if (c.agent === "desk" && r.say !== "") f.push(`a desk browser was told "${r.say}" before any press`);
    if (r.how !== copy.howTo.headsetFramed) f.push("How to play does not hold the link's directions");
  } else {
    if (r.link) f.push("a link is in the page");
    if (r.addressShown) f.push("an address is shown");
  }
  if (c.want === "unavailable") {
    if (c.agent === "headset" && r.say !== copy.page.headsetNotHere) f.push(`a headset's browser was told "${r.say}"`);
    if (c.agent === "desk" && r.say !== "") f.push(`a desk browser was told "${r.say}"`);
    if (r.how !== copy.howTo.headsetNotHere) f.push("How to play does not hold the sentence");
    if (r.textHoldsHost) f.push("the page's words hold the host's name");
  }
  if (c.want === "none") {
    if (r.say !== "") f.push(`the page said "${r.say}"`);
    if (r.how) f.push("How to play holds a line about a frame");
  }
  if (own && typeof own.pictureHeight === "number" && r.pictureHeight !== own.pictureHeight && !(c.agent === "headset" && c.want !== "none")) f.push(`the picture is ${r.pictureHeight} px high, ${own.pictureHeight} on its own page`);
  if (c.press) {
    const p = r.pressed;
    if (!p) f.push("the link was not pressed");
    else if (c.id === "link-nothing-opens") {
      if (p.opened || p.popup) f.push("a tab opened where none may");
      if (p.say !== copy.page.ownPageFailed) f.push(`after a press that opened nothing the page said "${p.say}"`);
      if (!p.helpShown || !p.address || tail.test(p.address)) f.push(`the address to copy was "${p.address}"`);
      if (p.framePathAfter !== p.framePathBefore) f.push("the frame itself was moved");
    } else {
      if (!p.popup) f.push("no tab opened");
      else {
        if (!p.popup.top) f.push("the new tab's game is not the top page");
        if (p.popup.feature !== "allowed") f.push(`the feature is ${p.popup.feature} in the new tab`);
        if (!p.popup.game) f.push("the new tab holds no game");
        if (tail.test(p.popup.href)) f.push(`the new tab's address carries what follows the path: ${p.popup.href}`);
        if (p.popup.kind && p.popup.kind !== "none") f.push("the new tab offers the link again");
      }
      if (p.say !== copy.page.ownPageOpened) f.push(`after the press the page said "${p.say}"`);
      if (!p.helpShown || !p.address || tail.test(p.address)) f.push(`the address to copy was "${p.address}"`);
      if (p.framePathAfter !== p.framePathBefore) f.push("the frame itself was moved");
    }
  }
  if (c.sit) {
    const s = r.seated;
    if (!s) f.push("the visitor was not seated in the frame");
    else {
      if (s.helpShown) f.push("the words under the link stay over a seated visitor");
      if (s.linkShown) f.push("the link stays for a seated visitor");
      if (s.panelShown) f.push("the panel stays under a seated visitor's picture");
    }
  }
  return f;
};

/** One line a case. No line says PASS: OK is this page's behaviour in a desk browser, never a headset's. */
export const linesOf = (cases, reads, faults, feature) => {
  const out = [];
  for (const c of cases) {
    const r = reads[c.id];
    const f = faults[c.id] ?? ["no read"];
    if (!r) {
      out.push(`NOT MEASURED  ${c.id}: ${c.words}: no read`);
      continue;
    }
    const p = r.pressed;
    const more = p ? `; a press on the link: ${p.popup ? `a new tab, the game ${p.popup.top ? "the top page" : "in a frame"} there, ${feature} ${p.popup.feature}, address ${p.popup.href}` : "nothing opened"}; the page then said "${p.say}"` : "";
    const sat = r.seated ? `; seated in the frame: the link ${r.seated.linkShown ? "stays" : "gone"}, the panel ${r.seated.panelShown ? "stays" : "gone"}` : "";
    out.push(`${f.length ? "FAULT" : "OK"}  ${c.id}: ${c.words}: ${feature} ${r.feature}; the page offers ${r.kind ?? "none"}${r.link ? ` (${r.link.href})` : ""}; says "${r.say}"${more}${sat}${f.length ? `. FAULTS: ${f.join("; ")}` : ""}`);
  }
  out.push("UNKNOWN  the live address itself: its frame's attributes and its host's answers are read by hand (curl), not by this tool; what it serves on another day is not known");
  out.push("NOT MEASURED  a real headset's browser, at any address: no headset is held by the build");
  return out;
};

/** The exit code: 0 when every case was read and has no fault, 1 otherwise. */
export const codeOf = (cases, reads, faults) => (cases.every((c) => reads[c.id] && (faults[c.id] ?? ["x"]).length === 0) ? 0 : 1);
