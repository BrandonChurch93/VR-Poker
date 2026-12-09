// THE BREATH ACT'S SHAPE: THE HEAD'S SHARE, ITS FIRST TICK, AND ITS WAY BACK (the lead's B4677, Dec 8, 2026, 10:43 PM MT).
//
// The lead, after two blind readers of the three-size sheet (the clerk's m360) who split on the size and held the
// same three things against every size: "ONE trial before any pick, on the middle size: (a) the head's share cut:
// the head drops at most 1.5 times the chest on the tile of the dip (standing 3.1 to 3.5 times; 20.6 px in one
// tile); (b) nothing of the dip before the pulse's tick (standing 52 to 57 in 100 of it on the tile before), head
// and body starting on the same tick; (c) the chest back within 0.5 px two tiles after and 0 px left at the end
// (standing 2.5 px and 1.1 px). Bars first and seen red, on a trial branch."
//
// THE READ. night.first, seed 1987, the sound's list read, stepped to Vince's first saying of D2.r04 (the sheet's
// saying: the row from tick 19,695); both tiers seated at once (as tests/men.breathact.test.ts). On every tick of the
// 48 from the row's first he is drawn twice: with the act left out (`breathAct: false`) and as the page draws him.
// What is read is the ACT'S OWN: how far a point stands lower (the room's y) with the act than without it on the
// same tick. Points: the chest bone; the head bone; and the readers' head, the nose's tip (reader rq3: "nose tip
// ... that over the chest's dy: 3.1, 3.4, 3.5"), taken here as a point NOSE_MM before the head bone along the way
// the man faces, kept in the head's own frame.
// NOSE_MM is 200: chosen from the first red run on the middle size as it stands (Dec 8, 2026, the print below),
// the least of 100, 150 and 200 mm at which this read is no softer than the reader's 3.1 times; the other two are
// printed beside, not held.
//
// THE BARS, the lead's, said here before any mend and not tuned toward:
//   (a) on every tick the act draws on (the chest lower by more than 0.01 mm), the nose is lower by at most 1.5
//       times what the chest is lower by; and the nose is lower than the chest is (the head still dips: B4069 (4)).
//   (b) on no tick before the pulse's tick is anything of the act drawn (chest, head bone and nose: 0), and the
//       first tick the chest is lower on is the first tick the nose is. The pulse's tick: the tick the sound's pulse
//       (165 ms, the sound's owner's measure) lies in, floor(165 ms * 60 / 1000) = 9 ticks from the row's first.
//   (c) two body steps after the step of the act's top (the sheet's "two tiles after": its tiles are one body step
//       apart) the chest is lower by at most 0.74 mm; three steps after it and to the end of the read, by 0.
//       0.74 mm is 0.5 px at 1.48 mm a px, the room's size of a px at his depth on the sheet; a DROP of the chest
//       reads smaller on the sheet, whose eye looks down on him (MEASURED on the traced strips of m360: 4.000 mm
//       more drop, 2.29 px more), so 0.74 mm is the harder of the two readings of "0.5 px".
// NOT HELD HERE, printed: what is left on the sheet's last tiles against its first tile WITHOUT the act (his own
// idle breath and look under the row): the sheet's bars read +0.93 and +0.99 px on tiles +28 and +32 at all three
// sizes alike (MEASURED Dec 8, 2026, /bars of m360), so the readers' 1.1 px at the end is not the act's.
import * as THREE from "three";
import { afterAll, describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { World } from "../src/core/world";
import { seatThree, type SeatedMen } from "../src/scenes/men/nightwrists.tool";
import { readTheList } from "../src/sound/testing/listread";

const ROW = "D2.r04";
const SEED = 1987;
const PULSE_MS = 165;
const PULSE_TICK = Math.floor((PULSE_MS * config.clock.tickHz) / 1000);
const SPAN = 48;
const K = Math.round(config.clock.tickHz / config.clock.puppetStepHz);
const HEAD_OVER_CHEST_MOST = 1.5;
const BACK_MM = 0.74;
const NOSE_MM = 200;
const POINTS_MM = [100, 150, 200] as const;
const DRAWS_MM = 0.01;
const TIERS = ["rough", "film"] as const;
type Tier = (typeof TIERS)[number];
const ALONE = { breathAct: false } as object;
type Drawer = { root: THREE.Object3D; drawAt: (w: unknown, t: number, o?: object) => unknown };
type Read = { since: number; chest: number[]; head: number[]; nose: Record<number, number[]>; rest: number[] };

const seats = new Map<Tier, Promise<SeatedMen>>();
const seatOf = (tier: Tier): Promise<SeatedMen> => {
  let p = seats.get(tier);
  if (!p) seats.set(tier, (p = seatThree(tier, tier === "rough")));
  return p;
};
afterAll(async () => {
  for (const p of seats.values()) (await p).leave();
});

let walked: Promise<Record<Tier, Read | null>> | null = null;
const walk = async (): Promise<Record<Tier, Read | null>> => {
  await readTheList();
  const tiers = await Promise.all(TIERS.map(async (tier) => {
    const man = (await seatOf(tier)).men.Vince as unknown as Drawer;
    return { tier, man, chest: man.root.getObjectByName("chest")!, head: man.root.getObjectByName("head")!, read: null as Read | null, c0: 0 };
  }));
  const night = startNight({ preset: "night.first" as never, seed: SEED, mode: "capture", autoplay: true });
  const at = (o: THREE.Object3D): THREE.Vector3 => o.getWorldPosition(new THREE.Vector3());
  const fwd = new THREE.Vector3(), q = new THREE.Quaternion();
  let since: number | null = null;
  for (let n = 0; n < 400000 && !(night.engine.world as World).game.over; n++) {
    night.engine.step(1);
    const w = night.engine.world as World;
    const s = w.men.Vince, tick = w.tick;
    if (since === null && s.lineId === ROW) since = s.lineSince;
    if (since === null) continue;
    if (tick - since >= SPAN) break;
    for (const t of tiers) {
      if (!t.read) {
        t.man.drawAt(w, tick, ALONE);
        t.c0 = at(t.chest).y;
        t.read = { since, chest: [], head: [], nose: Object.fromEntries(POINTS_MM.map((d) => [d, [] as number[]])), rest: [] };
      }
      const e = t.read;
      // (the ticks from the row's first to the puppet step his slice holds it on: nothing of the row is drawn before)
      while (e.chest.length < tick - since) { e.chest.push(0); e.head.push(0); e.rest.push(0); for (const d of POINTS_MM) e.nose[d]!.push(0); }
      t.man.drawAt(w, tick, ALONE);
      const ca = at(t.chest), ha = at(t.head);
      fwd.set(0, 0, 1).applyQuaternion(t.man.root.getWorldQuaternion(q));
      const own = POINTS_MM.map((d) => t.head.worldToLocal(ha.clone().addScaledVector(fwd, d / 1000)));
      const ya = own.map((p) => t.head.localToWorld(p.clone()).y);
      t.man.drawAt(w, tick);
      const c = at(t.chest), h = at(t.head);
      e.chest.push((ca.y - c.y) * 1000);
      e.head.push((ha.y - h.y) * 1000);
      POINTS_MM.forEach((d, i) => e.nose[d]!.push((ya[i]! - t.head.localToWorld(own[i]!.clone()).y) * 1000));
      e.rest.push((t.c0 - ca.y) * 1000);
    }
  }
  return Object.fromEntries(tiers.map((t) => [t.tier, t.read])) as Record<Tier, Read | null>;
};
const steps = (v: readonly number[]): string => {
  const out: string[] = [];
  for (let i = 0; i < v.length; i++) if (i === 0 || Math.abs(v[i]! - v[i - 1]!) > 1e-6) out.push(`+${i} ${v[i]!.toFixed(2)}`);
  return out.join(", ");
};
const firstOver = (v: readonly number[]): number => v.findIndex((x) => Math.abs(x) > DRAWS_MM);

describe("B4677: the breath act's shape under D2.r04 (night.first seed 1987, Vince's first saying; both tiers)", () => {
  for (const tier of TIERS) {
    it(`${tier}: (a) the nose lower by at most ${HEAD_OVER_CHEST_MOST} times the chest; (b) nothing before the pulse's tick (+${PULSE_TICK}), head and body from the same tick; (c) the chest within ${BACK_MM} mm two steps after the top, 0 from three steps after`, async () => {
      const e = (await (walked ??= walk()))[tier];
      // an empty read stays red
      expect(e, "the saying read").not.toBeNull();
      const r = e!;
      const nose = r.nose[NOSE_MM]!;
      let top = 0, topAt = -1;
      r.chest.forEach((x, i) => { if (x > top + 1e-9) { top = x; topAt = i; } });
      const topStep = topAt < 0 ? -1 : Math.floor((r.since + topAt) / K) * K - r.since;
      const ratios = POINTS_MM.map((d) => `${d} mm: ${(r.nose[d]![topAt] ?? 0).toFixed(2)} mm = ${top > 0 ? ((r.nose[d]![topAt] ?? 0) / top).toFixed(2) : "-"} times`);
      const before = [...Array(Math.min(PULSE_TICK, r.chest.length)).keys()];
      const most = (v: readonly number[], ix: readonly number[]): number => ix.reduce((m, i) => Math.max(m, Math.abs(v[i] ?? 0)), 0);
      const two = [...Array(K).keys()].map((i) => topStep + 2 * K + i).filter((i) => i >= 0 && i < r.chest.length);
      const after = [...Array(r.chest.length).keys()].filter((i) => i >= topStep + 3 * K);
      console.log(
        `BREATHSHAPE ${tier}: the row from tick ${r.since}; the chest lowest on tick +${topAt} (its step from +${topStep}): ${top.toFixed(2)} mm; the head bone ${(r.head[topAt] ?? 0).toFixed(2)} mm; a point before the head, lower by, at ${ratios.join("; ")}` +
        `\n  before the pulse's tick (+0 to +${PULSE_TICK - 1}) the most: chest ${most(r.chest, before).toFixed(2)} mm, head bone ${most(r.head, before).toFixed(2)} mm, nose ${most(nose, before).toFixed(2)} mm (of the top: ${top > 0 ? ((100 * most(r.chest, before)) / top).toFixed(0) : "-"} in 100); first tick lower: chest +${firstOver(r.chest)}, nose +${firstOver(nose)}` +
        `\n  two steps after the top's step (+${two[0]} to +${two[two.length - 1]}) the chest ${most(r.chest, two).toFixed(2)} mm; from three steps after (+${topStep + 3 * K}) to +${r.chest.length - 1} the most ${most(r.chest, after).toFixed(2)} mm, the nose ${most(nose, after).toFixed(2)} mm` +
        `\n  the chest by tick where it changes: ${steps(r.chest)}\n  the nose (${NOSE_MM} mm) by tick where it changes: ${steps(nose)}` +
        `\n  not held, WITHOUT the act: the chest lower than on the row's first tick, by tick where it changes by 0.05 mm or more: ${r.rest.map((x, i) => (i % K === (K - ((r.since % K) || K)) % K ? `+${i} ${x.toFixed(2)}` : "")).filter(Boolean).join(", ")}`,
      );
      expect(top, "the act draws: the chest lower at its top, mm").toBeGreaterThan(DRAWS_MM);
      // (b)
      expect(most(r.chest, before), `(b) the chest lower before the pulse's tick, mm`).toBeLessThanOrEqual(1e-6);
      expect(most(r.head, before), `(b) the head bone lower before the pulse's tick, mm`).toBeLessThanOrEqual(1e-6);
      expect(most(nose, before), `(b) the nose lower before the pulse's tick, mm`).toBeLessThanOrEqual(1e-6);
      expect(firstOver(nose), "(b) the first tick the nose is lower on, against the chest's").toBe(firstOver(r.chest));
      // (a)
      for (let i = 0; i < r.chest.length; i++) {
        if (r.chest[i]! <= DRAWS_MM) continue;
        expect(nose[i]! / r.chest[i]!, `(a) tick +${i}: the nose's drop over the chest's (${nose[i]!.toFixed(2)} over ${r.chest[i]!.toFixed(2)} mm)`).toBeLessThanOrEqual(HEAD_OVER_CHEST_MOST);
        expect(nose[i]!, `(a) tick +${i}: the nose lower than the chest is, mm`).toBeGreaterThan(r.chest[i]!);
      }
      // (c)
      expect(two.length, "(c) ticks read two steps after the top").toBe(K);
      expect(most(r.chest, two), "(c) the chest two steps after the top's step, mm").toBeLessThanOrEqual(BACK_MM);
      expect(after.length, "(c) ticks read from three steps after the top").toBeGreaterThan(0);
      expect(most(r.chest, after), "(c) the chest from three steps after the top's step, mm").toBeLessThanOrEqual(1e-6);
      expect(most(nose, after), "(c) the nose from three steps after the top's step, mm").toBeLessThanOrEqual(1e-6);
    }, 120_000);
  }
});
