import { beforeAll, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { eyesFovDegrees, gameViews } from "../src/capture/views";
import { config } from "../src/core/config";
import type { Vec3 } from "../src/core/world";
import { dist, sub } from "../src/hands/math";
import { fingerChain, shownCurls } from "../src/hands/skeleton";
import { mouseHands, mouseKeys, type MouseDo } from "../src/hands/sources/mouse";
import { moreOf } from "../src/hands/system";
import { tablePort } from "../src/hands/table-port";
import { readTheList } from "../src/sound/testing/listread";
import { extinguisherSkin } from "./helpers/extinguisher-skin";

beforeAll(async () => {
  await readTheList();
});
for (const side of ["right", "left"] as const)
  for (const rough of [true, false]) {
    it(
      "seated extinguisher: opposing support, pin, squeeze, release " + side + (rough ? " rough" : " film"),
      () => {
        const measure = extinguisherSkin(rough),
          night = startNight({ preset: "night.later", seed: 1987 });
        const w = night.engine.world,
          view = gameViews["room.v1"];
        const mouse = mouseHands(config, tablePort, {
          aspect: 16 / 9,
          fovDegrees: eyesFovDegrees(config, 16 / 9),
          ahead: sub(view.aim, view.from),
        });
        let tick = 0,
          pinch = 0,
          worst = -Infinity,
          gap = -Infinity,
          dot = -Infinity,
          held = 0;
        night.setSource({
          name: mouse.name,
          at(t, world) {
            const input = mouse.at(t, world);
            if (tick++ === 30) input.presses.push("shop.buy:extinguisher");
            pinch = input.hands[side]?.pinch ?? 0;
            return input;
          },
        });
        const item = () => w.things.list.find((x) => x.kind === "extinguisher" && x.id.startsWith("bought"));
        const uses = () =>
          night.set.shop
            .dispatchedEvents()
            .map((x) => x.event)
            .filter((e) => e.startsWith("use.extinguisher"));
        const hand = () => w.hands[side];
        const current = () => measure(side, shownCurls(hand().pinch, hand().curl), moreOf(w)[side].thingInHand!);
        const step = (n: number) => {
          for (let i = 0; i < n; i++) {
            night.engine.step(1);
            if (!hand().holds || hand().holds !== item()?.id) continue;
            const p = current();
            worst = Math.max(worst, p.deepest);
            if (hand().gripBlend === 1) {
              held++;
              const a = p.pads[0]!,
                b = p.pads[2]!;
              gap = Math.max(gap, a.lever, b.lever);
              dot = Math.max(dot, a.n.dot(b.n));
            }
          }
        };
        let x = 0,
          y = -0.2;
        const point = (p: Vec3, n: number) => {
          const s = mouse.screenOf(p)!;
          const a = x,
            b = y;
          for (let i = 1; i <= n; i++) {
            x = a + ((s[0] - a) * i) / n;
            y = b + ((s[1] - b) * i) / n;
            mouse.push(w.tick, { type: "move", x, y });
            step(1);
          }
        };
        const key = (what: MouseDo, down: boolean) =>
          mouse.push(w.tick, { type: "key", code: mouseKeys.keys.find((k) => k.do === what)!.codes[0]!, down });
        for (let i = 0; i < 2400 && !item()?.asleep; i++) step(1);
        const id = item()!.id;
        step(120);
        if (side === "left") {
          key("switch", true);
          step(2);
          key("switch", false);
          step(10);
        }
        point(item()!.p, 24);
        step(10);
        key("lean", true);
        step(60);
        point(item()!.p, 18);
        step(10);
        point(item()!.p, 6);
        step(10);
        mouse.push(w.tick, { type: "down" });
        for (let i = 0; i < 120 && hand().holds !== id; i++) step(1);
        expect(hand().holds).toBe(id);
        key("lean", false);
        step(90);
        expect(uses()).toEqual([]);
        expect(w.shop.blast).toBeNull();
        const index = () => fingerChain(side, 1, shownCurls(hand().pinch, hand().curl)[1])[3]!;
        for (const man of ["Sal", "Vince"] as const) {
          point(w.men[man].headDrawn!.p, 30);
          step(40);
          point(w.men[man].headDrawn!.p, 4);
          step(20);
          const open = index(),
            free = current().pads[1]!.lever;
          expect(pinch).toBe(0);
          key("tip", true);
          step(12);
          expect(pinch).toBe(1);
          const move = dist(open, index()),
            pressed = current().pads[1]!.lever;
          expect(hand().holds).toBe(id);
          if (man === "Sal") {
            expect(w.shop.blast).toBeNull();
            expect(uses()).toEqual([]);
          } else {
            expect(w.shop.blast?.until).toBe(null);
            expect(uses()).toEqual(["use.extinguisher.blast.vince"]);
          }
          key("tip", false);
          step(20);
          expect(pinch).toBe(0);
          expect(hand().holds).toBe(id);
          expect(dist(open, index())).toBeLessThan(1e-5);
          if (man === "Vince") expect(w.shop.blast?.until).toBeTypeOf("number");
          expect.soft(move).toBeGreaterThan(0.006);
          expect.soft(free).toBeGreaterThan(0.004);
          expect.soft(pressed).toBeLessThanOrEqual(0.001);
        }
        mouse.push(w.tick, { type: "up" });
        step(90);
        expect(hand().holds).toBeNull();
        expect(item()!.owner).toBe("You");
        expect(item()!.where).toBe("table");
        expect(uses()).toEqual(["use.extinguisher.blast.vince"]);
        expect(held).toBeGreaterThan(200);
        expect.soft(worst).toBeLessThanOrEqual(0.0001);
        expect.soft(gap).toBeLessThanOrEqual(0.001);
        expect.soft(dot).toBeLessThan(-0.5);
      },
      60000,
    );
  }
