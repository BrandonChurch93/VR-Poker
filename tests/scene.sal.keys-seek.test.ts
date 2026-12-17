// SAL'S TAKE OF THE KEYS IS DRAWN FROM THE WORLD AND THE TICK ALONE (the lead's B9620, Dec 16, 2026: "Need the
// same frame regardless of previous DRAWN tick, e.g. capture 30Hz, XR, desktop"; B9626: "consecutive renders,
// 30 Hz, cold seek, rough/film, same ticks on both outcomes. Use the world state, not render history").
//
// THE STAGE: that of tests/scene.sal.keys-take.test.ts (seed 7, the player loses his staked keys). The world is
// copied on every tick from `keys_lost` to 30 ticks after the plan's last; the copies are then drawn by one
// built Sal of each tier in different orders. Both outcomes: a take he finishes (the key's own place, and the
// player's right corner, the longest reach) and a take cut (before the grab, and while he carries it).
//
// THE ORDERS, each against the same tick drawn tick after tick from the first copy on:
//   cold seek        a copy with no take in it is drawn (twice), then the tick;
//   30 Hz            every second tick, both phases;
//   every fourth     all four phases;
//   one dropped      twelve ticks in a row to the tick before the last, then the tick;
//   seek, then next  a cold seek to the tick before, then the tick;
//   twice            the tick drawn again after itself.
//
// THE ROW: every bone of his and both his holds stand at the same place (1e-9 m) in every order, on every tick.
//
// MEASURED BEFORE (on 8fd9fa4e9, rough, with the hold's place kept from the draw before): a cold seek, 30 Hz and
// every fourth alike: 8 ticks of the reach differ (ages 1 to 8), the hold 351.4 mm apart at age 1 (a bone
// 424.0 mm, little_3_R), 250.2 at age 2; the yield of a take cut while he carries on 10 more ticks, up to
// 18.2 mm; a take cut at age 3 on 14 ticks, up to 351.4 mm; seek then next up to 309.6 mm. Outside the plan's
// ticks nothing differed. The 30 Hz capture's own longest step of the hold was 179.3 mm a tick (into age 1).
import * as THREE from "three";
import { describe, expect, it, vi } from "vitest";
import { config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { scriptedSource } from "../src/core/inputs";
import { makeSystems } from "../src/core/systems";
import type { Thing, World } from "../src/core/world";
import { freshDeck } from "../src/game/cards";
import type { Card } from "../src/game/events";
import { KEYS_ACTION, keysSideOf, keysTakeIn } from "../src/scenes/sal/built/keys";
import { seatSal, type BuiltSal } from "../src/scenes/sal/built/man";
import { builtOnDisk, joinFromDisk } from "../src/scenes/sal/built/testing";
import { LINE } from "../src/scenes/table/layout";
import { layAt } from "../src/scenes/table/things";
import { readTheList } from "../src/sound/testing/listread";

vi.setConfig({ testTimeout: 900_000 });
const TIERS = ["rough", "film"] as const;
type Tier = (typeof TIERS)[number];
const SAME_M = 1e-9;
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
  place?: readonly [number, number];
  cutAtAge?: number;
}
const D = (LINE.radius - 0.01) * Math.SQRT1_2;
const CASES: Case[] = [
  { name: "the key's own place" },
  { name: "mouse: the player's right corner", place: [D, D] },
  { name: "cut before the grab (age 3)", cutAtAge: 3 },
  { name: "cut while he carries it (age 12)", cutAtAge: 12 },
];

interface Night { snaps: World[]; since: number; planFirst: number; planLast: number; cutAt: number; side: "L" | "R" }
/** The night to the loss, and a copy of the world on every tick from the loss to 30 ticks after the plan's last. */
const nightOf = (c: Case): Night => {
  const cfg = structuredClone(config);
  cfg.game.startMoney = 10;
  cfg.game.startRolls = 0;
  cfg.game.startStacks = 1;
  const set = makeSystems({ config: cfg, playerByHands: false, stackedDeck: () => LOSE });
  const engine = createEngine({ seed: 7, mode: "live", config: cfg, systems: set.systems, autoplay: true });
  const w = engine.world as World;
  const ring = w.things.list.find((t) => t.kind === "keys")! as Thing;
  let staked = false, laid = false, lostAt = -1, since = -1, cutAt = -1, planLast = -1, planFirst = -1;
  let from: number[] = [];
  const snaps: World[] = [];
  for (let i = 0; i < 60_000 && !w.game.over; i++) {
    engine.step(1);
    const sal = w.men.Sal!;
    for (const e of w.game.happenings as unknown as { kind: string }[]) {
      if (e.kind === "keys_offered" && !staked) {
        staked = true;
        w.hands.autoplay = false;
        engine.setSource(scriptedSource([{ tick: w.tick + 10, presses: ['move:{"do":"stake_keys"}'] }], cfg));
      }
      if (e.kind === "keys_staked") w.hands.autoplay = true;
      if (e.kind === "keys_lost") {
        lostAt = w.tick;
        from = [...ring.p];
      }
    }
    if (c.place && staked && !laid && ring.data.spot === "pot" && !ring.data.path && ring.asleep) {
      laid = true;
      layAt(w.things, ring, c.place[0], c.place[1], ring.q);
    }
    if (lostAt < 0) continue;
    if (since < 0 && sal.action === KEYS_ACTION) since = sal.actionSince;
    if (since >= 0 && c.cutAtAge !== undefined && cutAt < 0 && w.tick === since + c.cutAtAge) {
      cutAt = w.tick;
      sal.inbox.push({ action: "nod", must: true });
    }
    if (keysTakeIn(w.things.list, w.tick, sal as never)) {
      if (planFirst < 0) planFirst = w.tick;
      planLast = w.tick;
    }
    snaps.push(structuredClone(w));
    if (planLast >= 0 && w.tick > planLast + 30) break;
  }
  return { snaps, since, planFirst, planLast, cutAt, side: keysSideOf(from as [number, number, number]) };
};

const men = new Map<Tier, BuiltSal>();
const manOf = async (tier: Tier): Promise<BuiltSal> => {
  const had = men.get(tier);
  if (had) return had;
  await readTheList();
  const man = await joinFromDisk(tier);
  seatSal(man, config);
  man.stepped = false;
  men.set(tier, man);
  return man;
};

describe("Sal's take of the keys is drawn the same after any draw (B9620)", () => {
  for (const c of CASES) {
    const nights = new Map<string, Night>();
    for (const tier of TIERS) {
      it.skipIf(!builtOnDisk(tier))(`${c.name}, ${tier}: cold seek, 30 Hz, every fourth, one dropped, seek then next and twice draw what tick after tick draws`, async () => {
        const man = await manOf(tier);
        const night = nights.get(c.name) ?? nightOf(c);
        nights.set(c.name, night);
        const { snaps, since, planFirst, planLast, cutAt } = night;
        const N = snaps.length;
        const t0 = snaps[0]!.tick;
        expect(since, "his \"take the keys\" began").toBeGreaterThan(0);
        expect(planFirst, "the plan's first tick").toBe(since);
        if (c.cutAtAge !== undefined) expect(cutAt, "the cut's tick").toBe(since + c.cutAtAge);
        // The copies begin before his action and with no take in them: the cold draw is of the first.
        expect(t0, "the first copy's tick").toBeLessThan(since);
        const parts: { name: string; o: THREE.Object3D }[] = [];
        man.root.traverse((o) => {
          if ((o as THREE.Bone).isBone) parts.push({ name: o.name, o });
        });
        parts.push({ name: "hold L", o: man.body.holds.L }, { name: "hold R", o: man.body.holds.R });
        expect(parts.length, "his bones and holds").toBeGreaterThan(40);
        type Drawn = Float64Array;
        const draw = (i: number): Drawn => {
          man.drawAt(snaps[i]! as never, snaps[i]!.tick);
          man.root.updateMatrixWorld(true);
          const out = new Float64Array(parts.length * 3);
          const v = new THREE.Vector3();
          parts.forEach((p, k) => {
            p.o.getWorldPosition(v);
            out[k * 3] = v.x;
            out[k * 3 + 1] = v.y;
            out[k * 3 + 2] = v.z;
          });
          return out;
        };
        const cold = (): void => {
          draw(0);
          draw(0);
        };
        cold();
        const base: Drawn[] = snaps.map((_, i) => draw(i));
        const orders = new Map<string, (Drawn | null)[]>();
        orders.set("cold seek", snaps.map((_, i) => { cold(); return draw(i); }));
        for (const [name, n] of [["30 Hz", 2], ["every fourth", 4]] as const) {
          const rows: (Drawn | null)[] = new Array<Drawn | null>(N).fill(null);
          for (let ph = 0; ph < n; ph++) {
            cold();
            for (let i = ph; i < N; i += n) rows[i] = draw(i);
          }
          orders.set(name, rows);
        }
        orders.set("one dropped", snaps.map((_, i) => {
          if (i < 2) return null;
          cold();
          for (let j = Math.max(0, i - 13); j <= i - 2; j++) draw(j);
          return draw(i);
        }));
        orders.set("seek, then next", snaps.map((_, i) => { if (i < 1) return null; cold(); draw(i - 1); return draw(i); }));
        orders.set("twice", snaps.map((_, i) => { if (i < 1) return null; cold(); draw(i - 1); draw(i); return draw(i); }));
        const said: string[] = [];
        for (const [name, rows] of orders) {
          let drawn = 0, inPlan = 0, differ = 0;
          let worst = { m: 0, tick: -1, part: "" };
          for (let i = 0; i < N; i++) {
            const r = rows[i];
            if (!r) continue;
            drawn++;
            const tick = t0 + i;
            if (tick >= planFirst && tick <= planLast) inPlan++;
            let most = 0, part = "";
            for (let k = 0; k < parts.length; k++) {
              const d = Math.hypot(r[k * 3]! - base[i]![k * 3]!, r[k * 3 + 1]! - base[i]![k * 3 + 1]!, r[k * 3 + 2]! - base[i]![k * 3 + 2]!);
              if (d > most) {
                most = d;
                part = parts[k]!.name;
              }
            }
            if (most > SAME_M) differ++;
            if (most > worst.m) worst = { m: most, tick, part };
          }
          said.push(`${name}: ${drawn} drawn (${inPlan} in the plan), ${differ} differ, most ${mm(worst.m)} mm${worst.tick >= 0 ? ` (${worst.part}, age ${worst.tick - since})` : ""}`);
          expect(inPlan, `${tier} "${c.name}" ${name}: ticks of the plan drawn`).toBeGreaterThanOrEqual(planLast - planFirst);
          expect(differ, `${tier} "${c.name}" ${name}: ticks drawn otherwise than tick after tick draws them; most ${mm(worst.m)} mm (${worst.part}) on tick ${worst.tick}, age ${worst.tick - since}`).toBe(0);
        }
        console.log(`KEYS-SEEK ${tier} "${c.name}": copies ${t0}..${t0 + N - 1}, since ${since}, plan ${planFirst}..${planLast}, cut ${cutAt}; ${parts.length} parts; ${said.join("; ")}`);
      });
    }
  }
});
