// The rules of kit/11-TALK.md, section 9, as a checker over what a night said. It reads only the
// log (what was told to the talk and what the talk answered), so it can check any night: the paper
// night of the tests now, the game's own night later. An empty answer means no rule was broken.
import { config as defaultConfig, type ShowcaseConfig } from "../core/config";
import { LINE, MOMENT, MOMENTS } from "./data";
import type { Happening, Said } from "./facts";
import { NUDGES_BETWEEN_MEN } from "./triggers";

const ONCE: ReadonlySet<string> = new Set(MOMENTS.flatMap((m) => m.entries.filter((e) => e.repeat === "once").map((e) => e.id)));
const BLOCK = (momentId: string) => MOMENT.get(momentId)?.block ?? "";

export const brokenRules = (said: readonly Said[], happenings: readonly Happening[], cfg: ShowcaseConfig = defaultConfig): string[] => {
  const broken: string[] = [];
  const hz = cfg.clock.tickHz;
  const at = (tick: number) => `${(tick / hz).toFixed(2)} s`;
  const cutIn = Math.round(-(cfg.talk.gapSeconds["cuts in"] ?? 0) * hz);
  const between = Math.round(cfg.talk.betweenCausesSeconds * hz);
  const voices = said.filter((s) => s.what === "line" || s.what === "sound" || s.what === "cue");
  const stops = said.filter((s) => s.what === "stop");
  // Where each voice really ended: at its stop if it was cut off.
  const endOf = new Map<Said, number>();
  for (const v of voices) {
    const stop = stops.find((x) => x.lineId === v.lineId && x.tick >= v.tick && x.tick <= v.endTick);
    endOf.set(v, stop ? stop.tick : v.endTick);
  }
  // The night's stretches, from what the talk was told.
  const nightStarts = happenings.filter((h) => h.kind === "night.start").map((h) => h.tick);
  const nightOf = (tick: number) => nightStarts.filter((t) => t <= tick).length;
  const handStarts = happenings.filter((h) => h.kind === "hand.start").map((h) => h.tick);
  const handOf = (tick: number) => handStarts.filter((t) => t <= tick).length;
  const stretches = (open: (h: Happening) => boolean, close: (h: Happening) => boolean): [number, number][] => {
    const list: [number, number][] = [];
    let from: number | null = null;
    for (const h of happenings) {
      if (from === null && open(h)) from = h.tick;
      else if (from !== null && close(h)) {
        list.push([from, h.tick]);
        from = null;
      }
    }
    if (from !== null) list.push([from, Infinity]);
    return list;
  };
  const showdowns = stretches((h) => h.kind === "showdown.start", (h) => h.kind === "pot.pushed" || h.kind === "hand.start" || h.kind === "night.start");
  const betOnPlayer = stretches((h) => h.kind === "turn.start" && h.who === "You" && !!h.firstFacingBet, (h) => (h.kind === "move" && h.who === "You") || h.kind === "pot.end" || h.kind === "hand.start");
  const inside = (list: [number, number][], tick: number) => list.some(([a, b]) => a < tick && tick < b);

  let lastLine: Said | null = null;
  let last: Said | null = null;
  let lastFiller: Said | null = null;
  const saidOnce = new Set<string>();
  const lastStartOf = new Map<string, number>();
  const lockout = Math.round(cfg.talk.lockoutSeconds * hz);
  const cutMoments = new Set<string>();
  const startedInHand = new Map<string, string>();
  const startedMoments = new Set<string>();
  for (const v of voices) {
    const row = LINE.get(v.lineId as string);
    const night = nightOf(v.tick);
    if (!row) {
      broken.push(`${at(v.tick)}: ${v.lineId} is not a row of script/lines.json`);
      continue;
    }
    if (row.speaker !== v.speaker) broken.push(`${at(v.tick)}: ${v.lineId} is ${row.speaker}'s line and was said by ${v.speaker}`);
    const under = v.lands === "under the line";
    if (v.what === "line") {
      if (lastLine && lastLine.lineId === v.lineId && nightOf(lastLine.tick) === night) broken.push(`${at(v.tick)}: ${v.lineId} twice back to back`);
      lastLine = v;
      // Rule 4: a line just said is locked out for talk.lockoutSeconds. The game's own calls of
      // level 1 are the one exception (rule 1: level 1 always plays), and only where no other line is left.
      const before = lastStartOf.get(`${night}|${v.lineId}`);
      // The two nudges between the men do not have that exception (the manager's call M8).
      if (before !== undefined && v.tick - before < lockout && (v.level > 1 || NUDGES_BETWEEN_MEN.has(v.moment))) broken.push(`${at(v.tick)}: ${v.lineId} said again ${at(v.tick - before)} after it was last said, inside the lockout`);
      lastStartOf.set(`${night}|${v.lineId}`, v.tick);
    }
    if (ONCE.has(v.lineId as string)) {
      const key = `${night}|${v.lineId}`;
      if (saidOnce.has(key)) broken.push(`${at(v.tick)}: the once line ${v.lineId} twice in a night`);
      saidOnce.add(key);
    }
    if (!under) {
      for (const other of voices) {
        if (other === v || other.lands === "under the line" || other.tick > v.tick || (other.tick === v.tick && voices.indexOf(other) > voices.indexOf(v))) continue;
        const slack = v.lands === "cuts in" ? cutIn : 0;
        if ((endOf.get(other) as number) > v.tick + slack) broken.push(`${at(v.tick)}: ${v.lineId} starts over ${other.lineId}, which ends at ${at(endOf.get(other) as number)}`);
      }
      if (last && last.cause !== v.cause && v.tick - last.tick < between) broken.push(`${at(v.tick)}: ${v.lineId} starts ${at(v.tick - last.tick)} after ${last.lineId}, a different cause`);
      last = v;
    }
    const momentKey = `${night}|${v.moment}`;
    if (cutMoments.has(momentKey)) broken.push(`${at(v.tick)}: ${v.lineId} of ${v.moment}, which was cut earlier this night, is heard again`);
    // One a hand: an exchange is a moment of block D1, E4 or E8, or E5.m03; a story is one of block D2.
    // A story or an exchange that goes on from the hand before is that hand's one.
    const block = BLOCK(v.moment);
    if (block === "D1" || block === "D2" || block === "E4" || block === "E8" || v.moment === "E5.m03") {
      const handKey = `${night}|${handOf(v.tick)}`;
      const other = startedInHand.get(handKey);
      if (other && other !== v.moment) broken.push(`${at(v.tick)}: ${v.moment} is heard in a hand in which ${other} was heard already`);
      startedInHand.set(handKey, v.moment);
    }
    startedMoments.add(momentKey);
    if (v.level >= 3 && v.lands === "starts it") {
      // A calm table: no line being said (the overlap rule above), no line of level 1 or 2 waiting,
      // the bet not on the player for the first time, and not the showdown.
      const waiting = voices.find((o) => o.level <= 2 && o.setOffTick < v.tick && o.tick > v.tick);
      if (waiting) broken.push(`${at(v.tick)}: ${v.lineId} (level ${v.level}, starts it) starts while ${waiting.lineId} of level ${waiting.level} is waiting`);
      if (inside(showdowns, v.tick)) broken.push(`${at(v.tick)}: ${v.lineId} (level ${v.level}, starts it) starts during the showdown`);
      if (inside(betOnPlayer, v.tick)) broken.push(`${at(v.tick)}: ${v.lineId} (level ${v.level}, starts it) starts while the bet is on the player for the first time`);
    }
    if (v.moment === "D5.m01" && v.lands === "starts it") {
      if (lastFiller && nightOf(lastFiller.tick) === night && lastFiller.speaker === v.speaker) broken.push(`${at(v.tick)}: two filler lines running from ${v.speaker}`);
      lastFiller = v;
    }
  }
  for (const s of stops) {
    if (s.level <= 2) broken.push(`${at(s.tick)}: ${s.lineId}, a line of level ${s.level}, was cut off`);
    if (BLOCK(s.moment) === "D2") broken.push(`${at(s.tick)}: the story ${s.moment} was broken in the middle of ${s.lineId}`);
    cutMoments.add(`${nightOf(s.tick)}|${s.moment}`);
  }
  // A story's conditions are asked each time an entry of it is about to begin (section 3; the lead's B1966, point 3).
  // The talk marks an entry that began with one of them not true (Said.needsUntrue): each is named here.
  // What this cannot see (the lead's B2088, point 1): the mark is read when the entry begins, and inside a tick the game asks the talk before a man's move lands.
  // So an entry begun on the very tick of Donnie's bluffing move was asked with the condition true: it is not marked and does not count as begun untrue (tests/talk.sametick.test.ts binds what follows).
  for (const s of said) {
    if (s.what !== "stop" && s.needsUntrue && s.needsUntrue.length) broken.push(`${at(s.tick)}: ${s.lineId} of the story ${s.moment} begins while a condition of the story is not true (${s.needsUntrue.join(", ")})`);
  }
  // A cut exchange is never heard again: checked above for lines after the stop; a line of the same
  // moment before the stop is the exchange itself.
  // Sal never says both his A7 line and his A10 line for one win.
  const salA7 = new Set(voices.filter((v) => v.moment === "A7.m05").map((v) => v.cause));
  for (const v of voices) if ((v.moment === "A10.m01" || v.moment === "A10.m02") && v.speaker === "Sal" && salA7.has(v.cause)) broken.push(`${at(v.tick)}: Sal says both his A7 line and his A10 line (${v.lineId}) for one win`);
  // Line G3.04 is never said before line G3.01 (addendum 001, section 4).
  const g = voices.filter((v) => v.lineId === "G3.04" || v.lineId === "G3.01");
  for (const v of g) if (v.lineId === "G3.04" && !g.some((x) => x.lineId === "G3.01" && x.tick <= v.tick && nightOf(x.tick) === nightOf(v.tick))) broken.push(`${at(v.tick)}: G3.04 is said before G3.01`);
  return broken;
};
