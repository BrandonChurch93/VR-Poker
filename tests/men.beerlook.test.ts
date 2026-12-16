import { expect, it } from "vitest";
import { config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { makeSystems } from "../src/core/systems";
import { noTurn, stillInputs, type System, type Vec3 } from "../src/core/world";
import { reactionLook } from "../src/scenes/men/lineacts";
import { BEER, HAND, capPointOf, hold, makeThing } from "../src/scenes/table";
import { readTheList } from "../src/sound/testing/listread";

it("Vince watches the actual struggle, follows a lifted bottle, leaves off on a break and answers only once", async () => {
  await readTheList();
  const systems = makeSystems({ playerByHands: true }).systems;
  let x = -0.25, shut = false, id = "";
  const grip = (p: Vec3) => ({
    p: p.map((v, i) => v - HAND.gripOffset[i]) as Vec3, q: noTurn(),
  });
  // Supply only wrist poses. The real table owns capTicks and the event,
  // and the game and the talk decide if and when to play the line.
  const hands: System = { name: "test.holdBeer", slot: "hands", init() {}, step(w) {
    if (!id) return;
    const b = w.things.list.find(t => t.id === id)!;
    const { right, left } = w.hands;
    right.wrist = grip([x, 1.02, 0.64]);
    right.holds = id;
    right.pinch = 1;
    const p = capPointOf(b);
    left.wrist = grip(shut ? p : [p[0] - 0.29, p[1], p[2]]);
    left.holds = null;
    left.pinch = shut ? 1 : 0;
  } };
  const e = createEngine({ mode: "capture", seed: 1987, systems: [...systems, hands],
    before(w) { w.talk.memory.nightsPlayed = 1; },
    source: { name: "scripted", at: t => stillInputs(t, config) } });
  e.step(600);
  const w = e.world, v = w.men.Vince;
  const b = makeThing(w.things, "beer_bottle", [x, 1.02, 0.64], { owner: "You", data: { sealed: true, fill: 1 } });
  id = b.id;
  hold(w.things, id, "right", grip(b.p));
  e.step(12);
  expect(v.lookAt).not.toBe("beer-cap");
  shut = true;
  e.step(36);
  expect(v.lookAt).toBe("beer-cap");
  const at = [...v.lookPoint];
  x += 0.14;
  e.step(30);
  expect(v.lookAt).toBe("beer-cap");
  expect(v.lookPoint[0] - at[0]).toBeGreaterThan(0.10);
  expect(reactionLook(w, "Donnie", w.tick)).toBeNull();
  shut = false;
  e.step(16);
  expect(v.lookAt).not.toBe("beer-cap");
  expect(b.data.capTicks).toBeUndefined();
  shut = true;
  const begin = w.tick, goal = Math.round(BEER.struggleSeconds * config.clock.tickHz);
  const events: number[] = [], said: number[] = [];
  let watches = 0, after = 0;
  for (let i = 0; i < goal + 960; i++) {
    e.step(1);
    if (v.lookAt === "beer-cap") {
      if (i < goal) watches++;
      else if (i > goal + 8) after++;
    }
    if (w.things.happened.some(h => h.cue === "beer.struggle")) events.push(w.tick);
    if (w.talk.started.some(l => l.lineId === "C4.04")) said.push(w.tick);
  }
  console.log("MEASURED cap", { begin, goal, watches, after, events, said });
  expect(events).toEqual([begin + goal]);
  expect(watches).toBeGreaterThan(goal / 2);
  expect(after).toBe(0);
  expect(said).toHaveLength(1);
  expect(said[0]).toBeGreaterThanOrEqual(events[0]);
}, 60_000);
