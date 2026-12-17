// B9858: a picture shot with the left hand fell just past the drink. On the
// old path the right wrist pushed the glass 95.737 mm and took it instead.
// Buy, point, click and let the print land. Never assign an object or a hold.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { HandSide, Pose, Quat } from "../src/core/world";
import { dist, lerp3 } from "../src/hands/math";
import { scriptedHands } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";

// Measured input wrists for the same shot of Vince in the two grips.
const aim: Record<HandSide, Pose> = {
  left: { p: [0.19443874146421028, 1.0759600926933286, 0.21619409231037887],
    q: [0.17871589169279214, 0.622296114468615, -0.14879320360084267, 0.7474414749904588] },
  right: { p: [0.1933514654605052, 1.0759600849347595, 0.22209476368269424],
    q: [0.17871587582101775, 0.6222961525304349, -0.14879320418309716, 0.7474414469804787] },
};

for (const cam of ["left", "right"] as const) describe("camera in the " + cam + " hand", () => {
  for (const goal of ["print", "glass", "idle"] as const) it("free hand: " + goal, () => {
    const hand = cam === "left" ? "right" : "left";
    const night = startNight({ seed: 1987, preset: "night.later" });
    const e = night.engine, w = e.world;
    const hands = scriptedHands(config, tablePort, e.ctx.random, [], { fingersOnly: true });
    let from: Pose;
    night.setSource({ name: "scripted", at(tick, world) {
      const input = hands.at(tick, world), n = tick - night.startTick;
      if (n === 30) input.presses.push("shop.buy:camera");
      if (n >= 1051) {
        const h = input.hands[cam], to = aim[cam], k = n - 1051;
        const u = Math.min(1, k / 96), t = u * u * (3 - 2 * u);
        const sign = from.q.reduce((s, x, j) => s + x * to.q[j]!, 0) < 0 ? -1 : 1;
        const q = from.q.map((x, j) => x + (to.q[j]! * sign - x) * t);
        const p = lerp3(from.p, to.p, t);
        if (k >= 116 && k < 136) h.pinch = 1;
        if (k >= 171) p[0] += (cam === "left" ? -0.29 : 0.29) * Math.min(1, (k - 171) / 90);
        h.wrist = { p, q: q.map(x => x / Math.hypot(...q)) as Quat };
      }
      if ("holds" in input.hands.left || "holds" in input.hands.right) throw Error("named grip");
      return input;
    } });

    e.step(900);
    const camera = w.things.list.find(t => t.kind === "camera" && t.asleep)!;
    hands.add([{ do: "take", hand: cam, thing: camera.id }]);
    e.step(150);
    expect(w.hands[cam].holds).toBe(camera.id);
    from = w.hands[cam].wrist;
    e.step(390);
    expect(w.shop.prints[0]?.subject).toBe("Vince");
    expect(w.shop.prints[0]!.developedAt).toBeLessThan(w.tick);
    const paper = w.things.list.find(t => t.kind === "print" && t.asleep && t.where === "table")!;
    const glass = w.things.list.find(t => t.id === "glass.You")!;
    const still = [paper, glass].filter(t => t.kind !== goal).map(t => ({ id: t.id, p: structuredClone(t.p) }));
    const wanted = goal === "idle" ? null : goal === "glass" ? glass.id : paper.id;
    if (wanted) hands.add([{ do: "take", hand, thing: wanted }, { do: "look", hand }]);
    let moved = 0;
    const held = new Set<string>();
    for (let i = 0; i < 160; i++) {
      e.step(1);
      const id = w.hands[hand].holds;
      if (id) held.add(id);
      for (const other of still) moved = Math.max(moved, dist(other.p, w.things.list.find(t => t.id === other.id)!.p));
    }
    expect(w.hands[cam].holds).toBe(camera.id);
    expect([...held]).toEqual(wanted ? [wanted] : []);
    expect(w.hands[hand].holds).toBe(wanted);
    expect(moved, "the other object through the entire lift").toBeLessThan(0.001);
  }, 60_000);
});
