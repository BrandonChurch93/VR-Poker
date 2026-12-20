import { expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { clockNumbers, config } from "../../src/core/config";
import { createRandom } from "../../src/core/random";
import { emptyWorld, type Pose } from "../../src/core/world";
import { system } from "../../src/scenes/table";
import { stepBroken } from "../../src/scenes/table/acts";
import { glassReturnAt } from "../../src/scenes/table/glass-return";
import { carriedGlassOf } from "../../src/scenes/table/glasshold";
import { qOnItsSide } from "../../src/scenes/table/kinds";
import { TABLE } from "../../src/scenes/table/layout";
import { layAt, thingById } from "../../src/scenes/table/things";

const clock = clockNumbers();
const away: Pose = { p: [0, 1.2, 0.9], q: [0, 0, 0, 1] };
const down: Pose = { p: away.p, q: [-Math.SQRT1_2, 0, 0, Math.SQRT1_2] };

it("leaves Donnie's drink alone through a real hand, then returns that one glass via his side", () => {
  const { engine } = startNight({ preset: "night.first", seed: 1987, autoplay: true, byHands: false });
  const w = engine.world, g = thingById(w.things, "glass.Donnie")!, home = [...g.p];
  layAt(w.things, g, 0.56, 1.3, g.q);
  g.data.fill = 0.31;
  const floor = [...g.p], owners = [];
  let reached = false, lifted = false;
  const sips = new Set<number>();
  for (let i = 0; i < 16000 && (w.game.view?.handNumber ?? 0) < 2; i++) {
    const before = w.game.view;
    engine.step(1);
    if (g.data.fill !== 0.31) throw Error("Drank from or refilled the fallen glass");
    if (!lifted && g.where === "floor") {
      if (g.p.some((x, j) => x !== floor[j])) throw Error("Moved during approach");
      if (w.men.Donnie.action === "sip") sips.add(w.men.Donnie.actionSince);
      if (carriedGlassOf(w, g, w.tick)) throw Error("Carried a floor glass to his mouth");
      const pose = glassReturnAt(w.things, "Donnie", w.tick);
      if (pose) {
        expect(before).toMatchObject({ stage: "none", handNumber: 1 });
        expect(pose.at[1]).toBeGreaterThan(TABLE.feltY - 0.1);
        reached = true;
      }
    } else if (!lifted) {
      expect(before).toMatchObject({ stage: "none", handNumber: 1 });
      expect(g.where).toBe("man");
      expect(g.p[1]).toBeCloseTo(TABLE.feltY - 0.06);
      lifted = true;
    }
    for (const e of w.things.happened) if (e.id === g.id && e.what === "came_back") owners.push(e.on);
  }
  expect(w.game.view?.handNumber).toBe(2);
  expect(w.sound.events.filter(e => e.action === "play" && e.id === "glass.down_felt" && e.source === "seat:Donnie")).toEqual([]);
  console.log({ scheduledSips: sips.size, fill: g.data.fill, owners, nextHand: w.tick });
  expect(reached && lifted).toBe(true);
  expect(owners).toEqual(["Donnie"]);
  expect(w.things.list.filter(t => t.kind === "glass" && t.owner === "Donnie")).toEqual([g]);
  expect(thingById(w.things, g.id)).toBe(g);
  expect(g.p).toEqual(home);
  expect(g.data.glassDebris).toBeUndefined();
});

it.each(["Sal", "Vince", "Donnie"] as const)("%s cancels even at pickup if either view returns or his hand is busy", man => {
  const w = emptyWorld(config, 1987);
  system.init(w, { config, clock, random: createRandom(1987) });
  const g = thingById(w.things, "glass." + man)!;
  g.data.tip = true;
  g.data.fill = 0;
  layAt(w.things, g, 0.56, 1.3, qOnItsSide(1));
  const floor = [...g.p], q = [...g.q];
  w.game.view = { stage: "none", handNumber: 1 } as never;
  w.men[man].action = "idle";
  const step = (raw: Pose | undefined, hands: Pose) => {
    w.hands.head = hands;
    stepBroken(w, raw, ++w.tick, clock);
  };
  const invalid: Pose = { ...away, q: [0, 0, 0, 0] };
  for (const [raw, hands] of [[down, away], [away, down], [undefined, away], [away, invalid]] as const) {
    for (let i = 0; i < 10; i++) step(away, away);
    expect(glassReturnAt(w.things, man, w.tick)!.at[1]).toBeGreaterThan(TABLE.feltY - 0.1);
    step(raw, hands);
    expect(g.data.glassSince).toBeUndefined();
    expect(g.p).toEqual(floor);
    expect(g.q).toEqual(q);
  }
  for (let i = 0; i < 10; i++) step(away, away);
  w.men[man].action = "push a bet";
  step(away, away);
  expect(g.data.glassSince).toBeUndefined();
  expect(g.data.tip).toBe(true);
  w.men[man].action = "idle";
  for (let i = 0; i < 10; i++) step(away, away);
  g.heldBy = "right";
  step(away, away);
  expect(g.data.glassSince).toBeUndefined();
  expect(g.heldBy).toBe("right");
  expect(g.p).toEqual(floor);
  g.heldBy = null;
  g.asleep = false;
  step(away, away);
  expect(g.data.glassSince).toBeUndefined();
  g.asleep = true;
  for (let i = 0; i < 11; i++) step(away, away);
  expect(g.where).toBe("man");
  expect(g.q).toEqual(q);
  for (let i = 0; i < 50; i++) step(down, down);
  expect(g.where).toBe("table");
  expect(g.data).toMatchObject({ fill: 0, tip: false });
  expect(w.things.happened.filter(e => e.id === g.id && e.what === "came_back")).toHaveLength(1);
});
