// WHAT STOP ROWS THE LIVE WRITER REALLY WRITES UNDER A MAN'S KEY (the lead's B11262, 10:48 PM MT, Dec 17, 2026: "First
// establish whether the live writer can emit the late duplicated stop for a held line before the next man's own
// waiting tick, including forced interruption and marked earlier fall").
//
// The nights are made by the game's own maker (startNight) and stepped to their end: played by the made-up player
// (capture and live), and played by the keys (live), where the player's own moves cut the men off. No sound is
// played here: only the log's rows of spoken lines are read, in the order they were written. What a man's key holds
// is told by its play rows; a stop row is laid against the play row it follows.
import { expect, test } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { stillInputs, type SoundEvent } from "../src/core/world";
import { pokerKeys } from "../src/hands/shortcuts";

const KEY: Record<string, string> = { ante: "a", turn: "b", draw: "d", show: "s", stake_keys: "y" };
/** More ticks than the longest night read here has (seed 1987 in capture: 114,115 ticks, MEASURED Dec 17, 2026; tests/talk.wordcut-night.test.ts notes one of 121,276). A night not over by then fails its test. */
const END = 140_000;

type Found = { rows: number; plays: number; stops: number; marked: number; notLatest: string[]; second: string[]; markedSecond: string[]; markedThenPlayLater: number; closest: number | null; markedWithPlay: number; cutsNoPlay: number; ended: number; over: boolean; keyed: number; rates: string; sameAgain: number; sameAgainNearest: number | null };

const scan = (seed: number, mode: "capture" | "live", byKeys: boolean): Found => {
  const night = startNight({ preset: "night.first", seed, mode, autoplay: !byKeys, ...(byKeys ? { byHands: true } : {}) } as Parameters<typeof startNight>[0]);
  const keys = pokerKeys();
  const queued: string[] = [];
  if (byKeys) night.setSource({ name: "keys", at: (tick) => { const inputs = stillInputs(tick, config); inputs.presses.push(...queued.splice(0)); return inputs; } });
  let askedOf = "";
  let keyed = 0;
  const rows: SoundEvent[] = [];
  let seen = 0;
  let ended = END;
  let over = false;
  /** Every row of a spoken line under a man's key, any action: its action and its rate, counted. */
  const rates = new Map<string, number>();
  for (let t = 0; t < END; t++) {
    if (byKeys) {
      const before = night.engine.world;
      const p = before.game.pending;
      const name = p ? `${before.game.stepNumber}:${p.what}` : "";
      if (p && p.actor === "You" && name !== askedOf && KEY[p.what]) {
        const press = keys.press(before, KEY[p.what]);
        if (press) { queued.push(press); askedOf = name; keyed++; }
      }
    }
    night.engine.step(1);
    const w = night.engine.world;
    const ev = w.sound.events;
    if (seen > ev.length) seen = 0;
    for (let i = seen; i < ev.length; i++) if (ev[i].kind === "line" && typeof ev[i].key === "string" && (ev[i].key as string).startsWith("line:")) rates.set(`${ev[i].action} ${ev[i].rate}`, (rates.get(`${ev[i].action} ${ev[i].rate}`) ?? 0) + 1);
    for (; seen < ev.length; seen++) if (ev[seen].kind === "line" && typeof ev[seen].key === "string" && (ev[seen].key as string).startsWith("line:") && (ev[seen].action === "play" || ev[seen].action === "stop")) rows.push(ev[seen]);
    if (w.game.over) { ended = w.tick; over = true; break; }
  }
  const f: Found = { rows: rows.length, plays: 0, stops: 0, marked: 0, notLatest: [], second: [], markedSecond: [], markedThenPlayLater: 0, closest: null, markedWithPlay: 0, cutsNoPlay: 0, ended, over, keyed, rates: "", sameAgain: 0, sameAgainNearest: null };
  // By key: the latest play row, and the stop rows written for it since.
  const latest = new Map<string, { play: SoundEvent; stops: SoundEvent[] }>();
  for (const r of rows) {
    const key = r.key as string;
    const at = latest.get(key);
    if (r.action === "play") {
      f.plays++;
      // THE WAIT: a marked stop row, and the same man's next play row on a LATER tick.
      const m = at?.stops.find((s) => s.atWord === true);
      if (m && r.tick > m.tick) { f.markedThenPlayLater++; if (f.closest === null || r.tick - m.tick < f.closest) f.closest = r.tick - m.tick; }
      if (m && r.tick === m.tick) f.markedWithPlay++;
      // The same line again under the key, after a stop row of its own: a later stop row could not tell the two apart.
      if (at && at.play.id === r.id && at.stops.length) { f.sameAgain++; const gap = r.tick - at.stops[0].tick; if (f.sameAgainNearest === null || gap < f.sameAgainNearest) f.sameAgainNearest = gap; }
      latest.set(key, { play: r, stops: [] });
      continue;
    }
    f.stops++;
    if (r.atWord === true) f.marked++;
    const said = `${r.id} stop row @${r.tick}${r.atWord ? " atWord" : ""} under ${key}`;
    // A stop row for a line that is not the key's latest play row: the line before, stopped after the next line's row.
    if (!at || at.play.id !== r.id) { f.notLatest.push(`${said}; the key's latest play row: ${at ? `${at.play.id} @${at.play.tick}` : "none"}`); continue; }
    // A second stop row for the one play row.
    if (at.stops.length) {
      const first = at.stops[0];
      const text = `${said}; the first @${first.tick}${first.atWord ? " atWord" : ""}; the play row @${at.play.tick}`;
      f.second.push(text);
      if (r.atWord === true) f.markedSecond.push(text);
    }
    at.stops.push(r);
    if (!rows.some((p) => p.action === "play" && p.key === key && p.tick === r.tick)) f.cutsNoPlay++;
  }
  f.rates = [...rates].map(([k, n]) => `${k}: ${n}`).join(", ");
  return f;
};

const NIGHTS: readonly { seed: number; mode: "capture" | "live"; byKeys: boolean }[] = [
  { seed: 2, mode: "capture", byKeys: false },
  { seed: 1987, mode: "capture", byKeys: false },
  { seed: 2, mode: "live", byKeys: false },
  { seed: 1987, mode: "live", byKeys: true },
  { seed: 2, mode: "live", byKeys: true },
  { seed: 3, mode: "live", byKeys: true },
  { seed: 96, mode: "live", byKeys: true },
];

for (const n of NIGHTS) {
  const name = `seed ${n.seed}, ${n.mode}, ${n.byKeys ? "by the keys" : "the made-up player"}`;
  test(`${name}: under a man's key every stop row is for the key's latest play row, and no play row gets a second stop row`, () => {
    const f = scan(n.seed, n.mode, n.byKeys);
    console.log(`RECEIPT stop rows, ${name}: the night ${f.ended} ticks${f.over ? ", run to its end" : ", NOT OVER"}; moves asked by a key ${f.keyed}; rows of spoken lines ${f.rows} (play ${f.plays}, stop ${f.stops}, of them marked atWord ${f.marked}); stop rows with no play row of the same man on their tick ${f.cutsNoPlay}; marked stop rows with the same man's next play row on the same tick ${f.markedWithPlay}, on a later tick ${f.markedThenPlayLater} (the nearest ${f.closest} ticks after); stop rows not for the key's latest play row ${f.notLatest.length} [${f.notLatest.slice(0, 4).join(" | ")}]; second stop rows for one play row ${f.second.length} [${f.second.slice(0, 4).join(" | ")}], of them marked ${f.markedSecond.length}; the same line played again under the key after its own stop row ${f.sameAgain} (the nearest ${f.sameAgainNearest} ticks after that stop row); every row of a spoken line by action and rate [${f.rates}]`);
    expect(f.over, `the night was not over by tick ${END}: it was not read whole`).toBe(true);
    expect(f.plays, "the night said no line").toBeGreaterThan(0);
    expect(f.notLatest).toEqual([]);
    expect(f.second).toEqual([]);
    // The rate of every row of a spoken line: the file's own. (The player gives a held voice no rest of a word at any other rate.)
    expect(f.rates.split(", ").filter((r) => !/^(play|stop|set|gain) 1: \d+$/.test(r)), "rows of a spoken line at a rate other than 1").toEqual([]);
  }, 600_000);
}
