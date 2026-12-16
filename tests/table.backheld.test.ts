// A STACK THAT COMES BACK IS TAKEN ONCE, AND THE POT'S PUSH DOES NOT TAKE IT AGAIN (the lead's B8542, Dec 16, 2026:
// yes to the return of several stacks under one hand "if nothing double-collects, payout cannot replace a held
// stack and the following action waits").
// With one hand over every stack of a return (B8528, B8534) the dealer's gesture is longer, and the stacks of a
// second return on the same tick wait where they lie until his gesture to their seat. So a stack is the receiver's
// by count from the game's tick while it still lies in the heap or rides under his hand. What must hold then:
//   - a second return on that tick takes none of the first's stacks (none collected twice);
//   - the pot pushed to a winner while they wait or ride takes none of them, and takes all the rest;
//   - each keeps its one take_back stamp, its first tick and its owner, and comes to rest on its owner's side.
// A made case on a real night: night.first, seed 1987, every system, autoplay, no man's body built (the table's own
// ways are what moves; with no body the stamp is written after the usual wait). On the first tick the pot is 8 or
// more stacks that all lie, the table is told, by its own calls and no game event: three back to Donnie and one
// back to Sal (the dealer's, each with its seat), and `LATER` ticks on the whole pot to Vince.
// Asserted by ids, owners, stamps and counts. Nothing here is read in a headset (Headset: UNKNOWN).
import { describe, expect, it, vi } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { makeSystems } from "../src/core/systems";
import type { Thing, World } from "../src/core/world";
import { moneyOf, potOf, potTo, worthOf } from "../src/scenes/table/money";

vi.setConfig({ testTimeout: 900_000 });
const stacks = (w: World): Thing[] => (w.things.list as Thing[]).filter((t) => t && t.kind === "stack" && t.where !== "away");
const lies = (t: Thing): boolean => t.where === "table" && t.data.path !== true && t.heldBy === null;

describe("stacks that come back, and the pot pushed while they are still on their way", () => {
  for (const later of (process.env.LATERS ?? "1,20,60").split(",").map(Number)) {
    it(`three back to Donnie and one to Sal on one tick, the pot to Vince ${later} ticks on: each taken once, none by the push`, () => {
      const set = makeSystems();
      const engine = createEngine({ seed: 1987, mode: "capture", preset: "night.first", config, systems: set.systems, autoplay: true });
      const w = engine.world;
      const ready = () => {
        const pot = potOf(w.things);
        return pot.length >= 8 && pot.every((t) => t.kind === "stack" && lies(t) && typeof t.data.potWait !== "string");
      };
      for (let i = 0; i < 60000 && !ready(); i++) engine.step(1);
      expect(ready(), "a pot of 8 or more stacks that all lie").toBe(true);
      const tick = w.tick;
      const pot0 = worthOf(potOf(w.things));
      const ids0 = stacks(w).map((t) => t.id).sort();
      const all0 = stacks(w).length;
      const own0 = { Donnie: worthOf(moneyOf(w.things, "Donnie")), Sal: worthOf(moneyOf(w.things, "Sal")) };
      // The two returns, as index.ts sends them (stacks_returned): the dealer's, each with its seat.
      const before = new Set(potOf(w.things).map((t) => t.id));
      expect(potTo(w.things, "Donnie", 3, tick, clockNumbers(), { seat: "Sal", kind: "take_back", to: "Donnie" })).toBe(3);
      const toDonnie = stacks(w).filter((t) => before.has(t.id) && t.owner === "Donnie").map((t) => t.id);
      expect(potTo(w.things, "Sal", 1, tick, clockNumbers(), { seat: "Sal", kind: "take_back", to: "Sal" })).toBe(1);
      const toSal = stacks(w).filter((t) => before.has(t.id) && t.owner === "Sal").map((t) => t.id);
      expect([toDonnie.length, toSal.length], "stacks each return took").toEqual([3, 1]);
      expect(toSal.filter((id) => toDonnie.includes(id)), "none taken by both returns").toEqual([]);
      const back = [...toDonnie, ...toSal];
      const whose = new Map<string, string>([...toDonnie.map((id) => [id, "Donnie"] as [string, string]), ...toSal.map((id) => [id, "Sal"] as [string, string])]);
      const byId = (id: string) => stacks(w).find((t) => t.id === id)!;
      const stampOf = (t: Thing) => `${String(t.data.mvKind)} by ${String(t.data.mvSeat)} to ${String(t.data.mvTo)} first ${String(t.data.mvFirst)}`;
      const stamp0 = new Map(back.map((id) => [id, stampOf(byId(id))]));
      // Where each was sent, on the tick of its return (its way's own end).
      const sentTo = new Map(back.map((id) => [id, [Number(byId(id).data.toX), Number(byId(id).data.toZ)] as [number, number]]));
      for (const id of back) expect(stamp0.get(id), `${id}: its stamp`).toBe(`take_back by Sal to ${whose.get(id)} first ${tick}`);
      expect(worthOf(potOf(w.things)), "the pot after the two returns").toBe(pot0 - 4);
      expect([worthOf(moneyOf(w.things, "Donnie")) - own0.Donnie, worthOf(moneyOf(w.things, "Sal")) - own0.Sal], "theirs by count on the tick: three and one").toEqual([3, 1]);
      // Read every tick: the four keep owner and stamp until each lies; no id is lost or twice.
      const bad: string[] = [];
      const lay = new Map(back.map((id) => [id, -1]));
      const read = (now: number) => {
        const ids = stacks(w).map((t) => t.id);
        if (new Set(ids).size !== ids.length) bad.push(`tick ${now}: an id twice`);
        for (const id of back) {
          const t = byId(id);
          if (!t) { bad.push(`tick ${now}: ${id} is gone`); continue; }
          if (t.owner !== whose.get(id)) bad.push(`tick ${now}: ${id} owner ${String(t.owner)}, was ${whose.get(id)}`);
          if (t.data.spot !== "pile") bad.push(`tick ${now}: ${id} spot ${String(t.data.spot)}`);
          if (lay.get(id)! < 0) {
            if ("mvKind" in t.data && stampOf(t) !== stamp0.get(id)) bad.push(`tick ${now}: ${id} stamp ${stampOf(t)}, was ${stamp0.get(id)}`);
            if (lies(t)) lay.set(id, now - tick);
          }
        }
      };
      let pushed = -1, still = 0, potAt = 0;
      const onTheWay: string[] = [];
      for (let n = 1; n <= 400; n++) {
        if (n === later) {
          // The pot's push, as index.ts sends it (pot_pushed), while the four are still on their way.
          for (const id of back) if (!lies(byId(id))) onTheWay.push(id);
          still = onTheWay.length;
          potAt = worthOf(potOf(w.things));
          const vince = worthOf(moneyOf(w.things, "Vince"));
          const took = new Set(potOf(w.things).map((t) => t.id));
          pushed = potTo(w.things, "Vince", potAt, w.tick, clockNumbers(), { seat: "Sal", kind: "pot" });
          expect(back.filter((id) => took.has(id)), "none of the four is a piece of the pot the push takes from").toEqual([]);
          expect(worthOf(moneyOf(w.things, "Vince")) - vince, "Vince's by count on the tick of the push").toBe(potAt);
          expect(worthOf(potOf(w.things)), "the pot after the push").toBe(0);
        }
        engine.step(1);
        read(w.tick - 1);
      }
      console.log(`BACKHELD +${later}: pot ${pot0} at tick ${tick}; back to Donnie ${toDonnie.join(",")}, to Sal ${toSal.join(",")}; at the push ${still} of 4 still on their way (${onTheWay.map((id) => id.replace("stack.", "")).join(",") || "none"}), the pot then ${potAt}, the push took ${pushed}; each lay +${back.map((id) => lay.get(id)).join(", +")}; stacks on the felt ${all0} then ${stacks(w).length}; misses ${bad.length}${bad.length ? ": " + bad.slice(0, 4).join(" | ") : ""}`);
      expect(pushed, "the push took the pot that was left, and no more").toBe(potAt);
      // The game goes on meanwhile (the men pay on): the pot at the push is what was left and what they paid since.
      expect(potAt, "the pot at the push is no less than what the returns left").toBeGreaterThanOrEqual(later === 1 ? pot0 - 4 : 0);
      expect(bad).toEqual([]);
      expect(stacks(w).map((t) => t.id).sort().filter((id) => ids0.includes(id)).length, "every stack that was there is there").toBe(ids0.length);
      for (const id of back) {
        const t = byId(id);
        expect(lay.get(id), `${id} came to lie`).toBeGreaterThan(0);
        const at = sentTo.get(id)!;
        expect(Math.hypot(t.p[0] - at[0], t.p[2] - at[1]), `${id} lies where its return sent it, on ${whose.get(id)}'s pile place`).toBeLessThan(0.001);
      }
    });
  }
});
