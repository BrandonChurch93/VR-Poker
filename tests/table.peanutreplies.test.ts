import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { clockNumbers, config } from "../src/core/config";
import { emptyWorld, noTurn, type Vec3 } from "../src/core/world";
import { hold, makeThing, release } from "../src/scenes/table";
import { PEANUT, PEANUT_REPLY, peanutsOf, stepPeanutReplies, stepPeanuts } from "../src/scenes/table/peanut";

const start = () => {
  const night = startNight({ preset: "night.later", seed: 1987 });
  night.engine.step(300);
  return night.engine;
};

// As in sound.peanutman: a real release, then no teleport to a target
// or synthetic hit. Keep watching when the first collision is over.
function toss(e: ReturnType<typeof start>, man: "Vince" | "Donnie", ticks = 116) {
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

  it("only the third separate hit is caught, carried to Vince's mouth and crunched, never counted for the player", () => {
    const e = start();
    const first = toss(e, "Vince");
    const second = toss(e, "Vince");
    const third = toss(e, "Vince", 48 + (PEANUT_REPLY.Vince + PEANUT_REPLY.recover) * 4);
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
