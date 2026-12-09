// THE BREATH ACT UNDER D2.r04 (the lead's B4063 and B4069 (4), Dec 8, 2026).
//
// The lead, B4069 (4): "Red row first: under every saying of that wav on the three page nights (D2.r04 by the
// script's cue and F1.17 by the game's own laugh; 9 sayings by your count) the chest's travel is over 0 and at most
// 5 mm, the head's over 0 and at most 10 mm, and the body's one pulse peaks within 100 ms of the sound's pulse (ask
// the sound's owner for the pulse's time in the wav). ... Then the act: one pulse, a small dip of the head, both
// tiers; where the row said is that wav, the game's laugh action draws the breath and not the laugh."
//
// THE SOUND'S PULSE: 165 ms from the wav's first sample (the sound's owner, his B4057 line and his answer of Dec 8,
// 2026, 2:41 PM MT; MEASURED by him: the top of the RMS smoothed over 3 slices of 10 ms is the slice 160 to 170 ms,
// unsmoothed 150 to 160 ms; the cut and the decoded opus the same; the player adds no lead-in for a row begun on its
// own tick, STATED by him from a read of src/sound/player.ts).
//
// THE BARS, the lead's, said here before any mend and not tuned toward, on each saying, each tier:
//   1. the chest's travel over 0 and at most 5 mm;
//   2. the head's travel over 0 and at most 10 mm;
//   3. ONE pulse: by the ticks of the row the chest's travel rises to one top and falls from it, with no second rise;
//   4. that top is drawn within 100 ms of the sound's pulse: the first tick and the last tick of the body's step it is
//      drawn on, both;
//   5. no clip of his laugh is drawn under the saying (0 ticks), and the head dips: at the top his face points lower
//      than without the act.
//
// WHAT "TRAVEL" IS HERE (a choice of the men's builder, said to the lead; the lead's to overrule): the way the bone
// stands, on one tick, from where the same tick draws it with the breath act left out (`breathAct: false`, his
// drawer's option for this row; a tree that has no such option draws the same twice and reads 0). Not the way from
// the row's first tick: under the row he also turns to a look and breathes his idle breath (MEASURED on dee28196,
// seed 1987, the cue from tick 33,685, he at rest: the head 30.4 mm and the chest 1.5 mm from the row's first tick
// with nothing of a breath drawn), and a bar of 10 mm on that would hold his look, not the breath. The way from the
// row's first tick is printed beside (all that moves him), not held to a bar. Where the game's own laugh holds him
// under the row, bar 5 holds what bars 1 and 2 cannot see on a tree without the act: that the laugh's clip is drawn.
//
// The read: night.first, seeds 1987, 2 and 3, the sound's list read (the page's nights), stepped whole to the
// night's end; both tiers seated at once (rough with his reach, as the page; film without: two reaches are not
// registered at once; the reach solves his right arm and moves neither bone read here); on every tick of the 48
// from a saying's first tick he is drawn twice, without the act and then as the page draws him.
import * as THREE from "three";
import { afterAll, describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { World } from "../src/core/world";
import { seatThree, type SeatedMen } from "../src/scenes/men/nightwrists.tool";
import { readTheList } from "../src/sound/testing/listread";

const ROW = "D2.r04";
/** The sound's one pulse, ms from the wav's first sample (the sound's owner's measure). */
const PULSE_MS = 165;
const WITHIN_MS = 100;
const CHEST_MOST_MM = 5;
const HEAD_MOST_MM = 10;
/** Ticks read from a saying's first tick: the row is 44 ticks (0.740 s); one step more. */
const SPAN = 48;
const SEEDS = [1987, 2, 3] as const;
const TIERS = ["rough", "film"] as const;
type Tier = (typeof TIERS)[number];
const MS = 1000 / config.clock.tickHz;
/** Left out of the type on purpose: a tree whose drawer has no such option takes it as nothing. */
const ALONE = { breathAct: false } as object;

type Drawer = { root: THREE.Object3D; drawAt: (w: unknown, t: number, o?: object) => { now: { name: string; as: string }; drawn: { name: string; as: string } } };
type Saying = {
  since: number;
  has: string;
  /** By tick from the saying's first: the chest's and the head's way from the pose without the act, mm; the nose's drop less the head's own, mm. */
  chest: number[];
  head: number[];
  dip: number[];
  laughClip: number;
  names: Set<string>;
  c0: THREE.Vector3;
  h0: THREE.Vector3;
  rawChest: number;
  rawHead: number;
};
type Read = { tick: number; over: boolean; said: Record<Tier, Saying[]> };

const seats = new Map<Tier, Promise<SeatedMen>>();
const seatOf = (tier: Tier): Promise<SeatedMen> => {
  let p = seats.get(tier);
  if (!p) seats.set(tier, (p = seatThree(tier, tier === "rough")));
  return p;
};
afterAll(async () => {
  for (const p of seats.values()) (await p).leave();
});

const nights = new Map<number, Promise<Read>>();
const nightOf = (seed: number): Promise<Read> => {
  let p = nights.get(seed);
  if (!p) nights.set(seed, (p = walk(seed)));
  return p;
};
const walk = async (seed: number): Promise<Read> => {
  await readTheList();
  const tiers = await Promise.all(TIERS.map(async (tier) => {
    const man = (await seatOf(tier)).men.Vince as unknown as Drawer;
    return { tier, man, chest: man.root.getObjectByName("chest")!, head: man.root.getObjectByName("head")!, open: [] as Saying[], done: [] as Saying[] };
  }));
  const night = startNight({ preset: "night.first" as never, seed, mode: "capture", autoplay: true });
  const at = (o: THREE.Object3D): THREE.Vector3 => o.getWorldPosition(new THREE.Vector3());
  const fwd = new THREE.Vector3(), q = new THREE.Quaternion();
  let was: number | null = null;
  for (let n = 0; n < 400000 && !(night.engine.world as World).game.over; n++) {
    night.engine.step(1);
    const w = night.engine.world as World;
    const s = w.men.Vince, tick = w.tick;
    // (his slice changes on a puppet step: the row stands on it up to 3 ticks after the row's first tick, `lineSince`)
    const begins = s.lineId === ROW && s.lineSince !== was;
    if (s.lineId === ROW) was = s.lineSince;
    for (const t of tiers) {
      if (begins) {
        t.man.drawAt(w, tick, ALONE);
        t.open.push({ since: s.lineSince, has: `${s.action} from ${s.actionSince} to ${s.actionUntil}`, chest: [], head: [], dip: [], laughClip: 0, names: new Set(), c0: at(t.chest), h0: at(t.head), rawChest: 0, rawHead: 0 });
      }
      for (let i = t.open.length - 1; i >= 0; i--) {
        const e = t.open[i]!;
        if (tick - e.since >= SPAN) {
          t.done.push(e);
          t.open.splice(i, 1);
          continue;
        }
        // (the ticks from the row's first to the puppet step his slice holds it on read nothing of the ACT: its size is 0 on them.
        // A laugh of the game begun with the row draws its clip on its first body step, 4 ticks, which this count does not read:
        // tests/men.breathcorners, corner 1 and the row of the body's whole step.)
        while (e.chest.length < tick - e.since) { e.chest.push(0); e.head.push(0); e.dip.push(0); }
        // without the act: the bones, and a point 100 mm before the head along the way the man faces, kept in the head's own frame
        t.man.drawAt(w, tick, ALONE);
        const ca = at(t.chest), ha = at(t.head);
        fwd.set(0, 0, 1).applyQuaternion(t.man.root.getWorldQuaternion(q));
        const noseOwn = t.head.worldToLocal(ha.clone().addScaledVector(fwd, 0.1));
        const noseA = t.head.localToWorld(noseOwn.clone());
        // as the page draws him
        const shown = t.man.drawAt(w, tick);
        const c = at(t.chest), h = at(t.head);
        const nose = t.head.localToWorld(noseOwn.clone());
        e.chest.push(c.distanceTo(ca) * 1000);
        e.head.push(h.distanceTo(ha) * 1000);
        e.dip.push((noseA.y - nose.y - (ha.y - h.y)) * 1000);
        e.rawChest = Math.max(e.rawChest, c.distanceTo(e.c0) * 1000);
        e.rawHead = Math.max(e.rawHead, h.distanceTo(e.h0) * 1000);
        for (const d of [shown.now, shown.drawn]) {
          e.names.add(`${d.name}${d.as === "HOLD" ? " (held)" : ""}`);
        }
        if ([shown.now, shown.drawn].some((d) => d.as === "PLAYS" && d.name.startsWith("vince.action.laugh."))) e.laughClip++;
      }
    }
  }
  const w = night.engine.world as World;
  const said = {} as Record<Tier, Saying[]>;
  for (const t of tiers) said[t.tier] = [...t.done, ...t.open].sort((a, b) => a.since - b.since);
  return { tick: w.tick, over: w.game.over, said };
};

/** The first tick of the largest value, and whether the row rises to it and falls from it with no second rise. */
const topOf = (v: readonly number[]): { most: number; first: number; last: number; one: boolean } => {
  let most = 0, first = -1;
  for (let i = 0; i < v.length; i++) if (v[i]! > most + 1e-9) { most = v[i]!; first = i; }
  let last = first;
  while (last >= 0 && last + 1 < v.length && Math.abs(v[last + 1]! - most) <= 1e-9) last++;
  let one = first >= 0;
  for (let i = 1; one && i < v.length; i++) {
    if (i <= first ? v[i]! < v[i - 1]! - 1e-9 : v[i]! > v[i - 1]! + 1e-9) one = false;
  }
  return { most, first, last, one };
};
const steps = (v: readonly number[]): string => {
  const out: string[] = [];
  for (let i = 0; i < v.length; i++) if (i === 0 || Math.abs(v[i]! - v[i - 1]!) > 1e-9) out.push(`+${i} ${v[i]!.toFixed(2)}`);
  return out.join(", ");
};

describe("B4069 (4): the breath act under every saying of D2.r04 (night.first, the list read, the whole night; both tiers)", () => {
  for (const seed of SEEDS) {
    for (const tier of TIERS) {
      it(`seed ${seed}, ${tier}: every saying of ${ROW}: the chest's travel over 0 and at most ${CHEST_MOST_MM} mm, the head's over 0 and at most ${HEAD_MOST_MM} mm, one pulse, its top drawn within ${WITHIN_MS} ms of the sound's pulse (${PULSE_MS} ms), no clip of his laugh drawn from the body step his slice holds the row on (the laugh's first step is corner 1 of tests/men.breathcorners), the head dips`, async () => {
        const n = await nightOf(seed);
        const said = n.said[tier];
        const lines = said.map((e) => {
          const c = topOf(e.chest), h = topOf(e.head), d = topOf(e.dip);
          return (
            `\n  from tick ${e.since} (his action: ${e.has}): chest ${c.most.toFixed(2)} mm at the most${c.first >= 0 ? `, on ticks +${c.first} to +${c.last} (${(c.first * MS).toFixed(0)} to ${(c.last * MS).toFixed(0)} ms)` : ""}, one top: ${c.one ? "yes" : "no"}; ` +
            `head ${h.most.toFixed(2)} mm at the most; his face lower by ${d.most.toFixed(2)} mm at 100 mm before the head at the most; a clip of his laugh drawn on ${e.laughClip} of ${e.chest.length} ticks; drawn: ${[...e.names].join(", ")}; ` +
            `from the row's first tick (all that moves him): chest ${e.rawChest.toFixed(1)} mm, head ${e.rawHead.toFixed(1)} mm` +
            `\n    the chest's travel by tick where it changes: ${steps(e.chest)}`
          );
        });
        console.log(`MEASURED seed ${seed} (the night's end at tick ${n.tick}), ${tier}: sayings of ${ROW} by Vince ${said.length}${lines.join("")}`);
        expect(n.over, "the night ends").toBe(true);
        // an empty read stays red
        expect(said.length, "sayings read").toBeGreaterThan(0);
        for (const e of said) {
          const c = topOf(e.chest), h = topOf(e.head), d = topOf(e.dip);
          const name = `the saying from tick ${e.since}`;
          expect(c.most, `${name}: the chest's travel, mm`).toBeGreaterThan(0);
          expect(c.most, `${name}: the chest's travel, mm`).toBeLessThanOrEqual(CHEST_MOST_MM);
          expect(h.most, `${name}: the head's travel, mm`).toBeGreaterThan(0);
          expect(h.most, `${name}: the head's travel, mm`).toBeLessThanOrEqual(HEAD_MOST_MM);
          expect(c.one, `${name}: one pulse (the chest's travel rises to one top and falls from it)`).toBe(true);
          expect(Math.abs(c.first * MS - PULSE_MS), `${name}: the top's first tick (+${c.first}) from the sound's pulse, ms`).toBeLessThanOrEqual(WITHIN_MS);
          expect(Math.abs(c.last * MS - PULSE_MS), `${name}: the top's last tick (+${c.last}) from the sound's pulse, ms`).toBeLessThanOrEqual(WITHIN_MS);
          expect(e.laughClip, `${name}: ticks a clip of his laugh is drawn on`).toBe(0);
          expect(d.most, `${name}: his face lower than without the act, mm at 100 mm`).toBeGreaterThan(0);
        }
      }, 240_000);
    }
  }
});
