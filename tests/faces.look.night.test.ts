// THE LOOK OVER WHOLE NIGHTS: no tick turns a man's eyes, head or shoulders further than the seconds of
// the config allow, however soon a look follows the look before (kit/14-FACES.md, section 7: the eyes
// lead, the head follows, the shoulders last).
//
// The night is the engine's own (src/scenes/sal/puppet/night.ts, every tick stepped). The engine writes a
// new look's from-points from `lookFromNow` (src/faces/live.ts). Where the engine does that (the slice
// carries `lookFromEyes` from its first tick) this test reads the engine's slice and writes nothing. Where
// it does not yet, the test writes them on the slice itself, at the tick the engine begins a look, exactly
// as the engine's `look()` is to do: the three points `lookFromNow` gives for the slice as it stood before
// the new look. The case of the old kind is always made here: one from-point, from the stand-in's head
// (`headPointNow`), and the two new fields null, which is what the engine wrote before the mend.
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import type { Vec3, World } from "../src/core/world";
import type { ManName } from "../src/game/events";
import { HEAD_NUMBERS_STATED, liveOf, lookAtTick, lookFromNow, turnTo } from "../src/faces";
import type { FaceWorld, Seat } from "../src/faces";
import { playMenNight } from "../src/scenes/sal/puppet/night";
import { frameOf, headPointNow, plainSeatedHead } from "../src/scenes/sal/puppet/pose";
import { tidy3 } from "../src/scenes/sal/puppet/vec";

const MEN3: ManName[] = ["Sal", "Vince", "Donnie"];
const RAD = Math.PI / 180;
const hz = config.clock.tickHz;
const L = liveOf(config);
// The steepest a smooth ease climbs is 1.5 times its mean. So a part that takes `seconds` for a whole
// look moves, in one tick, at most this share of the look.
const shareATick = (seconds: number) => 1.5 / (seconds * hz);
// What the config's seconds allow in one tick, on the widest turn a part can make (from one stop to the other).
const HEAD_MOST = 2 * L.headMaxDegrees.yaw * RAD * shareATick(L.headSeconds);
const SHOULDERS_MOST = 2 * L.shoulderMaxDegrees * RAD * shareATick(L.shoulderSeconds);

type Slice = { lookPoint: Vec3; lookFromPoint: Vec3; lookSince: number; lookVariant: number; lookFromEyes?: Vec3 | null; lookFromShoulders?: Vec3 | null };
const stepTicks = hz / config.clock.puppetStepHz;
const copy = (m: Slice): Slice => ({ lookPoint: [...m.lookPoint] as Vec3, lookFromPoint: [...m.lookFromPoint] as Vec3, lookSince: m.lookSince, lookVariant: m.lookVariant, lookFromEyes: m.lookFromEyes ? ([...m.lookFromEyes] as Vec3) : null, lookFromShoulders: m.lookFromShoulders ? ([...m.lookFromShoulders] as Vec3) : null });
const dist = (a: Vec3, b: Vec3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const seatOf = (man: ManName): Seat => ({ eyes: plainSeatedHead(man, config) as Vec3, forward: frameOf(man, config).f as Vec3, up: [0, 1, 0] });

interface Most { head: number; headPitch: number; shoulders: number; eyes: number; aimOver: number; looks: number; quick: number; ticks: number }

/** A whole night. `three`: the three from-points, the engine's own or written as the engine is to write them. False: the slice of the old kind, made here. */
const night = (seed: number, three: boolean): Record<string, Most> => {
  const before: Partial<Record<ManName, Slice>> = {};
  const last: Partial<Record<ManName, { head: { yaw: number; pitch: number }; shoulders: number; gaze: { yaw: number; pitch: number }; aims: { eyes: Vec3; head: Vec3; shoulders: Vec3 }; chord: { eyes: number; head: number; shoulders: number } }>> = {};
  const most: Record<string, Most> = {};
  const engineWrites: Partial<Record<ManName, boolean>> = {};
  for (const man of MEN3) most[man] = { head: 0, headPitch: 0, shoulders: 0, eyes: 0, aimOver: 0, looks: 0, quick: 0, ticks: 0 };
  playMenNight({
    seed,
    places: false,
    each: (w) => {
      const world = w as World;
      // The slice a system leaves is the world's at the tick after its step.
      const tick = world.tick;
      for (const man of MEN3) {
        const m = world.men[man] as unknown as Slice;
        const was = before[man];
        if (!was) engineWrites[man] = m.lookFromEyes != null && m.lookFromShoulders != null;
        if (!three) {
          // The old kind: one from-point, where the stand-in's head was on its own way, as the engine wrote it before the mend.
          if (was && m.lookSince !== was.lookSince) m.lookFromPoint = tidy3(headPointNow(was as unknown as Parameters<typeof headPointNow>[0], m.lookSince, stepTicks)) as Vec3;
          m.lookFromEyes = null;
          m.lookFromShoulders = null;
        } else if (!engineWrites[man]) {
          if (!was) {
            // The engine's init: the three parts start from the same point.
            m.lookFromEyes = [...m.lookFromPoint] as Vec3;
            m.lookFromShoulders = [...m.lookFromPoint] as Vec3;
          } else if (m.lookSince !== was.lookSince) {
            // The engine's look(): where the three parts aimed at this tick, by the slice as it stood.
            const from = lookFromNow({ seed, men: { [man]: was }, talk: world.talk } as unknown as FaceWorld, man, m.lookSince, config);
            m.lookFromEyes = from.eyes;
            m.lookFromPoint = from.head;
            m.lookFromShoulders = from.shoulders;
          }
        }
        const o = most[man]!;
        if (was && m.lookSince !== was.lookSince) {
          o.looks++;
          if (m.lookSince - was.lookSince < (L.shoulderDelaySeconds + L.shoulderSeconds) * hz) o.quick++;
        }
        before[man] = copy(m);
        const seat = seatOf(man);
        const look = lookAtTick(world, man, tick, config, seat, HEAD_NUMBERS_STATED);
        const aims = lookFromNow(world, man, tick, config);
        const gaze = turnTo(seat, aims.eyes);
        const chord = { eyes: dist(m.lookFromEyes ?? m.lookFromPoint, m.lookPoint), head: dist(m.lookFromPoint, m.lookPoint), shoulders: dist(m.lookFromShoulders ?? m.lookFromPoint, m.lookPoint) };
        const p = last[man];
        if (p) {
          o.ticks++;
          o.head = Math.max(o.head, Math.abs(look.head.yaw - p.head.yaw));
          o.headPitch = Math.max(o.headPitch, Math.abs(look.head.pitch - p.head.pitch));
          o.shoulders = Math.max(o.shoulders, Math.abs(look.shoulders.yaw - p.shoulders));
          o.eyes = Math.max(o.eyes, Math.hypot(gaze.yaw - p.gaze.yaw, gaze.pitch - p.gaze.pitch));
          // How far each aim point went in this tick, over the most its seconds allow on the longer of the two looks' lines.
          for (const [part, seconds] of [["eyes", L.eyeSeconds], ["head", L.headSeconds], ["shoulders", L.shoulderSeconds]] as const) {
            const allowed = Math.max(chord[part], p.chord[part]) * shareATick(seconds);
            o.aimOver = Math.max(o.aimOver, dist(aims[part], p.aims[part]) - allowed);
          }
        }
        last[man] = { head: look.head, shoulders: look.shoulders.yaw, gaze: { yaw: gaze.yaw, pitch: gaze.pitch }, aims, chord };
      }
    },
  });
  return most;
};

describe("the look over whole nights (seeds 2, 1987, 3), the three men, every tick", () => {
  const r4 = (v: number) => Math.round(v * 10000) / 10000;
  for (const seed of [2, 1987, 3]) {
    it(`seed ${seed}: no tick turns the head or the shoulders further than the config's seconds allow, and no aim point outruns its seconds`, () => {
      const most = night(seed, true);
      for (const man of MEN3) {
        const o = most[man]!;
        console.log(`faces: the look, seed ${seed}, ${man}: ${o.ticks} ticks, ${o.looks} looks, ${o.quick} of them begun inside the look before; the largest turn in one tick: head yaw ${r4(o.head)} rad (allowed ${r4(HEAD_MOST)}), head pitch ${r4(o.headPitch)}, shoulders ${r4(o.shoulders)} rad (allowed ${r4(SHOULDERS_MOST)}), the eyes' aim ${r4(o.eyes)} rad; an aim point past its seconds by at most ${r4(o.aimOver * 1000)} mm`);
        expect(o.quick).toBeGreaterThan(50);
        expect(o.head).toBeLessThanOrEqual(HEAD_MOST);
        expect(o.headPitch).toBeLessThanOrEqual(HEAD_MOST);
        expect(o.shoulders).toBeLessThanOrEqual(SHOULDERS_MOST);
        // The three aim points: each moves no further in a tick than its own seconds allow on its line (a thousandth of a millimetre for the sums).
        expect(o.aimOver).toBeLessThanOrEqual(1e-6);
      }
    }, 60000);
  }

  it("a slice of the old kind (one from-point, written from the stand-in's head) is why this is needed: its head is thrown in one tick", () => {
    const most = night(3, false);
    for (const man of MEN3) {
      const o = most[man]!;
      console.log(`faces: the look on a slice of the old kind, seed 3, ${man}: the largest turn in one tick: head yaw ${r4(o.head)} rad, shoulders ${r4(o.shoulders)} rad`);
      expect(o.head).toBeGreaterThan(HEAD_MOST);
    }
  }, 60000);
});
