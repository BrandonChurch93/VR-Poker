import { it, expect } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { createRandom } from "../../src/core/random";
import { emptyWorld, type Vec3 } from "../../src/core/world";
import { shell } from "../../src/scenes/room/index";
import { createShopEngine, resolveSoundPlacement } from "../../src/shop/engine";
import { createShopEngine as original } from "../../src/shop/engine.ts?x15936";
import { shopPlayback } from "../../src/sound/shop";

const men = ["Sal", "Donnie", "Vince"] as const;
type Man = typeof men[number];
const pair = ["tonic.splash", "tonic.grow"];
const seed = 1987;

// Only the hair preconditions are staged. Both sounds come from the real
// shake_on_man path, never manufactured for the placement assertion.
function shake(shop: ReturnType<typeof createShopEngine>, man: Man) {
  const hair = shop.recovery.hair;
  if (man === "Sal") hair.salBald = true;
  if (man === "Vince") hair.vinceHairCut = true;
  if (man === "Donnie") hair.donnieMulletCut = true;
  shop.useItem({ item: "tonic", kind: "shake_on_man", man });
}

function observe(make: typeof createShopEngine, man: Man, position?: Vec3) {
  const w = emptyWorld(config, seed, "live");
  const s = make({ startTick: 1203 });
  w.tick = s.tick;
  const play = shopPlayback({ config, clock: config.clock, random: createRandom(seed) });
  const p = position?.slice() as Vec3 | undefined;
  for (const actor of men) {
    if (actor === man && !p) continue;
    w.men[actor].headDrawn = {
      p: actor === man ? p! : [-.9, 1.1, .5], q: [0, 0, 0, 1],
      halfM: [.1, .12, .1], radiusM: .1,
      next: { p: [.55, 1.54, .55], q: [0, 0, 0, 1] },
    };
  }
  const seat = resolveSoundPlacement(man, w, config).at;
  // Non-tonic controls at the same named man and a real bottle-open use.
  s.sounds.push({ id: "shop.under", source: "Sal", tick: w.tick },
    { id: "shop.slide", source: "Sal", tick: w.tick });
  s.useItem({ item: "tonic", kind: "open" });
  shake(s, man);
  const hooks = structuredClone(s.sounds);
  const cursor = s.syncWorld(w, 0, play);
  expect(s.sounds).toEqual(hooks);
  expect(p).toEqual(position);
  const rows = w.sound.events;
  expect(rows.map(e => e.id)).toEqual(["shop.under", "shop.slide", "tonic.open", ...pair]);
  expect(rows.slice(3).every(e => e.source === man && e.tick === 1203 && e.action === "play")).toBe(true);
  const copy = structuredClone(rows);
  if (p) p[0] = .77;
  w.tick++;
  expect(s.syncWorld(w, cursor, play)).toBe(cursor);
  expect(rows).toEqual(copy);
  return { rows, seat };
}

it("X vs corrected placement: one pair per shake, three men, current drawn pose only", () => {
  expect(original).not.toBe(createShopEngine);
  const night = startNight({ mode: "live", seed, preset: "night.first", autoplay: false });
  const w = night.engine.world;
  const shop = night.set.shop.engine();
  const actual = [];
  for (const man of men) {
    night.engine.step(30);
    const tick = w.tick, first = w.sound.events.length;
    shake(shop, man);
    night.engine.step(1);
    const p = w.men[man].headDrawn!.p.slice() as Vec3;
    const events = w.sound.events.slice(first).filter(e => pair.includes(e.id));
    expect(events.map(e => [e.id, e.source, e.tick, e.at])).toEqual(pair.map(id => [id, man, tick, p]));
    const old = structuredClone(events);
    night.engine.step(3);
    expect(w.sound.events.slice(first).filter(e => pair.includes(e.id))).toEqual(old);
    actual.push({ man, tick, p, playback: events.map(e => [e.take, e.gain]) });

    const cases: [string, Vec3 | undefined, Vec3?][] = [
      ["drawn", p, p],
      ["moved", [.17, 1.36, -.27], [.17, 1.36, -.27]],
      ["clamp", [-99, 99, 99], [shell.xLeft, shell.ceiling, shell.zOutside]],
      ["absent", undefined], ["zero", [0, 0, 0]], ["below", [.2, -.1, .1]],
      ["nan", [NaN, 1.2, 0]], ["infinity", [0, 1.1, Infinity]],
      ["short", [1, 2] as unknown as Vec3],
    ];
    for (const [which, pos, expected] of cases) {
      const x = observe(original, man, pos);
      const fixed = observe(createShopEngine, man, pos);
      expect(x.rows.slice(3).map(e => e.at)).toEqual([x.seat, x.seat]);
      if (expected) expect(expected).not.toEqual(x.seat);
      expect(fixed.rows, man + " " + which).toEqual(x.rows.map(e =>
        pair.includes(e.id) && expected ? { ...e, at: expected } : e));
      if (which === "drawn") console.log("B15936 paired", man, JSON.stringify({ seat: x.seat, rows: fixed.rows }));
    }
  }
  console.log("B15936 joined", JSON.stringify(actual));
});
