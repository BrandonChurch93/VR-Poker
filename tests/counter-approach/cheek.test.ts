import { afterAll, beforeAll, expect, it } from "vitest";
import { Object3D, Vector3 } from "three";
import { eyesFovDegrees, gameViews } from "../../src/capture/views";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { sub } from "../../src/hands/math";
import { mouseHands } from "../../src/hands/sources/mouse";
import { tablePort } from "../../src/hands/table-port";
import { BAR_MM, seatThree, type SeatedMen } from "../../src/scenes/men/nightwrists.tool";
import { returnAt, RETURNS } from "../../src/shop/returns";
import { readTheList } from "../../src/sound/testing/listread";

const k = config.clock.tickHz / config.clock.puppetStepHz;
const pos = (bone: Object3D) => bone.getWorldPosition(new Vector3());
let seats: SeatedMen;
beforeAll(async () => {
  await readTheList();
  seats = await seatThree("rough");
}, 90_000);
afterAll(() => seats?.leave());

// Play the actual three incidents by hand, not a counter planted on a rig.
// "back" sits down before contact; "moving" is still on the way at impact.
for (const route of ["slap-hold", "slap-back", "slap-moving", "slap-seat", "pat-hold", "pat-back"]) {
  it(route + ": the whole active hand stays clear until the landing drawing", () => {
    const { engine, setSource } = startNight({ preset: "night.later", seed: 1987, mode: "live", byHands: true, autoplay: false });
    const w = engine.world, rig = seats.men.Donnie;
    const { aim, from } = gameViews["room.v1"];
    const aspect = 16 / 9, how = route.startsWith("slap") ? "slap" : "pat";
    const mouse = mouseHands(config, tablePort, { aspect, fovDegrees: eyesFovDegrees(config, aspect), ahead: sub(aim, from) });
    setSource(mouse);
    const key = (code: string, down: boolean, shift = false) => mouse.push(w.tick, { type: "key", code, down, shift });
    while (w.tick < 1800 && w.game.pending?.actor !== "You") engine.step(1);
    engine.step(121);
    for (let order = 1; order <= 3; order++) {
      const [x, y] = mouse.screenOf(tablePort.headEggOf!(w, "Donnie")!.p)!;
      mouse.push(w.tick, { type: "move", x, y });
      engine.step(1);
      key("KeyE", true);
      key("KeyT", true, order === 3 && how === "slap");
      key("KeyT", false);
      if (order === 3 && route !== "slap-seat") break;
      engine.step(110);
      key("KeyE", false);
      if (order < 3) engine.step(185);
    }
    const limit = w.tick + 895;
    while (!w.shop.returns?.length && w.tick < limit) engine.step(1);
    const row = w.shop.returns!.at(-1)!;
    expect(row.how).toBe(how);
    expect(row.impactTick - row.since).toBe(RETURNS.impactTicks);
    const landing = Math.floor(row.impactTick / k) * k;
    const release = route.endsWith("back") ? 16 : route.endsWith("moving") ? 44 : 82;
    let prior: Vector3[] = [], worst = 0, off = 0, gap = Infinity, nearest = Infinity, first = -1;
    let joint = "", at = -1, count = 0, landed = Infinity;
    const sounds = w.sound.events.length;
    for (; w.tick <= row.since + 140; engine.step(1)) {
      if (route !== "slap-seat" && w.tick === row.since + release) key("KeyE", false);
      rig.drawAt(w, w.tick);
      const wrists = [pos(seats.bones.Donnie.L), pos(seats.bones.Donnie.R)];
      prior.forEach((p, j) => {
        const step = 1000 * p.distanceTo(wrists[j]);
        worst = Math.max(worst, step);
        if (w.tick % k) off = Math.max(off, step);
      });
      prior = wrists;
      const r = w.men.Donnie.counter;
      if (w.tick > row.impactTick) continue;
      const head = new Vector3(...w.hands.head.p);
      // Until the first body step chooses an arm, check both.
      for (const side of (r?.man === "Donnie" ? [r.side] : ["L", "R"] as const)) {
        const digits = ["index", "middle", "ring", "pinky", "thumb"].flatMap(f =>
          [1, 2, 3].map(i => rig.root.getObjectByName(f + "_" + i + "_" + side)!));
        for (const bone of [...digits, seats.bones.Donnie[side]]) {
          const mm = 1000 * pos(bone).distanceTo(head);
          if (mm < 100 && first < 0) first = w.tick;
          if (w.tick < landing && mm < nearest) { nearest = mm; joint = bone.name; at = w.tick; }
          if (w.tick === row.impactTick) landed = Math.min(landed, mm);
        }
      }
      if (w.tick < landing) count++;
      if (w.tick === row.impactTick) {
        const target = returnAt(w, how, config);
        if (r?.man !== "Donnie") throw Error("No return at impact");
        gap = 1000 * pos(rig.root.getObjectByName("index_3_" + r.side)!).distanceTo(new Vector3(...target));
        expect(w.sound.events.slice(sounds).filter(e => e.id === "hit." + how)).toMatchObject([
          { tick: row.impactTick - 1, action: "play", source: "head", at: target },
        ]);
      }
    }
    console.log("MEASURED", JSON.stringify({ route, landing, nearest, joint, at, first, landed, worst, off, gap }));
    expect(count).toBe(landing - row.since - 1);
    expect(nearest, joint + " at " + at).toBeGreaterThan(100);
    expect(first).toBe(how === "slap" ? landing : -1);
    expect(gap).toBeLessThan(12);
    expect(worst).toBeLessThanOrEqual(BAR_MM);
    expect(off).toBeLessThanOrEqual(0.01);
  }, 90_000);
}
