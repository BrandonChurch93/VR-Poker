// SAL'S HAND AND THE RING HE TAKES (the lead's B9509 and B9513, Dec 16, 2026: "Check the hand and ring coincide
// in rendered pose both tiers, shortest actual action, normal seeds incl mouse-like stake where possible";
// "left/right extremes toward the line, cut and full take, tie/no reach, unchanged sound and trigger").
//
// THE STAGE: the engine as tests/engine.keys-endings.test.ts makes it (the lead's): seed 7, the player short of
// money, the decks stacked so he loses hand 1, is offered his keys, stakes them by the key (`stake_keys`: the
// table slides the ring to its own place in the pot) and loses again. Built Sal of each tier on his seat, his
// giver registered, drawn on every tick from `keys_lost` on as the page draws him (`stepped` false). One night
// a case, both tiers drawn from the same world.
//
// A MOUSE-LIKE STAKE IS CONSTRUCTED: once the ring lies in the pot it is laid by the table's `layAt` at a place
// inside the line (the ring a real release past the line leaves it at: table/keysend.ts `stakeKeys`), `spot`
// "pot" as the table wrote it. A CUT IS CONSTRUCTED: an order of the game ("nod", `must`) put in his inbox.
//
// THE MEASURE: his hold of the plan's side (`body.holds`, the middle of his grip) as drawn, against the ring's
// middle as the table draws it on that tick (`drawnOnMove`, else where the world has it).
//
// THE WAY HOME IN THE GAP BEFORE THE HAND'S END (the lead's B10048 and B10072, Dec 17, 2026: "use the full gap but
// finish before the gather"; "yes to passing w.game in both test reads, only if the test still covers every
// original frame as well as the new join and checks both edges with an unchanged bar. On the later gather frames
// compare the actual wrist against the unmodified gather, not a shorter observation window"). The plan is read as
// the man reads it, with the game (`keysTakeIn`'s fourth); the plan as it was read before, without the game, is
// read beside it (`wasLast`). On every frame the first has and the tick after its last: the hold's step under the
// table's most, the bar as it was (the new join). On every frame after that to the tick after the last of the
// plan as it was (THE ORIGINAL FRAMES, none dropped): his hold is drawn a second time from the same world and
// tick with the ring taken out of the list, so no take of his is on, and the two are the same place: nothing of
// the take is on his hand there. The hold's own step on those frames is read against the same bar in a case of
// its own, the last of this file.
import { mkdirSync, writeFileSync } from "node:fs";
import * as THREE from "three";
import { afterAll, describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { scriptedSource } from "../src/core/inputs";
import { makeSystems } from "../src/core/systems";
import type { Thing, World } from "../src/core/world";
import { freshDeck } from "../src/game/cards";
import type { Card } from "../src/game/events";
import { marksOf } from "../src/scenes/sal/puppet/api";
import { registerSalHandSteps } from "../src/scenes/sal/built/handsteps";
import { KEYS_ACTION, KEYS_TAKE, keysHoldOver, keysSideOf, keysTakeIn } from "../src/scenes/sal/built/keys";
import { seatSal, type BuiltSal } from "../src/scenes/sal/built/man";
import { builtOnDisk, joinFromDisk } from "../src/scenes/sal/built/testing";
import { STEPS } from "../src/scenes/table/handsteps";
import { LINE } from "../src/scenes/table/layout";
import { drawnOnMove } from "../src/scenes/table/onmove";
import { layAt } from "../src/scenes/table/things";
import { readTheList } from "../src/sound/testing/listread";

const TIERS = ["rough", "film"] as const;
type Tier = (typeof TIERS)[number];
const OUT = process.env.KEYS_TAKE_OUT ?? "";
const mm = (m: number): string => (m * 1000).toFixed(1);

const RANKS: Record<string, Card["rank"]> = { "2": 2, "3": 3, "4": 4, "5": 5, "6": 6, "7": 7, "8": 8, "9": 9, T: 10, J: 11, Q: 12, K: 13, A: 14 };
const parse = (text: string): Card[] => text.trim().split(/\s+/).map((t) => ({ rank: RANKS[t[0]!]!, suit: t[1]!.toLowerCase() as Card["suit"] }));
const dealDeck = (hands: Record<"Donnie" | "You" | "Vince" | "Sal", string>): Card[] => {
  const by = { Donnie: parse(hands.Donnie), You: parse(hands.You), Vince: parse(hands.Vince), Sal: parse(hands.Sal) };
  const out: Card[] = [];
  for (let i = 0; i < 5; i++) for (const seat of ["Donnie", "You", "Vince", "Sal"] as const) out.push(by[seat][i]!);
  const used = new Set(out.map((c) => `${c.rank}${c.suit}`));
  return [...out, ...freshDeck().filter((c) => !used.has(`${c.rank}${c.suit}`))];
};
// The lead's decks (tests/engine.keys-endings.test.ts).
const LOSE = dealDeck({ Donnie: "AS KS QS JS TS", You: "2C 4D 6H 8S 9C", Vince: "3C 5D 7H 9S TC", Sal: "2D 4H 6S 8C TD" });
const TIE = dealDeck({ Donnie: "AS KD QC JH TD", You: "AH KC QD JS TC", Vince: "2C 4D 6H 8S 9C", Sal: "2D 4H 6S 8C 9D" });

interface Case {
  name: string;
  /** Where the ring is laid once it lies in the pot (room x, z), or absent: where the table's own slide left it. */
  place?: readonly [number, number];
  /** The keys hand ties once before it is lost. */
  tieFirst?: boolean;
  /** An order of the game is put in his inbox this many ticks into his "take the keys". */
  cutAtAge?: number;
}
interface Row {
  now: string; tick: number; age: number; hold: number[]; ring: number[]; world: number[]; far: number; flat: number; step: number; bone: number; part: string;
  /** His hold drawn of the same world and tick with no ring in the list (no take of his), on the original frames after the plan's last; else absent. */
  bare?: number[];
  /** His other wrist (the bone `hand_` of the side the plan does not have) in the room, and its step from the tick before (B10020). */
  other: number[]; otherStep: number;
}
interface Read {
  name: string; tier: Tier; side: "L" | "R"; from: number[]; to: number[]; since: number; until: number; grab: number; release: number;
  lostAt: number; worldMoved: number; drawnMoved: number; down: number; drawnDown: number; cues: number[]; cutAt: number; stamped: boolean;
  tiedReach: number; tiedMoved: boolean; touch: number; letGo: number; rows: Row[]; owner: string | null; planFirst: number; planLast: number;
  /** The last tick the plan had him as it was read before B10048, without the game (`letGo + homeTicks`, or sooner under an action that cut it); -1: none. */
  wasLast: number;
  /** B9600: each count of things of the kind "keys" the world held on a tick of the night (every tick stepped), and their ids. */
  rings: number[]; ringIds: string[];
  /** B9600: each count of objects in his drawn rig, read after every tick drawn: a ring of his own would be one more. */
  rigObjects: number[];
}

/**
 * The most a step of the hold may be on the reach: the table's most for a hand's step, or where his hand has
 * further to go than that allows in the action's own ticks (the game runs the 72-tick action in 24: 9 ticks to
 * the touch), the reach's own pace: an eased way's longest step is 1.5 of its even one; 1.6 here.
 */
const reachStepMost = (r: Read): number => {
  const a = r.rows.find((x) => x.tick === r.since);
  const b = r.rows.find((x) => x.tick === r.touch);
  if (!a || !b || r.touch <= r.since) return STEPS.stepMostM;
  return Math.max(STEPS.stepMostM, (1.6 * Math.hypot(b.hold[0]! - a.hold[0]!, b.hold[1]! - a.hold[1]!, b.hold[2]! - a.hold[2]!)) / (r.touch - r.since));
};
const stepsHeld = (r: Read, T: string): void => {
  const reach = reachStepMost(r);
  for (const x of planned(r)) expect(x.step, `${T} tick ${x.tick} (age ${x.age}): the hold's step ${mm(x.step)} mm`).toBeLessThanOrEqual(x.tick <= r.touch ? reach : STEPS.stepMostM);
};
/**
 * HIS OTHER WRIST (the lead's B10020, Dec 17, 2026: "no wrist teleport"): no step of it over the table's most for
 * a hand, on any tick the plan has him and the tick after it. MEASURED before ./keys.ts `keysOtherAt`, seed 7, the
 * five night, both tiers: 242.0 mm into the take's second tick.
 */
const otherSteps = (r: Read, T: string): void => {
  for (const x of planned(r)) expect(x.otherStep, `${T} tick ${x.tick} (age ${x.age}): his other wrist's step ${mm(x.otherStep)} mm`).toBeLessThanOrEqual(STEPS.stepMostM);
};
/**
 * ONE ring, by count (the lead's B9600): on every tick of the night the world holds exactly one thing of the kind
 * "keys", the same one, and his drawn rig holds the same number of objects on every tick drawn: he is given no
 * ring of his own to carry, the one the table draws is the one he takes.
 */
const oneRing = (r: Read, T: string): void => {
  expect(r.rings, `${T}: the counts of rings in the world over the night`).toEqual([1]);
  expect(r.ringIds.length, `${T}: the rings' ids ${r.ringIds.join(",")}`).toBe(1);
  expect(r.rigObjects.length, `${T}: the counts of objects in his rig ${r.rigObjects.join(",")}`).toBe(1);
};
/** No step of the drawn ring over the table's most, on any tick drawn. */
const ringSteps = (r: Read, T: string): void => {
  for (let i = 1; i < r.rows.length; i++) {
    const a = r.rows[i - 1]!, b = r.rows[i]!;
    expect(Math.hypot(b.ring[0]! - a.ring[0]!, b.ring[1]! - a.ring[1]!, b.ring[2]! - a.ring[2]!), `${T} tick ${b.tick}: the drawn ring's step`).toBeLessThanOrEqual(STEPS.stepMostM + 1e-9);
  }
};
/** The rows of the ticks the plan has him, and the one after its last. */
const planned = (r: Read): Row[] => r.rows.filter((x) => r.planFirst >= 0 && x.tick >= r.planFirst && x.tick <= r.planLast + 1);
/** THE ORIGINAL FRAMES the plan no longer has: after the tick after its last, to the tick after the last of the plan as it was read without the game. */
const original = (r: Read): Row[] => r.rows.filter((x) => r.planFirst >= 0 && x.tick > r.planLast + 1 && x.tick <= r.wasLast + 1);
/**
 * On every original frame: a second draw was made, and his hold is where it is drawn with no ring in the list
 * (no take of his): the actual hold against the unmodified performance, the gather among them (B10072).
 */
const originalBare = (r: Read, T: string): void => {
  expect(r.wasLast, `${T}: the plan as it was read lasts no less than the plan`).toBeGreaterThanOrEqual(r.planLast);
  const rows = original(r);
  expect(rows.length, `${T}: every original frame is read (plan to ${r.planLast}, as it was to ${r.wasLast})`).toBe(Math.max(0, r.wasLast - r.planLast));
  for (const x of rows) {
    expect(x.bare, `${T} tick ${x.tick} (age ${x.age}): no second draw`).toBeDefined();
    expect(Math.hypot(x.hold[0]! - x.bare![0]!, x.hold[1]! - x.bare![1]!, x.hold[2]! - x.bare![2]!), `${T} tick ${x.tick} (age ${x.age}, ${x.now}): the hold from where it is with no take`).toBeLessThan(1e-6);
  }
};
const men = new Map<Tier, BuiltSal>();
const reads: Read[] = [];
const kept = new Map<string, Read[]>();

const play = async (c: Case): Promise<Read[]> => {
  const had = kept.get(c.name);
  if (had) return had;
  await readTheList();
  for (const tier of TIERS) {
    if (men.has(tier) || !builtOnDisk(tier)) continue;
    const man = await joinFromDisk(tier);
    seatSal(man, config);
    man.stepped = false;
    men.set(tier, man);
  }
  const cfg = structuredClone(config);
  cfg.game.startMoney = 10;
  cfg.game.startRolls = 0;
  cfg.game.startStacks = 1;
  const set = makeSystems({ config: cfg, playerByHands: false, stackedDeck: (hand, deal) => (c.tieFirst && hand === 2 && deal === 1 ? TIE : LOSE) });
  const engine = createEngine({ seed: 7, mode: "live", config: cfg, systems: set.systems, autoplay: true });
  const w = engine.world as World;
  const ring = w.things.list.find((t) => t.kind === "keys")! as Thing;
  const offs = [...men.values()].map((m) => registerSalHandSteps(m, cfg));
  const out = new Map<Tier, Read>();
  for (const tier of men.keys()) out.set(tier, { name: c.name, tier, side: "R", from: [], to: [], since: -1, until: -1, grab: -1, release: -1, lostAt: -1, worldMoved: -1, drawnMoved: -1, down: -1, drawnDown: -1, cues: [], cutAt: -1, stamped: false, tiedReach: 0, tiedMoved: false, touch: -1, letGo: -1, rows: [], owner: null, planFirst: -1, planLast: -1, wasLast: -1, rings: [], ringIds: [], rigObjects: [] });
  const last = new Map<Tier, THREE.Vector3>();
  const lastOther = new Map<Tier, THREE.Vector3>();
  let staked = false, laid = false, lostAt = -1, since = -1, until = -1, grab = -1, release = -1, cutAt = -1, tiedAt: number[] | null = null;
  let from: number[] = [];
  const v = new THREE.Vector3();
  try {
    for (let i = 0; i < 60_000 && !w.game.over; i++) {
      engine.step(1);
      const sal = w.men.Sal!;
      // ONE ring by count (the lead's B9600): on every tick of the night, the take and the cut among them.
      const rings = w.things.list.filter((t) => t.kind === "keys");
      for (const r of out.values()) {
        if (!r.rings.includes(rings.length)) r.rings.push(rings.length);
        for (const t of rings) if (!r.ringIds.includes(t.id)) r.ringIds.push(t.id);
      }
      for (const e of w.game.happenings as unknown as { kind: string }[]) {
        if (e.kind === "keys_offered" && !staked) {
          staked = true;
          w.hands.autoplay = false;
          engine.setSource(scriptedSource([{ tick: w.tick + 10, presses: ['move:{"do":"stake_keys"}'] }], cfg));
        }
        if (e.kind === "keys_staked") w.hands.autoplay = true;
        if (e.kind === "keys_hand_tied") tiedAt = [...ring.p];
        if (e.kind === "keys_lost") {
          lostAt = w.tick;
          from = [...ring.p];
        }
      }
      // The mouse-like stake: laid where a release past the line would have left it, once the table's own slide is over.
      if (c.place && staked && !laid && ring.data.spot === "pot" && !ring.data.path && ring.asleep) {
        laid = true;
        layAt(w.things, ring, c.place[0], c.place[1], ring.q);
      }
      // A tied keys hand: no take of his, and the ring where it lay, until the hand is lost.
      if (tiedAt && lostAt < 0) {
        const take = keysTakeIn(w.things.list, w.tick, sal as never, w.game as never);
        for (const r of out.values()) {
          if (take) r.tiedReach++;
          if (ring.p.some((n, j) => Math.abs(n - tiedAt![j]!) > 1e-9)) r.tiedMoved = true;
        }
      }
      if (lostAt < 0) continue;
      if (since < 0 && sal.action === KEYS_ACTION) {
        since = sal.actionSince;
        until = sal.actionUntil;
        grab = marksOf(sal, "Sal").find((m) => m.mark === "grab")!.tick;
        release = marksOf(sal, "Sal").find((m) => m.mark === "release")!.tick;
      }
      if (since >= 0 && c.cutAtAge !== undefined && cutAt < 0 && w.tick === since + c.cutAtAge) {
        cutAt = w.tick;
        sal.inbox.push({ action: "nod", must: true });
      }
      const take = keysTakeIn(w.things.list, w.tick, sal as never, w.game as never);
      // The plan as it was read before B10048 (no game): its frames are read still (the original frames).
      const takeWas = keysTakeIn(w.things.list, w.tick, sal as never);
      const side = keysSideOf(from as [number, number, number]);
      for (const [tier, man] of men) {
        const r = out.get(tier)!;
        // An original frame the plan no longer has, and the tick after the last of them: his hold with no ring in
        // the list, drawn first (the draw the rows are read from is the last of the tick, as it was).
        let bare: number[] | undefined;
        if (since >= 0 && !take && (takeWas || (r.wasLast >= 0 && w.tick === r.wasLast + 1))) {
          man.drawAt({ ...w, things: { ...w.things, list: w.things.list.filter((t) => t.kind !== "keys") } } as World, w.tick);
          man.root.updateMatrixWorld(true);
          const b = man.body.holds[side].getWorldPosition(new THREE.Vector3());
          bare = [b.x, b.y, b.z];
        }
        const shown = man.drawAt(w, w.tick);
        man.root.updateMatrixWorld(true);
        const hold = man.body.holds[side].getWorldPosition(new THREE.Vector3());
        let objects = 0;
        man.root.traverse(() => objects++);
        if (!r.rigObjects.includes(objects)) r.rigObjects.push(objects);
        const drawn = drawnOnMove(w, ring, w.tick);
        const at = drawn ? drawn.p : ring.p;
        let bone = Infinity;
        man.root.getObjectByName(`hand_${side}`)?.traverse((o) => {
          bone = Math.min(bone, o.getWorldPosition(v).distanceTo(new THREE.Vector3(at[0], at[1], at[2])));
        });
        const was = last.get(tier);
        const otherNow = man.root.getObjectByName(`hand_${side === "R" ? "L" : "R"}`)!.getWorldPosition(new THREE.Vector3());
        const otherWas = lastOther.get(tier);
        lastOther.set(tier, otherNow);
        r.rows.push({ now: `${shown.now.name}#${shown.now.step} ${shown.now.as} | ${sal.action}`, tick: w.tick, age: since < 0 ? NaN : w.tick - since, hold: [hold.x, hold.y, hold.z], ring: [at[0], at[1], at[2]], world: [...ring.p], far: Math.hypot(hold.x - at[0], hold.y - at[1], hold.z - at[2]), flat: Math.hypot(hold.x - at[0], hold.z - at[2]), step: was ? hold.distanceTo(was) : 0, bone, part: drawn ? drawn.part : "world" , ...(bare ? { bare } : {}), other: [otherNow.x, otherNow.y, otherNow.z], otherStep: otherWas ? otherNow.distanceTo(otherWas) : 0 });
        last.set(tier, hold);
        if (takeWas) r.wasLast = w.tick;
        if (take) {
          if (r.planFirst < 0) r.planFirst = w.tick;
          r.planLast = w.tick;
          if (take.stamped) {
            r.stamped = true;
            r.touch = take.touch;
            r.letGo = take.letGo;
            r.to = [...take.to];
          }
        }
        if (r.worldMoved < 0 && ring.p.some((n, j) => Math.abs(n - from[j]!) > 1e-6)) r.worldMoved = w.tick;
        if (r.drawnMoved < 0 && at.some((n, j) => Math.abs(n - from[j]!) > 1e-6)) r.drawnMoved = w.tick;
        if (r.worldMoved >= 0 && r.down < 0 && ring.asleep && !ring.data.path && ring.where === "table") r.down = w.tick;
        if (r.drawnMoved >= 0 && r.drawnDown < 0 && !drawn && !ring.data.path) r.drawnDown = w.tick;
      }
      if (since >= 0 && w.tick >= since + 150) break;
    }
  } finally {
    for (const off of offs) off();
  }
  const list: Read[] = [];
  for (const r of out.values()) {
    Object.assign(r, { side: keysSideOf(from as [number, number, number]), from, since, until, grab, release, lostAt, cutAt, owner: ring.owner, cues: w.sound.events.filter((e) => e.action === "play" && e.id === "keys.handle" && e.tick >= lostAt).map((e) => e.tick) });
    if (r.to.length === 0) r.to = [...ring.p];
    list.push(r);
    reads.push(r);
    const carry = r.rows.filter((x) => r.touch >= 0 && x.tick >= r.touch && x.tick <= (r.cutAt >= 0 && r.cutAt < r.letGo ? r.cutAt : r.letGo));
    const most = (f: (x: Row) => number, rows = r.rows): number => rows.reduce((m, x) => Math.max(m, f(x)), 0);
    console.log(
      `KEYS ${r.tier} "${r.name}": side ${r.side}; ring from ${r.from.map(mm).join(",")} to ${r.to.map(mm).join(",")} owner ${r.owner}; lost ${r.lostAt}; action ${r.since}..${r.until}; grab ${r.grab} release ${r.release}; ` +
        `touch ${r.touch} letGo ${r.letGo}; cut ${r.cutAt}; world first moved ${r.worldMoved} down ${r.down}; drawn first moved ${r.drawnMoved} down ${r.drawnDown}; cues ${r.cues.join(",")}; plan ${r.planFirst}..${r.planLast} (as it was read, to ${r.wasLast}); ` +
        `rings in the world ${r.rings.join(",")} (${r.ringIds.join(",")}), objects in his rig ${r.rigObjects.join(",")}; hold to ring from touch to let go: most ${mm(most((x) => x.far, carry))} mm (flat ${mm(most((x) => x.flat, carry))}), at touch ${carry[0] ? mm(carry[0].far) : "-"} at let go ${carry.length ? mm(carry[carry.length - 1]!.far) : "-"}; nearest bone of the hand most ${mm(most((x) => x.bone, carry))} mm; ` +
        `hold's longest step while the plan has him ${mm(most((x) => x.step, planned(r)))} mm at age ${planned(r).reduce((b, x) => (x.step > b.step ? x : b), planned(r)[0] ?? r.rows[0]!).age} (on the reach ${mm(most((x) => x.step, planned(r).filter((x) => x.tick <= r.touch)))}); his other wrist's longest ${mm(most((x) => x.otherStep, planned(r)))} mm at age ${planned(r).reduce((b, x) => (x.otherStep > b.otherStep ? x : b), planned(r)[0] ?? r.rows[0]!).age}; tied: takes ${r.tiedReach}, moved ${r.tiedMoved}`,
    );
  }
  if (process.env.KEYS_TAKE_ROWS && c.name.includes(process.env.KEYS_TAKE_ROWS)) {
    for (const r of list) console.log(`ROWS ${r.tier} "${r.name}" since ${r.since} touch ${r.touch} letGo ${r.letGo} plan ${r.planFirst}..${r.planLast} as it was to ${r.wasLast}\n` + r.rows.filter((x) => x.tick >= r.since - 6).map((x) => `  ${x.tick} age ${x.age} step ${mm(x.step)} other ${mm(x.otherStep)} hold (${x.hold.map((n) => (n * 1000).toFixed(0)).join(", ")})${x.bare ? ` bare (${x.bare.map((n) => (n * 1000).toFixed(0)).join(", ")})` : ""} ${x.part} | ${x.now}`).join("\n"));
  }
  kept.set(c.name, list);
  return list;
};

afterAll(() => {
  for (const m of men.values()) m.dispose();
  if (OUT) {
    mkdirSync(OUT, { recursive: true });
    writeFileSync(`${OUT}/keys-take.rows.json`, JSON.stringify(reads));
  }
});

const E = LINE.radius - 0.01;
const D = E * Math.SQRT1_2;
const CASES: Case[] = [
  { name: "the key's own place" },
  { name: "mouse: his far right, at the line", place: [-E, 0] },
  { name: "mouse: his far left, at the line", place: [E, 0] },
  { name: "mouse: toward the player, at the line", place: [0, E] },
  { name: "mouse: the player's left corner", place: [-D, D] },
  { name: "mouse: the player's right corner", place: [D, D] },
  { name: "mouse: toward Sal, at the line", place: [0, -E] },
  // The lead's B9537: where the ring lay on the mouse night of seed 38139 (night_exit_builder's trace, t26922).
  { name: "mouse: the place of seed 38139", place: [-0.0075412, 0.0576006] },
];

describe.skipIf(!TIERS.every((t) => builtOnDisk(t)))("Sal takes the keys the player staked and lost (B9509)", () => {
  for (const c of CASES) {
    it(`${c.name}: the ring leaves the felt under his hold and rides it to its place, both tiers`, async () => {
      for (const r of await play(c)) {
        const T = `${r.tier} ${r.name}`;
        // The engine's side is as it was: the world's ring first moves on the grab, the one cue is on the grab, the ring is his and lies before him.
        oneRing(r, T);
        expect(r.worldMoved, T).toBe(r.grab);
        expect(r.cues, T).toEqual([r.grab]);
        expect(r.owner, T).toBe("Sal");
        expect(r.down, T).toBeGreaterThan(r.grab);
        // As drawn: the ring is off its place first on the grab's tick, and is under his hold from the touch to the let go.
        expect(r.drawnMoved, T).toBe(r.grab);
        expect(r.touch, T).toBe(r.grab - KEYS_TAKE.touchBeforeGrabTicks);
        // The let go is the release mark, or the action's last tick where the way is too long for the mark (./keys.ts `keysLetGoTick`).
        expect([r.release, Math.max(r.release, r.until)], T).toContain(r.letGo);
        const carry = r.rows.filter((x) => x.tick >= r.touch && x.tick <= r.letGo);
        expect(carry.length, T).toBe(r.letGo - r.touch + 1);
        for (const x of carry) expect(x.far, `${T} tick ${x.tick} (age ${x.age}): the hold ${mm(x.far)} mm from the ring's middle`).toBeLessThanOrEqual(STEPS.touchMostM);
        // No step of the hold over the table's most for a hand, on any tick the plan has him and the tick after it.
        stepsHeld(r, T);
        otherSteps(r, T);
        // The original frames after it: nothing of the take on his hand (their own steps: the last case of this file).
        originalBare(r, T);
        // ONE ring (the lead's B9551): from the tick after the let go it lies drawn at its place and does not move again,
        // while his action ends, his hand goes home and the world's ring comes to rest; no step of it over the table's most.
        for (const x of r.rows.filter((y) => y.tick > r.letGo)) expect(Math.hypot(x.ring[0]! - r.to[0]!, x.ring[1]! - r.to[1]!, x.ring[2]! - r.to[2]!), `${T} tick ${x.tick}: the drawn ring off its place after the let go`).toBeLessThan(1e-6);
        ringSteps(r, T);
        // It lies where the table sent it, drawn where the world has it.
        const end = r.rows[r.rows.length - 1]!;
        expect(end.part, T).toBe("world");
        expect(Math.hypot(end.ring[0]! - r.to[0]!, end.ring[2]! - r.to[2]!), T).toBeLessThan(1e-6);
        expect(keysHoldOver(r.from as [number, number, number])[1] - r.from[1]!, T).toBeLessThanOrEqual(STEPS.touchMostM);
      }
    }, 240_000);
  }

  it("a tied keys hand: no take and the ring where it lay; lost on the deal after, he takes it", async () => {
    for (const r of await play({ name: "tied, then lost", tieFirst: true })) {
      const T = `${r.tier} ${r.name}`;
      oneRing(r, T);
      expect(r.tiedReach, T).toBe(0);
      expect(r.tiedMoved, T).toBe(false);
      expect(r.worldMoved, T).toBe(r.grab);
      expect(r.drawnMoved, T).toBe(r.grab);
      expect(r.cues, T).toEqual([r.grab]);
      for (const x of r.rows.filter((y) => y.tick >= r.touch && y.tick <= r.letGo)) expect(x.far, `${T} tick ${x.tick}`).toBeLessThanOrEqual(STEPS.touchMostM);
    }
  }, 240_000);

  it("cut before the grab: the table sends the ring alone, with no cue, and his hand goes out with no step", async () => {
    for (const r of await play({ name: "cut at age 3", cutAtAge: 3 })) {
      const T = `${r.tier} ${r.name}`;
      oneRing(r, T);
      expect(r.stamped, T).toBe(false);
      expect(r.cues, T).toEqual([]);
      expect(r.owner, T).toBe("Sal");
      expect(r.down, T).toBeGreaterThan(r.worldMoved);
      ringSteps(r, T);
      stepsHeld(r, T);
      otherSteps(r, T);
      originalBare(r, T);
    }
  }, 240_000);

  it("cut while he carries it: the ring leaves his hold on the cut and goes on alone; no step of the hold", async () => {
    for (const r of await play({ name: "cut at age 12", cutAtAge: 12 })) {
      const T = `${r.tier} ${r.name}`;
      oneRing(r, T);
      expect(r.stamped, T).toBe(true);
      expect(r.cues, T).toEqual([r.grab]);
      expect(r.owner, T).toBe("Sal");
      ringSteps(r, T);
      stepsHeld(r, T);
      otherSteps(r, T);
      originalBare(r, T);
    }
  }, 240_000);

  // OPEN, AND KEPT RED (the lead's B10072: "report remaining >60 mm there as a separate open motion issue"). The
  // bar is the one it was, on the frames it was read on. MEASURED Dec 17, 2026 on men_builder's 155de99fcb with the
  // way home in the gap, seed 7, rough and film: the take's plan ends on 13233, the hand's end is 13234, "gather
  // the cards" begins 13236, and on 13248 (the tick after the last of the plan as it was) the hold goes 65.6 mm:
  // the fourth pose of sal.action.pull-in-the-pot.1, the same place with no ring in the list (`originalBare`).
  it("OPEN: the hold's own step on the original frames after the take, the gather's poses among them, the bar as it was", async () => {
    const over: string[] = [];
    let read = 0;
    for (const c of CASES) {
      for (const r of await play(c)) {
        for (const x of original(r)) {
          read++;
          if (x.step > STEPS.stepMostM) over.push(`${r.tier} ${r.name} tick ${x.tick} (age ${x.age}, ${x.now}): ${mm(x.step)} mm`);
        }
      }
    }
    expect(read, "original frames read").toBeGreaterThan(0);
    expect(over, `steps of the hold over ${mm(STEPS.stepMostM)} mm on ${read} original frames, with no take on them`).toEqual([]);
  }, 600_000);
});
