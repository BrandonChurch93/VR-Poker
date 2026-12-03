import { checkBasics, checkOne, soundingParts, PIECE_MIN_SECONDS } from "../../../tools/lib/audiochecks.mjs";

// One event a call (Decision B19; kit/addenda/007, sections 3.3, 3.4 and 3.6, the manager's calls M14 and M15).
// A `perf` row keeps several pieces. The service does not follow a request for several events with silence
// between them (MEASURED Dec 2, 2026: 2 of 7 such remakes passed), so each piece is its own call that asks for
// ONE event. Pure functions: the row in; the words, the seconds, the kind of event and the measures out.
// sound/sounds.json is not edited: the words sent are made here from the row's own and written in its record.

/** The six rows that failed twice as whole takes and may each be bought once more (kit/addenda/007, section 3.4). */
export const THIRD_BUY_ROWS = ["cards.deal", "cards.toss", "cards.flip", "cards.pickup", "money.push", "cards.slide"];
/** All third buys together stay at or under this many credits (kit/addenda/007, section 3.4). */
export const THIRD_BUY_CAP = 500;
/**
 * A third buy is made only after road (a) (a second cut at no cost) was tried and the cause is in the row's record.
 * The buyer adds a row here when that is done, with where the cause is written.
 */
export const THIRD_BUY_READY = {
  "cards.deal": "audio/records/cards.deal.md, \"Cut again at no cost before the third buy\" (Dec 2, 2026, 2:22 AM MT): the cut at shorter silences does not mend the row at the kit's numbers; the cause is the shape of the take",
  "cards.toss": "audio/records/cards.toss.md, \"Cut again at no cost before the third buy\" (Dec 2, 2026, 2:22 AM MT): the cut at shorter silences does not mend the row at the kit's numbers; the cause is the shape of the take",
  "cards.flip": "audio/records/cards.flip.md, \"Cut again at no cost before the third buy\" (Dec 2, 2026, 2:22 AM MT): the cut at shorter silences does not mend the row at the kit's numbers; the cause is the shape of the take",
  "cards.pickup": "audio/records/cards.pickup.md, \"Cut again at no cost before the third buy\" (Dec 2, 2026, 2:22 AM MT): the cut at shorter silences does not mend the row at the kit's numbers; the cause is the shape of the take",
  "money.push": "audio/records/money.push.md, \"Cut again at no cost before the third buy\" (Dec 2, 2026, 2:22 AM MT): the cut at shorter silences does not mend the row at the kit's numbers; the cause is the shape of the take",
  "cards.slide": "audio/records/cards.slide.md, \"Cut again at no cost before the third buy\" (Dec 2, 2026, 2:22 AM MT): the cut at shorter silences does not mend the row at the kit's numbers; the cause is the shape of the take",
};

/**
 * What one event of a row is, read from its `sounds_like` row by row (kit/addenda/007, section 3.6):
 * - "one sound": the event is one sound. A call that holds more than one stretch keeps its loudest whole stretch.
 * - "several sounds": the event is made of more than one sound (a rattle then a click, a knock then a roll, a
 *   double knock, a jingle). Nothing is cut at a silence inside the call: head and tail are trimmed, and the call
 *   is checked as a `one` take.
 * - "two events": `sounds_like` names two different events; each has its own words and at least one piece.
 * The manager's reading (M15) named 23 rows of several sounds; the buyer's reading adds those under BUYERS.
 */
const MANAGERS = ["cards.toss", "cards.pickup", "money.jacket", "table.knock", "keys.drop", "card.ranking", "pour.end", "bottle.down", "glass.bounce", "lighter.strike", "cigar.ash", "peanut.leather", "peanut.plop", "dice.roll", "lamp.chain", "drop.metal_floor", "drop.wall", "drop.can_floor", "hit.head_pat", "menu.pick", "shop.slide", "darts.bounce", "neon.flicker"];
export const BUYERS = {
  "money.handle": "flicked and riffled: a run of small paper sounds",
  "keys.handle": "keys jingling: several clinks",
  "dice.shake": "dice rattling: several clicks",
  "beads.click": "strands swinging against each other: several clicks",
  "peanut.bowl": "fingers stirring: several rustles",
  "hit.pat": "patting: more than one pat, as hit.head_pat",
  "hair.ruffle": "a crackly rustle: many small sounds",
  "camera.print": "flapped: several flaps",
  "spray.burst": "spraying in short bursts: more than one burst",
  "spray.shake": "shaken: several slaps of liquid",
  "ext.pin": "a scrape and a click",
  "tonic.open": "a cap unscrewed: several turns",
  "cigar.draw": "crackling: many small sounds that may fall under the silence line between them",
  "chair.creak": "a slow creak may break into parts",
  "cloth.leather": "soft creaks: more than one",
  "cloth.wool": "a soft brushing that may break into parts",
  "cloth.satin": "a swish that may break into parts",
  // Rows of kind `one` (Decision B22, road i: a row's own hole number is only for an event of more than one sound).
  "dice.floor": "a die bouncing, then rolling off into a corner: the bounces and then the roll's end",
  "beer.cap": "a short hiss and then the cap tinking down: two sounds with air between them",
  // The manager's call M44 (Dec 2, 2026, 8:55 AM MT): "crackers.string is a row whose sounds_like names an event of
  // more than one sound: the string, then its last straggler." "The same reading for every such row: tape.load's
  // 'the door pressed shut' is its last step, not a tick." No word of a row and no check is changed by this.
  "crackers.string": "the string of cracks, then its last straggler (the manager's call M44)",
  "tape.load": "the door opened, the cassette dropped in, the door pressed shut: its last step is a sound of its own (the manager's call M44)",
  // The manager's call M47 (Dec 2, 2026, 9:28 AM MT): "six more one rows of the shop name, in their own sounds_like,
  // sounds that come apart in time". "For these six, as for the two: the take is not cut inside; a sound the row's
  // words name is not a stray tick and is not trimmed away with the tail". No word of a row, no check and no number
  // of the config is changed by this, and no call or cost: these rows are of kind `one`, bought as whole takes.
  "coins.scatter": "the quarters scattering, then \"a few spinning to rest\" (the manager's call M47)",
  "camera.shot": "\"shutter clack, flash pop, then the motor pushing the print out\" (the manager's call M47)",
  "flare.strike": "\"scratched on its cap, then catching with a spitting rush\" (the manager's call M47)",
  "tonic.splash": "\"in three or four splashes\" (the manager's call M47)",
  "tonic.grow": "\"a soft fizzing on the scalp, then the dry rustle of thick hair\" (the manager's call M47)",
  "rocket.launch": "\"fuse, a thin rising whistle, a sharp pop\" (the manager's call M47)",
};
/**
 * The `one` rows whose own `sounds_like` names sounds that come apart in time (the manager's calls M44 and M47),
 * each with the call that names it. For these, and only these, a sound after a hole may be one the words name: it
 * is not a stray tick, and no take of them ships with it trimmed away (pipeline/sound/lib/shape.mjs, `oneRoads`).
 * Not here, by M47: coins.break and rocket.skitter ("a late single coin or a late pop is not named by their
 * sounds_like, so the trim may take it"), ext.start, clip.on and clip.off (their two sounds touch), clip.cut (a
 * loop). dice.floor and beer.cap were bought before these calls and are not opened again by them.
 */
export const NAMED_APART = { "crackers.string": "M44", "tape.load": "M44", "coins.scatter": "M47", "camera.shot": "M47", "flare.strike": "M47", "tonic.splash": "M47", "tonic.grow": "M47", "rocket.launch": "M47" };
const TWO = {
  "peanut.land": [
    { event: "a peanut landing on felt", pieces: 2, words: "A single unshelled peanut dropped onto a felt table, one tiny soft tap." },
    { event: "a peanut skittering across a wood floor", pieces: 1, words: "A single unshelled peanut skittering a short way across a wooden floor and stopping." },
  ],
  "coins.single": [
    { event: "one quarter landing on felt", pieces: 2, words: "A single quarter coin dropped onto a felt table, one soft dull tap." },
    { event: "one quarter ringing on wood", pieces: 1, words: "A single quarter coin dropped onto a wooden table and ringing briefly." },
  ],
  "beer.down": [
    { event: "a glass beer bottle set down on wood", pieces: 2, words: "A glass beer bottle set down on a wooden surface." },
    { event: "a glass beer bottle set down on felt", pieces: 1, words: "A glass beer bottle set down on a felt table, soft low thud." },
  ],
};
export const eventKind = (row) => {
  if (TWO[row.id]) return { kind: "two events", why: `\`sounds_like\` names two different events: ${TWO[row.id].map((e) => e.event).join("; ")}`, by: "the manager (M15)" };
  if (MANAGERS.includes(row.id)) return { kind: "several sounds", why: "one event is more than one sound", by: "the manager's reading (M15), the buyer's too" };
  if (BUYERS[row.id]) return { kind: "several sounds", why: BUYERS[row.id], by: "the buyer's reading (it differs from the manager's list, which does not name the row)" };
  return { kind: "one sound", why: "one event is one sound", by: "the buyer's reading, the manager's too" };
};

/** The row's own first sentence where a rule cannot turn it into one event. */
const OWN = {
  "cards.deal": "One paper playing card dealt across a felt table, sliding a short way and stopping.",
  "cards.flip": "One paper playing card turned face up onto a felt table with a small crisp snap.",
  "cards.slide": "One playing card pushed slowly across a felt table with a fingertip, one short slide.",
  "cards.pickup": "Five paper playing cards gathered up from a felt table, squared with a tap and fanned in the hand.",
  "money.handle": "A stack of worn paper banknotes picked up and riffled with a thumb, one short handling.",
  "pour.glug": "One single soft glug from the neck of a full glass liquor bottle being poured.",
  "peanut.bowl": "Fingers digging through unshelled roasted peanuts in a small wooden bowl, one short rustle.",
  "peanut.crunch": "A single roasted peanut crunched once between the teeth, close.",
  "peanut.head": "A single unshelled peanut flicked against a smooth hard surface covered in skin, tiny dull tock.",
  "peanut.leather": "A single unshelled peanut tossed against a leather jacket, tiny soft tap.",
  "table.slap": "An open palm slapping the padded leather rail of a card table once, one dull heavy pat.",
  "menu.tap": "A fingertip tapping a stiff laminated card once, one small dull tap.",
  "tape.buttons": "One heavy mechanical piano-key button of a 1980s portable cassette player pressed, one deep clunk.",
  "spray.burst": "An aerosol hairspray can sprayed in two short bursts.",
  "neon.flicker": "A neon sign stuttering briefly, the buzz cutting in and out for half a second, then steady.",
  "camera.print": "A stiff instant photo print flapped back and forth in the air a few times.",
};
const COUNT_WORDS = [/, repeated a few times with pauses(?=\.)/, /, several separate [a-z ]+(?=\.)/, /, several separate(?=\.)/, /, separate [a-z ]+(?=\.)/, /, separate(?=\.)/, /, twice with a pause(?=\.)/, /, twice(?=\.)/, /, then a pause(?=\.)/];
/** What is added so that the service makes the event once. */
export const ONCE = "One time only: a single event, then silence.";
/** The end of every row's words: how it is recorded. Kept as the row has it. */
const splitWords = (prompt) => {
  const at = prompt.indexOf(". ");
  return at < 0 ? { first: prompt, rest: "" } : { first: prompt.slice(0, at + 1), rest: prompt.slice(at + 2) };
};

/** The words of the row's events: one entry an event (one, but for a row of two events), each with how many pieces it gets. */
export const eventsOf = (row) => {
  const { first, rest } = splitWords(row.prompt);
  const tail = `${ONCE}${rest ? ` ${rest}` : ""}`;
  if (TWO[row.id]) {
    const extra = Math.max(0, row.keep - TWO[row.id].reduce((t, e) => t + e.pieces, 0));
    return TWO[row.id].map((e, i) => ({ event: e.event, pieces: e.pieces + (i === 0 ? extra : 0), words: `${e.words} ${tail}` }));
  }
  let one = OWN[row.id] ?? first;
  if (!OWN[row.id]) for (const re of COUNT_WORDS) one = one.replace(re, "");
  return [{ event: row.sounds_like, pieces: row.keep, words: `${one} ${tail}` }];
};
/** The words sent for piece `n` (1 to keep) of a row: the same words for every piece of one event. */
export const pieceWords = (row, n) => {
  let left = n;
  for (const e of eventsOf(row)) {
    if (left <= e.pieces) return e;
    left -= e.pieces;
  }
  return eventsOf(row)[0];
};

/**
 * The seconds one call asks for: the shortest whole second that holds one event (1 s), and for an event of
 * several sounds the row's seconds shared among its pieces, in half seconds, 1 s at least and 2 s at most.
 * The calls of a row together never ask for more seconds than the row's own take.
 */
export const callSeconds = (row) => {
  const share = Math.floor((row.seconds / row.keep) * 2) / 2;
  const want = eventKind(row).kind === "one sound" ? 1 : Math.min(2, share);
  return Math.max(Math.min(want, share), Math.min(1, share), 0.5);
};

/** The seconds of one call at a price: `callSeconds`, made shorter by half seconds while the row's calls together would cost more than the row's own take. */
export const callSecondsAt = (row, price) => {
  const cost = (sec) => Math.ceil(sec * price - 1e-9);
  let sec = callSeconds(row);
  while (sec > 0.5 && row.keep * cost(sec) > cost(row.seconds)) sec -= 0.5;
  return sec;
};

// ---- the measures of a piece (kit/addenda/007, section 3.6) ----

/**
 * How loud a short sound is: the RMS of its loudest 0.05 s, in dB. A whole-file loudness (LUFS) needs 0.4 s and
 * more and reads a 0.1 s tick as near silence; the peak reads one sample. The loudest twentieth of a second holds
 * for a tick and for a slide alike. The buyer's choice (Dec 2, 2026).
 */
export const LOUD_WINDOW_SECONDS = 0.05;
export const loudDb = (samples, rate) => {
  const win = Math.max(1, Math.min(samples.length, Math.round(LOUD_WINDOW_SECONDS * rate)));
  let sum = 0;
  for (let i = 0; i < win; i++) sum += samples[i] * samples[i];
  let best = sum;
  for (let i = win; i < samples.length; i++) {
    sum += samples[i] * samples[i] - samples[i - win] * samples[i - win];
    if (sum > best) best = sum;
  }
  return 10 * Math.log10(Math.max(best / win, 1e-12));
};

/**
 * How bright a piece is: its spectral centroid in Hz (the mean frequency weighted by magnitude), from frames of
 * 1024 samples, half overlapped, Hann windowed, weighted by each frame's energy. The buyer's choice.
 */
export const brightHz = (samples, rate) => {
  const N = 1024;
  const hann = Float64Array.from({ length: N }, (_, i) => 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / (N - 1)));
  let top = 0;
  let bottom = 0;
  const re = new Float64Array(N);
  const im = new Float64Array(N);
  for (let at = 0; at === 0 || at + N <= samples.length; at += N / 2) {
    for (let i = 0; i < N; i++) {
      re[i] = (samples[at + i] ?? 0) * hann[i];
      im[i] = 0;
    }
    // In-place radix-2 FFT.
    for (let i = 1, j = 0; i < N; i++) {
      let bit = N >> 1;
      for (; j & bit; bit >>= 1) j ^= bit;
      j ^= bit;
      if (i < j) {
        [re[i], re[j]] = [re[j], re[i]];
        [im[i], im[j]] = [im[j], im[i]];
      }
    }
    for (let len = 2; len <= N; len <<= 1) {
      const ang = (-2 * Math.PI) / len;
      for (let i = 0; i < N; i += len) {
        for (let k = 0; k < len / 2; k++) {
          const wr = Math.cos(ang * k);
          const wi = Math.sin(ang * k);
          const a = i + k;
          const b = i + k + len / 2;
          const xr = re[b] * wr - im[b] * wi;
          const xi = re[b] * wi + im[b] * wr;
          re[b] = re[a] - xr;
          im[b] = im[a] - xi;
          re[a] += xr;
          im[a] += xi;
        }
      }
    }
    for (let k = 1; k < N / 2; k++) {
      const mag = Math.hypot(re[k], im[k]);
      top += mag * mag * ((k * rate) / N);
      bottom += mag * mag;
    }
    if (at + N > samples.length) break;
  }
  return bottom > 0 ? top / bottom : 0;
};

/** The pieces of a row are within this many dB of each other when they are kept (a starting number, M15). */
export const LEVEL_WITHIN_DB = 1;
/**
 * The gain of each piece so that all sit at one loudness: the middle one's (the median), and lower where a piece's
 * peak would pass `ceilingDb` (then all come down together). `pieces`: [{ loudDb, peakDb }]. No credits.
 */
export const levelGains = (pieces, ceilingDb) => {
  if (!pieces.length) return { targetDb: null, gains: [] };
  const sorted = pieces.map((p) => p.loudDb).sort((a, b) => a - b);
  let target = sorted[Math.floor((sorted.length - 1) / 2)];
  for (const p of pieces) target = Math.min(target, p.loudDb + (ceilingDb - p.peakDb));
  return { targetDb: target, gains: pieces.map((p) => Math.round((target - p.loudDb) * 10) / 10) };
};

/**
 * A row whose level in the game is the manager's own number (kit/addenda/012, section 3.2, (2): "Level: in the game
 * a piece plays 14 dB lower than the pieces do now (a shipped peak of about -20 dBFS). Where the 14 dB is taken is
 * yours."; the lead, Dec 2, 2026, 2:07 PM MT: taken in the ship step, for whichever pieces ship). The game and the
 * offline mixer both play a plain sound as loud as its file (`gainDbOf` of src/sound/levels.ts gives it no gain,
 * and tools/mix.mjs calls the same function), so the one place both read is the shipped file.
 *   loudDb     the loudness every piece of the row is brought to: -24.6 dB, the loudness the three pieces shipped
 *              at before this (MEASURED: the middle one of -25.6, -24.6, -23.3 dB), less 14 dB. It is a fixed
 *              number and not "14 dB under the middle piece": a piece bought later is brought to the same number
 *              whatever its take's own level is, and shipping again turns nothing down a second time.
 *   peakMaxDb  no piece's loudest sample in its cut is above this: the addendum's "about -20 dBFS". A piece that
 *              would pass it comes down alone by the rest; the others stay where they are.
 */
export const ROW_LEVEL = Object.freeze({
  "watch.button": Object.freeze({ loudDb: -38.6, peakMaxDb: -20, wasDb: -24.6, downDb: 14, by: "kit/addenda/012, section 3.2, (2)" }),
});
/** The gain of each piece of a row of ROW_LEVEL: to the row's loudness, and lower where its own peak would pass the row's peak. `pieces`: [{ loudDb, peakDb }]. Pure; no credits. */
export const rowLevelGains = (pieces, level) => ({
  targetDb: level.loudDb,
  gains: pieces.map((p) => Math.min(Math.round((level.loudDb - p.loudDb) * 10) / 10, Math.floor((level.peakMaxDb - p.peakDb) * 10) / 10)),
});

/** A piece stands far from the others of its row: twice or half the middle length, or twice or half the middle brightness. Listened to first at Review stop 2; that buys no remake. */
export const FAR = { length: 2, bright: 2 };
export const farFromOthers = (pieces) => {
  const mid = (list) => [...list].sort((a, b) => a - b)[Math.floor((list.length - 1) / 2)];
  const len = mid(pieces.map((p) => p.seconds));
  const hz = mid(pieces.map((p) => p.brightHz));
  return pieces.map((p) => {
    const why = [];
    if (pieces.length > 1 && len > 0 && (p.seconds > len * FAR.length || p.seconds < len / FAR.length)) why.push(`its length ${p.seconds.toFixed(2)} s against the row's middle ${len.toFixed(2)} s`);
    if (pieces.length > 1 && hz > 0 && (p.brightHz > hz * FAR.bright || p.brightHz < hz / FAR.bright)) why.push(`its brightness ${Math.round(p.brightHz)} Hz against the row's middle ${Math.round(hz)} Hz`);
    return why;
  });
};

/**
 * What is kept of one call. "one sound": the loudest whole stretch (B19), and how many stretches the call held.
 * "several sounds" and "two events": nothing is cut inside; from the first stretch's start to the last one's end.
 * `parts`: the stretches at the kit's numbers ({ start, end } in seconds), `loudOf(part)` their loudness.
 */
export const keptStretch = (parts, kind, loudOf, minSeconds) => {
  const whole = parts.filter((p) => p.end - p.start >= minSeconds - 1e-9);
  if (!whole.length) return null;
  if (kind !== "one sound") return { start: whole[0].start, end: whole[whole.length - 1].end, held: whole.length, cutInside: false };
  let best = whole[0];
  for (const p of whole) if (loudOf(p) > loudOf(best)) best = p;
  return { start: best.start, end: best.end, held: whole.length, cutInside: whole.length > 1 };
};

/** The row one call of a piece is checked and bought as: the row with the call's own seconds and words. */
export const pieceRow = (row, n, price) => {
  const e = pieceWords(row, n);
  return { ...row, wholeSeconds: row.seconds, seconds: callSecondsAt(row, price), takes: row.keep, prompt: e.words, event: e.event, kind: "piece", eventKind: eventKind(row).kind };
};

/** The loudness of a stretch of a file. */
const loudOfIn = (samples, rate) => (p) => loudDb(samples.subarray(Math.round(p.start * rate), Math.round(p.end * rate)), rate);
/** What is kept of a call's file: `keptStretch` at the kit's numbers (silence 40 dB under the peak for 0.3 s). */
export const keptOf = (samples, rate, checks, kind) => keptStretch(soundingParts(samples, rate, checks, checks.perfGapMinSeconds), kind, loudOfIn(samples, rate), PIECE_MIN_SECONDS);

/**
 * The checks of one call of a piece (Decision B19; kit/addenda/007, section 3.6): the basics every take gets,
 * then by the kind of event. "one sound": the call holds at least one whole stretch (0.05 s or longer); where it
 * holds more, the loudest is kept and the line says how many. Otherwise: the call is checked as a `one` take
 * (kit/12-SOUND.md, section 6): no hole longer than oneSilenceMaxSeconds, nothing cut inside.
 */
export const checkPiece = (samples, rate, prow, checks) => {
  const out = checkBasics(samples, rate, prow, checks);
  if (prow.eventKind === "one sound") {
    const k = keptOf(samples, rate, checks, "one sound");
    out.push({ name: "one event", pass: Boolean(k), detail: k ? `the call holds ${k.held} whole stretch${k.held === 1 ? "" : "es"} at silences of ${checks.perfGapMinSeconds} s or longer${k.held > 1 ? "; the loudest is kept (Decision B19)" : ""}: ${k.start.toFixed(3)} s for ${(k.end - k.start).toFixed(3)} s` : `the call holds no stretch of ${PIECE_MIN_SECONDS} s or longer` });
  } else out.push(...checkOne(samples, rate, checks));
  return out;
};
