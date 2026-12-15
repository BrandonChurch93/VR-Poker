// The lines of tools/comfort.mjs: kit/09-QA-GAUNTLET.md, row 21, "Comfort": "Nothing moves the player or the
// horizon; the fireball, the flare and the lamp change the light over at least a few frames", proved by "Frame
// runs of each". Pure: the tool draws the frames and reads the page, these functions say what the numbers mean.
// A line is PASS, FAIL or NOT MEASURED.
const PASS = "PASS";
const FAIL = "FAIL";
const NONE = "NOT MEASURED";
const two = (n) => Math.round(n * 100) / 100;

/**
 * "at least a few frames": the kit gives no number and neither does config/showcase.json. This tool reads "a few"
 * as three, the least number the word can mean, and says so on every line that uses it. A frame here is one tick
 * of the game (clock.tickHz), the shortest step in which the game can change what is drawn.
 */
export const FEW = 3;
/** The light is said to have begun to change past this share of its whole change, and to have changed at this share. */
export const BEGUN = 0.05;
export const DONE = 0.95;
/** A change of the frame's mean brightness under this many of 255 levels is not called a change of the light. */
export const LEAST_CHANGE = 0.25;
/** How far, in pixels each way, the frame before is laid over a frame to find where the picture went. */
export const REACH_PX = 2;
/** A head that is within this of where it began has not been moved (metres; a turn: the same on each of four numbers). */
export const HEAD_WITHIN = 1e-6;

/**
 * The frame runs: what is drawn, on which ticks about the event's own tick, and how the change is read.
 * `load`: the page's address (preset night.first, the gag if one). `event`: which tick of the night the run is
 * counted from. `before`, `after`: ticks drawn before the event and after it. `quiet`: how many frames at each
 * end give the level the light had and the level it came to. `reads`: "to a new level" (the first frames against
 * the last) or "up and back" (the first frames against the brightest or darkest frame, then that against the last).
 */
export const RUNS = [
  { id: "lamp.out", what: "the lamp going out", load: "lamp", event: "lampOut", before: 4, after: 46, quiet: 4, reads: "to a new level" },
  { id: "lamp.on", what: "the lamp coming on", load: "lamp", event: "lampOn", before: 4, after: 28, quiet: 4, reads: "to a new level" },
  { id: "flare.struck", what: "the flare struck", load: "flare", event: "flareSince", before: 4, after: 40, quiet: 4, reads: "to a new level" },
  { id: "flare.dies", what: "the flare burning out", load: "flare", event: "flareUntil", before: 96, after: 12, quiet: 4, reads: "to a new level" },
  { id: "fireball", what: "the fireball", load: "fireball", event: "fireBall", before: 4, after: 52, quiet: 4, reads: "up and back" },
];
/** The three pages. `gag`: the shop's own gag by name (src/shop/gags.ts), played from the night's start. */
export const LOADS = {
  lamp: { gag: null, what: "the lamp's chain pulled twice by the page's own press lamp.chain" },
  flare: { gag: "use.flare.strike", what: "the shop's gag use.flare.strike" },
  fireball: { gag: "use.hairspray.fire", what: "the shop's gag use.hairspray.fire" },
};
/** The ticks of the lamp's two pulls, counted from the night's start: off, then on again. */
export const LAMP_PULLS = [120, 300];

/** The mean brightness of a picture, 0 to 255 (Rec. 709 weights on the 8-bit numbers as they are shown). */
export const lumaOf = ({ width, height, data }) => {
  let sum = 0;
  const n = width * height;
  for (let i = 0; i < n * 3; i += 3) sum += 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2];
  return n ? sum / n : 0;
};

/** How strongly each pixel differs from its right and lower neighbour: the picture's edges, whatever its light. */
export const edgesOf = ({ width, height, data }) => {
  const grey = new Float32Array(width * height);
  for (let i = 0, p = 0; p < width * height; i += 3, p++) grey[p] = 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2];
  const out = new Float32Array(width * height);
  for (let y = 0; y < height - 1; y++) {
    for (let x = 0; x < width - 1; x++) {
      const p = y * width + x;
      out[p] = Math.abs(grey[p + 1] - grey[p]) + Math.abs(grey[p + width] - grey[p]);
    }
  }
  return { width, height, edges: out };
};

/**
 * Where picture `b` lies against picture `a`: the whole-pixel shift (dx, dy), each within `reach`, at which the
 * edges of the two agree best. { dx: 0, dy: 0 } is a picture that did not move. `flat`: neither has an edge to go by.
 */
export const shiftOf = (a, b, reach = REACH_PX) => {
  if (a.width !== b.width || a.height !== b.height) throw new Error("Two frames of one run are not of one size.");
  const { width, height } = a;
  let best = { dx: 0, dy: 0, score: -1 };
  let still = 0;
  for (let dy = -reach; dy <= reach; dy++) {
    for (let dx = -reach; dx <= reach; dx++) {
      let sum = 0;
      for (let y = reach; y < height - reach; y++) {
        const ra = y * width;
        const rb = (y + dy) * width + dx;
        for (let x = reach; x < width - reach; x++) sum += a.edges[ra + x] * b.edges[rb + x];
      }
      if (dx === 0 && dy === 0) still = sum;
      if (sum > best.score) best = { dx, dy, score: sum };
    }
  }
  if (!(best.score > 0)) return { dx: 0, dy: 0, flat: true };
  // The unmoved lay wins a tie: a picture is said to have moved only when a moved lay agrees better.
  if (still >= best.score) return { dx: 0, dy: 0, flat: false };
  return { dx: best.dx, dy: best.dy, flat: false };
};

const median = (list) => {
  const s = [...list].sort((x, y) => x - y);
  return s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2;
};

/**
 * One change of the light in a list of brightnesses, frame by frame, from the level `from` to the level `to`.
 * Gives { seen, amount, steps, startIndex, doneIndex, largestStepShare }: `steps` is how many frame steps lie
 * between the last frame that had not begun to change (within BEGUN of the change) and the first that had
 * changed (DONE of it). One step: the light changed between one frame and the next.
 */
export const changeOf = (lumas, from, to) => {
  const amount = to - from;
  if (!(Math.abs(amount) >= LEAST_CHANGE)) return { seen: false, amount: two(amount), steps: 0, startIndex: null, doneIndex: null, largestStepShare: 0 };
  const share = lumas.map((v) => (v - from) / amount);
  const doneIndex = share.findIndex((s) => s >= DONE);
  if (doneIndex < 0) return { seen: false, amount: two(amount), steps: 0, startIndex: null, doneIndex: null, largestStepShare: 0 };
  let startIndex = -1;
  for (let i = doneIndex - 1; i >= 0; i--) {
    if (share[i] <= BEGUN) {
      startIndex = i;
      break;
    }
  }
  if (startIndex < 0) return { seen: false, amount: two(amount), steps: 0, startIndex: null, doneIndex, largestStepShare: 0, noStart: true };
  let largest = 0;
  for (let i = startIndex + 1; i <= doneIndex; i++) largest = Math.max(largest, share[i] - share[i - 1]);
  return { seen: true, amount: two(amount), steps: doneIndex - startIndex, startIndex, doneIndex, largestStepShare: two(largest) };
};

/**
 * The changes of one run. `lumas`: the mean brightness of each drawn frame, in order. "to a new level": one
 * change, the first `quiet` frames against the last. "up and back": two, the first frames against the frame
 * furthest from them, then that frame against the last frames.
 */
export const changesOf = (run, lumas) => {
  const q = run.quiet;
  if (lumas.length < q * 2 + 2) throw new Error(`The run ${run.id} has ${lumas.length} frames, too few to read.`);
  const first = median(lumas.slice(0, q));
  const last = median(lumas.slice(-q));
  if (run.reads === "to a new level") return [{ part: run.what, from: two(first), to: two(last), ...changeOf(lumas, first, last) }];
  let peak = q;
  for (let i = q; i < lumas.length - q; i++) if (Math.abs(lumas[i] - first) > Math.abs(lumas[peak] - first)) peak = i;
  const up = changeOf(lumas.slice(0, peak + 1), first, lumas[peak]);
  const back = changeOf(lumas.slice(peak), lumas[peak], last);
  const moved = (c) => (c.startIndex === null ? c : { ...c, startIndex: c.startIndex + peak, doneIndex: c.doneIndex + peak });
  return [
    { part: `${run.what} coming`, from: two(first), to: two(lumas[peak]), peakIndex: peak, ...up },
    { part: `${run.what} going`, from: two(lumas[peak]), to: two(last), peakIndex: peak, ...moved(back) },
  ];
};

/** Has the head been moved from where it began: three numbers of place, four of turn. */
export const headMoved = (first, now, within = HEAD_WITHIN) =>
  !first || !now || first.p.some((v, i) => !(Math.abs(v - now.p[i]) <= within)) || first.q.some((v, i) => !(Math.abs(v - now.q[i]) <= within));

/**
 * The tool's lines. `runs`: each run of RUNS as it was drawn: { id, what, frames, ticks: [first, last], changes,
 * shifts: [{ tick, dx, dy }] of the frames that moved, flat: frames with no edge, headMovedTicks, ticksRead }.
 * `loads`: each page: { name, ticksRead, headMovedTicks }. `format`: "WxH". `degreesPerPixel`: one pixel's angle.
 */
export const comfortLines = ({ runs, loads, format, degreesPerPixel }) => {
  const lines = [];
  const ticksRead = loads.reduce((n, l) => n + l.ticksRead, 0);
  const movedTicks = loads.reduce((n, l) => n + l.headMovedTicks, 0);
  const firstMoved = loads.find((l) => l.headMovedTicks > 0);
  lines.push({
    name: "nothing moves the player: the head the game holds, read on every tick of each run's night",
    state: ticksRead > 0 && movedTicks === 0 ? PASS : FAIL,
    words: ticksRead === 0 ? "no tick was read" : movedTicks === 0 ? `the head stayed where the still player's input put it on ${ticksRead.toLocaleString("en-US")} of ${ticksRead.toLocaleString("en-US")} ticks (${loads.map((l) => `${l.name} ${l.ticksRead.toLocaleString("en-US")}`).join(", ")}), to ${HEAD_WITHIN} m` : `the head was not where the still player's input put it on ${movedTicks.toLocaleString("en-US")} of ${ticksRead.toLocaleString("en-US")} ticks, first in the night of ${firstMoved.name} at tick ${firstMoved.firstMovedTick}`,
  });
  const pairs = runs.reduce((n, r) => n + Math.max(0, r.frames - 1), 0);
  const moved = runs.flatMap((r) => r.shifts.map((s) => `${r.id} tick ${s.tick} by ${s.dx}, ${s.dy} px`));
  const flat = runs.reduce((n, r) => n + r.flat, 0);
  lines.push({
    name: "nothing moves the horizon: each drawn frame laid over the frame before, by the edges of the picture",
    state: pairs > 0 && !moved.length && flat === 0 ? PASS : FAIL,
    words: pairs === 0 ? "no two frames were drawn" : moved.length ? `the picture lay moved against the frame before in ${moved.length} of ${pairs.toLocaleString("en-US")} frames: ${moved.slice(0, 4).join("; ")}${moved.length > 4 ? ` and ${moved.length - 4} more` : ""}` : flat ? `${flat} of ${pairs} frames had no edge to go by` : `the picture lay unmoved against the frame before in ${pairs.toLocaleString("en-US")} of ${pairs.toLocaleString("en-US")} frames of ${runs.length} runs, to one pixel of ${format} (${two(degreesPerPixel)} degrees); a move smaller than that is not seen by this`,
  });
  for (const r of runs) {
    for (const c of r.changes) {
      const span = c.seen ? `ticks ${r.ticks[0] + c.startIndex} to ${r.ticks[0] + c.doneIndex}` : "";
      lines.push({
        name: `${c.part} changes the light over at least a few frames (a few read as ${FEW}; a frame is a tick)`,
        state: c.seen && c.steps >= FEW ? PASS : FAIL,
        words: !c.seen
          ? c.noStart
            ? `the frame's mean brightness went from ${c.from} to ${c.to} of 255 but no drawn frame was still at its first level: the run began too late to count`
            : `no change of the light was seen in ${r.frames} frames (ticks ${r.ticks[0]} to ${r.ticks[1]}): the frame's mean brightness went from ${c.from} to ${c.to} of 255, and under ${LEAST_CHANGE} is not called a change`
          : `the frame's mean brightness went from ${c.from} to ${c.to} of 255, from ${BEGUN * 100}% to ${DONE * 100}% of that change in ${c.steps} frame step${c.steps === 1 ? "" : "s"} (${span}); the largest single step carried ${Math.round(c.largestStepShare * 100)}% of it`,
      });
    }
  }
  lines.push({
    name: "nothing moves the player or the horizon in a real headset",
    state: NONE,
    words: "a flat frame of the page's capture is not a headset's two eyes, and nobody in the build has a headset",
  });
  return lines;
};

/** The last line of the tool's output. */
export const lastLine = (lines) => {
  const fail = lines.filter((l) => l.state === FAIL).length;
  const none = lines.filter((l) => l.state === NONE).length;
  if (!fail && !none) return `Comfort: PASS, ${lines.length} lines.`;
  return `Comfort: FAIL, ${fail + none} of ${lines.length} lines not passed: ${fail} FAIL, ${none} NOT MEASURED.`;
};
