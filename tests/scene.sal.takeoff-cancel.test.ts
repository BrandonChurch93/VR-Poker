// B9675, B9677 (the lead, Dec 16, 2026): A TAKE-OFF CALLED OFF BEFORE THE TOUCH ON THE DEAL'S PATH. The built
// wrist and the reach run backward only; no game file and no shop file is changed, and none is asked to.
//
// THE CASE (MEASURED on the lead's join 63e5385a, tests/scene.sal.takeoff-exit.test.ts): the live night of
// tests/shop.pricebeforeroom.test.ts (seed 1, by hands, ten things ordered on ticks 30 to 39, the player's left
// hand keeps the first thing bought). On tick 11648 the shop names the hairspray, his action "idle", his right
// hand's; on tick 11660 (age 12) he begins to deal and the take-off goes on: wrist 120.3 mm into age 46.
// The lead's intent: the take-off is interrupted before the touch (age 48); after it the thing is Sal's.
//
// THE STAGE: that night, found anew by each run (the first take-off the shop names through whose reach he
// begins a deal; nothing is read from a tick written here). Then the night again for each age of the call: the
// shop's take-off is ended as the shop's own `end()` ends it (src/shop/takeoff.ts: `field` and `forOrder` null;
// `notBefore` far, as for a thing the player took), written after the step of the tick, where the shop writes.
// From the age of the call on `world.shop.takeOff` is null; the ages before it were drawn named. Built Sal of
// both tiers on his seat in the one night, drawn on every tick from DRAWN_BEFORE ticks before the naming.
//
// THE CALLS, by the first age drawn with nothing named:
//   0  never drawn named: HIS DEAL ALONE, the measure of every row below;
//   2  after ages 0 and 1;
//   9, 10  the lead's B9679 ("cancel on the deal event, before touch (seed 1: since 11648, cancel 11657)"): age 9,
//      and the tick after it, since which tick the built man first draws without the name is not read here;
//  12  on the tick he begins to deal (after age 11): a deal cutting the approach;
//  13  the tick after it (after age 12);
//  47  the last tick the shop can call it off (its rule is age < 48), after age 46;
//  48  after age 47: the shop cannot do this as it stands; the tracker runs back from any age under 48.
//
// WHY THE ROWS ARE READ AGAINST HIS DEAL ALONE AND NOT AGAINST 60 AND 20 mm OF THE HAND ITSELF. MEASURED (this
// file, both tiers, call 0): his deal alone, no take-off ever drawn, steps this wrist 221.4 mm into age 100 and
// seven times over 60 mm by age 108, a fingertip 108.6 mm in the hand's frame: his body is drawn on its whole
// steps (./dealride.ts says so of the same clip). Those steps are the deal's, not this file's to bar, and no
// call can bring them under 60. What a called-off take-off ADDS is the offset of the hand from where his deal
// alone has it on the same tick; the rows bar how fast that offset moves, at the same 60 and 20 mm. The hand's
// own steps are printed beside, with the deal's, and have no bar here. The live case with nothing called off
// stays red at 60 and 20 mm of the hand itself in tests/scene.sal.takeoff-exit.test.ts; no bar of it is moved.
//
// THE ROWS, each tier and each call but 0, read from the tick of the call for the age of the call (the run
// back's length) and RUN_AFTER ticks more:
//  1. the taking hand's wrist bone, less where his deal alone has it on the same tick, steps at most 60 mm in
//     one tick (the house's B528 on what the take-off adds);
//  2. no fingertip of it in the hand's own frame, less the same of his deal alone, steps more than 20 mm in one
//     tick (the lead's B3714 (1) on what the take-off adds);
//  3. THE OLD PROP REMAINS: the thing is "table", within 1 mm of where it stood when named, and nothing is
//     named, on every one of those ticks.
// Printed beside, no bar: the hand's own steps and his deal's on the same ticks, the ticks before the call, and
// how far the wrist stands from his deal alone on the last tick read.
//
// B9618, B9626 (the lead, Dec 16, 2026), ON THE LEAD'S 9700a804 (the dealer's priority, B9675, in the shop's
// gate): MEASURED there, this night has NO such take-off any more: the shop names four (the lighter, the glass,
// the beer bottle, the hairspray), each runs whole to age 227, and he begins no deal under any reach. The live
// meeting is unreachable, so it is proved on the gate itself and the calls are kept apart as forced:
//   THE SHOP'S GATE, LIVE (its own case, no man drawn): on the whole night the shop names a take-off and he
//     begins no deal under a reach before the touch. Red wherever the meeting comes back.
//   THE CALLS, FORCED: where the night has no live meeting they are played on the first take-off the shop
//     names, by this file's hand, and are printed FORCED. A forced call is not a live player's failure; no age
//     of a call, no bar and no row is moved. "His deal alone" then reads as HIS ACTION ALONE (call 0).
import { describe, expect, it, vi } from "vitest";
import * as THREE from "three";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { stillInputs, type HandInput, type InputSource, type World } from "../src/core/world";
import { palmPointLocal } from "../src/hands/skeleton";
import { readTheList } from "../src/sound/testing/listread";
import { seatSal, type BuiltSal } from "../src/scenes/sal/built/man";
import { TAKE_OFF_TICKS } from "../src/scenes/sal/built/takeoff";
import { joinFromDisk } from "../src/scenes/sal/built/testing";

vi.setConfig({ testTimeout: 1_500_000 });
const SEED = 1;
const WRIST_STEP_M = 0.06;
const TIP_STEP_M = 0.02;
const PROP_M = 0.001;
const DRAWN_BEFORE = 200;
const RUN_AFTER = 60;
const CALLS = [2, 9, 10, 12, 13, 47, 48] as const;
const READ_TO = Math.max(...CALLS) + TAKE_OFF_TICKS.touch + RUN_AFTER;
const TIERS = ["rough", "film"] as const;
type Tier = (typeof TIERS)[number];
const FINGERS = ["thumb", "index", "middle", "ring", "little"] as const;
const mm = (m: number): string => (m * 1000).toFixed(1);

/** The night of tests/shop.pricebeforeroom.test.ts, as tests/scene.sal.takeoff-exit.test.ts plays it. */
const nightOf = () => {
  const EYE = [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3];
  const down = (-35 * Math.PI) / 360;
  const head = { p: EYE, q: [Math.sin(down), 0, 0, Math.cos(down)] };
  const night = startNight({ mode: "live", seed: SEED, byHands: true });
  const w: World = night.engine.world;
  const shop = night.set.shop.engine();
  const order = ["darts", "lighter", "glass", "beer", "peanuts", "ball", "hairspray", "tonic", "bottle_rocket", "boombox"];
  const presses: Record<number, string> = Object.fromEntries(order.map((item, i) => [30 + i, `shop.buy:${item}`]));
  const waiting: string[] = [];
  let has: string | null = null;
  const source: InputSource = {
    name: "keys",
    at: (tick) => {
      const inputs = { ...stillInputs(tick, config), presses: waiting.splice(0) };
      inputs.head = head as typeof inputs.head;
      const rows = w.things.list as unknown as { id: string; p: number[]; where: string; data?: { bought?: string } }[];
      const first = rows.find((t) => t.data?.bought === "bought.1" && t.where !== "away");
      if (has === null && first && shop.buying.queue.every((o) => o.uid !== "bought.1" || o.phase === "delivered")) has = first.id;
      if (has) {
        const t = rows.find((x) => x.id === has);
        const palm = palmPointLocal("left");
        const closed = { pinch: 1, curl: [1, 1, 1, 1, 1], holds: has };
        const left = (t && w.hands.left.holds !== has ? { ...closed, wrist: { p: [t.p[0]! - palm[0], t.p[1]! - palm[1], t.p[2]! - palm[2]], q: [0, 0, 0, 1] } } : closed) as Partial<HandInput>;
        inputs.hands.left = { ...inputs.hands.left, ...left };
      }
      const pending = w.game.pending as { actor?: string; what?: string } | null;
      if (pending?.actor === "You" && pending.what === "stake_keys") inputs.presses.push('move:{"do":"stake_keys"}');
      return inputs;
    },
  };
  night.setSource(source);
  const step = (): void => {
    if (presses[w.tick]) waiting.push(presses[w.tick]!);
    night.engine.step(1);
  };
  return { w, shop, step, more: (): boolean => w.tick < 16_000 && !w.game.over && w.shop.bought.length < order.length };
};

interface Met {
  since: number;
  thing: string;
  kind: string;
  side: "L" | "R";
  p: number[];
  dealAge: number;
  was: string;
  /** True: he begins a deal under this take-off's reach in the live night. False: the calls on it are forced. */
  live: boolean;
}
interface Scan {
  /** The first take-off of the night through whose reach (before the touch) he begins a deal, or null. */
  live: Met | null;
  /** The first take-off the shop names in the night, or null. */
  first: Met | null;
  /** Each take-off the shop names until `live`: since, thing, kind, his action when named, the last age named. */
  named: string[];
}

/** The night's take-offs as the shop names them, read to the first live meeting or the night's end. No man is drawn. */
const scan = (): Scan => {
  const n = nightOf();
  const named: string[] = [];
  let first: Met | null = null;
  let open: Met | null = null;
  let lastAge = 0;
  const close = (): void => {
    if (open) named.push(`${open.since} ${open.thing} (${open.kind}) "${open.was}" to age ${lastAge}`);
    open = null;
  };
  while (n.more()) {
    n.step();
    const field = n.w.shop.takeOff;
    if (!field) {
      close();
      continue;
    }
    const sal = n.w.men.Sal!;
    if (!open || open.since !== field.since || open.thing !== field.thing) {
      close();
      const thing = n.w.things.list.find((t) => t.id === field.thing)!;
      open = { since: field.since, thing: field.thing, kind: thing.kind, side: thing.p[0] < 0 ? "R" : "L", p: [...thing.p], dealAge: -1, was: sal.action, live: false };
      first ??= open;
    }
    const age = n.w.tick - field.since;
    lastAge = age;
    if (age >= TAKE_OFF_TICKS.touch) continue;
    if (sal.action === "deal" && open.was !== "deal") {
      const live = { ...open, dealAge: age, live: true };
      close();
      return { live, first, named };
    }
  }
  close();
  return { live: null, first, named };
};

interface Read {
  /** By age from 1: the wrist's step and the fingertips' largest step in the hand's frame, in m. */
  wrist: number[];
  tip: number[];
  /** By age from 0: the wrist in the world and the five fingertips in the hand's frame. */
  h: THREE.Vector3[];
  t: THREE.Vector3[][];
}
interface Night {
  call: number;
  reads: Record<Tier, Read>;
  /** Row 3, read from the call on. */
  prop: { where: string[]; moved: number; named: number[] };
  acts: string[];
  last: number;
}

/** The night with the take-off of `met` called off from age `call` on, both tiers drawn. */
const playCall = (met: Met, call: number, men: Record<Tier, BuiltSal>): Night => {
  const n = nightOf();
  const last = call === 0 ? READ_TO : call + TAKE_OFF_TICKS.touch + RUN_AFTER;
  const reads = { rough: { wrist: [], tip: [], h: [], t: [] }, film: { wrist: [], tip: [], h: [], t: [] } } as Record<Tier, Read>;
  const prop = { where: [] as string[], moved: 0, named: [] as number[] };
  const acts: string[] = [];
  let act = "";
  const was: Record<Tier, { h: THREE.Vector3; t: THREE.Vector3[] } | null> = { rough: null, film: null };
  while (n.more() && n.w.tick < met.since + last) {
    n.step();
    const w = n.w;
    const age = w.tick - met.since;
    // The call: the shop's own end of a take-off, on the tick and where the shop writes it.
    const state = n.shop.takeOff;
    if (age >= call && state.field && state.field.thing === met.thing && state.field.since === met.since) {
      state.field = null;
      state.forOrder = null;
      state.notBefore = w.tick + 1_000_000;
      w.shop.takeOff = null;
    }
    if (age < -DRAWN_BEFORE) continue;
    for (const tier of TIERS) {
      const man = men[tier];
      man.drawAt(w as never, w.tick);
      man.root.updateMatrixWorld(true);
      const hand = man.root.getObjectByName(`hand_${met.side}`)!;
      const h = hand.getWorldPosition(new THREE.Vector3());
      const inv = hand.matrixWorld.clone().invert();
      const t = FINGERS.map((f) => man.root.getObjectByName(`${f}_3_${met.side}`)!.getWorldPosition(new THREE.Vector3()).applyMatrix4(inv));
      const before = was[tier];
      if (age >= 1 && before) {
        reads[tier].wrist[age] = h.distanceTo(before.h);
        reads[tier].tip[age] = Math.max(...t.map((p, k) => p.distanceTo(before.t[k]!)));
      }
      if (age >= 0) {
        reads[tier].h[age] = h;
        reads[tier].t[age] = t;
      }
      was[tier] = { h, t };
    }
    if (age >= 0) {
      const sal = w.men.Sal!;
      const now = `${sal.action}${sal.cutOf ? ` (cut of ${sal.cutOf.action})` : ""}`;
      if (now !== act) acts.push(`${age} ${now}`);
      act = now;
    }
    if (age >= call) {
      const thing = w.things.list.find((x) => x.id === met.thing);
      const where = thing ? thing.where : "gone";
      if (!prop.where.includes(where)) prop.where.push(where);
      if (thing) prop.moved = Math.max(prop.moved, Math.hypot(thing.p[0] - met.p[0]!, thing.p[1] - met.p[1]!, thing.p[2] - met.p[2]!));
      if (w.shop.takeOff) prop.named.push(age);
    }
  }
  return { call, reads, prop, acts, last };
};

interface All {
  scan: Scan;
  /** The live meeting where the night has one; else the first take-off named, its calls forced. */
  met: Met | null;
  nights: Map<number, Night>;
}
let all: Promise<All> | null = null;
const played = (): Promise<All> =>
  (all ??= (async () => {
    await readTheList();
    const seen = scan();
    const met = seen.live ?? seen.first;
    const nights = new Map<number, Night>();
    if (!met) return { scan: seen, met, nights };
    const men = {} as Record<Tier, BuiltSal>;
    for (const tier of TIERS) {
      men[tier] = await joinFromDisk(tier);
      seatSal(men[tier], config);
      men[tier].stepped = false;
    }
    for (const call of [0, ...CALLS]) nights.set(call, playCall(met, call, men));
    for (const tier of TIERS) men[tier].dispose();
    return { scan: seen, met, nights };
  })());

/** The largest of `xs` over ages `from` to `to`, and its age. */
const most = (xs: number[], from: number, to: number): { m: number; age: number } => {
  let m = 0, age = -1;
  for (let a = Math.max(1, from); a <= to; a++) {
    if ((xs[a] ?? 0) > m) {
      m = xs[a]!;
      age = a;
    }
  }
  return { m, age };
};
const over = (xs: number[], from: number, to: number, bar: number): string => {
  const out: string[] = [];
  for (let a = Math.max(1, from); a <= to; a++) if ((xs[a] ?? 0) > bar) out.push(`${a} ${mm(xs[a]!)}`);
  return out.length ? out.join(", ") : "none";
};

describe("the shop's gate, live: no take-off stands named before its touch where he begins a deal (B9618, B9626)", () => {
  it("on the whole night the shop names a take-off and he begins no deal under a reach", async () => {
    const { scan: seen } = await played();
    console.log(`B9626 THE GATE, LIVE: named ${seen.named.length}: ${seen.named.join("; ") || "none"}. A deal begun under a reach before the touch: ${seen.live ? `${seen.live.thing} named on tick ${seen.live.since}, the deal from age ${seen.live.dealAge}` : "none"}`);
    expect(seen.named.length, "take-offs the shop names in the night").toBeGreaterThan(0);
    expect(seen.live, "a take-off through whose reach he begins a deal").toBeNull();
  });
});

describe.each(TIERS)("%s: a take-off called off before the touch where he begins a deal (B9675, B9677); FORCED where the night has no such meeting", (tier) => {
  it("the night has a take-off to call off", async () => {
    const { met, nights } = await played();
    expect(met, "a take-off the shop names in the night").not.toBeNull();
    const alone = nights.get(0)!;
    console.log(
      `B9675 ${tier} ${met!.live ? "LIVE" : "FORCED (no live meeting; the first take-off named)"}: ${met!.thing} (${met!.kind}) named on tick ${met!.since}, hand_${met!.side}, his action "${met!.was}", the deal from age ${met!.live ? met!.dealAge : "none"}. HIS DEAL ALONE (never drawn named), ages 1 to ${alone.last}: wrist ${mm(most(alone.reads[tier].wrist, 1, alone.last).m)} mm into age ${most(alone.reads[tier].wrist, 1, alone.last).age}, over 60: ${over(alone.reads[tier].wrist, 1, alone.last, WRIST_STEP_M)}; fingertip ${mm(most(alone.reads[tier].tip, 1, alone.last).m)} mm into age ${most(alone.reads[tier].tip, 1, alone.last).age}, over 20: ${over(alone.reads[tier].tip, 1, alone.last, TIP_STEP_M)}; his action by age: ${alone.acts.join(", ")}`,
    );
  });

  it.each(CALLS)("called off from age %i: what it adds to his deal at the wrist and the fingertips, and the old prop remains", async (call) => {
    const { met, nights } = await played();
    if (!met) throw new Error("the shop names no take-off in this night");
    const night = nights.get(call)!, alone = nights.get(0)!;
    const r = night.reads[tier], a = alone.reads[tier];
    const to = night.last;
    // What the take-off adds, by age: the step of (this night's hand less his deal alone's) in one tick.
    const addWrist: number[] = [], addTip: number[] = [];
    for (let age = Math.max(1, call); age <= to; age++) {
      const off = (g: number): THREE.Vector3 => r.h[g]!.clone().sub(a.h[g]!);
      addWrist[age] = off(age).distanceTo(off(age - 1));
      addTip[age] = Math.max(...FINGERS.map((_, f) => r.t[age]![f]!.clone().sub(a.t[age]![f]!).distanceTo(r.t[age - 1]![f]!.clone().sub(a.t[age - 1]![f]!))));
    }
    const aw = most(addWrist, call, to), at = most(addTip, call, to);
    const wrist = most(r.wrist, call, to), tip = most(r.tip, call, to);
    const wristAlone = most(a.wrist, call, to), tipAlone = most(a.tip, call, to);
    const wristBefore = most(r.wrist, 1, call - 1), tipBefore = most(r.tip, 1, call - 1);
    const offAt = (g: number): number => r.h[g]!.distanceTo(a.h[g]!);
    let lastOff = -1;
    for (let age = call; age <= to; age++) if (offAt(age) > PROP_M) lastOff = age;
    console.log(
      `B9675 ${tier} ${met.live ? "LIVE" : "FORCED"} called off from age ${call}, read to age ${to}: ADDED TO HIS DEAL from the call: wrist ${mm(aw.m)} mm into age ${aw.age}, over 60: ${over(addWrist, call, to, WRIST_STEP_M)}; fingertip ${mm(at.m)} mm into age ${at.age}, over 20: ${over(addTip, call, to, TIP_STEP_M)}; the wrist stands ${mm(offAt(call))} mm from his deal alone on the call, ${mm(offAt(to))} mm on age ${to}, the last age over 1 mm from it ${lastOff < 0 ? "none" : lastOff}. THE HAND ITSELF, no bar here: wrist ${mm(wrist.m)} mm into age ${wrist.age} (his deal alone on the same ticks ${mm(wristAlone.m)} into ${wristAlone.age}), over 60: ${over(r.wrist, call, to, WRIST_STEP_M)} (alone: ${over(a.wrist, call, to, WRIST_STEP_M)}); fingertip ${mm(tip.m)} mm into age ${tip.age} (alone ${mm(tipAlone.m)} into ${tipAlone.age}), over 20: ${over(r.tip, call, to, TIP_STEP_M)} (alone: ${over(a.tip, call, to, TIP_STEP_M)}). BEFORE THE CALL, no bar: wrist ${mm(wristBefore.m)} into ${wristBefore.age}, fingertip ${mm(tipBefore.m)} into ${tipBefore.age}. THE PROP: ${night.prop.where.join("/")}, moved ${mm(night.prop.moved)} mm, named again on ages ${night.prop.named.length ? night.prop.named.join(",") : "none"}; his action by age: ${night.acts.join(", ")}`,
    );
    const fails: string[] = [];
    if (aw.m > WRIST_STEP_M) fails.push(`row 1: added at the wrist ${mm(aw.m)} mm into age ${aw.age} (bar ${mm(WRIST_STEP_M)}); over: ${over(addWrist, call, to, WRIST_STEP_M)}`);
    if (at.m > TIP_STEP_M) fails.push(`row 2: added at a fingertip ${mm(at.m)} mm into age ${at.age} (bar ${mm(TIP_STEP_M)}); over: ${over(addTip, call, to, TIP_STEP_M)}`);
    if (night.prop.where.join("/") !== "table" || night.prop.moved > PROP_M || night.prop.named.length > 0)
      fails.push(`row 3: the prop ${night.prop.where.join("/")}, moved ${mm(night.prop.moved)} mm, named again on ages ${night.prop.named.join(",") || "none"}`);
    expect(fails, `${tier} called off from age ${call}`).toEqual([]);
  });
});
