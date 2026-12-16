// Actual engine order and talk. Inject only the named physical observations after
// the hands and table have stepped. The independent table tests exercise the
// contacts themselves; this test follows their result into the game and story.
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { makeSystems } from "../src/core/systems";
import { stillInputs, type Pose, type SpokenLine, type System, type Thing, type ThingHappening, type Vec3, type World } from "../src/core/world";
import { staringBack, watchingBrow } from "../src/core/stare";
import { faceAt } from "../src/faces";
import type { GameEvent, ManName, ThingDone } from "../src/game/events";
import { norm, qNorm, sub } from "../src/hands/math";
import { faceRowWorld } from "../src/scenes/men/facerow";
import { lampPlaces, neonAt } from "../src/scenes/room/room";
import { dieFaceOf, qAxis } from "../src/scenes/table";
import { HAND } from "../src/scenes/table/queries";
import { readTheList } from "../src/sound/testing/listread";
import { SEAT } from "./faces.helpers";

type Sample = (w: World, tick: number) => void;
const hz = config.clock.tickHz;
const sight = (p: Vec3, target: Vec3): Pose => {
  const [x, y, z] = norm(sub(target, p));
  return { p, q: z === 1 ? [0, 1, 0, 0] : qNorm([y, -x, 0, 1 - z]) };
};
const at = (kind: ThingHappening["what"], id: string, on: string, cue?: string): ThingHappening =>
  ({ what: kind, id, at: [0, 0.8, 0], speed: 0, on, cue });
const observed = (cue: string, on = "You", id = "glass.You") => at("activity", id, on, cue);
const watch = (man: ManName): Sample => (s) => {
  const m = s.men[man], head = m.headDrawn;
  s.hands.head = sight(s.hands.head.p, head?.next?.p ?? head?.p ?? m.head!);
};
const liveFace = (w: World, man: ManName) => faceAt({
  world: faceRowWorld(w, man), tick: w.tick, man, config, seat: SEAT,
  performance: null, lastPerformance: null, stepped: true,
});
const scene = (returning = false) => {
  const set = makeSystems({ playerByHands: true });
  let sample: Sample | undefined;
  let presses: string[] = [];
  const probe: System = { name: "test.contacts", slot: "moves", init() {}, step(w, _i, t) { sample?.(w, t); } };
  const engine = createEngine({
    seed: 1987, mode: "capture", systems: [...set.systems, probe],
    // The first night's uninterrupted teaching exchange has priority over
    // optional remarks. Exercise those answers at the returning player's table.
    before(w) { if (returning) w.talk.memory.nightsPlayed = 1; },
    source: { name: "scripted", at: (tick) => ({ ...stillInputs(tick, config), presses }) },
  });
  const w = engine.world;
  const events: GameEvent[] = [];
  const said: (string | null)[] = [];
  const lines: SpokenLine[] = [];
  const step = (n = 1, contact?: Sample, buttons: string[] = []) => {
    sample = contact;
    presses = buttons;
    for (let i = 0; i < n; i++) {
      engine.step(1);
      events.push(...w.game.happenings);
      for (const line of w.talk.started) { said.push(line.momentId); lines.push({ ...line }); }
    }
  };
  const send = (...rows: ThingHappening[]) => step(1, (s) => s.things.happened.push(...rows));
  const things = () => events.filter((e): e is ThingDone => e.kind === "thing_done");
  const named = (name: string) => things().filter((e) => e.name === name);
  const rows = (id: string) => lines.filter(l => l.lineId === id);
  return { set, w, events, step, send, things, named, said, face: watch("Sal"), rows, lines };
};

describe("physical outcomes reach the other seats once, on the game clock", () => {
  it("leaves a neutral player alone; only a pour reaching a man changes his tell", () => {
    const n = scene();
    n.step(6 * hz);
    expect(n.things()).toEqual([]);
    n.send(observed("pour.for", "felt"), observed("pour.own"), observed("pour.overfill", "Sal"));
    expect(n.w.game.view!.seats.Vince.plainTellHandsLeft).toBe(0);
    expect(n.w.game.view!.seats.Sal.plainTellHandsLeft).toBe(0);
    n.send(observed("pour.for", "Vince"), observed("pour.for", "Vince"));
    expect(n.events.filter((e) => e.kind === "drink_poured_for")).toMatchObject([
      { man: "Vince", plainForHands: config.game.pourTellHands },
    ]);
    expect(n.w.game.view!.seats.Vince.plainTellHandsLeft).toBe(config.game.pourTellHands);
    expect(n.named("pour.for")).toEqual([]);
    expect(n.named("pour.own")).toHaveLength(1);
    expect(n.named("pour.overfill")).toMatchObject([{ man: "Sal" }]);
    expect(n.set.talk.talk()!.unknownNames).toEqual([]);
  });

  it("does not duplicate shop reactions, contact noises, or a sound-only event", () => {
    const n = scene();
    n.send(observed("lighter.flick"), observed("beer.drink"), observed("glass.clink"),
      observed("peanut.eat"), observed("cigar.light"), at("knock", "felt", "You"));
    expect(n.things()).toEqual([]);
    n.send(observed("pot.take"), observed("pot.take"), at("tipped", "glass.Donnie", "felt"));
    expect(n.named("money.take.pot")).toHaveLength(1);
    expect(n.named("glass.over")).toMatchObject([{ man: "Donnie" }]);
    n.step(1, (s) => {
      const [mine, theirs] = s.things.list.filter((t) => t.kind === "card");
      mine.owner = "You";
      theirs.owner = "Donnie";
      s.things.happened.push(at("left_table", theirs.id, "floor"), at("left_table", mine.id, "wall"));
    });
    expect(n.named("cards.floor")).toEqual([]);
    n.step(1, (s) => {
      const card = s.things.list.find((t) => t.kind === "card")!;
      card.owner = "You";
      s.things.happened.push(at("left_table", card.id, "floor"));
    });
    expect(n.named("cards.floor")).toHaveLength(1);
  });

  it("joins two settled faces only for distinct dice from the same pair and throw", () => {
    const n = scene();
    n.step();
    const [a, b] = n.w.things.list.filter((t) => t.kind === "die");
    const extra = (id: string): Thing => ({ ...structuredClone(a), id, where: "away" });
    const c = extra("extra.1"), d = extra("extra.2");
    n.w.things.list.push(c, d);
    // A resting face is read again from the actual die on the next tick.
    // Turn the fixture as well as supplying its observation. Leave the
    // impossible face in the rejection case deliberately inconsistent.
    const x = (n: number) => qAxis([1, 0, 0], n * Math.PI / 2);
    const z = (n: number) => qAxis([0, 0, 1], n * Math.PI / 2);
    const turns = [z(2), z(-1), x(-1), x(1), z(1), z(0)];
    const land = (die: Thing, pair: string, thrown: number, face: number, floor = false) => n.step(1, (s, tick) => {
      die.where = floor ? "floor" : "table";
      die.heldBy = null;
      die.asleep = true;
      if (turns[face - 1]) {
        die.q = turns[face - 1]!;
        expect(dieFaceOf(die.q)).toBe(face);
      }
      Object.assign(die.data, { pair, throwTick: thrown, restTick: tick, face });
      s.things.happened.push(observed("die.rest", floor ? "floor" : "felt", die.id));
    });
    land(a, "dice", 0, 3);
    land(c, "made.7", 0, 4);
    land(a, "dice", 0, 3);
    expect(n.named("dice.seven")).toEqual([]);
    land(b, "dice", 0, 4);
    land(d, "made.7", 0, 3);
    land(d, "made.7", 0, 3);
    expect(n.named("dice.roll")).toHaveLength(2);
    expect(n.named("dice.seven")).toHaveLength(2);
    land(a, "dice", 5, 5);
    land(b, "dice", 6, 2);
    land(a, "dice", 7, 9);
    land(b, "dice", 7, 1, true);
    land(a, "dice", 9, 6);
    n.step(1, (s) => { a.where = "floor"; s.things.happened.push(at("left_table", a.id, "floor")); });
    land(b, "dice", 9, 1);
    expect(n.named("dice.roll")).toHaveLength(5);
    expect(n.named("dice.seven")).toHaveLength(2);
    expect(n.named("dice.off_table")).toHaveLength(1);
  });

  it("holds help open through a long press, speaks on opening only and resets on a new night", () => {
    const n = scene(true);
    n.step(3 * hz);
    n.step(20, undefined, ["watch.help"]);
    expect(n.w.ui.helpOpen).toBe(true);
    n.step();
    n.step(5, undefined, ["watch.help"]);
    expect(n.w.ui.helpOpen).toBe(false);
    expect(n.named("watch.help")).toHaveLength(1);
    n.step(6 * hz);
    expect(n.said).toContain("B11.m02");
    n.step(2, undefined, ["watch.help"]);
    expect(n.named("watch.help")).toHaveLength(2);
    const other = scene();
    other.step(1, undefined, ["watch.help"]);
    expect(other.w.ui.helpOpen).toBe(true);
    expect(other.named("watch.help")).toHaveLength(1);
  });

  it("requires actual possession of the ranking card, not a hand reaching for it", () => {
    const n = scene();
    const take: Sample = (s) => {
      const card = s.things.list.find((t) => t.kind === "ranking_card")!;
      card.where = "hand";
      card.heldBy = "right";
      s.hands.right.holds = card.id;
    };
    n.step(1, (s) => { s.hands.right.holds = "ranking_card"; });
    expect(n.named("ranking_card.pickup")).toEqual([]);
    n.step(16, take);
    expect(n.named("ranking_card.pickup")).toHaveLength(1);
    n.step(1, (s) => { s.hands.right.holds = null; });
    n.step(3, take);
    expect(n.named("ranking_card.pickup")).toHaveLength(2);
  });

  it("observes the lamp switch, not the request, and keeps the original time of a successful pull", () => {
    const n = scene();
    n.step(2);
    const reach: Sample = (s) => {
      const p = lampPlaces(s.room).handle;
      s.hands.right.wrist = { p: sub(p, HAND.gripOffset), q: [0, 0, 0, 1] };
    };
    n.step(5, reach);
    expect(n.named("lamp.reach")).toHaveLength(1);
    const t = n.w.tick;
    n.step(2, undefined, ["lamp.chain"]);
    n.step();
    expect(n.w.room.lamp.pulls).toBe(1);
    expect(n.w.room.lamp.on).toBe(false);
    expect(n.named("lamp.out")).toMatchObject([{ happenedTick: t }]);
    expect(n.named("lamp.on")).toEqual([]);
    n.step(2 * hz);
    n.step(1, undefined, ["lamp.chain"]);
    n.step();
    expect(n.named("lamp.on")).toHaveLength(1);
  });

  it("C8.03: the hand pulls the actual chain, and all three answers start while the lamp is out", async () => {
    await readTheList();
    const n = scene(true);
    n.step(3 * hz);
    const [x, y, z] = lampPlaces(n.w.room).handle;
    const tug = (down: number, pinch = 1): Sample => (s) => {
      const h = s.hands.right;
      h.tracked = true;
      h.pinch = pinch;
      h.wrist = { p: [x, y - down, z], q: [0, 0, 0, 1] };
    };
    n.step(1, tug(0));
    n.step(3, tug(0.025));
    expect(n.w.room.lamp.chainHeldBy).toBe("right");
    expect(n.w.room.lamp.on).toBe(true);
    expect(n.named("lamp.out")).toEqual([]);
    const time = n.w.tick;
    n.step(3, tug(0.06));
    n.step(1, tug(0.06, 0));
    expect(n.w.room.lamp.chainHeldBy).toBeNull();
    expect(n.named("lamp.out")).toMatchObject([{ happenedTick: time }]);
    const inDark: string[] = [];
    for (let k = 0; k < 16 * hz && !n.rows("C8.03").length; k++) {
      n.step();
      expect(n.w.room.lamp.on).toBe(false);
      for (const row of n.w.talk.started) if (row.momentId === "C8.m01") {
        inDark.push(row.lineId);
        if (row.lineId === "C8.03") expect(n.w.room.lamp.level).toBe(0);
      }
    }
    expect(inDark).toEqual(["C8.01", "C8.02", "C8.03"]);
    expect(n.named("lamp.on")).toEqual([]);
    expect(n.w.room.lamp.pulls).toBe(1);
  }, 60000);

  it("cancels a stare when the player looks back at the table; sustained eye contact sets off real dialogue", () => {
    const n = scene(true);
    const hold = config.game.stareSeconds * hz;
    n.step(3 * hz);
    n.step(hold - 15, n.face);
    n.step(2 * hz);
    expect(n.named("stare.start")).toMatchObject([{ man: "Sal" }]);
    expect(n.named("stare.end")).toMatchObject([{ man: "Sal" }]);
    expect(n.said).not.toContain("C11.m01");
    n.step(hold + 5 * hz, n.face);
    expect(n.named("stare.start")).toHaveLength(2);
    expect(n.said).toContain("C11.m01");
  });

  it("requires a continuous half second aimed at the neighbour's actual cards, and a new lean after leaving", () => {
    const n = scene();
    const lean: Sample = (s) => {
      const card = s.things.list.find((t) => t.kind === "card")!;
      card.owner = "Vince";
      card.where = "man";
      card.p = [-0.5, 1, 0.05];
      s.hands.head = sight([-0.45, 1.1, 0.3], card.p);
    };
    n.step(hz / 2 - 1, lean);
    n.step();
    n.step(hz / 2 - 1, lean);
    expect(n.named("lean.cards")).toEqual([]);
    n.step(hz, lean);
    expect(n.named("lean.cards")).toMatchObject([{ man: "Vince" }]);
    n.step();
    n.step(hz / 2, lean);
    expect(n.named("lean.cards")).toHaveLength(2);
  });

  it("looks toward a lit sign for two seconds and leans away for one, without per-frame repeats", () => {
    const n = scene();
    const look: Sample = (s) => {
      s.room.neon.on = true;
      s.hands.head = sight([0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.7], neonAt);
    };
    n.step(hz - 1, look);
    expect(n.named("lean.back")).toEqual([]);
    n.step(hz, look);
    expect(n.named("lean.back")).toHaveLength(1);
    expect(n.named("look.pink_light")).toEqual([]);
    n.step(hz, look);
    expect(n.named("look.pink_light")).toHaveLength(1);
    expect(n.named("lean.back")).toHaveLength(1);
  });

  it("tolerates a brief glance away from the pink light and emits look.pink_light.end after 0.5 s away", () => {
    const n = scene();
    const eye: Vec3 = [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3];
    const look: Sample = (s) => {
      s.room.neon.on = true;
      s.hands.head = sight(eye, neonAt);
    };
    const away: Sample = (s) => {
      s.room.neon.on = true;
      s.hands.head = sight(eye, [0, 0.75, 0]);
    };
    n.step(2 * hz, look);
    expect(n.named("look.pink_light")).toHaveLength(1);
    expect(n.named("look.pink_light.end")).toEqual([]);
    // Brief glance away (under 0.5 s) resets when gaze returns.
    n.step(Math.round(hz / 2) - 5, away);
    expect(n.named("look.pink_light.end")).toEqual([]);
    n.step(5, look);
    expect(n.named("look.pink_light.end")).toEqual([]);
    // Sustained look away for 0.5 s emits look.pink_light.end once.
    n.step(Math.round(hz / 2), away);
    expect(n.named("look.pink_light.end")).toHaveLength(1);
    n.step(hz, away);
    expect(n.named("look.pink_light.end")).toHaveLength(1);
  });
});

describe("the player's view, actual timers and the answering faces", () => {
  const hold = Math.round(config.game.stareSeconds * hz);
  const puppet = hz / config.clock.puppetStepHz;
  const vince = watch("Vince");
  it("a glance lifts only one brow without buying an answer; leaving and coming back starts over", () => {
    const a = scene(true), b = scene(true);
    a.step(3 * hz);
    const from = a.w.tick;
    a.step(Math.round(config.talk.lookWithinSeconds * hz), vince);
    const m = a.w.men.Vince;
    expect(m.watched).toEqual({ since: from, completed: 0 });
    expect(watchingBrow(m, a.w.tick, config)).toBe(0);
    a.step(hz, vince);
    const raised = liveFace(a.w, "Vince");
    const plain = liveFace({ ...a.w, men: { ...a.w.men, Vince: { ...m, watched: undefined } } }, "Vince");
    expect(raised.shapes.browOuterUpLeft).toBeGreaterThan(plain.shapes.browOuterUpLeft ?? 0);
    expect(raised.shapes.browOuterUpRight).toEqual(plain.shapes.browOuterUpRight);
    expect(raised.shapes.jawOpen).toEqual(plain.shapes.jawOpen);
    expect(raised.blink).toBe(plain.blink);
    expect(b.w.men.Vince.watched).toBeUndefined();
    a.step(1, watch("Donnie"));
    expect(watchingBrow(m, a.w.tick, config)).toBe(0);
    expect(a.w.men.Donnie.watched?.since).toBe(a.w.tick - 1);
    a.step(hold - 1, vince);
    a.step(2 * hz);
    expect(a.rows("C11.06")).toEqual([]);
    expect(m.watched).toEqual({ since: null, completed: 0 });
  }, 60000);

  it("Vince waits for five seconds, holds his second look beyond his line and releases it, never stealing a bet", async () => {
    await readTheList();
    const n = scene(true), m = n.w.men.Vince;
    n.step(3 * hz);
    const t = n.w.tick;
    n.step(hold, vince);
    expect(n.rows("C11.06")).toEqual([]);
    n.step(6 * hz, vince);
    expect(n.rows("C11.06")).toHaveLength(1);
    expect(n.rows("C11.06")[0].startTick - t).toBeGreaterThanOrEqual(hold);
    n.step(3 * hz);
    expect(m.watched).toEqual({ since: null, completed: 1 });
    const second = n.w.tick;
    n.step(2 * puppet, vince);
    m.inbox.push({ action: "push a bet", must: true });
    n.step(puppet, vince);
    expect(m.action).toBe("push a bet");
    expect(m.lookAt).toBe("pot");
    let watched = 0, after = 0;
    for (let i = 0; i < 14 * hz; i++) {
      n.step(1, vince);
      if (n.w.tick % puppet || m.action === "push a bet" || n.w.tick < second + 3 * hz) continue;
      expect(m.lookAt).toBe("You");
      expect(liveFace(n.w, "Vince").blink).toBe(0);
      watched++;
      if (n.rows("C11.08")[0]?.endTick < n.w.tick) after++;
    }
    expect(watched).toBeGreaterThan(8 * config.clock.puppetStepHz);
    expect(n.rows("C11.08")).toHaveLength(1);
    expect(n.rows("C11.08")[0].startTick - second).toBeGreaterThanOrEqual(hold);
    expect(after).toBeGreaterThan(config.clock.puppetStepHz);
    n.step(puppet);
    expect(m.watched).toEqual({ since: null, completed: 2 });
    expect(staringBack("Vince", m, n.w.tick, config)).toBe(false);
    expect(n.named("stare.start")).toHaveLength(2);
    expect(n.named("stare.end")).toHaveLength(2);
    console.log("Vince, two actual looks", [t, second], n.lines.filter(l => l.momentId === "C11.m02"), { watched, after });
  }, 90000);

  it("Sal stares through the long silence, then blinks first on his last answer", async () => {
    await readTheList();
    const n = scene(true), m = n.w.men.Sal;
    n.step(3 * hz);
    n.step(hold + 6 * hz, n.face);
    n.step(3 * hz);
    let inGap = 0, shut = 0;
    for (let i = 0; i < hold + 14 * hz; i++) {
      n.step(1, n.face);
      if (n.w.tick % puppet) continue;
      const challenge = n.rows("C11.04")[0];
      if (challenge && n.w.tick >= challenge.endTick && !n.rows("C11.05").length) {
        expect(m.lookAt).toBe("You");
        expect(liveFace(n.w, "Sal").blink).toBe(0);
        inGap++;
      }
      if (m.lineId === "C11.05" && liveFace(n.w, "Sal").blink === 1) shut++;
    }
    expect(n.lines.filter(l => l.momentId === "C11.m01").map(l => l.lineId)).toEqual(["C11.01", "C11.04", "C11.05"]);
    expect(inGap).toBeGreaterThanOrEqual(config.talk.gapSeconds["long pause"] * config.clock.puppetStepHz - 1);
    expect(shut).toBeGreaterThan(0);
    expect(staringBack("Sal", m, n.w.tick, config)).toBe(false);
    console.log("Sal, second stare", n.lines.filter(l => l.momentId === "C11.m01"), { inGap, shut });
  }, 90000);

  it("Donnie's actual head, not his seat, yields one C11.10 after a continuous five seconds", async () => {
    await readTheList();
    const n = scene(true), donnie = watch("Donnie");
    n.step(3 * hz);
    n.step(hold - 1, donnie);
    n.step(hz);
    expect(n.rows("C11.10")).toEqual([]);
    const start = n.w.tick;
    n.step(hold + 7 * hz, donnie);
    n.step();
    expect(n.named("stare.start").map(e => e.man)).toEqual(["Donnie", "Donnie"]);
    expect(n.named("stare.end").map(e => e.man)).toEqual(["Donnie", "Donnie"]);
    expect(n.rows("C11.10")).toHaveLength(1);
    expect(n.rows("C11.10")[0].startTick - start).toBeGreaterThanOrEqual(hold);
  }, 60000);
});
