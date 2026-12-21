import { beforeAll, expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { emptyWorld, stillInputs, type Vec3 } from "../../src/core/world";
import { scriptedHands } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";
import { handOf } from "../../src/scenes/table/cards";
import { TABLE, placeOf } from "../../src/scenes/table/layout";
import { moneyOf } from "../../src/scenes/table/money";
import { placeOf as soundPlace } from "../../src/sound/places";
import { createSoundSystem } from "../../src/sound/system";
import { ctxOf } from "../../src/sound/testing/night";
import { readTheList } from "../../src/sound/testing/listread";

beforeAll(async () => { console.log((await readTheList()).said); });

// The ordinary hand from hands.qa5-bluff: ante and bet one real stack apiece.
it("each opponent's one fold sounds from the common discard pile, still on the move tick", () => {
  const n = startNight({ preset: "night.later", seed: 268, mode: "live", byHands: true, autoplay: false });
  const e = n.engine, w = e.world, hands = scriptedHands(config, tablePort, e.ctx.random);
  n.setSource(hands);
  const [x, z] = placeOf("discards").at;
  const pile: Vec3 = [x, TABLE.feltY, z];
  type Landing = { id: string; at: Vec3; delta: number; metres: number };
  const folds: { seat: string; tick: number; ids: string[]; landed: Landing[] }[] = [];
  let pushes = 0;
  function step(limit: number, done = () => false) {
    for (let i = 0; i < limit && !done(); i++) {
      const tick = w.tick;
      e.step(1);
      for (const m of w.hands.moves) if (m.do === "push_stacks") pushes++;
      for (const a of w.game.happenings) if (a.kind === "move" && a.move === "fold") {
        const cards = handOf(w.things, a.seat);
        console.log("hand", a.seat, cards.map(t => [t.id, t.data.slot, t.where, t.owner, t.heldBy, t.data.spot, t.data.path]));
        folds.push({ seat: a.seat, tick, ids: cards.map(t => t.id), landed: [] });
      }
      for (const h of w.things.happened) {
        if (h.what !== "landed" || h.on !== "felt" || h.speed !== 0) continue;
        const f = folds.find(row => row.ids.includes(h.id));
        if (!f) continue;
        const t = w.things.list.find(t => t.id === h.id)!;
        if (t.data.spot !== "discards" || t.data.mvSeat !== f.seat || t.data.mvKind !== "fold") continue;
        f.landed.push({ id: h.id, at: [...h.at], delta: tick - f.tick,
          metres: Math.hypot(h.at[0] - x, h.at[1] - pile[1], h.at[2] - z) });
      }
    }
  }
  function push() {
    const stack = moneyOf(w.things, "You").filter(t => t.kind === "stack" && t.where === "table" && !t.data.path)
      .sort((a, b) => b.p[1] - a.p[1] || a.p[0] - b.p[0])[0]!;
    const before = pushes;
    hands.add([{ do: "take", hand: "left", thing: stack.id }, { do: "put", hand: "left", at: [-.065, .074] },
      { do: "rest", hand: "left" }]);
    step(160, () => !!stack.heldBy);
    expect(stack.heldBy).toBe("left");
    step(450, () => pushes > before);
    expect(pushes).toBe(before + 1);
  }
  step(4000, () => w.game.pending?.actor === "You");
  expect(w.game.pending?.what).toBe("ante");
  step(30);
  push();
  step(5000, () => w.game.pending?.actor === "You");
  expect(w.game.pending?.what).toBe("turn");
  push();
  hands.add([{ do: "take", hand: "right", thing: "fan.You" }, { do: "look", hand: "right" }]);
  step(3000, () => folds.length === 3);
  step(160);
  const plays = w.sound.events.filter(r => r.id === "cards.toss");
  console.log(JSON.stringify({ pile, folds, plays }));
  expect(folds.map(f => f.seat)).toEqual(["Vince", "Sal", "Donnie"]);
  expect(plays).toHaveLength(3);
  for (const [i, f] of folds.entries()) {
    expect(f.ids).toHaveLength(5);
    expect(f.landed.map(r => r.id).sort()).toEqual([...f.ids].sort());
    for (const row of f.landed) {
      expect(row.delta).toBeGreaterThan(0);
      expect(row.metres).toBeLessThan(0.04);
    }
    expect(plays[i]).toMatchObject({ action: "play", tick: f.tick, source: "seat:" + f.seat, loop: false });
  }
  expect(plays.map(r => r.at)).toEqual([pile, pile, pile]);
}, 90000);

it.each(["Vince", "You", "disabled"] as const)("an abstract fold preserves the original fallback: %s", mode => {
  const w = emptyWorld(config, 268, "capture"), ctx = ctxOf(w.seed);
  const system = createSoundSystem({ gameSounds: mode !== "disabled" });
  system.init(w, ctx);
  const seat = mode === "You" ? "You" : "Vince";
  w.game.happenings = [{ kind: "move", hand: 1, tick: w.tick, seat, round: "before_draw", move: "fold",
    stacks: 0, dollars: 0, lastRaiseAllowed: false, allIn: false, raisedWhose: null, foldedWhenCheckWasFree: true,
    stacksSlidBack: 0, why: null }];
  system.step(w, stillInputs(w.tick, config), w.tick, ctx);
  const source = "seat:" + seat;
  expect(w.sound.events.filter(e => e.id === "cards.toss")).toMatchObject(mode === "disabled" ? [] :
    [{ source, at: soundPlace(source, w, config), tick: w.tick }]);
});
