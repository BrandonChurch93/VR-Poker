// What `node tools/wholehand.mjs` asks of its take: "a preview video of one whole hand with banter and several
// gags" (kit/08-BUILD-ORDER.md, Phase 7), "Expect it to run 2 to 4 minutes" (kit/07-QUALITY-BAR.md). Pure.

/** The gags played when none is named: five of src/shop/gags.ts that leave the hand to be played out. */
export const DEFAULT_GAGS = ["use.darts.bull", "hands.peanut.vince", "use.camera.shot.donnie", "hands.pat.sal", "use.boombox.play"];
export const SEVERAL = 3;
export const MIN_SECONDS = 120;
export const MAX_SECONDS = 240;

/** The take's length in ticks: to the hand's end and the last gag's end, whichever is later, and a tail; a whole count of seconds, not under `minSeconds`. */
export const lengthOf = ({ handEndedAt, gagsEndAt, tickHz, tailSeconds, minSeconds = MIN_SECONDS }) => {
  if (!Number.isInteger(handEndedAt) || handEndedAt <= 0) throw new Error("The hand never ended: there is no length to take.");
  const last = Math.max(handEndedAt, Number.isInteger(gagsEndAt) ? gagsEndAt : 0);
  return Math.max(Math.ceil(minSeconds), Math.ceil(last / tickHz + tailSeconds)) * tickHz;
};

/** Why the take is not what the kit asks, one plain reason each; empty when it is. */
export const faultsOf = ({ handStarted, handEndedAt, ticks, tickHz, gags, events, lines, refused = 0, several = SEVERAL, minSeconds = MIN_SECONDS, maxSeconds = MAX_SECONDS }) => {
  const out = [];
  const seconds = ticks / tickHz;
  if (!(Number.isInteger(handEndedAt) && handEndedAt > 0 && handEndedAt <= ticks)) out.push("the hand does not end inside the take");
  if (handStarted !== 0) out.push(`${handStarted} other hands start before this one ends`);
  const played = gags.filter((g) => g.steps > 0 && g.done === g.steps && events.includes(g.name));
  for (const g of gags) if (!played.includes(g)) out.push(`the gag ${g.name} was not played whole (${g.done} of ${g.steps} presses given${events.includes(g.name) ? "" : "; the shop never raised its event"})`);
  if (played.length < several) out.push(`${played.length} gags played whole; several is ${several} or more`);
  if (!(lines > 0)) out.push("no line is said: there is no banter");
  if (refused > 0) out.push(`the shop refused ${refused} presses`);
  if (seconds < minSeconds || seconds > maxSeconds) out.push(`${seconds} s long; the kit expects ${minSeconds / 60} to ${maxSeconds / 60} minutes`);
  return out;
};
