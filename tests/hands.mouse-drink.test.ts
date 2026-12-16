// A DRINK THROWN AT A MAN BY THE MOUSE ALONE (the lead's B8612: "Sal's pour"; B8064: "a thrown drink can hit a man,
// splash"). MEASURED before this, mouse and keys only: leaned its most (0.449 m) with the pointer on Sal the bottle
// came no nearer the middle of his head than 0.458 m where the shop's bar is 0.4 (tests/hands.mouse-pour.test.ts):
// Sal is not poured on within the arm and the lean. A glass is one of the things thrown (src/hands/sources/mouse.ts,
// THROWN_KINDS): let go with the pointer on Sal it is thrown at him on the arm, and the table says the hit and the
// drink on him. At Vince and Donnie the table does not let a glass fly (src/scenes/table/letgo.ts: "the glass is
// never dropped"): it is stood on the felt with its drink. Every bar is by ticks and the table's own rows; metres
// and metres a second are printed as measures.
import { beforeAll, describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { eyesFovDegrees, gameViews } from "../src/capture/views";
import { config } from "../src/core/config";
import type { HandSide, Vec3 } from "../src/core/world";
import { dist } from "../src/hands/math";
import { SLEEVE, shoulderOf } from "../src/hands/sleeve";
import { STROKE, THROWN_KINDS, mouseHands, mouseKeys, type MouseDo } from "../src/hands/sources/mouse";
import { SIM, SPLASH } from "../src/scenes/table/things";
import { tablePort } from "../src/hands/table-port";
import { readTheList } from "../src/sound/testing/listread";

const ARM_M = SLEEVE.upperArmM + SLEEVE.forearmM;
/** The most a wrist may go in one tick (the lead's B1455, 2). */
const STEP_MOST_M = 0.055;
type Man = "Sal" | "Vince" | "Donnie";
const seatHead: Vec3 = [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3];
const code = (what: MouseDo) => mouseKeys.keys.find((k) => k.do === what)!.codes[0]!;

/** A night in which the mouse buys `item` by a press, leans (E) to take what Sal served, and sits back with it. */
const served = (item: string) => {
  const night = startNight({ preset: "night.later", seed: 1987 });
  const world = night.engine.world;
  const v1 = gameViews["room.v1"];
  const ahead: Vec3 = [v1.aim[0] - v1.from[0], v1.aim[1] - v1.from[1], v1.aim[2] - v1.from[2]];
  const mouse = mouseHands(config, tablePort, { fovDegrees: eyesFovDegrees(config, 16 / 9), aspect: 16 / 9, ahead });
  let n = 0;
  night.setSource({
    name: mouse.name,
    at(tick, w) {
      const i = mouse.at(tick, w);
      if (n === 30) i.presses.push(`shop.buy:${item}`);
      n++;
      return i;
    },
  });
  const before = new Set(world.things.list.map((t) => t.id));
  let id: string | null = null;
  for (let i = 0; i < 2400 && id === null; i++) {
    night.engine.step(1);
    const t = world.things.list.find((x) => !before.has(x.id) && x.id.startsWith("bought"));
    if (t && t.asleep) id = t.id;
  }
  expect(id, `the ${item} is served`).not.toBeNull();
  /** The wrist from its leaned shoulder at its most, the largest step of a wrist in a tick: both hands, every tick from here. */
  const read = { wristMost: 0, stepMost: 0, thingStepMost: 0 };
  /** A thing whose own way is read tick by tick from `follow(id)` on (read.thingStepMost): it is never somewhere it did not go to. */
  const followed: { id: string | null; was: Vec3 | null } = { id: null, was: null };
  const follow = (thing: string) => {
    followed.id = thing;
    followed.was = null;
    read.thingStepMost = 0;
  };
  const last: Record<HandSide, Vec3 | null> = { left: null, right: null };
  let watch = false;
  const step = (k: number) => {
    for (let i = 0; i < k; i++) {
      night.engine.step(1);
      const f = followed.id === null ? undefined : world.things.list.find((t) => t.id === followed.id);
      if (f) {
        if (followed.was) read.thingStepMost = Math.max(read.thingStepMost, dist(f.p, followed.was));
        followed.was = [f.p[0], f.p[1], f.p[2]];
      }
      if (!watch) continue;
      const head = world.hands.head.p;
      for (const side of ["left", "right"] as const) {
        const S = shoulderOf(side, config);
        const p = world.hands[side].wrist.p;
        read.wristMost = Math.max(read.wristMost, dist(p, [S[0] + head[0] - seatHead[0], S[1] + head[1] - seatHead[1], S[2] + head[2] - seatHead[2]]));
        const was = last[side];
        if (was) read.stepMost = Math.max(read.stepMost, dist(p, was));
        last[side] = [p[0], p[1], p[2]];
      }
    }
  };
  let x = 0;
  let y = -0.2;
  const point = (to: Readonly<Vec3>, ticks: number): boolean => {
    const s = mouse.screenOf([to[0], to[1], to[2]]);
    if (!s || Math.abs(s[0]) > 1 || Math.abs(s[1]) > 1) return false;
    const x0 = x;
    const y0 = y;
    for (let i = 1; i <= ticks; i++) {
      x = x0 + ((s[0] - x0) * i) / ticks;
      y = y0 + ((s[1] - y0) * i) / ticks;
      mouse.push(world.tick, { type: "move", x, y });
      step(1);
    }
    return true;
  };
  const key = (what: MouseDo, down: boolean) => mouse.push(world.tick, { type: "key", code: code(what), down });
  const down = () => mouse.push(world.tick, { type: "down" });
  const up = () => mouse.push(world.tick, { type: "up" });
  const holder = (thing: string): HandSide | null => (world.hands.right.holds === thing ? "right" : world.hands.left.holds === thing ? "left" : null);
  const at = (thing: string) => world.things.list.find((t) => t.id === thing);
  // the pointer on what Sal served, E, a press takes it, E up: he sits back with it
  step(120);
  point(at(id!)!.p, 24);
  step(10);
  key("lean", true);
  step(60);
  point(at(id!)!.p, 18);
  step(10);
  point(at(id!)!.p, 6);
  step(10);
  down();
  for (let i = 0; i < 120 && holder(id!) === null; i++) step(1);
  expect(holder(id!), "a hand took it").not.toBeNull();
  key("lean", false);
  step(90);
  watch = true;
  const headOf = (man: Man): Vec3 => {
    const p = world.men[man]!.headDrawn!.p;
    return [p[0], p[1], p[2]];
  };
  const all = (): string[] => night.set.shop.dispatchedEvents().map((d) => d.event);
  const uses = (): string[] => all().filter((e) => e.startsWith("use."));
  /** T pulls one cracker off the held string, the button's up lays the string, a press takes the cracker: its id. */
  const cracker = (): string => {
    point([0.1, 0.78, 0.35], 20);
    step(30);
    key("tip", true);
    step(20);
    key("tip", false);
    step(60);
    up();
    step(120);
    const made = world.things.list.find((t) => t.kind === "firecracker");
    expect(made, "T pulled a cracker off the string").toBeDefined();
    point(made!.p, 24);
    step(10);
    down();
    for (let i = 0; i < 120 && holder(made!.id) === null; i++) step(1);
    expect(holder(made!.id), "a hand took the cracker").not.toBeNull();
    step(60);
    return made!.id;
  };
  /** The button's up, and what the thing did over the next `ticks`: the tick it left the hand (from the up), its speed then, its least way from the man's head. */
  const letGo = (thing: string, man: Man | null, ticks = 300) => {
    const hand = holder(thing)!;
    up();
    const out = { left: -1, speed: 0, least: Infinity, hand };
    for (let i = 1; i <= ticks; i++) {
      step(1);
      const t = at(thing);
      if (out.left < 0 && world.hands[hand].holds !== thing) {
        out.left = i;
        out.speed = t ? Math.hypot(t.v[0], t.v[1], t.v[2]) : 0;
      }
      if (t && man) out.least = Math.min(out.least, dist(t.p, headOf(man)));
    }
    return out;
  };
  return { world, id: id!, step, point, key, up, down, holder, at, headOf, uses, all, cracker, letGo, read, follow };
};

beforeAll(async () => {
  await readTheList();
});


/** The glass (the bought one, or his own after the bought one is laid): the pointer on the man, the button's up; what the table and the shop said. */
const thrown = (own: boolean, man: Man) => {
  const n = served("glass");
  const w = n.world;
  let id = n.id;
  let pressMost = 0;
  if (own) {
    n.point([0.2, 0.74, 0.4], 20);
    n.step(20);
    n.up();
    n.step(120);
    id = "glass.You";
    n.point(n.at(id)!.p, 24);
    n.step(10);
    n.down();
    for (let i = 0; i < 120 && n.holder(id) === null; i++) n.step(1);
    n.step(60);
    // (the press on his own glass where it stands at home reaches as it did, B1275 (3): printed; the bars below are on the carry and the throw)
    pressMost = n.read.wristMost;
    n.read.wristMost = 0;
  }
  n.follow(id);
  const hand = n.holder(id);
  const fillOf = () => Number((n.at(id)?.data as { fill?: number } | undefined)?.fill);
  const fillBefore = fillOf();
  const e0 = n.all().length;
  const pointed = n.point(n.headOf(man), 20);
  n.step(20);
  n.up();
  const rows: { tick: number; what: string; on: string; speed: number }[] = [];
  const out = { left: -1, speed: 0, wristAtLeft: 0 };
  let last: Vec3 = [...w.hands[hand!].wrist.p] as Vec3;
  let strokeStep = 0;
  for (let i = 1; i <= 300; i++) {
    n.step(1);
    for (const row of w.things.happened) {
      const r = row as { id?: string; what: string; on?: string; speed?: number };
      if (r.id === id && (r.what === "hit" || r.what === "spill")) rows.push({ tick: i, what: r.what, on: String(r.on ?? ""), speed: Number(r.speed ?? 0) });
    }
    const p = w.hands[hand!].wrist.p;
    if (out.left < 0) {
      strokeStep = dist(p, last);
      if (w.hands[hand!].holds !== id) {
        const t = n.at(id);
        out.left = i;
        out.speed = t ? Math.hypot(t.v[0], t.v[1], t.v[2]) : 0;
        const S = shoulderOf(hand!, config);
        out.wristAtLeft = dist(p, S);
      }
    }
    last = [p[0], p[1], p[2]];
  }
  return { n, id, hand, pointed, fillBefore, fillAfter: fillOf(), rows, out, strokeStep, glassStep: n.read.thingStepMost, pressMost, events: n.all().slice(e0), at: n.at(id) };
};

describe("a drink is thrown at Sal by the button's up, the mouse alone (B8612)", () => {
  it("a glass is one of the things thrown at the man pointed", () => {
    expect(THROWN_KINDS).toContain("glass");
  });

  for (const own of [false, true]) {
    it(`${own ? "his own glass" : "a glass Sal served"}, the pointer on Sal, the button's up: it hits him and the drink is on him`, () => {
      const r = thrown(own, "Sal");
      const hit = r.rows.find((x) => x.what === "hit" && x.on === "Sal");
      const spill = r.rows.find((x) => x.what === "spill" && x.on === "Sal");
      console.log(
        `${r.id} at Sal, MEASURED: held by the ${r.hand} hand with ${r.fillBefore} of its drink; it left the hand ${r.out.left} ticks after the up at ${r.out.speed.toFixed(2)} m/s, the wrist ${r.out.wristAtLeft.toFixed(3)} m from its shoulder then, the stroke's last step ${(r.strokeStep * 1000).toFixed(1)} mm; hit ${hit ? `tick ${hit.tick} at ${hit.speed.toFixed(2)} m/s` : "none"}; drink on him ${spill ? spill.speed.toFixed(2) : "none"}; the shop said ${r.events.join(",") || "nothing"}; the wrist ${r.n.read.wristMost.toFixed(3)} m at the most, its largest step ${(r.n.read.stepMost * 1000).toFixed(1)} mm, the glass's largest step ${(r.glassStep * 1000).toFixed(1)} mm${own ? `; the press that took it at its home, the wrist ${r.pressMost.toFixed(4)} m` : ""}`,
      );
      expect(r.pointed, "Sal is in the seat's picture").toBe(true);
      expect(r.fillBefore, "there is drink in it").toBeGreaterThan(0);
      expect(r.out.left, "it left the hand").toBeGreaterThan(0);
      expect(r.out.wristAtLeft, "let go inside the arm").toBeLessThanOrEqual(ARM_M + 1e-6);
      expect(r.out.speed, "no faster than the stroke's most").toBeLessThanOrEqual(STROKE.mostSpeed + 1e-6);
      expect(hit, "the table says it hit Sal").toBeDefined();
      expect(hit!.speed, "at a splash's speed or more").toBeGreaterThanOrEqual(SPLASH.mps);
      expect(spill, "the table says the drink is on Sal").toBeDefined();
      expect(spill!.tick, "on the tick of the hit").toBe(hit!.tick);
      expect(spill!.speed, "all it held").toBeCloseTo(r.fillBefore, 6);
      expect(r.fillAfter, "the glass is empty").toBe(0);
      // the shop's word for it: a drink in his face, or (as E hears it, the glass emptied by the table first) a thing thrown at him
      expect(r.events.filter((e) => e === "hands.drink.sal" || e === "hands.throw.sal").length, "the shop heard it on Sal once").toBe(1);
      expect(r.n.read.stepMost, "no wrist step over 55 mm a tick").toBeLessThanOrEqual(STEP_MOST_M + 1e-9);
      // HIS OWN GLASS TOO (the lead's B8622: "a throw must not bypass the arm bound and a glass must not teleport").
      // MEASURED before the glass was kept on the arm: his own, the pointer on Sal, the wrist 1.426 m from the shoulder.
      expect(r.n.read.wristMost, "no wrist past the arm").toBeLessThanOrEqual(ARM_M + 1e-6);
      expect(r.glassStep, "the glass goes no farther in a tick than the table lets a let-go thing").toBeLessThanOrEqual(SIM.letGoSpeed / config.clock.tickHz + 1e-6);
    }, 240_000);
  }

  it("his own glass carried with the pointer far over the felt stays on the arm, and let go there it stands within reach (B8622)", () => {
    const n = served("glass");
    const w = n.world;
    n.point([0.2, 0.74, 0.4], 20);
    n.step(20);
    n.up();
    n.step(120);
    const id = "glass.You";
    n.point(n.at(id)!.p, 24);
    n.step(10);
    n.down();
    for (let i = 0; i < 120 && n.holder(id) === null; i++) n.step(1);
    n.step(60);
    const hand = n.holder(id)!;
    const fill = Number((n.at(id)!.data as { fill?: number }).fill);
    // (the press on his own glass where it stands at home reaches as it did, B1275 (3): printed; the bars are on the carry and the let-go)
    const pressMost = n.read.wristMost;
    n.read.wristMost = 0;
    n.follow(id);
    const pointed = n.point([0, 0.74, -0.35], 30);
    n.step(90);
    const far = dist(w.hands[hand].wrist.p, shoulderOf(hand, config));
    n.up();
    n.step(240);
    const glassStep = n.read.thingStepMost;
    const g = n.at(id)!;
    const S = shoulderOf(hand, config);
    console.log(
      `his own glass, the pointer at (0, 0.74, -0.35), MEASURED: the wrist ${far.toFixed(3)} m from its shoulder there, ${n.read.wristMost.toFixed(3)} m at the most; let go it stands at (${g.p.map((v) => v.toFixed(3)).join(", ")}), ${Math.hypot(g.p[0] - S[0], g.p[2] - S[2]).toFixed(3)} m from the shoulder on the plan; the glass's largest step ${(glassStep * 1000).toFixed(1)} mm; drink ${fill} before, ${Number((g.data as { fill?: number }).fill)} after; the press that took it at its home, the wrist ${pressMost.toFixed(4)} m`,
    );
    expect(pointed).toBe(true);
    expect(n.read.wristMost, "no wrist past the arm").toBeLessThanOrEqual(ARM_M + 1e-6);
    expect(n.holder(id), "it is let go").toBeNull();
    expect(Number((g.data as { fill?: number }).fill), "its drink is kept").toBe(fill);
    expect(g.p[1], "it stands on the felt").toBeLessThan(0.8);
    expect(glassStep, "the glass goes no farther in a tick than the table lets a let-go thing").toBeLessThanOrEqual(SIM.letGoSpeed / config.clock.tickHz + 1e-6);
    expect(n.read.stepMost, "no wrist step over 55 mm a tick").toBeLessThanOrEqual(STEP_MOST_M + 1e-9);
  }, 240_000);

  for (const man of ["Vince", "Donnie"] as const) {
    it(`a glass Sal served, the pointer on ${man}, the button's up: the table does not let it fly; it stands with its drink`, () => {
      const r = thrown(false, man);
      console.log(
        `glass at ${man}, MEASURED: it left the hand ${r.out.left} ticks after the up at ${r.out.speed.toFixed(2)} m/s; rows on a man ${r.rows.filter((x) => x.on !== "felt").length}; drink ${r.fillBefore} before, ${r.fillAfter} after; it stands at (${r.at ? r.at.p.map((v) => v.toFixed(3)).join(", ") : "gone"}); the shop said ${r.events.join(",") || "nothing"}; the wrist ${r.n.read.wristMost.toFixed(3)} m at the most, the glass's largest step ${(r.glassStep * 1000).toFixed(1)} mm`,
      );
      expect(r.at, "the glass is still on the table").toBeDefined();
      expect(r.rows.filter((x) => x.what === "hit" && x.on === man)).toEqual([]);
      expect(r.fillAfter, "its drink is kept").toBe(r.fillBefore);
      expect(r.events.filter((e) => e.startsWith("hands."))).toEqual([]);
      expect(r.glassStep, "the glass goes no farther in a tick than the table lets a let-go thing").toBeLessThanOrEqual(SIM.letGoSpeed / config.clock.tickHz + 1e-6);
      expect(r.n.read.wristMost, "no wrist past the arm").toBeLessThanOrEqual(ARM_M + 1e-6);
      expect(r.n.read.stepMost, "no wrist step over 55 mm a tick").toBeLessThanOrEqual(STEP_MOST_M + 1e-9);
    }, 240_000);
  }
});
