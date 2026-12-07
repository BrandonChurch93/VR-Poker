// A LOOK'S POINT BEHIND A MAN IS HELD AT HIS BOUND (the lead's B1546 (2), B1564 (4), Dec 6, 2026): "a look's
// point more than 90 degrees round from a man's front is held on the side it came to, the head at its bound and
// the shoulders at their bound on that side, and no step of the shoulders' yaw is over 3 degrees. Test first:
// Vince's row of -20.0 from the holds' reader."
//
// What it reads:
//   the rule alone (src/scenes/men/lookbound.ts): every degree round each man;
//   the puppet's hand-over (`lookPointOf`): the player's head carried round behind each man from his left;
//   the row of the holds' builder's reader (src/scenes/men/sipyaw.tool.ts on his branch, his report 1067): a
//     look at a point 2 m from the man's root, 1.2 m up, 96 degrees round to his right by the room's axes, his
//     every sip drawn whole from rest by his own `drawAt`, the look's shoulders' yaw read on every drawn step.
//     Here the point goes through the puppet's hand-over, as every point of a night does; the reader writes it
//     into the slice itself. The same for the points 105, 135, 165 and 180 degrees round on both sides.
// The bar: 3 degrees a drawn step (the lead's number, said here and not tuned toward).
//
// WHAT THIS TEST HOLDS AND WHAT IT DOES NOT. It holds: the yaw never crosses to the other side (the flip:
// 40 degrees in one drawn step on the code before), and no step is over 3 degrees, the steps inside the sip's
// own taking-off of the look's turn with the others (the lead's B2120 (3), Dec 6, 2026: "With the mend the
// allowance in the header of tests/men.lookbound (4.50 and 5.92) comes out"). Up to that word the steps inside
// the taking-off (src/scenes/men/sip.ts, `sipShareAt`: 6 drawn steps before the grab and after the glass is
// back; fewer where the clip grabs sooner) were counted and printed, not failed: from the shoulders' bound of 20
// degrees they were up to 4.50 (Vince) and 5.92 (Donnie) degrees a step, MEASURED here on the code of that day.
// The largest step inside the taking-off is still printed apart from the largest outside it.
// THE TAKING-OFF IS READ BY BOTH SHARES (the lead's B1786 (2), Dec 6, 2026; this change is the holds' builder's,
// on the lead's word). A man may have his own ease on the plus side of the shoulders' yaw (src/scenes/men/sip.ts,
// `SIP_EASE_PLUS`, read by `sipSharePlusAt`): Vince's is 8 drawn steps ending 2 before his grab, so with his grab
// on step 12 his turn comes off over steps 3 to 10 on that side, where the common share moves on steps 7 to 12.
// Read by the common share alone, steps 5 and 6 of his sip.1 and sip.2 stood outside the taking-off and failed
// at 3.56 and 3.64 degrees (MEASURED on ca0245d3, 20 lines a tier). A step is now inside the taking-off when
// either share differs from the step before. The 3 degrees outside it and the count inside it stand as they
// were. The last row pins each man's plus ease as numbers, so a wider one fails here and is not a quiet pass.
// The one night it starts is stepped 4 ticks, for a world to draw in; the sound's list is read first (B810).
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { ManState, World } from "../src/core/world";
import type { ManName } from "../src/game/events";
import { headOf } from "../src/faces/head";
import { joinDonnie, seatDonnie } from "../src/scenes/donnie/built/man";
import { heldLookPoint, LOOK_BOUND_DEGREES, roundOf } from "../src/scenes/men/lookbound";
import { SIP_EASE_MINUS, SIP_EASE_PLUS, SIP_EASE_STEPS, SIP_EASE_STEPS_OF, sipShareAt, sipSharePlusAt, type SipRow } from "../src/scenes/men/sip";
import { ACTIONS } from "../src/scenes/sal/puppet/actions";
import { CHARACTERS } from "../src/scenes/sal/puppet/api";
import { frameOf } from "../src/scenes/sal/puppet/pose";
import { seatedHead } from "../src/scenes/sal/puppet/rest";
import { lookPointOf } from "../src/scenes/sal/puppet/system";
import { lineOnDisk, parseGlb, repoPath } from "../src/scenes/sal/built/testing";
import { joinVince, seatVince } from "../src/scenes/vince/built/man";
import { readTheList } from "../src/sound/testing/listread";

type V = [number, number, number];
type Man = "Vince" | "Donnie";
type Tier = "rough" | "film";
const MEN: readonly ManName[] = ["Sal", "Vince", "Donnie"];
const k = config.clock.tickHz / config.clock.puppetStepHz;
const RAD = Math.PI / 180;
/** The bar: degrees of the look's shoulders' yaw in one drawn step. */
const BAR_DEGREES = 3;
const eyesOf = (man: ManName): V => [...seatedHead(man, config)] as V;
const frontOf = (man: ManName): V => [...frameOf(man, config).f] as V;
/** The point `far` m from his eyes at rest, `deg` degrees round from his front to his left, `up` m over them. */
const roundPoint = (man: ManName, deg: number, far = 2, up = 0): V => {
  const e = eyesOf(man), f = frontOf(man), a = deg * RAD;
  // His left is (fz, 0, -fx).
  return [e[0] + far * (Math.cos(a) * f[0] + Math.sin(a) * f[2]), e[1] + up, e[2] + far * (Math.cos(a) * f[2] - Math.sin(a) * f[0])];
};

describe("a look's point behind a man, by the rule alone", () => {
  it("90 degrees round or less the point is the same; past it the point stands at 90 degrees on its side, at its distance and height", () => {
    const bad: string[] = [];
    let cases = 0;
    for (const man of MEN) for (let deg = -179.5; deg < 180; deg += 0.5) {
      cases++;
      const p = roundPoint(man, deg, 1.7, 0.3);
      expect(Math.abs(roundOf(eyesOf(man), frontOf(man), p) - deg)).toBeLessThan(1e-6);
      const h = heldLookPoint(p, eyesOf(man), frontOf(man), null);
      const got = roundOf(eyesOf(man), frontOf(man), h);
      const want = Math.abs(deg) <= LOOK_BOUND_DEGREES ? deg : Math.sign(deg) * LOOK_BOUND_DEGREES;
      const far = Math.hypot(h[0] - eyesOf(man)[0], h[2] - eyesOf(man)[2]);
      if (Math.abs(got - want) > 1e-6 || Math.abs(far - 1.7) > 1e-9 || h[1] !== p[1]) bad.push(`${man} ${deg}: ${got.toFixed(4)} degrees, ${far.toFixed(4)} m`);
      if (Math.abs(deg) <= LOOK_BOUND_DEGREES && (h[0] !== p[0] || h[2] !== p[2])) bad.push(`${man} ${deg}: a point in front was moved`);
    }
    console.log(`MEASURED the rule alone: ${cases} points round the three men, ${bad.length} off`);
    expect(bad).toEqual([]);
  });

  it("the side it came to: past 90 degrees the point stays on the side of the look he holds at the bound, and takes its own side after a look in front", () => {
    for (const man of MEN) {
      const e = eyesOf(man), f = frontOf(man);
      const left = heldLookPoint(roundPoint(man, 120), e, f, null);
      expect(roundOf(e, f, left)).toBeCloseTo(90, 6);
      // He holds the look over his left shoulder; the point crosses straight behind him to his right.
      for (const deg of [150, 179, -179, -150, -91]) expect(roundOf(e, f, heldLookPoint(roundPoint(man, deg), e, f, left)), `${man} ${deg}`).toBeCloseTo(90, 6);
      // It comes out in front on his right: handed over as it is.
      expect(roundOf(e, f, heldLookPoint(roundPoint(man, -89), e, f, left))).toBeCloseTo(-89, 6);
      // After a look in front, a point behind on his right is held on his right.
      expect(roundOf(e, f, heldLookPoint(roundPoint(man, -150), e, f, roundPoint(man, 10)))).toBeCloseTo(-90, 6);
    }
  });
});

describe("the puppet's hand-over", () => {
  it("the player's head carried round behind each man from his left: the look's point never stands more than 90 degrees round, and stays over his left shoulder until the head comes out in front", async () => {
    await readTheList();
    const night = startNight({ preset: "night.first", seed: 2, mode: "capture", autoplay: true });
    night.engine.step(k);
    const world = night.engine.world as World;
    const bad: string[] = [], said: string[] = [];
    for (const man of MEN) {
      const s = world.men[man] as ManState;
      const was = { p: [...world.hands.head.p], lookPoint: s.lookPoint };
      const row: string[] = [];
      for (const deg of [60, 85, 95, 130, 175, -175, -130, -95, -85, -60]) {
        const p = roundPoint(man, deg, 1.2, 0.1);
        (world.hands.head as { p: number[] }).p = p;
        const point = lookPointOf("You", CHARACTERS[man], s, world, { config }) as V;
        (s as { lookPoint: V }).lookPoint = point;
        const got = roundOf(eyesOf(man), frontOf(man), point);
        const want = Math.abs(deg) <= 90 ? deg : 90;
        row.push(`${deg}: ${got.toFixed(1)}`);
        if (Math.abs(got - want) > 0.02) bad.push(`${man}, the player's head ${deg} degrees round: the look's point ${got.toFixed(2)} degrees round, not ${want}`);
      }
      said.push(`${man} ${row.join(", ")}`);
      (world.hands.head as { p: number[] }).p = was.p;
      (s as { lookPoint: unknown }).lookPoint = was.lookPoint;
    }
    console.log(`MEASURED the hand-over (the player's head's degrees round: the look's point's): ${said.join("; ")}; ${bad.length} off`);
    expect(bad).toEqual([]);
  });
});

interface Built {
  drawAt(world: World, tick: number): { face?: { shoulders?: { yaw: number }; head?: { yaw: number } } | null };
  root: THREE.Object3D;
  sips: ReadonlyMap<string, SipRow>;
}
const join = async (who: Man, tier: Tier): Promise<Built> => {
  const held = new Map<string, unknown>();
  const lines = { get: (id: string | null | undefined) => { if (!id) return null; if (!held.has(id)) held.set(id, lineOnDisk(id)); return (held.get(id) ?? null) as never; } };
  const low = who.toLowerCase();
  const b = await parseGlb(repoPath("public", "assets", "men", `${low}-body.${tier}.glb`));
  const h = await parseGlb(repoPath("public", "assets", "men", `${low}-head.${tier}.glb`));
  if (who === "Vince") {
    const man = joinVince({ config, body: b.scene, animations: b.animations, tier, head: headOf("Vince", tier, h.scene), lines } as never);
    seatVince(man, config);
    return man as unknown as Built;
  }
  const man = joinDonnie({ config, body: b.scene, animations: b.animations, head: headOf("Donnie", tier, h.scene), lines } as never);
  seatDonnie(man, config);
  return man as unknown as Built;
};
const variantOf = (name: string, inFile: number): number => {
  const n = Number(name.split(".").pop());
  const variants = ACTIONS["sip"]?.variants ?? 1;
  for (let v = 0; v < Math.max(variants, inFile); v++) if ((v % inFile) + 1 === n) return v;
  throw new Error(`no variant plays ${name}`);
};

interface Read { rows: string[]; over: string[]; flips: string[]; easedWorst: number; easedWhere: string; worst: number; where: string }
/** Every sip of his drawn whole from rest under a look at each point, the point handed over by the puppet. */
const readMan = async (who: Man, tier: Tier): Promise<Read> => {
  await readTheList();
  const night = startNight({ preset: "night.first", seed: 2, mode: "capture", autoplay: true });
  night.engine.step(k);
  const world = night.engine.world as World;
  const man = await join(who, tier);
  const s = world.men[who] as ManState;
  const T0 = 4000;
  const rest = { action: "idle", variant: 0, since: T0 - 400, line: null, lineSince: 0 };
  const yawAt = (tick: number): number => {
    const shown = man.drawAt(world, tick);
    return ((shown.face?.shoulders?.yaw ?? NaN) * 180) / Math.PI;
  };
  const write = (o: object): void => { Object.assign(s, { lineId: null, lastLineId: null, lineAtStart: null, lineSinceAtStart: 0, carried: [], busyUntil: null }, o); };
  const restAt = (tick: number): number => {
    write({ action: "idle", variant: 0, actionSince: T0 - 400, actionUntil: T0 - 400 + 4 * k, before: null, befores: [], cut: false, cutOf: null });
    return yawAt(tick);
  };
  man.root.updateMatrixWorld(true);
  const rp = man.root.getWorldPosition(new THREE.Vector3());
  // The reader's own points: by the room's axes about his root, 2 m off, 1.2 m up. Its row of -20.0 is -96.
  const points: [string, V][] = [-96, -105, -135, -165, 180, 165, 135, 105].map((deg) => [`the reader's ${deg}`, [rp.x + 2 * Math.sin(deg * RAD), rp.y + 1.2, rp.z + 2 * Math.cos(deg * RAD)] as V]);
  const out: Read = { rows: [], over: [], flips: [], easedWorst: 0, easedWhere: "", worst: 0, where: "" };
  for (const [name, raw] of points) {
    (world.hands.head as { p: number[] }).p = raw;
    Object.assign(s, { lookPoint: null });
    const p = lookPointOf("You", CHARACTERS[who], s, world, { config });
    Object.assign(s, { lookAt: "You", lookPoint: p, lookFromPoint: p, lookFromEyes: null, lookFromShoulders: null, lookSince: 0 });
    const atRest = restAt(T0);
    let lo = atRest, hi = atRest, most = 0, at = "";
    for (const [clip, row] of man.sips) {
      const short = clip.split(".action.")[1]!;
      const sip = { action: "sip", variant: variantOf(clip, man.sips.size), since: T0, line: null, lineSince: 0 };
      let was = restAt(T0 - k);
      for (let st = 0; st < row.steps + 8; st++) {
        if (st < row.steps) write({ action: "sip", variant: sip.variant, actionSince: T0, actionUntil: T0 + row.steps * k, before: rest, befores: [rest], cut: false, cutOf: null });
        else write({ action: "idle", variant: 0, actionSince: T0 + row.steps * k, actionUntil: T0 + (row.steps + 4) * k, before: sip, befores: [sip, rest], cut: false, cutOf: null });
        const now = yawAt(T0 + st * k);
        const step = Math.abs(now - was);
        // Inside the sip's own taking-off of the look's turn: the common share, or the man's own share on the
        // plus side (the constant his drawer calls), differs from the step before (the lead's B1786 (2)).
        // Each share with the man's own count of steps where he has one (SIP_EASE_STEPS_OF, the lead's B1750 (1)).
        const n = SIP_EASE_STEPS_OF[who] ?? SIP_EASE_STEPS;
        const share = (x: number): number => (x < 0 || x >= row.steps ? 0 : sipShareAt(row, x, undefined, n));
        const plus = (x: number): number => (x < 0 || x >= row.steps ? 0 : sipSharePlusAt(row, x, SIP_EASE_PLUS[who], undefined, n));
        const minus = (x: number): number => (x < 0 || x >= row.steps ? 0 : sipSharePlusAt(row, x, SIP_EASE_MINUS[who], undefined, n));
        const inEase = share(st) !== share(st - 1) || plus(st) !== plus(st - 1) || minus(st) !== minus(st - 1);
        lo = Math.min(lo, now); hi = Math.max(hi, now);
        const where = `${who} ${tier}, ${name}, ${short} step ${st}: ${was.toFixed(2)} to ${now.toFixed(2)} degrees`;
        if (Math.abs(was) > 1 && Math.abs(now) > 1 && Math.sign(was) !== Math.sign(now)) out.flips.push(where);
        // Every step is held to the bar (B2120 (3)); inside the taking-off or outside it is told in the print only.
        if (inEase) {
          if (step > out.easedWorst) { out.easedWorst = step; out.easedWhere = `${name}, ${short} step ${st}`; }
        } else if (step > most) { most = step; at = `${short} step ${st}`; }
        if (!(step <= BAR_DEGREES)) out.over.push(`${where}${inEase ? " (inside the sip's taking-off)" : ""}`);
        was = now;
      }
    }
    const round = roundOf(eyesOf(who), frontOf(who), raw);
    out.rows.push(`${name} (${round.toFixed(0)} round his front): at rest ${atRest.toFixed(1)}, over his sips ${lo.toFixed(1)} to ${hi.toFixed(1)}, the largest step outside the sip's taking-off ${most.toFixed(2)}${at ? ` (${at})` : ""}`);
    if (most > out.worst) { out.worst = most; out.where = `${name}, ${at}`; }
  }
  return out;
};

describe("the row of the holds' builder's reader: a look at a point behind him, his sips drawn whole", () => {
  for (const who of ["Vince", "Donnie"] as const) for (const tier of ["rough", "film"] as const) {
    it(`${who} ${tier}: the yaw never crosses to the other side, and no drawn step is over 3 degrees, the sip's own taking-off of the look's turn with the others`, async () => {
      const got = await readMan(who, tier);
      console.log(`MEASURED ${who} ${tier}, the look's shoulders' yaw, degrees: ${got.rows.join("; ")}. Crossings to the other side ${got.flips.length}; steps over the bar of ${BAR_DEGREES} on any step ${got.over.length}; the largest outside the sip's taking-off ${got.worst.toFixed(2)}${got.where ? ` (${got.where})` : ""}, the largest inside it ${got.easedWorst.toFixed(2)} (${got.easedWhere})`);
      expect(got.flips).toEqual([]);
      expect(got.over).toEqual([]);
    });
  }
});

describe("each man's own ease on the plus side, pinned (the lead's B1786 (2))", () => {
  // DONNIE'S PIN MOVED, Dec 6, 2026 (the lead's B1750 (1), B1780 (2)): he had no value of his own; on his longer
  // sips (the reach on 11 steps) he has 8 steps that end 3 before the grab and the same after the back, and his
  // own count of 16 for the minus side (each clip eases over the steps it has). The bar of 3 degrees does not move.
  it("Vince: 8 drawn steps ending 2 before the grab; Donnie: 8 ending 3 before it and 3 after the back, his minus side over the steps the reach has", () => {
    expect(SIP_EASE_PLUS.Vince).toEqual({ steps: 8, before: 2 });
    expect(SIP_EASE_PLUS.Donnie).toEqual({ steps: 8, before: 3, after: 3 });
    expect(SIP_EASE_STEPS_OF.Donnie).toBe(16);
    expect(SIP_EASE_STEPS_OF.Vince).toBeUndefined();
    // The steps of a sip with its grab on step 12 (Vince's two) on which each share differs from the step before.
    const row = { grab: 12, back: 39, steps: 51 } as unknown as SipRow;
    const moving = (f: (x: number) => number): number[] => Array.from({ length: 13 }, (_, x) => x).filter((x) => f(x) !== (x === 0 ? 0 : f(x - 1)));
    expect(moving((x) => sipShareAt(row, x))).toEqual([7, 8, 9, 10, 11, 12]);
    expect(moving((x) => sipSharePlusAt(row, x, SIP_EASE_PLUS.Vince))).toEqual([3, 4, 5, 6, 7, 8, 9, 10]);
    // His own ease on the minus side (the lead's B2120 (3)): 9 drawn steps ending on the grab; Donnie has none.
    expect(SIP_EASE_MINUS.Vince).toEqual({ steps: 9, before: 0, rise: [0.03, 0.04, 0.04, 0.89 / 6, 0.89 / 6, 0.89 / 6, 0.89 / 6, 0.89 / 6, 0.89 / 6] });
    expect(SIP_EASE_MINUS.Donnie).toBeUndefined();
    expect(moving((x) => sipSharePlusAt(row, x, SIP_EASE_MINUS.Vince))).toEqual([4, 5, 6, 7, 8, 9, 10, 11, 12]);
    // The share's largest step on that side: 0.89 / 6 (0.1483), so that 20 degrees of the shoulders come off at under 3 a step.
    const steps = Array.from({ length: 13 }, (_, x) => sipSharePlusAt(row, x, SIP_EASE_MINUS.Vince) - (x === 0 ? 0 : sipSharePlusAt(row, x - 1, SIP_EASE_MINUS.Vince)));
    expect(Math.max(...steps)).toBeCloseTo(0.89 / 6, 12);
    expect(Math.max(...steps) * 20).toBeLessThanOrEqual(3.0);
    // Donnie's sips grab on step 11: the minus side moves on every step of the reach, the plus side on its first 8.
    const his = { grab: 11, back: 34, steps: 46 } as unknown as SipRow;
    const upTo11 = (f: (x: number) => number): number[] => Array.from({ length: 12 }, (_, x) => x).filter((x) => f(x) !== (x === 0 ? 0 : f(x - 1)));
    expect(upTo11((x) => sipShareAt(his, x, undefined, SIP_EASE_STEPS_OF.Donnie))).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]);
    expect(upTo11((x) => sipSharePlusAt(his, x, SIP_EASE_PLUS.Donnie, undefined, SIP_EASE_STEPS_OF.Donnie))).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
  });
});
