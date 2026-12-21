// Synthetic boundary check only. No night, hands, flight, or mechanical drop.
import { expect, it } from "vitest";
import { config } from "../../src/core/config";
import { emptyWorld, type Vec3 } from "../../src/core/world";
import { makeThing } from "../../src/scenes/table/things";
import { newNoiseMemory, noisesHeard } from "../../src/shop/hears";
import { createShopEngine, resolveSoundPlacement } from "../../src/shop/engine";

it("B16016: floor contact is a copy; absent and invalid places fall back, never follow the dart", () => {
  const w = emptyWorld(config, config.seed, "capture", "hand.before-draw");
  const engine = createShopEngine();
  const mem = newNoiseMemory();
  const dart = makeThing(w.things, "dart", [.2,1,.4], { id: "unit.dart" });
  const hear = () => noisesHeard(w, 0, config.clock.tickHz, mem);
  expect(hear()).toEqual([]);
  const point: Vec3 = [.8,.006,.45];
  const row = { what: "landed", id: dart.id, on: "floor", speed: 2, at: point } as const;
  w.things.happened = [row];
  const [noise] = hear();
  expect(noise).toEqual({ id: "darts.bounce", source: "floor", thing: dart.id });
  const snap = mem.dartImpact.get(noise!)!;
  point[0] = -.8;
  expect(snap).toEqual([.8,.006,.45]);
  engine.heardNoise(noise!.id, noise!.source, noise!.thing, mem.speed.get(noise!), snap);
  snap[2] = -.45;
  dart.p = [-.9,.25,.95];
  const bad: Vec3 = [NaN,.006,.45];
  w.things.happened = [{ ...row, at: bad }];
  const [invalid] = hear();
  expect(invalid).toEqual(noise);
  expect(mem.dartImpact.get(invalid!)).toBeUndefined();
  engine.heardNoise("darts.bounce", "floor", dart.id, 2, bad);
  engine.heardNoise("darts.bounce", "floor", dart.id, 2);
  w.things.happened = [{ ...row, on: "Sal" }];
  expect(hear()).toEqual([]);
  engine.useItem({ item: "darts", kind: "throw_at_man", man: "Sal", caught: false });
  engine.syncWorld(w);
  const rows = w.sound.events.filter(s => s.id === "darts.bounce").map(s => [s.action, s.source, s.at]);
  console.log("B16016", JSON.stringify({ original: [.2,1,.4], moved: dart.p, rows }));
  const fallback = ["play","floor",[0,.02,.3]];
  expect(rows).toEqual([
    ["play","floor",[.8,.006,.45]], fallback, fallback,
    ["play","Sal",resolveSoundPlacement("Sal", w, config).at],
  ]);
});
