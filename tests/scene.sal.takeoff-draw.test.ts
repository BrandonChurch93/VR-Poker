// B9683 (the lead, Dec 16, 2026): THE PLAYER'S DRAW ON BOTH SIDES OF SAL'S CLEARING TOUCH, AS THE BUILT MAN DRAWS IT.
// "check the earlier interrupted motion at ages 45-47 in a real draw ... This yields a real cancellation on 5986
// and a new deal at 5988 vs waiting for rest at 6168. If the real cancellation causes wrong offsets try a
// proportionate return under the changing action, not artificial early withdrawal of his arm."
//
// THE NIGHT is the lead's own, tests/game.dealerhands.test.ts ("the player's draw while Sal clears the table"):
// live, preset "night.later", seed 1, by hands, head down 35 degrees; darts, lighter, glass, beer, peanuts, ball,
// hairspray bought one a tick from tick 30; the ante and each turn paid or knocked on the step it is asked; at
// the player's draw, on the tick the shop's take-off has the age of the case, two cards past the line
// ([0, 2]). Nothing of the shop or the game is written by this file: the call-off is the shop's own.
//
// THE CASES: the draw sent at age 45 (the shop calls the take-off off on the next tick, before the touch, and he
// deals the draw) and at age 47 (too late: the take-off runs to its rest at age 228 and he deals then).
//
// Built Sal of both tiers on his seat in the one night, and beside each a second man drawn on the same world
// with nothing named by the shop (HIS ACTION ALONE), all drawn on every tick from DRAWN_BEFORE ticks before the
// naming to age READ_TO.
//
// THE ROWS, each tier and case, on every age from 1 while the taking hand's wrist stands over 1 mm from where
// his action alone has it (the ticks the take-off has his hand: the reach, the carry or the run back):
//  1. the wrist bone steps at most 60 mm in one tick (the house's B528), of the hand itself;
//  2. no fingertip steps more than 20 mm in one tick in the hand's own frame (the lead's B3714 (1)).
// Printed beside, no bar: the same less his action alone on the same tick, his action alone, his action by age,
// and the shop's own log of the take-off.
//
// B9711 (the lead, Dec 16, 2026): THE RUN BACK ALONE is its own case, apart from the whole case above. The draw
// sent at age 45: the shop's call stands from age 46 and the built reach runs backward for as many ticks as the
// call's age (to age 92). Rows 1 and 2 on those ages alone, the same 60 and 20 mm of the hand itself. The whole
// case is kept as it was and is red while the second reach of the same thing (named again at age 134) is: the
// two are not one failure.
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
const WRIST_STEP_M = 0.06;
const TIP_STEP_M = 0.02;
const SAME_M = 0.001;
const DRAWN_BEFORE = 200;
const READ_TO = 320;
const AGES = [45, 47] as const;
/** The case of AGES whose draw the shop answers by calling the take-off off before the touch. */
const CALLED_OFF_AGE = 45;
const TIERS = ["rough", "film"] as const;
type Tier = (typeof TIERS)[number];
const FINGERS = ["thumb", "index", "middle", "ring", "little"] as const;
const ITEMS = ["darts", "lighter", "glass", "beer", "peanuts", "ball", "hairspray"];
const mm = (m: number): string => (m * 1000).toFixed(1);

/** The lead's night and its scripted player; the draw is sent on the tick the take-off has `sendAge`. */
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

interface Read {
  /** By age from 1, in m: the hand itself, the hand less his action alone, his action alone; and the offset. */
  wrist: number[];
  tip: number[];
  relWrist: number[];
  relTip: number[];
  aloneWrist: number[];
  aloneTip: number[];
  off: number[];
  /** By age from 0: where the wrist is, and where his action alone has it (m). TAKEOFF_DRAW_OUT=1 prints them. */
  at: string[];
}
interface Night {
  sendAge: number;
  since: number;
  sent: number;
  thing: string;
  side: "L" | "R";
  reads: Record<Tier, Read>;
  acts: string[];
  log: string[];
  nullFrom: number;
}

/** The tick of the night's first naming and its thing; no man drawn. */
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
  const empty = (): Read => ({ wrist: [], tip: [], relWrist: [], relTip: [], aloneWrist: [], aloneTip: [], off: [], at: [] });
  const reads = { rough: empty(), film: empty() } as Record<Tier, Read>;
  const was: Record<Tier, { h: THREE.Vector3; t: THREE.Vector3[]; hA: THREE.Vector3; tA: THREE.Vector3[] } | null> = { rough: null, film: null };
  const acts: string[] = [];
  let act = "", nullFrom = -1;
  const s = first.side;
  const read = (m: BuiltSal): { h: THREE.Vector3; t: THREE.Vector3[] } => {
    m.root.updateMatrixWorld(true);
    const hand = m.root.getObjectByName(`hand_${s}`)!;
    const inv = hand.matrixWorld.clone().invert();
    return { h: hand.getWorldPosition(new THREE.Vector3()), t: FINGERS.map((f) => m.root.getObjectByName(`${f}_3_${s}`)!.getWorldPosition(new THREE.Vector3()).applyMatrix4(inv)) };
  };
  while (!n.w.game.over && n.w.tick < first.since + READ_TO) {
    n.step();
    const w = n.w;
    const age = w.tick - first.since;
    if (age < -DRAWN_BEFORE) continue;
    if (age >= 0 && !w.shop.takeOff && nullFrom < 0) nullFrom = age;
    for (const tier of TIERS) {
      men[tier].man.drawAt(w as never, w.tick);
      men[tier].alone.drawAt({ ...w, shop: { ...w.shop, takeOff: null } } as never, w.tick);
      const a = read(men[tier].man), b = read(men[tier].alone);
      const before = was[tier];
      const r = reads[tier];
      if (age >= 1 && before) {
        r.wrist[age] = a.h.distanceTo(before.h);
        r.tip[age] = Math.max(...a.t.map((p, k) => p.distanceTo(before.t[k]!)));
        r.aloneWrist[age] = b.h.distanceTo(before.hA);
        r.aloneTip[age] = Math.max(...b.t.map((p, k) => p.distanceTo(before.tA[k]!)));
        r.relWrist[age] = a.h.clone().sub(b.h).distanceTo(before.h.clone().sub(before.hA));
        r.relTip[age] = Math.max(...a.t.map((p, k) => p.clone().sub(b.t[k]!).distanceTo(before.t[k]!.clone().sub(before.tA[k]!))));
      }
      if (age >= 0) {
        r.off[age] = a.h.distanceTo(b.h);
        const p3 = (v: THREE.Vector3): string => `[${v.x.toFixed(3)}, ${v.y.toFixed(3)}, ${v.z.toFixed(3)}]`;
        r.at[age] = `${age} ${p3(a.h)} alone ${p3(b.h)}`;
      }
      was[tier] = { h: a.h, t: a.t, hA: b.h, tA: b.t };
    }
    if (age >= 0) {
      const sal = w.men.Sal!;
      const now = `${sal.action}${sal.cutOf ? ` (cut of ${sal.cutOf.action})` : ""}`;
      if (now !== act) acts.push(`${age} ${now}`);
      act = now;
    }
  }
  const log = (n.shop.takeOffLog as unknown as { tick: number; did: string; thing: string }[]).map((l) => `${l.did}@${l.tick - first.since}:${l.thing}`);
  return { sendAge, since: n.state.since, sent: n.state.sent, thing: first.thing, side: s, reads, acts, log, nullFrom };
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

describe.each(TIERS)("%s: the player's draw on both sides of Sal's clearing touch (B9683)", (tier) => {
  it.each(AGES)("the draw sent at age %i: his wrist and fingertips while the take-off has his hand", async (sendAge) => {
    const nights = await played();
    expect(nights, "a take-off named in the night").not.toBeNull();
    const night = nights!.get(sendAge)!;
    expect(night.sent, "the draw was sent on the age of the case").toBe(night.since + sendAge);
    const r = night.reads[tier];
    let last = 0;
    for (let a = 0; a < READ_TO; a++) if ((r.off[a] ?? 0) > SAME_M) last = a;
    const to = Math.min(last + 1, READ_TO - 1);
    const wrist = most(r.wrist, 1, to), tip = most(r.tip, 1, to);
    const rw = most(r.relWrist, 1, to), rt = most(r.relTip, 1, to);
    const aw = most(r.aloneWrist, 1, to), at = most(r.aloneTip, 1, to);
    const offMost = most(r.off, 1, to);
    console.log(
      `B9683 ${tier} draw sent at age ${sendAge} (tick ${night.sent}), ${night.thing} named ${night.since}, hand_${night.side}; the shop names nothing from age ${night.nullFrom}; its log: ${night.log.join(", ")}. HIS ACTION BY AGE: ${night.acts.join(", ")}. The take-off has his hand (over 1 mm from his action alone) to age ${last}; farthest ${mm(offMost.m)} mm at age ${offMost.age}, at age ${sendAge + 1} ${mm(r.off[sendAge + 1] ?? 0)}. ABSOLUTE ages 1 to ${to} (bars 60 and 20): wrist ${mm(wrist.m)} mm into age ${wrist.age}, over 60: ${over(r.wrist, 1, to, WRIST_STEP_M)}; fingertip ${mm(tip.m)} mm into age ${tip.age}, over 20: ${over(r.tip, 1, to, TIP_STEP_M)}. RELATIVE (less his action alone on the same tick; no bar): wrist ${mm(rw.m)} into ${rw.age}, over 60: ${over(r.relWrist, 1, to, WRIST_STEP_M)}; fingertip ${mm(rt.m)} into ${rt.age}, over 20: ${over(r.relTip, 1, to, TIP_STEP_M)}. HIS ACTION ALONE on those ticks: wrist ${mm(aw.m)} into ${aw.age}, over 60: ${over(r.aloneWrist, 1, to, WRIST_STEP_M)}; fingertip ${mm(at.m)} into ${at.age}, over 20: ${over(r.aloneTip, 1, to, TIP_STEP_M)}`,
    );
    if (process.env.TAKEOFF_DRAW_OUT === "1") console.log(`B9683 ${tier} draw sent at age ${sendAge}, THE WRIST BY AGE: ${r.at.slice(40, to + 1).join("; ")}`);
    const fails: string[] = [];
    if (wrist.m > WRIST_STEP_M) fails.push(`row 1: wrist ${mm(wrist.m)} mm into age ${wrist.age} (bar ${mm(WRIST_STEP_M)}); over: ${over(r.wrist, 1, to, WRIST_STEP_M)}; his action alone: ${over(r.aloneWrist, 1, to, WRIST_STEP_M)}`);
    if (tip.m > TIP_STEP_M) fails.push(`row 2: fingertip ${mm(tip.m)} mm into age ${tip.age} (bar ${mm(TIP_STEP_M)}); over: ${over(r.tip, 1, to, TIP_STEP_M)}; his action alone: ${over(r.aloneTip, 1, to, TIP_STEP_M)}`);
    expect(fails, `${tier} draw sent at age ${sendAge}`).toEqual([]);
  });

  it(`the draw sent at age ${CALLED_OFF_AGE}: THE RUN BACK ALONE, from the shop's call for as many ticks as the call's age`, async () => {
    const nights = await played();
    expect(nights, "a take-off named in the night").not.toBeNull();
    const night = nights!.get(CALLED_OFF_AGE)!;
    expect(night.sent, "the draw was sent on the age of the case").toBe(night.since + CALLED_OFF_AGE);
    const from = night.nullFrom;
    expect(from, "the shop calls the take-off off before the touch").toBeGreaterThan(0);
    expect(from, "the shop calls the take-off off before the touch").toBeLessThan(TAKE_OFF_TICKS.touch);
    const to = Math.min(2 * from, READ_TO - 1);
    const r = night.reads[tier];
    const wrist = most(r.wrist, from, to), tip = most(r.tip, from, to);
    const aw = most(r.aloneWrist, from, to);
    console.log(
      `B9711 ${tier} draw sent at age ${CALLED_OFF_AGE}, THE RUN BACK ALONE, ages ${from} to ${to}: wrist ${mm(wrist.m)} mm into age ${wrist.age}, over 60: ${over(r.wrist, from, to, WRIST_STEP_M)}; fingertip ${mm(tip.m)} mm into age ${tip.age}, over 20: ${over(r.tip, from, to, TIP_STEP_M)}. HIS ACTION ALONE on those ticks, no bar: wrist ${mm(aw.m)} into ${aw.age}, over 60: ${over(r.aloneWrist, from, to, WRIST_STEP_M)}. The wrist stands ${mm(r.off[from] ?? 0)} mm from his action alone on age ${from}, ${mm(r.off[to] ?? 0)} mm on age ${to}`,
    );
    const fails: string[] = [];
    if (wrist.m > WRIST_STEP_M) fails.push(`row 1: wrist ${mm(wrist.m)} mm into age ${wrist.age} (bar ${mm(WRIST_STEP_M)}); over: ${over(r.wrist, from, to, WRIST_STEP_M)}`);
    if (tip.m > TIP_STEP_M) fails.push(`row 2: fingertip ${mm(tip.m)} mm into age ${tip.age} (bar ${mm(TIP_STEP_M)}); over: ${over(r.tip, from, to, TIP_STEP_M)}`);
    expect(fails, `${tier} the run back alone`).toEqual([]);
  });
});
