// B10294. A single real mouse order, no injected game events. After touch the stack belongs
// to the house, but the drawer excludes "away": that cannot happen until after Sal's release.
import { expect, it } from "vitest";
import { Vector3 } from "three";
import { eyesFovDegrees, gameViews } from "../src/capture/views";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { mouseHands } from "../src/hands/sources/mouse";
import { tablePort } from "../src/hands/table-port";
import { getHouseCardLayout } from "../src/shop/card";
import { cardPoseOfWorld, cardStateOfWorld, cardPointOfUv } from "../src/shop/touch";
import { seatThree } from "../src/scenes/men/nightwrists.tool";
import { registerSalHandSteps } from "../src/scenes/sal/built/handsteps";
import { builtOnDisk } from "../src/scenes/sal/built/testing";
import type { BuiltSal } from "../src/scenes/sal/built/man";
import { drawnOnMove, stepsOnMove } from "../src/scenes/table/onmove";
import { STEPS } from "../src/scenes/table/handsteps";
import { readTheList } from "../src/sound/testing/listread";

it.skipIf(!builtOnDisk("rough"))("the lighter's price stays visible in Sal's palm through his release, once", async () => {
  await readTheList();
  const seated = await seatThree("rough");
  const sal = seated.men.Sal as unknown as BuiltSal;
  const off = registerSalHandSteps(sal, config);
  try {
    const night = startNight({ mode: "live", preset: "night.later", seed: 1, autoplay: false, byHands: true });
    const w = night.engine.world;
    const { aim, from } = gameViews["room.v1"];
    const mouse = mouseHands(config, tablePort, {
      fovDegrees: eyesFovDegrees(config, 16 / 9), aspect: 16 / 9,
      ahead: [aim[0] - from[0], aim[1] - from[1], aim[2] - from[2]],
    });
    night.setSource(mouse);
    const spends: number[] = [], receipts: string[] = [], missing: number[] = [];
    let touch = -1, release = -1, away = -1, rides = 0, grip = 0;
    const step = (count: number) => {
      for (let i = 0; i < count; i++) {
        night.engine.step(1);
        for (const e of w.game.happenings) if (e.kind === "money_spent") spends.push(e.dollars);
        const r = w.things.owedTaken;
        if (r?.tick === w.tick - 1) {
          receipts.push(...r.things);
          const stack = w.things.list.find(t => t.id === receipts[0])!;
          const move = stepsOnMove(w.things.list, stack)!;
          expect(move.alone).not.toBe(true);
          expect(move.steps.touch).toBe(r.tick);
          touch = r.tick;
          release = move.steps.letGo;
        }
        if (touch < 0) continue;
        const t = w.things.list.find(t => t.id === receipts[0])!;
        if (t.data.spot !== "gone" || t.heldBy !== null) throw Error("Price became spendable at " + w.tick);
        if (t.where === "away" && away < 0) away = w.tick;
        if (w.tick > release) continue;
        const d = t.where === "away" ? null : drawnOnMove(w, t, w.tick);
        if (!d || d.hidden || d.part !== "rides") { missing.push(w.tick); continue; }
        sal.drawAt(w, w.tick);
        sal.root.updateMatrixWorld(true);
        const hold = sal.body.holds.R.getWorldPosition(new Vector3());
        grip = Math.max(grip, hold.distanceTo(new Vector3(...d.p)));
        rides++;
      }
    };
    const point = (p: [number, number, number]) => {
      const [x, y] = mouse.screenOf(p)!;
      mouse.push(w.tick, { type: "move", x, y });
      step(46);
    };
    const button = (down: boolean, n: number) => { mouse.push(w.tick, { type: down ? "down" : "up" }); step(n); };
    const key = (code: string) => {
      mouse.push(w.tick, { type: "key", code, down: true }); step(3);
      mouse.push(w.tick, { type: "key", code, down: false }); step(21);
    };
    step(150);
    const id = tablePort.all(w).find(t => t.kind === "house_card")!.id;
    for (let i = 0; i < 3; i++) point(tablePort.shape(w, id)!.p);
    button(true, 105); key("KeyF"); step(48); key("Tab"); button(false, 30);
    for (const press of ["shop.tile:lighter", "shop.buy"]) {
      const box = getHouseCardLayout(cardStateOfWorld(w, config), config).regions.find(r => r.press === press)!.uv;
      point(cardPointOfUv(cardPoseOfWorld(w, config)!, (box[0] + box[2]) / 2, (box[1] + box[3]) / 2));
      button(true, 6); button(false, 56);
    }
    step(1000);
    console.log("PRICE GRIP", { spends, receipts, touch, release, away, rides, missing: missing.length, gripMm: grip * 1000 });
    expect(spends).toEqual([10]);
    expect(receipts).toHaveLength(1);
    expect(w.shop.bought.map(b => b.uid)).toEqual(["bought.1"]);
    expect(w.game.view!.seats.You.dollars).toBe(190);
    expect(release).toBeGreaterThan(touch);
    expect(grip).toBeLessThanOrEqual(STEPS.touchMostM);
    expect.soft(away).toBe(release + 1);
    expect.soft(rides).toBe(release - touch);
    expect(missing).toEqual([]);
  } finally {
    off();
    seated.leave();
  }
}, 60000);
