// B9809 (the lead, Dec 16, 2026): HIS LEFT HAND HAS THE ORDER AND A RIGHT-HAND MUST CUTS HIS "SERVE". "own a
// separate branch tests first and seam-specific fix serveLeanAt in serve.ts for these two interruptions (no change
// to poker, preserve must's right arm action, keep only left and lean it needs to release, then ease out).
// Include a later unconnected non-serve action as negative control. No arbitrary matching unrelated things."
//
// FOUND by shop_builder (B9807; 84 autoplayed nights of preset "night.later", one Buy in each): these are all the
// slides another action cuts while the thing is on its way.
//   A. seed 18, flare, Buy pressed on tick 3630 of the night: his LEFT hand carries it; "read a hand" cuts his
//      "serve" in the carry, before the thing is down.
//   B. seed 6, flare, pressed 1830: his LEFT hand; "take a fold" cuts in the carry.
//   C. seed 18, lighter, pressed 1830: "take a fold" cuts AFTER the thing is down (the push).
// "read a hand" and "take a fold" are his RIGHT hand's (puppet/actions.ts; the built body plays no part for either,
// built/PLAYED.md rows 30 and 34). Under the cut the built body's serving arm is the cutting action's at once
// (./serve.ts `serveLeanAt`: no `armOut` with the thing in his hand), so the thing goes on down its way with no
// hand on it. Nothing of the shop, the table or the game is written or changed by this file: the thing's way, the
// slide's ticks and every tick of the game are the night's own.
//
// THE MEASURES, each tier, on the built man drawn on the night's own world:
//  - THE HOLD AGAINST THE THING: how far his left hold (sal_hold_L) stands from the thing's middle, less what it
//    stood from it on the last tick before the cut. Read from the cut to the tick the thing is down.
//  - THE WRIST'S STEP: his left wrist bone from one tick to the next, from the second tick of the thing's way to
//    HOME_AFTER ticks after the hand's way home ends (the cut, the come-down, the taking up again, the way home).
//  - THE MUST'S OWN ARM: his right wrist bone against a second man of the tier drawn on the same world with his
//    row saying nothing of a serve (`cutOf` and `before` null: THE MUST ALONE), in the room and in his chest's
//    frame; the lesser of the two (talk_builder's B9808 keeps the free wrist in the room under a serve's lean; without
//    it the arm rides his chest). And its step from one tick to the next.
//
// THE ROWS:
//  1. A and B: from the cut to the come-down his left hold stays HELD_M to where it stood against the thing.
//  2. A and B: his left wrist steps no more than STEP_M in a tick on the whole way.
//  3. A and B: under the must his right wrist is within RIGHT_M of the must alone, and steps no more than STEP_M.
//  4. THE CONTROLS, as today: C, the cut after the come-down, gives no `armOut` whole (his arm is not kept on a thing
//     that is down); and a LATER action that has nothing to do with a serve (the first "read a hand" or "take a
//     fold" after the order is bought, his row naming no serve) gives no lean, no plan and no arm.
//  1b. A and B (added with the fix): from the cut to the end of his push his left hold is within HELD_M of THE SAME
//     CARRY UNCUT: a third man of the tier drawn on the same world, his row kept as it stood on the last tick of
//     his "serve" before the cut. Row 1 reads the hold against the thing; this reads it against the hand that
//     nothing cut.
//  5. A and B (added with the fix): `serveArmKeptAt`, the pure word of ./serve.ts, is 1 from the cut to the end of
//     his push, between 0 and 1 for SERVE_KEPT_OUT_TICKS after, 0 before the cut and after; 0 on all of C.
// The must alone is drawn with `cutOf`, `before` and `befores` emptied.
// THE NIGHTS ARE shop_builder's: started and pressed as tests/shop.collection-helper.ts `oneBuy` does, the list of
// sounds NOT read (with it read the men's lines have their own lengths and the same presses give other nights).
// SERVE_CUT_OUT=1 prints every tick.
import { describe, expect, it, vi } from "vitest";
import * as THREE from "three";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { stillInputs, type Thing, type World } from "../src/core/world";
import { seatSal, type BuiltSal } from "../src/scenes/sal/built/man";
import { servedThingOf, serveArmKeptAt, serveLeanAt, SERVE_KEPT_OUT_TICKS, SERVE_PUSH_TICKS, SERVE_RETURN_TICKS } from "../src/scenes/sal/built/serve";
import { joinFromDisk } from "../src/scenes/sal/built/testing";
import { serveWayOf } from "../src/scenes/table/bought";

/** The rail's top as the built man reads it (man.ts, `railY`). */
const RAIL_Y = config.seat.tableHeightM + 0.012;

vi.setConfig({ testTimeout: 1_500_000 });
const HELD_M = 0.02;
const STEP_M = 0.06;
const RIGHT_M = 0.02;
const HOME_AFTER = 4;
const MUSTS = ["read a hand", "take a fold"];
const TIERS = ["rough", "film"] as const;
type Tier = (typeof TIERS)[number];
const mm = (m: number): string => (m * 1000).toFixed(1);

interface Case {
  name: string;
  seed: number;
  item: string;
  press: number;
  /** True where the cut is in the carry (rows 1 to 3); false for the control C. */
  inCarry: boolean;
}
const CASES: readonly Case[] = [
  { name: "A", seed: 18, item: "flare", press: 3630, inCarry: true },
  { name: "B", seed: 6, item: "flare", press: 1830, inCarry: true },
  { name: "C", seed: 18, item: "lighter", press: 1830, inCarry: false },
];

interface Tick {
  /** The tick of the night. */
  t: number;
  action: string;
  /** His left hold from the thing's middle; NaN with no thing. */
  hold: number;
  left: number;
  right: number;
  /** His right wrist from the must alone: in the room, in his chest's frame. */
  roomOff: number;
  chestOff: number;
  /** What `serveLeanAt` gives on the tick. */
  lean: string;
  /** His left hold from the same carry UNCUT (a third man, his row still the serve's); and that man's hold from the thing. */
  uncutOff: number;
  uncutHold: number;
  /** His carrying wrist from the must alone's; the other wrist's height in the room: his, the uncut carry's, the must alone's. */
  aloneCarry: number;
  otherY: number;
  uncutOtherY: number;
  aloneOtherY: number;
  /** His other wrist from the other wrist of the same carry UNCUT. */
  uncutOther: number;
  /** `serveArmKeptAt` on the tick, from the world alone. */
  kept: number;
}
interface Read {
  from: number;
  down: number;
  rest: number;
  side: number;
  cut: number;
  cutBy: string;
  back: number;
  home: number;
  rows: Record<Tier, Tick[]>;
  /** The control of a later action: its tick and name, and what `serveLeanAt` gave on its ticks. */
  later: { t: number; action: string; gave: string[] } | null;
}

const play = (c: Case, men: Record<Tier, { man: BuiltSal; alone: BuiltSal; uncut: BuiltSal }>): Read | null => {
  const night = startNight({ preset: "night.later", seed: c.seed, autoplay: true });
  const w: World = night.engine.world;
  night.setSource({
    name: "scripted",
    at: (tick) => {
      const inputs = stillInputs(tick, config);
      if (tick - night.startTick === c.press) inputs.presses.push(`shop.buy:${c.item}`);
      return inputs;
    },
  });
  const now = (): number => w.tick - night.startTick;
  const out: Read = { from: -1, down: -1, rest: -1, side: 0, cut: -1, cutBy: "", back: -1, home: -1, rows: { rough: [], film: [] }, later: null };
  let uid = "";
  let serveRow: unknown = null;
  const bones = (m: BuiltSal) => ({
    hold: m.root.getObjectByName("sal_hold_L")!,
    left: m.root.getObjectByName("hand_L")!,
    right: m.root.getObjectByName("hand_R")!,
    chest: m.root.getObjectByName("chest") ?? m.root.getObjectByName("spine_03") ?? m.root.getObjectByName("upper_arm_R")!.parent!.parent!,
  });
  const was: Record<Tier, { left: THREE.Vector3; right: THREE.Vector3 } | null> = { rough: null, film: null };
  const leanWord = (): string => {
    const sal = w.men.Sal!;
    const l = serveLeanAt(sal as never, w.shop.serve, w.things.list, w.tick, config, () => ({ L: [0.2, 1.2, -0.75], R: [-0.2, 1.2, -0.75] }), 0.6);
    return !l ? "null" : `${l.plan ? `plan armIn ${l.plan.armIn ?? 1}` : "no plan"}, lean ${((l.leanRad * 180) / Math.PI).toFixed(1)}${l.armOut ? `, armOut ${(l.armOut.armIn ?? 1).toFixed(2)}` : ""}${l.leanOut ? `, leanOut ${((l.leanOut * 180) / Math.PI).toFixed(1)}` : ""}`;
  };
  while (!w.game.over && now() < c.press + 5400) {
    night.engine.step(1);
    const sal = w.men.Sal!;
    if (out.from < 0) {
      const serve = w.shop.serve;
      const thing = serve && serve.item === c.item ? servedThingOf(w.things.list, serve) : null;
      const way = thing ? serveWayOf(w.things.list, thing) : null;
      if (!way) continue;
      uid = serve!.uid;
      out.from = way.fromTick - night.startTick;
      out.down = way.downTick - night.startTick;
      out.rest = way.restTick - night.startTick;
      out.side = way.side;
      out.home = out.down + SERVE_PUSH_TICKS + SERVE_RETURN_TICKS;
    }
    const t = now();
    // The row of his serve as it stood on the last tick before the cut: the third man keeps it (THE CARRY UNCUT).
    if (out.cut < 0 && sal.action === "serve") serveRow = { ...sal };
    if (out.cut < 0 && t <= out.home && sal.action !== "serve" && sal.cutOf?.action === "serve") {
      out.cut = t;
      out.cutBy = sal.action;
    }
    if (out.cut >= 0 && out.back < 0 && sal.action === "serve") out.back = t;
    if (t <= out.home + HOME_AFTER) {
      const thing: Thing | undefined = w.things.list.find((x) => x && (x.id === uid || x.data?.bought === uid));
      for (const tier of TIERS) {
        const { man, alone, uncut } = men[tier];
        uncut.drawAt({ ...w, men: { ...w.men, Sal: out.cut >= 0 && serveRow ? serveRow : sal } } as never, w.tick);
        uncut.root.updateMatrixWorld(true);
        const uncutHold = bones(uncut).hold.getWorldPosition(new THREE.Vector3());
        man.drawAt(w as never, w.tick);
        man.root.updateMatrixWorld(true);
        alone.drawAt({ ...w, men: { ...w.men, Sal: { ...sal, cutOf: null, before: null, befores: [] } } } as never, w.tick);
        alone.root.updateMatrixWorld(true);
        const a = bones(man), b = bones(alone);
        const hold = a.hold.getWorldPosition(new THREE.Vector3());
        const left = a.left.getWorldPosition(new THREE.Vector3());
        const right = a.right.getWorldPosition(new THREE.Vector3());
        const rightAlone = b.right.getWorldPosition(new THREE.Vector3());
        const before = was[tier];
        out.rows[tier].push({
          t,
          action: sal.action,
          hold: thing ? hold.distanceTo(new THREE.Vector3(thing.p[0], thing.p[1], thing.p[2])) : Number.NaN,
          left: before ? left.distanceTo(before.left) : Number.NaN,
          right: before ? right.distanceTo(before.right) : Number.NaN,
          roomOff: right.distanceTo(rightAlone),
          chestOff: a.chest.worldToLocal(right.clone()).distanceTo(b.chest.worldToLocal(rightAlone.clone())),
          lean: leanWord(),
          kept: serveArmKeptAt(sal as never, w.shop.serve, w.things.list, w.tick),
          uncutOff: hold.distanceTo(uncutHold),
          aloneCarry: left.distanceTo(b.left.getWorldPosition(new THREE.Vector3())),
          otherY: right.y,
          uncutOtherY: bones(uncut).right.getWorldPosition(new THREE.Vector3()).y,
          aloneOtherY: rightAlone.y,
          uncutOther: right.distanceTo(bones(uncut).right.getWorldPosition(new THREE.Vector3())),
          uncutHold: thing ? uncutHold.distanceTo(new THREE.Vector3(thing.p[0], thing.p[1], thing.p[2])) : Number.NaN,
        });
        was[tier] = { left, right };
      }
      continue;
    }
    // THE LATER ACTION: the first must after the order is bought, his row naming no serve.
    if (!w.shop.bought.some((x) => x.item === c.item)) continue;
    if (!out.later) {
      if (MUSTS.includes(sal.action) && sal.actionSince === w.tick && sal.cutOf?.action !== "serve" && sal.before?.action !== "serve") out.later = { t, action: sal.action, gave: [leanWord()] };
    } else if (sal.action === out.later.action && t - out.later.t < 52) out.later.gave.push(leanWord());
    else break;
  }
  return out.from < 0 ? null : out;
};

let all: Promise<Map<string, Read | null>> | null = null;
const played = (): Promise<Map<string, Read | null>> =>
  (all ??= (async () => {
    const men = {} as Record<Tier, { man: BuiltSal; alone: BuiltSal; uncut: BuiltSal }>;
    for (const tier of TIERS) {
      const man = await joinFromDisk(tier), alone = await joinFromDisk(tier), uncut = await joinFromDisk(tier);
      for (const m of [man, alone, uncut]) {
        seatSal(m, config);
        m.stepped = false;
      }
      men[tier] = { man, alone, uncut };
    }
    const reads = new Map<string, Read | null>();
    for (const c of CASES) reads.set(c.name, play(c, men));
    for (const tier of TIERS) {
      men[tier].man.dispose();
      men[tier].alone.dispose();
      men[tier].uncut.dispose();
    }
    return reads;
  })());

const most = (rows: Tick[], pick: (r: Tick) => number): Tick => rows.reduce((a, b) => (pick(b) > pick(a) || Number.isNaN(pick(a)) ? b : a));

describe.each(TIERS)("%s: a right-hand must cuts his serve with the order in his left hand (B9809)", (tier) => {
  describe.each(CASES.filter((c) => c.inCarry))("$name: seed $seed, $item, pressed $press", (c) => {
    const read = async (): Promise<{ r: Read; rows: Tick[]; held: Tick[]; under: Tick[]; base: number }> => {
      const r = (await played()).get(c.name)!;
      expect(r, "the order slides in the night").not.toBeNull();
      expect(r.side, "his left hand carries it").toBe(1);
      expect(MUSTS, "the action that cuts his serve").toContain(r.cutBy);
      expect(r.cut, "the cut is in the carry").toBeGreaterThan(r.from);
      expect(r.cut, "the cut is in the carry").toBeLessThanOrEqual(r.down);
      const rows = r.rows[tier];
      const base = rows.find((x) => x.t === r.cut - 1)!.hold;
      const held = rows.filter((x) => x.t >= r.cut && x.t <= r.down);
      const under = rows.filter((x) => x.t >= r.cut && (r.back < 0 || x.t < r.back));
      return { r, rows, held, under, base };
    };

    it(`row 1: from the cut to the come-down his left hold stays ${mm(HELD_M)} mm to where it stood against the thing`, async () => {
      const { r, rows, held, base } = await read();
      const worst = most(held, (x) => Math.abs(x.hold - base));
      console.log(
        `B9809 ${tier} ${c.name} (seed ${c.seed}, ${c.item}, pressed ${c.press}): the way from ${r.from}, down ${r.down}, rest ${r.rest}, his hand home ${r.home}; "${r.cutBy}" cuts on ${r.cut}, his "serve" again on ${r.back}. HIS LEFT HOLD FROM THE THING'S MIDDLE: ${mm(base)} mm on ${r.cut - 1}; from the cut to the come-down farthest off that ${mm(Math.abs(worst.hold - base))} mm on ${worst.t} (${held.filter((x) => Math.abs(x.hold - base) > HELD_M).length} of ${held.length} ticks over ${mm(HELD_M)}). serveLeanAt on the cut: ${held[0]!.lean}; on the come-down: ${held[held.length - 1]!.lean}`,
      );
      if (process.env.SERVE_CUT_OUT === "1") console.log(`B9809 ${tier} ${c.name} BY TICK: ${rows.map((x) => `${x.t} ${x.action} hold ${mm(x.hold)} uncut ${mm(x.uncutHold)} off ${mm(x.uncutOff)} left ${mm(x.left)} right ${mm(x.right)} room ${mm(x.roomOff)} chest ${mm(x.chestOff)} [${x.lean}]`).join("; ")}`);
      expect(held.filter((x) => !(Math.abs(x.hold - base) <= HELD_M)).map((x) => `${x.t}: ${mm(Math.abs(x.hold - base))} mm`), `${tier} ${c.name}: ticks his left hold is off the thing`).toEqual([]);
    });

    it(`row 1b: from the cut to the end of his push his left hold is within ${mm(HELD_M)} mm of the same carry uncut`, async () => {
      const { r, rows, held } = await read();
      const push = rows.filter((x) => x.t > r.down && x.t <= r.down + SERVE_PUSH_TICKS);
      const carry = most(held, (x) => x.uncutOff), pushed = most(push, (x) => x.uncutOff);
      const drift = most(held, (x) => Math.abs(x.uncutHold - held[0]!.uncutHold));
      console.log(
        `B9809 ${tier} ${c.name}: HIS LEFT HOLD FROM THE SAME CARRY UNCUT (a third man, his row the serve's as on ${r.cut - 1}): in the carry most ${mm(carry.uncutOff)} mm on ${carry.t} (${held.filter((x) => x.uncutOff > HELD_M).length} of ${held.length} ticks over ${mm(HELD_M)}); in the push most ${mm(pushed.uncutOff)} mm on ${pushed.t} (${push.filter((x) => x.uncutOff > HELD_M).length} of ${push.length}). The uncut hold itself moves ${mm(Math.abs(drift.uncutHold - held[0]!.uncutHold))} mm against the thing in the carry.`,
      );
      expect(held.filter((x) => !(x.uncutOff <= HELD_M)).map((x) => `${x.t}: ${mm(x.uncutOff)} mm`), `${tier} ${c.name}: ticks of the carry his left hold is off the uncut carry`).toEqual([]);
      expect(push.filter((x) => !(x.uncutOff <= HELD_M)).map((x) => `${x.t}: ${mm(x.uncutOff)} mm`), `${tier} ${c.name}: ticks of the push his left hold is off the uncut carry`).toEqual([]);
    });

    it("row 5: serveArmKeptAt, from the world alone, is 1 on every tick from the cut to the end of his push, and 0 before the cut and once it is out", async () => {
      const { r, rows } = await read();
      const bad = rows.filter((x) => {
        const want = x.t < r.cut ? 0 : x.t <= r.down + SERVE_PUSH_TICKS ? 1 : x.t >= r.down + SERVE_PUSH_TICKS + SERVE_KEPT_OUT_TICKS ? 0 : -1;
        return want === -1 ? !(x.kept > 0 && x.kept < 1) : x.kept !== want;
      });
      console.log(`B9809 ${tier} ${c.name}: serveArmKeptAt is 1 on ${rows.filter((x) => x.kept === 1).length} ticks, ${rows.find((x) => x.kept === 1)?.t ?? -1} to ${[...rows].reverse().find((x) => x.kept === 1)?.t ?? -1}; between 0 and 1 on ${rows.filter((x) => x.kept > 0 && x.kept < 1).length}`);
      expect(bad.map((x) => `${x.t} (${x.action}): ${x.kept}`), `${tier} ${c.name}: ticks serveArmKeptAt is not as the way says`).toEqual([]);
    });

    it(`row 2: his left wrist steps no more than ${mm(STEP_M)} mm in a tick on the whole way`, async () => {
      const { r, rows } = await read();
      const way = rows.filter((x) => x.t > r.from + 1);
      const worst = most(way, (x) => x.left);
      console.log(`B9809 ${tier} ${c.name}: HIS LEFT WRIST'S STEP, ticks ${way[0]!.t} to ${way[way.length - 1]!.t}: most ${mm(worst.left)} mm into ${worst.t} (${worst.action}); over ${mm(STEP_M)}: ${way.filter((x) => x.left > STEP_M).map((x) => `${x.t} ${mm(x.left)}`).join(", ") || "none"}`);
      expect(way.filter((x) => !(x.left <= STEP_M)).map((x) => `${x.t} (${x.action}): ${mm(x.left)} mm`), `${tier} ${c.name}: ticks his left wrist steps over ${mm(STEP_M)} mm`).toEqual([]);
    });

    it(`row 3b (B9847): from the cut to the end of his push his right wrist is within ${mm(RIGHT_M)} mm of the right wrist of the same carry uncut`, async () => {
      const { r, rows } = await read();
      const kept = rows.filter((x) => x.t >= r.cut && x.t <= r.down + SERVE_PUSH_TICKS);
      const worst = most(kept, (x) => x.uncutOther);
      console.log(`B9809 ${tier} ${c.name}: HIS RIGHT WRIST FROM THE SAME CARRY UNCUT, ticks ${kept[0]!.t} to ${kept[kept.length - 1]!.t}: most ${mm(worst.uncutOther)} mm on ${worst.t} (${kept.filter((x) => x.uncutOther > RIGHT_M).length} of ${kept.length} ticks over ${mm(RIGHT_M)})`);
      expect(kept.filter((x) => !(x.uncutOther <= RIGHT_M)).map((x) => `${x.t}: ${mm(x.uncutOther)} mm`), `${tier} ${c.name}: ticks his right wrist is off the uncut carry's`).toEqual([]);
    });

    it(`row 6 (B9862): the clear of his money is back only once his arm is out: from that tick he is the must alone again, neither wrist steps over ${mm(STEP_M)} mm, and on the kept ticks his right wrist is not under the uncut carry's over the rail`, async () => {
      const { r, rows } = await read();
      const out = r.down + SERVE_PUSH_TICKS + SERVE_KEPT_OUT_TICKS;
      const kept = rows.filter((x) => x.t >= r.cut && x.t < out && x.action !== "serve");
      // The ticks the clear is back on: his arm out, no plan (a serve taken up again has its own).
      const back = rows.filter((x) => x.t >= out && x.action !== "serve");
      const first = back[0];
      const low = most(kept, (x) => x.uncutOtherY - x.otherY), lowest = kept.reduce((a, b) => (b.otherY < a.otherY ? b : a));
      const uncutLowest = kept.reduce((a, b) => (b.uncutOtherY < a.uncutOtherY ? b : a));
      console.log(
        `B9809 ${tier} ${c.name}: THE CLEAR BACK: his arm out on ${out}; the first tick with the clear ${first ? `${first.t} (${first.action}): his left wrist steps ${mm(first.left)} mm into it, his right wrist ${mm(first.right)}; from the must alone there his left wrist ${mm(first.aloneCarry)} mm, his right wrist ${mm(first.roomOff)} mm` : "none in the read"}; on the ${back.length} ticks from it: steps most ${back.length ? mm(most(back, (x) => x.left).left) : "-"} and ${back.length ? mm(most(back, (x) => x.right).right) : "-"} mm, from the must alone most ${back.length ? mm(most(back, (x) => x.aloneCarry).aloneCarry) : "-"} and ${back.length ? mm(most(back, (x) => x.roomOff).roomOff) : "-"} mm (${back.filter((x) => x.lean !== "null").length} of them under a serve cut again). ON THE ${kept.length} KEPT TICKS (no clear) his right wrist's height over the rail's top (${mm(RAIL_Y)} mm): lowest ${mm(lowest.otherY - RAIL_Y)} mm on ${lowest.t}; the uncut carry's lowest ${mm(uncutLowest.uncutOtherY - RAIL_Y)} mm on ${uncutLowest.t}, the must alone's there ${mm(lowest.aloneOtherY - RAIL_Y)} mm; farthest under the uncut carry's ${mm(low.uncutOtherY - low.otherY)} mm on ${low.t}`,
      );
      expect(back.filter((x) => !(x.left <= STEP_M) || !(x.right <= STEP_M)).map((x) => `${x.t} (${x.action}): ${mm(x.left)} and ${mm(x.right)} mm`), `${tier} ${c.name}: ticks from the clear's return a wrist steps over ${mm(STEP_M)} mm`).toEqual([]);
      // Where nothing of a serve is left (a serve taken up again and cut again has its own arm going out, B9557).
      expect(back.filter((x) => x.lean === "null" && (!(x.aloneCarry <= 0.001) || !(x.roomOff <= 0.001))).map((x) => `${x.t} (${x.action}): ${mm(x.aloneCarry)} and ${mm(x.roomOff)} mm`), `${tier} ${c.name}: ticks from the clear's return he is not the must alone`).toEqual([]);
      expect(kept.filter((x) => !(x.uncutOtherY - x.otherY <= RIGHT_M)).map((x) => `${x.t}: ${mm(x.uncutOtherY - x.otherY)} mm under`), `${tier} ${c.name}: kept ticks his right wrist is under the uncut carry's`).toEqual([]);
    });

    it(`row 3: under the must his right wrist is within ${mm(RIGHT_M)} mm of the must alone and steps no more than ${mm(STEP_M)} mm`, async () => {
      const { under } = await read();
      const off = (x: Tick): number => Math.min(x.roomOff, x.chestOff);
      const worst = most(under, off), step = most(under, (x) => x.right);
      console.log(
        `B9809 ${tier} ${c.name}: HIS RIGHT WRIST UNDER THE MUST, ticks ${under[0]!.t} to ${under[under.length - 1]!.t}: from the must alone, the lesser of room and chest, most ${mm(off(worst))} mm on ${worst.t} (room most ${mm(most(under, (x) => x.roomOff).roomOff)}, chest most ${mm(most(under, (x) => x.chestOff).chestOff)}); its step most ${mm(step.right)} mm into ${step.t}`,
      );
      expect(under.filter((x) => !(off(x) <= RIGHT_M)).map((x) => `${x.t}: ${mm(off(x))} mm`), `${tier} ${c.name}: ticks his right wrist is off the must alone`).toEqual([]);
      expect(under.filter((x) => !(x.right <= STEP_M)).map((x) => `${x.t}: ${mm(x.right)} mm`), `${tier} ${c.name}: ticks his right wrist steps over ${mm(STEP_M)} mm`).toEqual([]);
    });
  });

  it("row 4: the controls are as today: a cut after the come-down keeps no arm, a later must gives nothing of a serve", async () => {
    const reads = await played();
    const r = reads.get("C")!;
    expect(r, "the control's order slides in the night").not.toBeNull();
    const rows = r.rows[tier];
    const under = rows.filter((x) => x.t >= r.cut && (r.back < 0 || x.t < r.back));
    const way = rows.filter((x) => x.t > r.from + 1);
    const worst = most(way, (x) => x.left);
    console.log(
      `B9809 ${tier} C (seed 18, lighter, pressed 1830): the way from ${r.from}, down ${r.down}, rest ${r.rest}; "${r.cutBy}" cuts on ${r.cut}, his "serve" again on ${r.back}. serveLeanAt under the cut: ${[...new Set(under.map((x) => x.lean))].slice(0, 6).join(" | ")}. NO BAR: his left wrist's step most ${mm(worst.left)} mm into ${worst.t} (${worst.action}); over ${mm(STEP_M)}: ${way.filter((x) => x.left > STEP_M).map((x) => `${x.t} ${mm(x.left)}`).join(", ") || "none"}`,
    );
    if (process.env.SERVE_CUT_OUT === "1") console.log(`B9809 ${tier} C BY TICK: ${rows.map((x) => `${x.t} ${x.action} hold ${mm(x.hold)} uncut ${mm(x.uncutHold)} off ${mm(x.uncutOff)} left ${mm(x.left)} right ${mm(x.right)} [${x.lean}]`).join("; ")}`);
    expect(MUSTS, "the action that cuts the control's serve").toContain(r.cutBy);
    expect(r.cut, "the control's cut is after the come-down").toBeGreaterThan(r.down);
    expect(under.filter((x) => /armOut 1\.00/.test(x.lean)).map((x) => `${x.t}: ${x.lean}`), "the control's cut keeps no whole arm").toEqual([]);
    expect(rows.filter((x) => x.kept !== 0).map((x) => `${x.t}: ${x.kept}`), "serveArmKeptAt on the control's ticks").toEqual([]);
    for (const name of ["A", "B", "C"]) {
      const later = reads.get(name)!.later;
      console.log(`B9809 ${tier} ${name}: THE LATER ACTION: ${later ? `"${later.action}" on ${later.t}, ${later.gave.length} ticks, serveLeanAt: ${[...new Set(later.gave)].join(" | ")}` : "none found"}`);
      expect(later, `${name}: a later must with no serve in his row`).not.toBeNull();
      expect([...new Set(later!.gave)], `${name}: what serveLeanAt gives under the later must`).toEqual(["null"]);
    }
  });
});
