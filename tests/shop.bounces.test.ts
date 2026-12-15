// The ball's bounces, a dart come down on the floor, and a loose quarter thrown at a man, heard from the table's own
// rows (src/shop/hears.ts: noisesHeard, actOfThrownThing; kit/13-SHOP.md, section 5). Counted in ticks.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { emptyWorld, type Thing, type Vec3, type World } from "../src/core/world";
import { TABLE } from "../src/scenes/table/layout";
import { makeThing } from "../src/scenes/table/things";
import { presetOfGag } from "../src/shop/gags";
import { actOfThrownThing, newNoiseMemory, NOISE, noisesHeard } from "../src/shop/hears";
import sounds from "../src/sound/ranked.json";

const HZ = config.clock.tickHz;
const newWorld = (): World => emptyWorld(config, config.seed, "capture", "hand.before-draw");

describe("what the table says happened to the ball and to a dart", () => {
  it("the ball on the floor, on the felt or the rail, off the wall: its three sounds; slower than ballSpeedMps, on a man or on anything else: none", () => {
    const world = newWorld();
    const mem = newNoiseMemory();
    const ball = makeThing(world.things, "ball", [0.2, TABLE.feltY + 0.03, 0.2], { id: "t.ball" });
    const heard = (what: "landed" | "hit", t: Thing, on: string, speed: number): string[] => {
      world.things.happened = [{ what, id: t.id, at: t.p, speed, on }];
      return noisesHeard(world, 10, HZ, mem).map((n) => `${n.id} from ${n.source}`);
    };
    for (const what of ["landed", "hit"] as const) {
      expect(heard(what, ball, "floor", 2)).toEqual(["ball.floor from ball"]);
      expect(heard(what, ball, "felt", 1)).toEqual(["ball.table from ball"]);
      expect(heard(what, ball, "rail", NOISE.ballSpeedMps)).toEqual(["ball.table from ball"]);
      expect(heard(what, ball, "wall", 3)).toEqual(["ball.wall from ball"]);
      expect(heard(what, ball, "floor", NOISE.ballSpeedMps - 0.01)).toEqual([]);
      expect(heard(what, ball, "Sal", 3)).toEqual([]);
      expect(heard(what, ball, "crate", 3)).toEqual([]);
    }
    const dart = makeThing(world.things, "dart", [0.2, 0.01, 1.2], { id: "t.dart" });
    expect(heard("landed", dart, "floor", 2)).toEqual(["darts.bounce from floor"]);
    expect(heard("landed", dart, "floor", NOISE.dropSpeedMps - 0.01)).toEqual([]);
    // no dart sticks yet: a dart on the wall or the felt asks for nothing ("a dart sticks" is not what happened)
    expect(heard("hit", dart, "wall", 6)).toEqual([]);
    expect(heard("landed", dart, "felt", 2)).toEqual([]);
  });

  it("each of the four is a sound the sound's own list holds", () => {
    const text = JSON.stringify(sounds);
    for (const id of ["ball.floor", "ball.table", "ball.wall", "darts.bounce"]) expect(text.includes(`"${id}"`), id).toBe(true);
  });
});

describe("a thrown thing that hits a man, by its kind", () => {
  it("one loose quarter is the quarters' own use; the paper roll thrown whole is any other thing", () => {
    expect(actOfThrownThing({ kind: "quarter", data: {} }, "Donnie")).toEqual({ use: { item: "quarters", kind: "throw_at_man", man: "Donnie" } });
    expect(actOfThrownThing({ kind: "quarters", data: {} }, "Donnie")).toEqual({ hand: { kind: "throw_other", man: "Donnie" } });
  });
});

describe("through the game: the table drops the thing, the shop asks for its sound in the night's sound rows", () => {
  const drop = (gag: string, kind: string, to: Vec3, ticks: number): { rows: { id: string; tick: number }[]; said: string[] } => {
    const night = startNight({ preset: presetOfGag(gag) });
    const world = night.engine.world;
    let thing: Thing | undefined;
    for (let i = 0; i < 1200 && !(thing && thing.asleep && i > 700); i++) {
      night.engine.step(1);
      thing = world.things.list.find((t) => t.kind === kind && t.where !== "away");
    }
    if (!thing) throw new Error(`no ${kind} in the room in ${gag}`);
    const from = world.sound.events.length;
    thing.p = to;
    thing.v = [0, 0, 0];
    thing.asleep = false;
    const said: string[] = [];
    for (let i = 0; i < ticks; i++) {
      night.engine.step(1);
      for (const h of world.things.happened) if (h.id === thing.id) said.push(`${h.what} on ${h.on} at ${h.speed.toFixed(2)}`);
    }
    return { rows: world.sound.events.slice(from).map((r) => ({ id: r.id, tick: r.tick })), said };
  };

  it("the ball let fall on the felt from a hand's height: the table says it landed and ball.table is asked for, once for each bounce the table says", () => {
    const got = drop("use.ball.hit.sal", "ball", [0.1, TABLE.feltY + 0.03 + 0.3, 0.15], 180);
    console.log(`MEASURED the ball let fall 0.3 m on the felt: the table's rows: ${got.said.join(", ")}; sounds: ${got.rows.map((r) => `${r.id}@${r.tick}`).join(", ")}`);
    const bounces = got.said.filter((s) => / on (felt|rail) /.test(s) && Number(s.split(" at ")[1]) >= NOISE.ballSpeedMps).length;
    expect(bounces).toBeGreaterThanOrEqual(1);
    expect(got.rows.filter((r) => r.id === "ball.table").length).toBe(bounces);
  });

  it("the ball let fall beside the table: ball.floor is asked for", () => {
    const got = drop("use.ball.hit.sal", "ball", [1.15, 1.0, 0.9], 240);
    console.log(`MEASURED the ball let fall beside the table: the table's rows: ${got.said.join(", ")}; sounds: ${got.rows.map((r) => `${r.id}@${r.tick}`).join(", ")}`);
    expect(got.rows.filter((r) => r.id === "ball.floor").length).toBeGreaterThanOrEqual(1);
  });

  it("a dart let fall beside the table: darts.bounce is asked for", () => {
    const got = drop("use.darts.hit.sal", "dart", [1.15, 1.0, 0.9], 240);
    console.log(`MEASURED a dart let fall beside the table: the table's rows: ${got.said.join(", ")}; sounds: ${got.rows.map((r) => `${r.id}@${r.tick}`).join(", ")}`);
    expect(got.rows.filter((r) => r.id === "darts.bounce").length).toBeGreaterThanOrEqual(1);
  });
});
