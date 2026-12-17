// B9745 (the lead, Dec 16, 2026): THE TAKING HAND AND HIS OWN GLASS, ON EVERY TICK OF A TAKE-OFF, AS THE BUILT MAN
// DRAWS IT. "take the newly found actual penetration of glass.Sal as its own red ... Test first, swept against
// actual hand at approach, hold, exit, first AND second reach."
//
// FOUND by talk_builder (B9730, his probe of this night): the thing lies in line with Sal's glass (a dart at
// [0.220, 0.746, 0.150]; glass.Sal at x 0.219, z -0.380), and his left hand goes through the glass on the reach
// out, at the whole arm weight: the base of the little finger 9.9 mm inside at age 17 of the first reach, the
// wrist bone 9.8 mm inside at age 150, on the second reach of the same thing. tests/scene.sal.takeoff-exit.test.ts
// (row 3) sweeps the way home alone, ages 196 to 228; nothing measured the reach.
//
// THE NIGHT is that of tests/scene.sal.takeoff-draw.test.ts (the lead's, tests/game.dealerhands.test.ts): live,
// preset "night.later", seed 1, by hands, head down 35 degrees; darts, lighter, glass, beer, peanuts, ball,
// hairspray bought one a tick from tick 30; the ante and each turn paid or knocked on the step it is asked; at
// the player's draw, on the tick the shop's take-off has the age of the case, two cards past the line. Nothing
// of the shop or the game is written by this file.
//
// THE CASES: the draw sent at age 47 (too late to call off: ONE WHOLE TAKE-OFF, the approach, the hold, the
// carry and the exit) and at age 45 (the shop calls it off on the next tick: THE FIRST REACH, THE RUN BACK, and,
// named again, THE SECOND REACH and the whole take-off after it).
//
// THE MEASURE is row 3 of takeoff-exit, on every age: the taking hand's wrist bone and its 15 finger bones, each
// on the straight way from where it stood the tick before, in 8 parts, to the solid of glass.Sal (the thing's own
// place in the world; radius 39 mm, height 85 mm). BONES, not skin. Read while the shop names a take-off, and
// on the run back after a call (as many ticks as the call's age).
//
// THE ROWS, each tier and case:
//  1. NO BONE INSIDE THE SOLID (under 0 mm): the penetration itself.
//  2. EVERY BONE 20 mm CLEAR, the bar of the way home (B9643, takeoff-exit's CLEAR_M), on every age.
// Printed: the nearest bone and its age in each part of the take-off, and every age under a bar; beside each of
// those HIS ACTION ALONE, the same measure of a second man of the tier drawn on the same world with nothing
// named by the shop (no bar on it, and no row is excused by it).
// TAKEOFF_GLASS_OUT=1 prints every age's nearest bone.
import { describe, expect, it, vi } from "vitest";
import * as THREE from "three";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { stillInputs, type World } from "../src/core/world";
import type { PlayerInput } from "../src/game/game";
import { readTheList } from "../src/sound/testing/listread";
import { seatSal, type BuiltSal } from "../src/scenes/sal/built/man";
import { TAKE_OFF_TICKS } from "../src/scenes/sal/built/takeoff";
import { joinFromDisk } from "../src/scenes/sal/built/testing";

vi.setConfig({ testTimeout: 1_500_000 });
const CLEAR_M = 0.02;
const GLASS_R_M = 0.039;
const GLASS_H_M = 0.085;
const DRAWN_BEFORE = 8;
/** Ticks read from the first naming: one take-off, or to the rest of the one named again after the call (at age 134). */
const READ_TO = { 47: TAKE_OFF_TICKS.rest + 2, 45: 134 + TAKE_OFF_TICKS.rest + 2 } as const;
const AGES = [47, 45] as const;
const TIERS = ["rough", "film"] as const;
type Tier = (typeof TIERS)[number];
const FINGERS = ["thumb", "index", "middle", "ring", "little"] as const;
const ITEMS = ["darts", "lighter", "glass", "beer", "peanuts", "ball", "hairspray"];
const mm = (m: number): string => (m * 1000).toFixed(1);

/** How far a point stands from the solid (a disc of radius r and height h about c); under 0 inside it. */
const fromDisc = (p: THREE.Vector3, c: readonly number[], r: number, h: number): number => {
  const dr = Math.hypot(p.x - c[0]!, p.z - c[2]!) - r;
  const dy = Math.abs(p.y - c[1]!) - h / 2;
  return dr <= 0 && dy <= 0 ? Math.max(dr, dy) : Math.hypot(Math.max(dr, 0), Math.max(dy, 0));
};

/** The night of takeoff-draw and its scripted player; the draw is sent on the tick the take-off has `sendAge`. */
const nightOf = (sendAge: number) => {
  const night = startNight({ mode: "live", preset: "night.later", seed: 1, byHands: true });
  const w: World = night.engine.world;
  const shop = night.set.shop.engine();
  const down = (-35 * Math.PI) / 360;
  const state = { issued: -1, sent: -1, since: -1 };
  night.setSource({
    name: "scripted",
    at(tick) {
      const input = stillInputs(tick, config);
      input.head = { p: [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3], q: [Math.sin(down), 0, 0, Math.cos(down)] } as typeof input.head;
      if (tick >= 30 && tick < 30 + ITEMS.length) input.presses.push(`shop.buy:${ITEMS[tick - 30]}`);
      const play = (action: PlayerInput): number => input.presses.push("move:" + JSON.stringify(action));
      const { pending, view, stepNumber } = w.game;
      if (state.sent < 0 && pending?.actor === "You" && view && state.issued !== stepNumber) {
        if (pending.what === "ante" || pending.what === "turn") {
          const stacks = pending.what === "ante" ? config.game.anteStacks : view.toCallDollars / config.game.stackValue;
          play(stacks ? { do: "push_stacks", stacks } : { do: "knock" });
          state.issued = stepNumber;
        } else if (pending.what === "draw" && w.shop.takeOff && tick - w.shop.takeOff.since === sendAge) {
          state.since = w.shop.takeOff.since;
          state.sent = tick;
          play({ do: "cards_past_line", cards: [0, 2] });
        }
      }
      return input;
    },
  });
  return { w, shop, state, step: (): void => void night.engine.step(1) };
};

/** One tick's nearest bone: the age from the first naming, the part of the take-off it is in, and the bone. */
interface Row {
  age: number;
  part: string;
  m: number;
  bone: string;
  /** The same measure of a second man drawn on the same world with nothing named by the shop: HIS ACTION ALONE. */
  alone: number;
}
interface Night {
  sendAge: number;
  since: number;
  sent: number;
  thing: string;
  side: "L" | "R";
  glass: string;
  rows: Record<Tier, Row[]>;
  log: string[];
}

/** The part of a take-off its own age is in. */
const partOf = (own: number): string =>
  own < TAKE_OFF_TICKS.touch ? "approach" : own < TAKE_OFF_TICKS.lift ? "hold" : own < TAKE_OFF_TICKS.away ? "carry" : "exit";

const firstNaming = (): { since: number; side: "L" | "R"; thing: string } | null => {
  const n = nightOf(-1);
  while (!n.w.game.over && n.w.tick < 13_000) {
    n.step();
    const f = n.w.shop.takeOff;
    if (f) {
      const t = n.w.things.list.find((x) => x.id === f.thing)!;
      return { since: f.since, side: t.p[0] < 0 ? "R" : "L", thing: `${f.thing} (${t.kind}) at [${t.p.map((x) => x.toFixed(3)).join(", ")}]` };
    }
  }
  return null;
};

const playCase = (sendAge: number, first: { since: number; side: "L" | "R"; thing: string }, men: Record<Tier, { man: BuiltSal; alone: BuiltSal }>): Night => {
  const n = nightOf(sendAge);
  const s = first.side;
  const rows = { rough: [], film: [] } as Record<Tier, Row[]>;
  const bonesOf = (m: BuiltSal): THREE.Object3D[] => [m.root.getObjectByName(`hand_${s}`)!, ...FINGERS.flatMap((f) => [1, 2, 3].map((j) => m.root.getObjectByName(`${f}_${j}_${s}`)!))];
  const bones = {} as Record<Tier, THREE.Object3D[]>, bonesAlone = {} as Record<Tier, THREE.Object3D[]>;
  for (const tier of TIERS) {
    bones[tier] = bonesOf(men[tier].man);
    bonesAlone[tier] = bonesOf(men[tier].alone);
  }
  const was: Record<Tier, THREE.Vector3[] | null> = { rough: null, film: null };
  const wasAlone: Record<Tier, THREE.Vector3[] | null> = { rough: null, film: null };
  const v = new THREE.Vector3();
  let glassAt = "";
  // The take-off the shop names, by its own `since`; after a call, the run back for as many ticks as the call's age.
  let named = -1, reach = 0, calledAt = -1, calledAge = 0;
  while (!n.w.game.over && n.w.tick < first.since + READ_TO[sendAge as 45 | 47]) {
    n.step();
    const w = n.w;
    const age = w.tick - first.since;
    if (age < -DRAWN_BEFORE) continue;
    const field = w.shop.takeOff;
    let part = "";
    if (field) {
      if (field.since !== named) {
        named = field.since;
        reach++;
        calledAt = -1;
      }
      part = `${reach === 1 ? "first" : reach === 2 ? "second" : `reach ${reach}`} ${partOf(w.tick - field.since)}`;
    } else if (named >= 0) {
      if (calledAt < 0) {
        calledAt = w.tick;
        calledAge = w.tick - named;
      }
      // A take-off that ran to its rest is over; one called off before the touch runs back.
      if (calledAge < TAKE_OFF_TICKS.touch && w.tick - calledAt < calledAge) part = `${reach === 1 ? "first" : "second"} run back`;
    }
    const glass = w.things.list.find((t) => t.id === "glass.Sal");
    if (glass && !glassAt) glassAt = `${glass.where} at [${glass.p.map((x) => x.toFixed(3)).join(", ")}]`;
    for (const tier of TIERS) {
      men[tier].man.drawAt(w as never, w.tick);
      men[tier].man.root.updateMatrixWorld(true);
      men[tier].alone.drawAt({ ...w, shop: { ...w.shop, takeOff: null } } as never, w.tick);
      men[tier].alone.root.updateMatrixWorld(true);
      const now = bones[tier].map((b) => b.getWorldPosition(new THREE.Vector3()));
      const nowAlone = bonesAlone[tier].map((b) => b.getWorldPosition(new THREE.Vector3()));
      const before = was[tier], beforeAlone = wasAlone[tier];
      if (part && before && beforeAlone && glass && glass.where !== "away") {
        let m = Infinity, bone = "", alone = Infinity;
        for (let i = 0; i < now.length; i++) {
          for (let k = 1; k <= 8; k++) {
            const d = fromDisc(v.lerpVectors(before[i]!, now[i]!, k / 8), glass.p, GLASS_R_M, GLASS_H_M);
            if (d < m) {
              m = d;
              bone = bones[tier][i]!.name;
            }
            alone = Math.min(alone, fromDisc(v.lerpVectors(beforeAlone[i]!, nowAlone[i]!, k / 8), glass.p, GLASS_R_M, GLASS_H_M));
          }
        }
        rows[tier].push({ age, part, m, bone, alone });
      }
      was[tier] = now;
      wasAlone[tier] = nowAlone;
    }
  }
  const log = (n.shop.takeOffLog as unknown as { tick: number; did: string; thing: string }[]).map((l) => `${l.did}@${l.tick - first.since}:${l.thing}`);
  return { sendAge, since: n.state.since, sent: n.state.sent, thing: first.thing, side: s, glass: glassAt, rows, log };
};

let all: Promise<Map<number, Night> | null> | null = null;
const played = (): Promise<Map<number, Night> | null> =>
  (all ??= (async () => {
    await readTheList();
    const first = firstNaming();
    if (!first) return null;
    const men = {} as Record<Tier, { man: BuiltSal; alone: BuiltSal }>;
    for (const tier of TIERS) {
      const man = await joinFromDisk(tier), alone = await joinFromDisk(tier);
      for (const m of [man, alone]) {
        seatSal(m, config);
        m.stepped = false;
      }
      men[tier] = { man, alone };
    }
    const nights = new Map<number, Night>();
    for (const age of AGES) nights.set(age, playCase(age, first, men));
    for (const tier of TIERS) {
      men[tier].man.dispose();
      men[tier].alone.dispose();
    }
    return nights;
  })());

describe.each(TIERS)("%s: the taking hand and glass.Sal on every tick of a take-off (B9745)", (tier) => {
  describe.each(AGES)("the draw sent at age %i", (sendAge) => {
    const read = async (): Promise<{ night: Night; rows: Row[]; parts: string[] }> => {
      const nights = await played();
      expect(nights, "a take-off named in the night").not.toBeNull();
      const night = nights!.get(sendAge)!;
      expect(night.sent, "the draw was sent on the age of the case").toBe(night.since + sendAge);
      const rows = night.rows[tier];
      const parts = [...new Set(rows.map((r) => r.part))];
      return { night, rows, parts };
    };
    const under = (rows: Row[], bar: number): string => {
      const out = rows.filter((r) => r.m < bar).map((r) => `${r.age} ${r.bone} ${mm(r.m)} (his action alone ${mm(r.alone)})`);
      return out.length ? out.join(", ") : "none";
    };

    it("row 1: no bone of the taking hand inside the solid of glass.Sal", async () => {
      const { night, rows, parts } = await read();
      const nearest = parts.map((p) => {
        const of = rows.filter((r) => r.part === p);
        const least = of.reduce((a, b) => (b.m < a.m ? b : a));
        return `${p} (ages ${of[0]!.age} to ${of[of.length - 1]!.age}): ${mm(least.m)} mm (${least.bone}, age ${least.age})`;
      });
      console.log(
        `B9745 ${tier} draw sent at age ${sendAge} (tick ${night.sent}), ${night.thing} named ${night.since}, hand_${night.side}; glass.Sal ${night.glass}; the shop's log: ${night.log.join(", ")}. NEAREST BONE TO THE SOLID, swept, by part: ${nearest.join("; ")}. INSIDE (under 0): ${under(rows, 0)}. UNDER ${mm(CLEAR_M)} mm: ${under(rows, CLEAR_M)}`,
      );
      if (process.env.TAKEOFF_GLASS_OUT === "1") console.log(`B9745 ${tier} draw sent at age ${sendAge}, BY AGE: ${rows.map((r) => `${r.age} ${r.bone} ${mm(r.m)}`).join("; ")}`);
      expect(rows.length, "ticks read").toBeGreaterThanOrEqual(TAKE_OFF_TICKS.rest - 1);
      expect(parts, "the parts read").toEqual(
        sendAge === 47 ? ["first approach", "first hold", "first carry", "first exit"] : ["first approach", "first run back", "second approach", "second hold", "second carry", "second exit"],
      );
      const inside = rows.filter((r) => r.m < 0);
      expect(inside.map((r) => `${r.part}, age ${r.age}: ${r.bone} ${mm(-r.m)} mm inside`), `${tier} draw sent at age ${sendAge}: ticks a bone is inside glass.Sal`).toEqual([]);
    });

    it(`row 2: every bone of the taking hand ${mm(CLEAR_M)} mm clear of the solid of glass.Sal`, async () => {
      const { rows } = await read();
      const near = rows.filter((r) => r.m < CLEAR_M);
      expect(near.map((r) => `${r.part}, age ${r.age}: ${r.bone} ${mm(r.m)} mm (his action alone on the same tick ${mm(r.alone)})`), `${tier} draw sent at age ${sendAge}: ticks a bone is under ${mm(CLEAR_M)} mm from glass.Sal`).toEqual([]);
    });
  });
});
