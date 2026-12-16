// THE POT SHARED BY TWO OR THREE WINNERS (the lead's B8406, Dec 16, 2026: "focus on any by-hand return/raise and
// all-pot splitting faults").
//
// No pot is shared in the nights read so far (night.first, seeds 1987, 2, 3, 5, 9, 11, 13, 17: 135 pots, each to
// one seat), so this is a made case on a real night: night.first, seed 1987, every system, autoplay, no man's body
// built. The night is played to STEPS_BEFORE ticks before its `NTH`-th pot is pushed (every payment lies by then),
// and the table is told what src/scenes/table/index.ts tells it on a pot_pushed with more than one winner, by the
// table's own calls and no game event: each winner potTo(his even share, "pot" by the dealer), in the game's order.
// Held, each case:
//   - each winner gets his share by count on the tick, what cannot be shared stays the pot's, no stack is lost or made;
//   - no piece leaves the heap from under a piece that still lies on it (the other one stack higher, its outline
//     over this one's or touching it: landing.ts gapBetween 0; and not yet on its way's first tick);
//   - in the end every piece sent lies on a pile place of its winner's; what was left lies past the line until the
//     night's own push of that pot, STEPS_BEFORE ticks later, takes it (the night goes on as the game has it).
// What it does not show: the dealer's hands (no body), the look, a night in which the game itself shares a pot.
import { describe, expect, it, vi } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { makeSystems } from "../src/core/systems";
import type { Thing, World } from "../src/core/world";
import type { SeatName } from "../src/game/events";
import { SEATS } from "../src/scenes/table";
import { footprintOf, gapBetween } from "../src/scenes/table/landing";
import { isPastTheLine, moneyOf, potOf, potTo, worthOf } from "../src/scenes/table/money";

vi.setConfig({ testTimeout: 900_000 });
const NTH = Number(process.env.NTH ?? 3);
const STEPS_BEFORE = 30;
const stacks = (w: World): Thing[] => (w.things.list as Thing[]).filter((t) => t && t.kind === "stack" && t.where !== "away");
const lies = (t: Thing): boolean => t.where === "table" && t.data.path !== true && t.heldBy === null;
const night = () => createEngine({ seed: 1987, mode: "capture", preset: "night.first", config, systems: makeSystems().systems, autoplay: true });

let pushAt = -1;
const findPush = (): number => {
  if (pushAt > 0) return pushAt;
  const engine = night();
  let n = 0;
  for (let i = 0; i < 120000 && pushAt < 0; i++) {
    engine.step(1);
    if (engine.world.game.happenings.some((h) => h.kind === "pot_pushed") && ++n === NTH) pushAt = engine.world.tick;
  }
  return pushAt;
};

const run = (winners: readonly SeatName[]) => {
  const at = findPush();
  expect(at, "the pot's push in the night as played").toBeGreaterThan(STEPS_BEFORE);
  const engine = night();
  const w = engine.world;
  while (w.tick < at - STEPS_BEFORE) engine.step(1);
  const pot0 = potOf(w.things);
  const pot = worthOf(pot0);
  const notLying = pot0.filter((t) => !lies(t)).length;
  const ids0 = stacks(w).map((t) => t.id).sort();
  const before = Object.fromEntries(winners.map((s) => [s, worthOf(moneyOf(w.things, s))])) as Record<string, number>;
  const share = Math.floor(pot / winners.length);
  const got = winners.map((seat) => potTo(w.things, seat, share, w.tick, clockNumbers(), { seat: "Sal", kind: "pot" }));
  const after = Object.fromEntries(winners.map((s) => [s, worthOf(moneyOf(w.things, s))])) as Record<string, number>;
  const left = worthOf(potOf(w.things));
  const sent = stacks(w).filter((t) => t.data.mvKind === "pot" && t.data.mvFirst === w.tick || (pot0.includes(t) && t.owner !== null));
  // Pieces sent that have a piece of the heap right over them as the push is said (the check below is about these).
  let covered = 0;
  for (const t of sent) {
    const mine = footprintOf(t);
    if (stacks(w).some((o) => o !== t && o.where === "table" && o.p[1] > t.p[1] + 0.001 && o.p[1] < t.p[1] + 0.0065 && gapBetween(mine, footprintOf(o)) <= 0)) covered++;
  }
  const under: string[] = [];
  const goneAt = new Map<string, number>();
  let stay: { worth: number; off: string[] } | null = null;
  for (let n = 0; n < 300; n++) {
    engine.step(1);
    const tick = w.tick;
    const now = stacks(w);
    if (tick === at - 1) {
      const pot1 = potOf(w.things);
      stay = { worth: worthOf(pot1), off: pot1.filter((t) => !lies(t) || !isPastTheLine([t.p[0], t.p[2]])).map((t) => t.id) };
    }
    for (const t of sent) {
      if (goneAt.has(t.id)) continue;
      if (lies(t) || !(Number(t.data.pathT0) < tick)) continue;
      goneAt.set(t.id, Number(t.data.pathT0));
    }
    // On the tick a piece's way begins: what still lies over where it lay.
    for (const t of sent) {
      if (t.data.path !== true || Number(t.data.pathT0) !== tick) continue;
      const from: [number, number, number] = [Number(t.data.mvFx), Number(t.data.mvFy), Number(t.data.mvFz)];
      const mine = footprintOf({ ...t, p: from });
      for (const o of now) {
        if (o === t || o.where !== "table" || o.heldBy !== null) continue;
        const stillThere = o.data.path !== true || Number(o.data.pathT0) > tick;
        if (!stillThere || !(o.p[1] > from[1] + 0.001) || o.p[1] > from[1] + 0.0065) continue;
        if (gapBetween(mine, footprintOf(o)) <= 0) under.push(`tick ${tick}: ${t.id} (to ${String(t.owner)}) leaves y ${from[1].toFixed(3)} from under ${o.id} (${o.owner ?? "pot"}) at y ${o.p[1].toFixed(3)}${o.data.path === true ? `, whose way begins +${Number(o.data.pathT0) - tick}` : ", which stays"}`);
      }
    }
  }
  const ids1 = stacks(w).map((t) => t.id).sort();
  return { w, at, pot, notLying, share, got, before, after, left, sent, under, covered, stay, same: JSON.stringify(ids0) === JSON.stringify(ids1) };
};

describe("the pot shared: each winner's even share, none taken from under a piece that lies, what is left stays", () => {
  for (const winners of [["Vince", "Donnie"], ["Donnie", "Vince"], ["Sal", "Vince", "Donnie"], ["You", "Donnie"]] as SeatName[][]) {
    it(`to ${winners.join(" and ")}`, () => {
      const r = run(winners);
      const off = r.sent.filter((t) => !lies(t) || !winners.includes(t.owner as SeatName) || !(Math.hypot(t.p[0] - SEATS[t.owner as SeatName]!.at[0], t.p[2] - SEATS[t.owner as SeatName]!.at[1]) < 0.75));
      console.log(`POTSPLIT to ${winners.join("+")}: push ${r.at} less ${STEPS_BEFORE}, the pot ${r.pot} (${r.notLying} not lying), share ${r.share}, sent ${r.got.join("+")}, left ${r.left}; pieces sent ${r.sent.length}, ${r.covered} of them with a piece of the heap right over them; taken from under a lying piece ${r.under.length}; not lying with its winner in the end ${off.length}${r.under.length ? `\\n  ${r.under.slice(0, 6).join("\\n  ")}` : ""}`);
      expect(r.pot, "the pot").toBeGreaterThan(winners.length);
      expect(r.notLying, "pieces of the pot not lying before the push").toBe(0);
      expect(r.got, "each winner's share sent").toEqual(winners.map(() => r.share));
      for (const s of winners) expect(r.after[s]! - r.before[s]!, `${s}'s money by count on the tick`).toBe(r.share);
      expect(r.left, "what cannot be shared stays the pot's").toBe(r.pot - r.share * winners.length);
      expect(r.same, "the same stacks, each once").toBe(true);
      expect(r.sent.length, "pieces sent").toBe(r.share * winners.length);
      expect(r.covered, "pieces sent that lay under another (or the check below reads nothing)").toBeGreaterThan(0);
      expect(r.under, "pieces taken from under one that still lay").toEqual([]);
      expect(off.map((t) => t.id), "pieces not lying with their winner in the end").toEqual([]);
      expect(r.stay, "what stays the pot's, on the last tick before the night's own push takes it: its worth, and pieces of it not lying past the line").toEqual({ worth: r.left, off: [] });
    });
  }
});
