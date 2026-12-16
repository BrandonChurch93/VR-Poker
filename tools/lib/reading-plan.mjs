// The plan of tools/reading.mjs, the reading test (kit/07-QUALITY-BAR.md, R8, Reading): the lens of a frame
// that holds `captions.readingPixelsPerDegree` pixels to a degree, the words of a text, and a reviewer's
// answer read against what the game wrote. Pure.

const RAD = Math.PI / 180;

/** The upright field of view, in degrees, at which the middle of a picture `heightPx` high holds `ppd` pixels to a degree. */
export const lensFovDegrees = (heightPx, ppd) => {
  if (!(heightPx > 0) || !(ppd > 0)) throw new Error("A lens needs a height in pixels and pixels to a degree, both over 0.");
  return (2 * Math.atan(heightPx / (2 * (ppd / RAD)))) / RAD;
};
/** The pixels to a degree in the middle of a picture `heightPx` high drawn with the upright field of view `fovDegrees`. */
export const middlePixelsPerDegree = (heightPx, fovDegrees) => (heightPx / (2 * Math.tan((fovDegrees * RAD) / 2))) * RAD;

/**
 * The words of a text as a reader writes them down: small letters, no marks between words; an apostrophe inside a
 * word and a dollar sign or a percent sign at a number stay. "Rows are parted by a line feed": a row's end parts words.
 */
export const wordsIn = (text) =>
  String(text ?? "")
    .normalize("NFKC")
    .replace(/[\u2018\u2019\u02bc]/g, "'")
    .toLowerCase()
    .replace(/[^a-z0-9$%']+/g, " ")
    .split(" ")
    .map((w) => w.replace(/^'+|'+$/g, ""))
    .filter(Boolean);

/**
 * "A wrong or missing word is a severe fault." The answer's words are laid along the key's words in order (the
 * longest run of words common to both, in order); a word of the key with no partner is missing, a word of the
 * answer with no partner is wrong. A word put for another counts once as each.
 */
export const readBack = (key, answer) => {
  const k = wordsIn(key);
  const a = wordsIn(answer);
  const t = Array.from({ length: k.length + 1 }, () => new Uint16Array(a.length + 1));
  for (let i = k.length - 1; i >= 0; i--) for (let j = a.length - 1; j >= 0; j--) t[i][j] = k[i] === a[j] ? t[i + 1][j + 1] + 1 : Math.max(t[i + 1][j], t[i][j + 1]);
  const missing = [];
  const wrong = [];
  let i = 0;
  let j = 0;
  while (i < k.length && j < a.length) {
    if (k[i] === a[j]) { i++; j++; }
    else if (t[i + 1][j] >= t[i][j + 1]) missing.push(k[i++]);
    else wrong.push(a[j++]);
  }
  while (i < k.length) missing.push(k[i++]);
  while (j < a.length) wrong.push(a[j++]);
  return { keyWords: k.length, readWords: a.length, right: k.length - missing.length, missing, wrong };
};

/**
 * What the help card says, top to bottom, from the game's own copy (src/copy.ts, copy.world.help) in the order
 * its drawer lays it out (src/ui/cards.ts, helpCard: the title, "Set my seat again" at the top, the moves, the
 * hint, "Leave the table" at the bottom).
 */
export const helpKey = (help) => [help.title, help.setSeat, ...help.lines, help.holdHint, help.leave].join("\n");

/** A vector turned by a quaternion [x, y, z, w], as src/ui/words3d.ts turns one. */
export const turnByQ = (v, q) => {
  const [qx, qy, qz, qw] = q;
  const tx = 2 * (qy * v[2] - qz * v[1]);
  const ty = 2 * (qz * v[0] - qx * v[2]);
  const tz = 2 * (qx * v[1] - qy * v[0]);
  return [v[0] + qw * tx + (qy * tz - qz * ty), v[1] + qw * ty + (qz * tx - qx * tz), v[2] + qw * tz + (qx * ty - qy * tx)];
};
/**
 * The middle of the open help card in the room: `onWrist` is src/ui/help.ts helpOnWrist (the middle of the card's
 * lower edge and its up, in the left wrist's own frame, and its height), `wrist` the left wrist's place and turn.
 */
export const helpMiddle = (onWrist, wrist) => {
  const local = [0, 1, 2].map((i) => onWrist.foot[i] + (onWrist.up[i] * onWrist.heightM) / 2);
  const turned = turnByQ(local, wrist.q);
  return [0, 1, 2].map((i) => wrist.p[i] + turned[i]);
};

/**
 * The tick on which a still with no caption over it is drawn, as the shop's own capture picks it
 * (pipeline/look/bench/shop_tools/capture.mjs, waitOut): the first stretch of ticks from `from` to `to`, `quiet`
 * ticks long or longer, on which no caption hangs in the ui slices of a take ([tick, slice] rows in tick order);
 * the still is drawn at the stretch's middle, `lead` ticks in at most, so that a caption on its way out has gone.
 * -1 if the take has no such stretch.
 */
export const quietTick = (uiSlices, from, to, quiet, lead = quiet * 2) => {
  const hung = (t) => {
    let last = uiSlices[0]?.[1] ?? {};
    for (const [at, slice] of uiSlices) {
      if (at > t) break;
      last = slice;
    }
    return (last.captions ?? []).length;
  };
  let start = -1;
  for (let t = from; t <= to + 1; t++) {
    const free = t <= to && !hung(t);
    if (free && start < 0) start = t;
    if (!free && start >= 0) {
      const end = t - 1;
      if (end - start >= quiet) return start + Math.min(Math.floor((end - start) / 2), lead);
      start = -1;
    }
  }
  return -1;
};

/**
 * The line of one frame. `whole`: the key holds every word the frame shows, so a word read that is not in the key
 * is a wrong word; where the key is a part of the frame's words only, such words are printed as a measure.
 * `fresh`: the reader is a fresh reviewer. A machine's reading is a measure and passes nothing.
 */
export const readingLine = (frame, answer, { fresh = false, reader = "a machine reader" } = {}) => {
  const head = `frame ${frame.n}, ${frame.what}`;
  if (answer === null || answer === undefined) return { verdict: "NOT MEASURED", line: `NOT MEASURED  ${head}: nobody has written down what it says` };
  const r = readBack(frame.key, answer);
  const wrong = frame.whole ? r.wrong : [];
  const faults = r.missing.length + wrong.length;
  const detail = `${r.right} of ${r.keyWords} words read right${r.missing.length ? `; missing: ${r.missing.join(" ")}` : ""}${wrong.length ? `; wrong: ${wrong.join(" ")}` : ""}${!frame.whole && r.wrong.length ? `; read and not in the key, which holds a part of this frame's words only (a measure): ${r.wrong.join(" ")}` : ""}`;
  if (!fresh) return { verdict: "NOT MEASURED", faults, line: `NOT MEASURED  ${head}: ${reader}, not a fresh reviewer, so a measure only: ${detail}` };
  return { verdict: faults ? "FAIL" : "PASS", faults, line: `${faults ? "FAIL" : "PASS"}  ${head}: read by ${reader}: ${detail}` };
};
