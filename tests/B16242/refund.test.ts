import { beforeAll, expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config, clockNumbers } from "../../src/core/config";
import { createRandom } from "../../src/core/random";
import { emptyWorld, stillInputs, type Vec3 } from "../../src/core/world";
import { seatThree } from "../../src/scenes/men/nightwrists.tool";
import { registerSalHandSteps } from "../../src/scenes/sal/built/handsteps";
import type { BuiltSal } from "../../src/scenes/sal/built/man";
import { actionMarks } from "../../src/scenes/sal/puppet/api";
import { drawnOnMove, stepsOnMove } from "../../src/scenes/table/onmove";
import { createSoundSystem } from "../../src/sound/system";
import { readTheList } from "../../src/sound/testing/listread";

beforeAll(async () => { console.log((await readTheList()).said); });

// men.refund's live price and leave. No assigned action, stamp, arm, payment or sound.
it("one handling at the first visible refund hold, not the empty grab or the release", async () => {
  const seated = await seatThree("rough");
  const off = registerSalHandSteps(seated.men.Sal as unknown as BuiltSal, config);
  try {
    const night = startNight({ preset: "night.first", seed: 1987, mode: "live", autoplay: true });
    const { engine } = night, w = engine.world;
    let take = -1, leave = -1, grab = -1, since = -1, lying = -1;
    night.setSource({ name: "keys", at(tick) {
      const frame = stillInputs(tick, config);
      if (tick === 4000) frame.presses.push("shop.buy:boombox");
      if (take >= 0 && tick === take + 200) {
        leave = tick;
        frame.presses.push('move:{"do":"leave"}');
      }
      return frame;
    } });
    const contacts = new Map<string, { tick: number; p: Vec3; release: number }>();
    while (w.tick < 9000 && (lying < 0 || w.tick <= lying + 100)) {
      const tick = w.tick;
      engine.step(1);
      if (take < 0 && w.things.owedTaken) take = w.things.owedTaken.tick;
      const back = w.things.owedBack;
      if (!back) continue;
      const pieces = back.things.map(id => w.things.list.find(t => t.id === id)!);
      const sal = w.men.Sal;
      if (sal.action === "break a roll" && sal.args[0] === "refund") {
        since = sal.actionSince;
        for (const m of actionMarks(w, "Sal")) if (m.mark === "grab" && m.tick === tick) grab = tick;
        for (const t of pieces) {
          const plan = stepsOnMove(w.things.list, t);
          if (!plan || plan.alone || plan.steps.touch !== tick) continue;
          const d = drawnOnMove(w, t, tick)!;
          expect([plan.move.kind, plan.move.actionSince, t.data.owedBack, t.owner, d.hidden, d.part])
            .toEqual(["refund", since, back.tick, "You", false, "rides"]);
          expect(d.p.every(Number.isFinite)).toBe(true);
          contacts.set(t.id, { tick, p: [...d.p], release: plan.steps.letGo });
        }
      }
      if (lying < 0 && pieces.every(t => t.where === "table" && t.asleep && !t.data.path)) lying = tick;
    }
    const back = w.things.owedBack!;
    const rows = w.sound.events.filter(e => e.id === "money.handle" && e.tick >= leave);
    console.log(JSON.stringify({ take, leave, back, since, grab, contacts: [...contacts], lying, end: w.tick, rows }));
    expect(take).toBeGreaterThan(4000);
    expect(leave).toBe(take + 200);
    expect(back.stacks).toBeGreaterThan(1);
    expect(contacts.size).toBe(back.stacks);
    const first = contacts.get(back.things[0]!)!;
    expect(grab).toBe(since + 16);
    expect(first.tick).toBe(since + 29);
    expect(first.release).toBe(since + 43);
    expect(lying).toBeGreaterThan(first.release);
    expect(w.tick).toBeGreaterThan(lying + 100);
    expect(rows.map(e => [e.action, e.tick, e.at, e.loop])).toEqual([["play", first.tick, first.p, false]]);
  } finally { off(); seated.leave(); }
}, 100_000);

// Sound-unit controls: same Sal action, with no returned stack at all.
for (const refund of [false, true]) it(refund ? "no return, no handling" : "normal change keeps its grab", () => {
  const w = emptyWorld(config, config.seed);
  const ctx = { config, random: createRandom(config.seed), clock: clockNumbers(config) };
  const system = createSoundSystem({ gameSounds: false });
  system.init?.(w, ctx);
  Object.assign(w.men.Sal, { action: "break a roll", args: refund ? ["refund"] : [],
    variant: 0, actionSince: 100, actionUntil: 152 });
  for (w.tick = 100; w.tick < 152; w.tick++) system.step(w, stillInputs(w.tick, config), w.tick, ctx);
  expect(w.sound.events.filter(e => e.id === "money.handle").map(e => [e.tick, e.source]))
    .toEqual(refund ? [] : [[116, "seat:Sal"]]);
});
