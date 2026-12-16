import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { clockNumbers, config } from "../src/core/config";
import { emptyWorld, noTurn, type Thing, type Vec3, type World } from "../src/core/world";
import { linePointOf, spokenLook } from "../src/scenes/men/lineacts";
import { roundOf } from "../src/scenes/men/lookbound";
import { frameOf } from "../src/scenes/sal/puppet/pose";
import { seatedHead } from "../src/scenes/sal/puppet/rest";
import { tidy3 } from "../src/scenes/sal/puppet/vec";
import { hold, makeThing, release } from "../src/scenes/table";
import { PEANUT, PEANUT_REPLY, peanutsOf, stepPeanutReplies, stepPeanuts } from "../src/scenes/table/peanut";

const start = () => {
  const night = startNight({ preset: "night.later", seed: 1987 });
  night.engine.step(300);
  return night.engine;
};

// As in sound.peanutman: a real release, then no teleport to a target
// or synthetic hit. Keep watching when the first collision is over.
function toss(e: ReturnType<typeof start>, man: "Vince" | "Donnie", ticks = 116,
  observe?: (now: World, nut: Thing) => void) {
  const w = e.world;
  const { p: eye } = w.hands.head;
  const from: Vec3 = [eye[0] * 0.5, eye[1] - 0.2, eye[2] - 0.35];
  const to = w.men[man].headDrawn!.p;
  const T = 0.35;
  const v: Vec3 = [(to[0] - from[0]) / T, (to[1] - from[1]) / T + 9.81 * T / 2, (to[2] - from[2]) / T];
  const nut = makeThing(w.things, "peanut", from, { owner: "You" });
  expect(hold(w.things, nut.id, "right", { p: from, q: noTurn() })).toBeTruthy();
  release(w.things, nut.id, v);
  w.hands.more.right.lastHeld = nut.id;
  w.hands.more.right.letGoAt = w.tick;
  const n = w.sound.events.length;
  const rows = [];
  const poses = new Set<string>();
  let caught = 0, air = 0, nearest = Infinity;
  for (let i = 0; i < ticks; i++) {
    const tick = e.world.tick;
    e.step(1);
    const now = e.world;
    observe?.(now, nut);
    if (nut.where === "man") {
      poses.add(nut.p.join(","));
      expect(nut.owner).toBe(man);
      expect(nut.heldBy).toBeNull();
      expect(now.things.peanutActs?.find(a => a.id === nut.id)?.at).toEqual(nut.p);
      caught++;
    }
    if (caught && nut.where === "air") {
      air++;
      nearest = Math.min(nearest, Math.hypot(...nut.p.map((p, j) => p - now.hands.head.p[j]!)));
    }
    for (const h of now.things.happened) if (h.id === nut.id) rows.push({ ...h, tick });
  }
  const sounds = e.world.sound.events.slice(n).filter(s => s.id.startsWith("peanut.") && s.action === "play");
  const hit = rows.find(h => h.what === "hit" && h.on === man);
  expect(hit, JSON.stringify(rows)).toBeDefined();
  return { rows, sounds, nut, hit: hit!, caught, poses: poses.size, air, nearest };
}

describe("C6: the men's own peanut, from the player's release to the last contact", () => {
  it("Donnie throws the same one back once, with only an actual landing on the near felt", () => {
    const e = start();
    const { nut, hit, rows, sounds, caught, poses, air, nearest } = toss(e, "Donnie", 48 + (PEANUT_REPLY.Donnie + PEANUT_REPLY.recover) * 4);
    const landing = rows.find(h => h.what === "landed" && h.on === "felt" && h.tick > hit.tick);
    expect(caught).toBeGreaterThan(20);
    expect(poses).toBeGreaterThan(5);
    expect(air).toBeGreaterThan(15);
    expect(nearest).toBeGreaterThan(0.3);
    expect(landing, JSON.stringify(rows)).toBeDefined();
    expect(landing!.at[2]).toBeGreaterThan(0.25);
    expect(landing!.at[2]).toBeLessThan(0.4);
    expect(Math.abs(landing!.at[0])).toBeLessThan(0.1);
    expect(sounds.filter(s => s.id === "peanut.land").map(s => [s.tick, s.at])).toEqual([[landing!.tick, landing!.at]]);
    expect(peanutsOf(e.world.things).map(t => t.id)).toEqual([nut.id]);
    expect(e.world.things.peanutActs).toBeUndefined();
    console.log("MEASURED Donnie: hit, poses, in-flight ticks, first landing", hit.tick, poses, air, landing);
  });

  it("Vince follows the first bouncing peanut, not a closer one, then looks at the thrower before the line", () => {
    const e = start();
    const v = e.world.men.Vince;
    const [x, y, z] = v.headDrawn!.p;
    const head = seatedHead("Vince"), seat = frameOf("Vince");
    const radius = (p: Vec3) => Math.hypot(p[0] - head[0], p[2] - head[2]);
    // A stationary nut below his chin is closer than the rebound. No synthetic hit or line.
    const other = makeThing(e.world.things, "peanut", [x, y - 0.18, z], { where: "man", owner: "Vince" });
    const points = new Set<string>();
    let nearer = false, silent = false;
    const order: string[] = [];
    const first = toss(e, "Vince", 168, (w, nut) => {
      const g = v.gesture;
      if (!g || g.id !== "C6.07" || g.since == null || g.done) return;
      expect(g.thing).toBe(nut.id);
      if (v.lookAt && v.lookAt !== order.at(-1)) order.push(v.lookAt);
      if (v.lookAt !== "peanut") return;
      if (v.lineId !== "C6.07") silent = true;
      // Poses are stamped at the completed tick, not the previous input tick.
      if (v.lookSince === w.tick) {
        const d = (p: Vec3) => Math.hypot(p[0] - x, p[1] - y, p[2] - z);
        if (d(other.p) < d(nut.p)) nearer = true;
        // The raw target must be the rebound itself. If it goes behind him,
        // he can follow it to his side, not twist through the back of his chair.
        expect(linePointOf("peanut", "Vince", w, head, seat)).toEqual(nut.p);
        const target = tidy3(nut.p);
        const turn = roundOf(head, seat.f, target);
        if (Math.abs(turn) <= 90) expect(v.lookPoint).toEqual(target);
        else {
          expect(roundOf(head, seat.f, v.lookPoint)).toBeCloseTo(Math.sign(turn) * 90, 1);
          expect(v.lookPoint[1]).toBe(target[1]);
          expect(radius(v.lookPoint)).toBeCloseTo(radius(target), 3);
        }
        points.add(v.lookPoint.join(","));
      }
    });
    expect(order).toEqual(["peanut", "You"]);
    expect(points.size).toBeGreaterThan(1);
    expect(nearer && silent).toBe(true);
    expect(v.replies?.seen["C6.07"]).toBe(first.hit.tick);
    expect(spokenLook(v, "C6.07", 0, 180, first.hit.tick)).toBeNull();
    expect(spokenLook(v, "C6.07", 0, 180, first.hit.tick + 1)).toBe("peanut");
    expect(e.world.shop.peanutHit).toBeUndefined();
    console.log("MEASURED Vince: first impact, different points tracked, turns", first.hit.tick, points.size, order);
  });

  it("only the third separate hit is caught, carried to Vince's mouth and crunched, never counted for the player", () => {
    const e = start();
    const first = toss(e, "Vince");
    const secondLooks = new Set<string | null>(), catches = new Set<string | null>();
    const second = toss(e, "Vince", 116, w => {
      const v = w.men.Vince;
      if (v.gesture?.id === "C6.09" && v.gesture.since != null) secondLooks.add(v.lookAt);
    });
    const third = toss(e, "Vince", 48 + (PEANUT_REPLY.Vince + PEANUT_REPLY.recover) * 4, (w, nut) => {
      if (nut.where === "man" && nut.owner === "Vince") {
        const v = w.men.Vince;
        expect(v.gesture?.event).not.toBe("hands.peanut.vince");
        if (v.lookSince >= (v.replies?.seen["C6.10"] ?? Infinity)) catches.add(v.lookAt);
      }
    });
    expect([...secondLooks]).toEqual(["You"]);
    expect([...catches]).toEqual(["cards"]);
    expect(e.world.men.Vince.replies?.seen["C6.10"]).toBe(third.hit.tick);
    expect([first.caught, second.caught]).toEqual([0, 0]);
    expect(third.poses).toBeGreaterThan(5);
    expect(third.nut.where).toBe("away");
    expect(third.nut.owner).toBe("Vince");
    const eaten = third.rows.filter(h => h.what === "eaten" && h.on === "Vince");
    expect(eaten).toHaveLength(1);
    expect(eaten[0]!.tick).toBeGreaterThan(third.hit.tick);
    expect(third.sounds.filter(s => s.tick === third.hit.tick)).toEqual([]);
    expect(third.sounds.filter(s => s.id === "peanut.crunch").map(s => [s.tick, s.at])).toEqual([[eaten[0]!.tick, eaten[0]!.at]]);
    expect(e.world.things.made["peanut.eaten"] ?? 0).toBe(0);
    expect(e.world.things.peanutActs).toBeUndefined();
    console.log("MEASURED Vince: three hits, carry poses, crunch", first.hit.tick, second.hit.tick, third.hit.tick, third.poses, eaten[0]);
  });

  it("an answer to a different provocation borrows a free slot, never a held nut, and cannot fall into a glass mid-carry", () => {
    const w = emptyWorld(config, 1987, "capture");
    const clock = clockNumbers();
    const held = makeThing(w.things, "peanut", [0, 0.82, 0.4], { where: "hand" });
    held.heldBy = "left";
    for (let i = 1; i < PEANUT.most; i++) makeThing(w.things, "peanut", [0.1, 0.8, 0.1]);
    w.shop.peanutReplies = [{ man: "Donnie", thing: null, tick: 7 }];
    stepPeanutReplies(w, 8, clock);
    const a = w.things.peanutActs![0]!;
    const nut = w.things.list.find(t => t.id === a.id)!;
    const glass = makeThing(w.things, "glass", [nut.p[0], nut.p[1] - 0.05, nut.p[2]]);
    stepPeanuts(w, 8);
    expect(nut.where).toBe("man");
    expect(held.where).toBe("hand");
    expect(w.things.list[1]!.where).toBe("away");
    expect(peanutsOf(w.things)).toHaveLength(PEANUT.most);
    expect(glass.data.peanuts).toBeUndefined();
    stepPeanutReplies(w, 9, clock);
    expect(w.things.peanutActs).toHaveLength(1);
  });
});
