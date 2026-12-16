// THE POT IS PUSHED, MONEY COMES BACK OR HE PAYS AGAIN WHILE A PAYMENT STILL WAITS FOR HIS TOP UP (the lead's B8304
// and B8313, Dec 16, 2026: "no missing or doubled payment on early pot push/new deal or interruption"; "allow the
// visible payment to arrive later, never change betting timing, accounting or ownership").
//
// A made case on a real night: night.first, seed 1987, every system, autoplay, no man's body built (the table's
// own ways are what moves). Donnie tops up on game tick 36367 and calls 4 on the same tick; the four stacks of
// the call wait for the top up (money.ts, `potWait`). Then, `AFTER` ticks into the wait, the table is told what
// the game would tell it, by the table's own calls and no game event (the night as played never does it: the
// least from a payment to the pot's push is 673 ticks, a wait is 109 to 162):
//   pot to Vince      potTo(things, "Vince", the whole pot, "pot" by the dealer)
//   back to Donnie    potTo(things, "Donnie", 2, "take_back")
//   pays again        pushToPot(things, "Donnie", 2, "raise")
//   Vince pays with it  the pot to Vince, then Vince pays all he has and one more
// Held, each case, on every tick to 400 ticks on:
//   - the stacks on the felt are as many as before, each id once (none lost, none made twice);
//   - on the tick of the call the money of each seat and of the pot is what the call says, and stays so;
//   - no stack that waited gets a stamp other than the top up's before it LAY (on the table, on no way): none is
//     sent from the place in the air it was made in;
//   - in the end every stack that waited lies, on its owner's pile place or in the pot, and none waits.
import { describe, expect, it, vi } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { makeSystems } from "../src/core/systems";
import type { Thing, World } from "../src/core/world";
import type { SeatName } from "../src/game/events";
import { TABLE } from "../src/scenes/table";
import { moneyOf, potOf, potTo, pushToPot, worthOf } from "../src/scenes/table/money";

vi.setConfig({ testTimeout: 900_000 });
const SEATS4: readonly SeatName[] = ["You", "Sal", "Vince", "Donnie"];
const stacks = (w: World): Thing[] => (w.things.list as Thing[]).filter((t) => t && t.kind === "stack" && t.where !== "away");
const lies = (t: Thing): boolean => t.where === "table" && t.data.path !== true && t.heldBy === null;
type Counts = Record<SeatName | "pot", number>;
const countsOf = (w: World): Counts => ({ You: worthOf(moneyOf(w.things, "You")), Sal: worthOf(moneyOf(w.things, "Sal")), Vince: worthOf(moneyOf(w.things, "Vince")), Donnie: worthOf(moneyOf(w.things, "Donnie")), pot: worthOf(potOf(w.things)) });

/** Plays to Donnie's top up, `after` ticks into the wait does `what`, and reads 400 ticks. */
const run = (after: number, what: (w: World, tick: number, waited: readonly string[]) => Partial<Counts>) => {
  const set = makeSystems();
  const engine = createEngine({ seed: 1987, mode: "capture", preset: "night.first", config, systems: set.systems, autoplay: true });
  const w = engine.world;
  let top = -1;
  for (let i = 0; i < 60000 && top < 0; i++) {
    engine.step(1);
    if (w.game.happenings.some((h) => h.kind === "man_tops_up" && h.man === "Donnie")) top = w.tick;
  }
  expect(top, "Donnie's top up").toBeGreaterThan(0);
  engine.step(1);
  const waited = stacks(w).filter((t) => typeof t.data.potWait === "string").map((t) => t.id);
  // The four are read from the tick after the top up on, not from the call on: with the top up's ways ended at his
  // action's end (topupways.ts) the wait is over 85 ticks on, and a stack that lay on his pile and left it under its
  // own payment's stamp before the call has lain (B8369: on the lead's 3f8f95a736 the reading that began at the call
  // took that stamp, given on his pile at y 0.797 to 0.809, for one given in the air).
  const bad: string[] = [];
  const said: string[] = [];
  const lay = new Map<string, boolean>(waited.map((id) => [id, false]));
  const lastStamp = new Map<string, string>();
  const readStamps = (tick: number, now: Thing[]) => {
    for (const id of waited) {
      const t = now.find((x) => x.id === id)!;
      const stamp = `${String(t.data.mvKind)}@${String(t.data.mvFirst)}`;
      if (lastStamp.get(id) !== stamp) {
        if (lastStamp.has(id) || t.data.mvKind !== "top_up") {
          const fromY = Number(t.data.mvFy);
          said.push(`${id.replace("stack.", "")} ${String(t.data.mvKind)} by ${String(t.data.mvSeat)} +${tick - top} from y ${fromY.toFixed(3)}${lay.get(id) ? "" : " NOT LAIN"}`);
          if (t.data.mvKind !== "top_up" && !lay.get(id)) bad.push(`tick ${tick}: ${id} stamped ${String(t.data.mvKind)} from y ${fromY.toFixed(3)} (${((fromY - TABLE.feltY) * 1000).toFixed(0)} mm over the felt) before it lay`);
        }
        lastStamp.set(id, stamp);
        // Each stamp is asked anew: it has left under this one, and has to lie again before the next.
        if (t.data.mvKind !== "top_up") lay.set(id, false);
      }
      if (lies(t)) lay.set(id, true);
    }
  };
  readStamps(w.tick - 1, stacks(w));
  for (let n = 0; n < after - 1; n++) {
    engine.step(1);
    readStamps(w.tick - 1, stacks(w));
  }
  const ids0 = stacks(w).map((t) => t.id).sort();
  const before = countsOf(w);
  const where0 = waited.map((id) => { const t = stacks(w).find((x) => x.id === id)!; return `${t.where}${t.data.path === true ? " on its way" : ""} y ${t.p[1].toFixed(3)}`; });
  const change = what(w, w.tick, waited);
  const want: Counts = { ...before };
  for (const k of Object.keys(change) as (keyof Counts)[]) want[k] += change[k]!;
  expect(countsOf(w), "the counts on the tick of the call").toEqual(want);
  // The game goes on (other seats pay and are paid): only what the call changed is held, by the stacks that waited and the ids.
  let lastTick = 0;
  for (let n = 0; n < 400; n++) {
    engine.step(1);
    const tick = w.tick - 1;
    lastTick = tick;
    const now = stacks(w);
    const ids = now.map((t) => t.id);
    if (new Set(ids).size !== ids.length) bad.push(`tick ${tick}: an id twice`);
    for (const id of ids0) if (!ids.includes(id)) bad.push(`tick ${tick}: ${id} is gone`);
    readStamps(tick, now);
  }
  const end = waited.map((id) => stacks(w).find((x) => x.id === id)!);
  return { w, top, waited, where0, before, bad, said, end, lastTick };
};

describe("a payment that waits for a top up, and what comes before the top up is over", () => {
  const AFTERS = (process.env.AFTERS ?? "40,104").split(",").map(Number);
  for (const after of AFTERS) {
    it(`+${after}: the pot is pushed to Vince: his by count on the tick, none sent from the air, all lie on his piles in the end`, () => {
      let pot = 0;
      const r = run(after, (w, tick) => {
        pot = worthOf(potOf(w.things));
        expect(potTo(w.things, "Vince", pot, tick, clockNumbers(), { seat: "Sal", kind: "pot" }), "stacks of the pot sent").toBe(pot);
        return { Vince: pot, pot: -pot };
      });
      console.log(`EARLY +${after} pot to Vince (${pot}): waited ${r.waited.join(",")} then ${r.where0.join(" | ")}; stamps: ${r.said.join("; ") || "none"}; misses ${r.bad.length}`);
      expect(r.waited.length, "stacks that waited").toBe(4);
      expect(r.bad).toEqual([]);
      for (const t of r.end) {
        expect(lies(t), `${t.id} lies in the end`).toBe(true);
        expect(t.owner, `${t.id}: its owner`).toBe("Vince");
        expect(typeof t.data.potWait, `${t.id} waits no more`).toBe("undefined");
        expect(Math.hypot(t.p[0] - -0.859, t.p[2]), `${t.id} lies at Vince's side of the felt`).toBeLessThan(0.6);
      }
    });
  }
  it("+40: two of the pot come back to Donnie: his by count on the tick, they lie on his pile with the top up and go nowhere", () => {
    const r = run(40, (w, tick) => {
      expect(potTo(w.things, "Donnie", 2, tick, clockNumbers(), { seat: "Donnie", kind: "take_back" })).toBe(2);
      return { Donnie: 2, pot: -2 };
    });
    console.log(`EARLY +40 two back to Donnie: stamps: ${r.said.join("; ") || "none"}; in the end ${r.end.map((t) => `${t.id.replace("stack.", "")} ${t.owner ?? "pot"} ${lies(t) ? "lies" : "NOT lying"}`).join(", ")}; misses ${r.bad.length}`);
    expect(r.bad).toEqual([]);
    for (const t of r.end) expect(lies(t), `${t.id} lies in the end`).toBe(true);
  });
  it("+40: the whole pot comes to Donnie himself: the four are his again, lie on his piles with the top up and get no other stamp", () => {
    let pot = 0;
    const r = run(40, (w, tick) => {
      pot = worthOf(potOf(w.things));
      expect(potTo(w.things, "Donnie", pot, tick, clockNumbers(), { seat: "Sal", kind: "pot" })).toBe(pot);
      return { Donnie: pot, pot: -pot };
    });
    console.log(`EARLY +40 the whole pot (${pot}) to Donnie: stamps: ${r.said.join("; ") || "none"}; in the end ${r.end.map((t) => `${t.id.replace("stack.", "")} ${t.owner ?? "pot"} pile ${String(t.data.pile)} ${lies(t) ? "lies" : "NOT lying"} y ${t.p[1].toFixed(3)}`).join(", ")}; misses ${r.bad.length}`);
    expect(r.bad).toEqual([]);
    expect(r.said, "stamps other than the top up's on the four").toEqual([]);
    for (const t of r.end) {
      expect(lies(t), `${t.id} lies in the end`).toBe(true);
      expect(t.owner, `${t.id}: its owner`).toBe("Donnie");
      expect(Number(t.data.pile), `${t.id}: a pile of his`).toBeGreaterThanOrEqual(0);
      expect(typeof t.data.potWait, `${t.id} waits no more`).toBe("undefined");
    }
  });
  it("+40: Donnie pays two more: counted once each, the six go to the pot after the top up, none from the air", () => {
    const r = run(40, (w, tick, waited) => {
      const took = pushToPot(w.things, "Donnie", 2, tick, clockNumbers(), { seat: "Donnie", kind: "raise" });
      expect(took.length).toBe(2);
      for (const t of took) expect(waited.includes(t.id), `${t.id} was not one that waited already`).toBe(false);
      return { Donnie: -2, pot: 2 };
    });
    console.log(`EARLY +40 Donnie pays two more: stamps: ${r.said.join("; ") || "none"}; misses ${r.bad.length}`);
    expect(r.bad).toEqual([]);
    for (const t of r.end) {
      expect(lies(t), `${t.id} lies in the end`).toBe(true);
      expect(typeof t.data.potWait, `${t.id} waits no more`).toBe("undefined");
    }
  });
  it("+40: the pot to Vince, and Vince pays all he has and one more at once: the one not yet his on the felt is the pot's again, none made", () => {
    let all = 0, n0 = 0;
    const r = run(40, (w, tick) => {
      const pot = worthOf(potOf(w.things));
      potTo(w.things, "Vince", pot, tick, clockNumbers(), { seat: "Sal", kind: "pot" });
      n0 = stacks(w).length;
      const his = moneyOf(w.things, "Vince").filter((t) => t.kind === "stack");
      const here = his.filter((t) => typeof t.data.potWait !== "string").length;
      all = here + 1;
      const took = pushToPot(w.things, "Vince", all, tick, clockNumbers(), { seat: "Vince", kind: "bet" });
      expect(took.length + 1, "stacks his payment took, and the one that waits").toBe(all);
      expect(stacks(w).length, "no stack is made for it").toBe(n0);
      return { Vince: pot - all, pot: -pot + all };
    });
    console.log(`EARLY +40 pot to Vince and he pays ${all}: stamps: ${r.said.join("; ") || "none"}; in the end ${r.end.map((t) => `${t.id.replace("stack.", "")} ${t.owner ?? "pot"} ${lies(t) ? "lies" : "NOT lying"}`).join(", ")}; misses ${r.bad.length}`);
    expect(r.bad).toEqual([]);
    for (const t of r.end) expect(lies(t), `${t.id} lies in the end`).toBe(true);
  });
  // THE SAME THREE WITH THE PAYMENT IN THE AIR (the lead's B8369, B8390, Dec 16, 2026): 104 ticks after the top up the
  // wait is over (topupways.ts: 85 ticks on) and the four of Donnie's call are on their way from his pile to the heap.
  const inTheAir = (r: ReturnType<typeof run>) => expect(r.where0.every((x) => x.startsWith("air on its way")), `the four are in the air at the call: ${r.where0.join(" | ")}`).toBe(true);
  it("+104: two of the pot come back to Donnie: they are taken from what lies; the four in the air land in the pot and stay the pot's", () => {
    const r = run(104, (w, tick) => {
      expect(potTo(w.things, "Donnie", 2, tick, clockNumbers(), { seat: "Donnie", kind: "take_back" })).toBe(2);
      return { Donnie: 2, pot: -2 };
    });
    console.log(`EARLY +104 two back to Donnie: stamps: ${r.said.join("; ") || "none"}; in the end ${r.end.map((t) => `${t.id.replace("stack.", "")} ${t.owner ?? "pot"} ${lies(t) ? "lies" : "NOT lying"}`).join(", ")}; misses ${r.bad.length}`);
    inTheAir(r);
    expect(r.bad).toEqual([]);
    for (const t of r.end) {
      expect(lies(t), `${t.id} lies in the end`).toBe(true);
      expect(t.owner, `${t.id}: the pot's`).toBe(null);
      expect(typeof t.data.potWait, `${t.id} waits for nothing`).toBe("undefined");
    }
  });
  it("+104: all of the pot but two comes back to Donnie: two of the four in the air are his by count on the tick, land in the heap and then come back; none from the air", () => {
    let pot = 0;
    const r = run(104, (w, tick) => {
      pot = worthOf(potOf(w.things));
      expect(potTo(w.things, "Donnie", pot - 2, tick, clockNumbers(), { seat: "Donnie", kind: "take_back" })).toBe(pot - 2);
      return { Donnie: pot - 2, pot: -(pot - 2) };
    });
    console.log(`EARLY +104 the pot (${pot}) but two back to Donnie: stamps: ${r.said.join("; ") || "none"}; in the end ${r.end.map((t) => `${t.id.replace("stack.", "")} ${t.owner ?? "pot"} ${lies(t) ? "lies" : "NOT lying"} y ${t.p[1].toFixed(3)}`).join(", ")}; misses ${r.bad.length}`);
    inTheAir(r);
    expect(r.bad).toEqual([]);
    expect(r.end.map((t) => String(t.owner)).sort(), "whose the four are in the end").toEqual(["Donnie", "Donnie", "null", "null"]);
    for (const t of r.end) {
      expect(lies(t), `${t.id} lies in the end`).toBe(true);
      expect(typeof t.data.potWait, `${t.id} waits for nothing`).toBe("undefined");
      if (t.owner === "Donnie") expect(Math.hypot(t.p[0] - 0.857, t.p[2]), `${t.id} lies at Donnie's side of the felt`).toBeLessThan(0.6);
    }
    // Each that came back was stamped take_back once, after it lay in the heap (no stamp given in the air: `bad`).
    expect(r.said.filter((x) => x.includes(" take_back by Donnie ")).length, "stamps take_back on the four").toBe(2);
  });
  it("+104: the same, sent as the table sends it (the dealer's, to Donnie): the two that land first and then come back carry their seat as those taken at once do", () => {
    // The lead's B8496 (Dec 16, 2026): "Keep open the no-seat case until you can show where the path actually fires."
    // Here it fires: more comes back than lies, so two of the payment in the air are his by count, land in the heap
    // and are sent on a tick later (money.ts, potLand and stepPotWaits). The seat the table wrote for the return
    // (`to`, the stamp's mvTo: handsteps.ts stampMen waits for the dealer's gesture to that seat by it) has to be on
    // those two as it is on the ones taken where they lay.
    let pot = 0;
    const r = run(104, (w, tick) => {
      pot = worthOf(potOf(w.things));
      expect(potTo(w.things, "Donnie", pot - 2, tick, clockNumbers(), { seat: "Sal", kind: "take_back", to: "Donnie" })).toBe(pot - 2);
      return { Donnie: pot - 2, pot: -(pot - 2) };
    });
    inTheAir(r);
    expect(r.bad).toEqual([]);
    const later = r.end.filter((t) => t.owner === "Donnie");
    const atOnce = (r.w.things.list as Thing[]).filter((t) => t.kind === "stack" && t.data.mvKind === "take_back" && !r.waited.includes(t.id));
    console.log(`EARLY +104 to Donnie by the dealer: taken at once ${atOnce.length}, seat written on ${atOnce.filter((t) => t.data.mvTo === "Donnie").length}; sent on after landing ${later.length}: ${later.map((t) => `${t.id.replace("stack.", "")} ${String(t.data.mvKind)} by ${String(t.data.mvSeat)} to ${String(t.data.mvTo)}`).join(", ")}`);
    expect(later.length, "of the four in the air, his in the end").toBe(2);
    expect(atOnce.length, "taken where they lay").toBeGreaterThan(0);
    expect(atOnce.map((t) => String(t.data.mvTo)), "the seat on those taken at once").toEqual(atOnce.map(() => "Donnie"));
    expect(later.map((t) => `${String(t.data.mvKind)} by ${String(t.data.mvSeat)} to ${String(t.data.mvTo)}`), "the seat on those sent on after landing").toEqual(["take_back by Sal to Donnie", "take_back by Sal to Donnie"]);
    // ONE TOP A RETURN (the men's builder's ask, 4:53 AM MT Dec 16: his giver takes the highest stack of a gesture
    // into the hand and reads which it is from the stamp): every stack of one send carries the same top, the place
    // the highest of them lay (mvTx, mvTy, mvTz = that one's mvFx, mvFy, mvFz); that one is nth 0; mvOf is their
    // number. Those sent on after landing: see below.
    const topOf = (t: Thing) => [Number(t.data.mvTx), Number(t.data.mvTy), Number(t.data.mvTz)].map((x) => x.toFixed(6)).join(",");
    const fromOf = (t: Thing) => [Number(t.data.mvFx), Number(t.data.mvFy), Number(t.data.mvFz)].map((x) => x.toFixed(6)).join(",");
    {
      const first = atOnce.filter((t) => Number(t.data.mvNth) === 0);
      const highest = Math.max(...atOnce.map((t) => Number(t.data.mvFy)));
      console.log(`EARLY +104 one top, taken at once: ${atOnce.length} stacks, tops ${new Set(atOnce.map(topOf)).size}, nth 0 on ${first.length}, its from ${first[0] ? fromOf(first[0]) : "-"}, the top ${topOf(atOnce[0]!)}, mvOf ${[...new Set(atOnce.map((t) => Number(t.data.mvOf)))].join(",")}`);
      // CHANGED (the lead's B8553 and B8560, Dec 16, 2026: five stacks a gesture at the most, a larger return is
      // carries one after the other). It read: one top on all 28. This made return is 28 stacks, far over the
      // game's six: now ONE TOP A CARRY, the place the first stack of that carry lay; the carries are five each
      // and the rest, in the order they go; the first carry's top is the highest of all, as it was.
      const carries = new Map<number, Thing[]>();
      for (const t of [...atOnce].sort((a, b) => Number(a.data.mvNth) - Number(b.data.mvNth))) carries.set(Number(t.data.mvCarry ?? 0), [...(carries.get(Number(t.data.mvCarry ?? 0)) ?? []), t]);
      expect([...carries.keys()], "taken at once: carries from 0, in the order they go").toEqual(Array.from({ length: Math.ceil(atOnce.length / 5) }, (_, c) => c));
      for (const [c, mine] of carries) {
        expect(mine.length, `carry ${c}: five, the last what is left`).toBe(Math.min(5, atOnce.length - 5 * c));
        expect(mine.map((t) => Number(t.data.mvNth)), `carry ${c}: its stacks are next to each other in the order they go`).toEqual(mine.map((_, k) => 5 * c + k));
        expect(new Set(mine.map(topOf)).size, `carry ${c}: one top on all of it`).toBe(1);
        expect(topOf(mine[0]!), `carry ${c}: the top is where its first stack lay`).toBe(fromOf(mine[0]!));
      }
      expect(first.length, "taken at once: one stack is nth 0").toBe(1);
      expect(topOf(first[0]!), "taken at once: the top of the first carry is where the nth 0 stack lay").toBe(fromOf(first[0]!));
      expect(Number(first[0]!.data.mvFy), "taken at once: the nth 0 stack is the highest").toBe(highest);
      expect([...new Set(atOnce.map((t) => Number(t.data.mvOf)))], "taken at once: mvOf is their number").toEqual([atOnce.length]);
    }
    // THE GROUP OF A RETURN (the lead's B8528 and B8534, Dec 16, 2026: "For multi-stack return make one real bundle
    // under the hand if reachable ... All stacks must have a physical cause"; "For disjoint stacks consider a short
    // gathering sweep inside the approach then taking the group"). The dealer's giver is asked one stack at a time;
    // to take his hand over every stack of the return it has to know where each lies. So every stack of one return
    // of more than one carries the places all of them lay, in the order they go (mvGroup, JSON text; the move's
    // `group`). BEFORE: no such word on any.
    {
      const want = JSON.stringify([...atOnce].sort((a, b) => Number(a.data.mvNth) - Number(b.data.mvNth)).map((t) => [Number(t.data.mvFx), Number(t.data.mvFy), Number(t.data.mvFz)]));
      console.log(`EARLY +104 the group, taken at once: ${atOnce.length} stacks, group written on ${atOnce.filter((t) => typeof t.data.mvGroup === "string").length}, texts ${new Set(atOnce.map((t) => String(t.data.mvGroup))).size}, as the froms in nth order ${atOnce.filter((t) => t.data.mvGroup === want).length}; sent on after landing with a group ${later.filter((t) => "mvGroup" in t.data).length}`);
      expect(atOnce.length, "a return of more than one").toBeGreaterThan(1);
      // CHANGED with the carries (B8553, B8560): it read: one list of all 28 on each, and the landing of nth 0.
      // Now each carry is its own group: the froms of its own stacks in the order they go, and the landing of its
      // own first stack; a carry of one stack has no list.
      const all = JSON.parse(want) as number[][];
      const sorted = [...atOnce].sort((a, b) => Number(a.data.mvNth) - Number(b.data.mvNth));
      for (const t of sorted) {
        const c = Number(t.data.mvCarry ?? 0);
        const mine = sorted.filter((x) => Number(x.data.mvCarry ?? 0) === c);
        if (mine.length < 2) {
          expect("mvGroup" in t.data, `${t.id}: a carry of one has no group`).toBe(false);
          continue;
        }
        expect(t.data.mvGroup, `${t.id}: the group is the froms of its carry, in the order they go`).toBe(JSON.stringify(all.slice(5 * c, 5 * c + mine.length)));
        expect([t.data.mvGroupX, t.data.mvGroupZ], `${t.id}: the group's landing is its carry's first's`).toEqual([mine[0]!.data.toX, mine[0]!.data.toZ]);
      }
    }
    // MEASURED: the two of the payment land on ticks of their own, so each is sent on as a send of one: its top is
    // its own place, nth 0, mvOf 1, and it has no group.
    console.log(`EARLY +104 one top, sent on after landing: ${later.map((t) => `${t.id.replace("stack.", "")} first ${String(t.data.mvFirst)} top ${topOf(t)} from ${fromOf(t)} nth ${String(t.data.mvNth)} of ${String(t.data.mvOf)}`).join("; ")}`);
    for (const t of later) expect([topOf(t), Number(t.data.mvNth), Number(t.data.mvOf)], `${t.id}: a send of its own`).toEqual([fromOf(t), 0, 1]);
    for (const t of later) expect("mvGroup" in t.data, `${t.id}: a send of one has no group`).toBe(false);
  });
  it("+104: the pot to Vince, and Vince pays all he has and one more at once: the one still in the air is the pot's again and lies there, none made, none from the air", () => {
    let all = 0, n0 = 0;
    const r = run(104, (w, tick) => {
      const pot = worthOf(potOf(w.things));
      potTo(w.things, "Vince", pot, tick, clockNumbers(), { seat: "Sal", kind: "pot" });
      n0 = stacks(w).length;
      const his = moneyOf(w.things, "Vince").filter((t) => t.kind === "stack");
      const here = his.filter((t) => typeof t.data.potWait !== "string").length;
      expect(his.length - here, "stacks his by count and still in the air").toBe(4);
      all = here + 1;
      const took = pushToPot(w.things, "Vince", all, tick, clockNumbers(), { seat: "Vince", kind: "bet" });
      expect(took.length + 1, "stacks his payment took, and the one in the air").toBe(all);
      expect(stacks(w).length, "no stack is made for it").toBe(n0);
      return { Vince: pot - all, pot: -pot + all };
    });
    console.log(`EARLY +104 pot to Vince and he pays ${all}: stamps: ${r.said.join("; ") || "none"}; in the end ${r.end.map((t) => `${t.id.replace("stack.", "")} ${t.owner ?? "pot"} ${lies(t) ? "lies" : "NOT lying"}`).join(", ")}; misses ${r.bad.length}`);
    inTheAir(r);
    expect(r.bad).toEqual([]);
    expect(r.end.map((t) => String(t.owner)).sort(), "whose the four are in the end").toEqual(["Vince", "Vince", "Vince", "null"]);
    for (const t of r.end) {
      expect(lies(t), `${t.id} lies in the end`).toBe(true);
      expect(typeof t.data.potWait, `${t.id} waits for nothing`).toBe("undefined");
    }
  });
  // A STACK THAT WAITS ON ITS PAYER'S PILE IS NO PIECE OF THE HEAP (the lead's B8375, Dec 16, 2026: "seed 9 stacks").
  // It is the pot's by count while it waits, and the heap's rule took it for a piece of the heap on its way: where
  // the felt of the heap's room was full, another seat's payment was sent squarely ON it, to the payer's pile.
  // MEASURED before (tests/table.pilesapart, night.first seed 9, tick 114538 on): Donnie's raise of 4 went to Sal's
  // two piles onto the four of Sal's call that waited for his top up, lay there 50 ticks, and stood 12 to 18 mm in
  // the air when Sal's call left from under it.
  it("+40: Vince and Sal pay all they have while the four wait: every stack is sent inside the line, none to Donnie's pile", () => {
    let sent: { id: string; to: [number, number] }[] = [];
    let paid = 0;
    const r = run(40, (w, tick) => {
      const change: Partial<Counts> = { pot: 0 };
      for (const seat of ["Vince", "Sal"] as const) {
        const n = moneyOf(w.things, seat).filter((t) => t.kind === "stack").length;
        const took = pushToPot(w.things, seat, n, tick, clockNumbers(), { seat, kind: "raise" });
        expect(took.length, `${seat}'s stacks taken`).toBe(n);
        sent = sent.concat(took.map((t) => ({ id: t.id, to: [Number(t.data.toX), Number(t.data.toZ)] as [number, number] })));
        change[seat] = -n;
        change.pot! += n;
        paid += n;
      }
      return change;
    });
    const off = sent.filter((x) => !(Math.hypot(x.to[0], x.to[1]) < 0.16));
    const end = sent.map((x) => stacks(r.w).find((t) => t.id === x.id)!);
    const offEnd = end.filter((t) => !(Math.hypot(t.p[0], t.p[2]) < 0.16) || !lies(t));
    console.log(`EARLY +40 Vince and Sal pay ${paid}: sent outside the line ${off.length}${off.length ? ` (${off.slice(0, 4).map((x) => `${x.id} to (${(x.to[0] * 1000).toFixed(0)}, ${(x.to[1] * 1000).toFixed(0)})`).join("; ")})` : ""}; in the end not lying inside the line ${offEnd.length}; the four: ${r.end.map((t) => `${t.id.replace("stack.", "")} ${t.owner ?? "pot"} ${lies(t) ? "lies" : "NOT lying"} (${(t.p[0] * 1000).toFixed(0)}, ${(t.p[1] * 1000).toFixed(0)}, ${(t.p[2] * 1000).toFixed(0)})`).join(", ")}; misses ${r.bad.length}`);
    expect(paid, "stacks paid").toBeGreaterThan(30);
    expect(off.map((x) => x.id), "sent to a place outside the line").toEqual([]);
    expect(offEnd.map((t) => t.id), "not lying inside the line in the end").toEqual([]);
    expect(r.bad).toEqual([]);
    for (const t of r.end) {
      expect(lies(t), `${t.id} lies in the end`).toBe(true);
      expect(typeof t.data.potWait, `${t.id} waits no more`).toBe("undefined");
    }
  });
});
