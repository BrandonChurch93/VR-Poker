// B9626, B9643 (the lead, Dec 16, 2026): THE TAKING HAND'S EXIT, ages 190 to 228 of a take-off the shop names.
//
// THE STAGE: the live night of tests/shop.pricebeforeroom.test.ts (seed 1, by hands, ten things ordered on ticks
// 30 to 39, the player's left hand keeps the first thing bought), nothing written into `world.shop.takeOff`:
// the take-offs are the ones the shop's own gate names. MEASURED on the lead's join 63e5385a (B9658): four, on
// ticks 5852, 7572, 8992 and 11648 (a lighter by his right hand, a glass and a beer bottle by his left, a can
// of hairspray by his right). Built Sal of each tier on his seat, drawn on every tick as the game draws; the
// night is played once for each tier and both tests read it.
//
// MEASURED before src/scenes/sal/built/takeoff.ts was changed (rough; the same on b942df50a and on 63e5385a),
// the taking hand's wrist bone in one tick: 93.4, 91.2 and 82.6 mm into age 196 (the grip's last sixth let the
// whole of the palm's turn go at once), and 104.3 and 108.6 mm into age 223 (the left hand's hold lifted 87 mm
// over glass.Sal in the tick its target came within 148 mm of the glass).
//
// TWO CASES, kept apart: the take-offs through which he begins no deal, and those through which he does (his
// dealing hand is then asked for by two at once; MEASURED on the lead's join 63e5385a, see the second test).
//
// THE ROWS, each for both tiers and every take-off the shop names:
//  1. the taking hand's wrist bone (`hand_L` | `hand_R`) steps at most 60 mm in one tick (the house's B528) on
//     every tick of the take-off, age 1 to 228 (228 is the tick the shop names nothing on and he is home);
//  2. no fingertip of the taking hand steps more than 20 mm in one tick in the hand's own frame (the lead's
//     B3714 (1), the bar and the measure of tests/scene.sal.takeoff-fingers.test.ts);
//  3. SWEPT CLEARANCE on the way home (ages 196 to 228): the hand's wrist bone and its 15 finger bones, each
//     taken along the straight line from where it stood a tick before in 8 parts, stay 20 mm or more from the
//     solid of glass.Sal (the thing's own place, radius and height, as the world has them). BONES, not skin: a
//     finger's skin stands up to about 12 mm from its bone (RECKONED). His own rest after the take-off is
//     printed beside (the three ticks after 228);
//  4. WARM AGAINST A DIRECT SEEK, ages 190 to 228: the world of each tick is copied, and after the night the
//     copies are drawn (a) each directly after a tick on which the shop names nothing (age 229's), (b) every
//     second, from 190 and from 191. Every bone stands where the night's own draw of that tick had it, within
//     1e-9 m. MEASURED with the last carry kept from the draw of age 195 (as it was): a direct seek 20 of 38
//     ticks otherwise (ages 196 to 215), up to 4.7, 4.6 and 7.3 mm; every second from 190, 10, 10 and 5 of 19,
//     up to 5.5 mm; every second from 191, none. Rough and film alike.
import { describe, expect, it, vi } from "vitest";
import * as THREE from "three";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { stillInputs, type HandInput, type InputSource, type World } from "../src/core/world";
import { palmPointLocal } from "../src/hands/skeleton";
import { readTheList } from "../src/sound/testing/listread";
import { seatSal } from "../src/scenes/sal/built/man";
import { TAKE_OFF_TICKS } from "../src/scenes/sal/built/takeoff";
import { joinFromDisk } from "../src/scenes/sal/built/testing";

vi.setConfig({ testTimeout: 900_000 });
const SEED = 1;
const WRIST_STEP_M = 0.06;
const TIP_STEP_M = 0.02;
const CLEAR_M = 0.02;
const SAME_M = 1e-9;
const EXIT_FROM = 190;
const FINGERS = ["thumb", "index", "middle", "ring", "little"] as const;
const mm = (m: number): string => (m * 1000).toFixed(1);
const OUT = process.env.TAKEOFF_EXIT_OUT;

interface Naming {
  tick: number;
  since: number;
  thing: string;
  side: "L" | "R";
  wrist: { age: number; m: number };
  wristExit: { age: number; m: number };
  tipExit: { age: number; m: number };
  tip: { age: number; m: number };
  clear: { age: number; m: number; bone: string };
  restClear: number;
  warm: Map<number, Float64Array>;
  snaps: Map<number, World>;
  quiet: World | null;
  rows: string[];
  /** Every tick over a bar of row 1 or 2, by age. */
  over: string[];
  /** With TAKEOFF_EXIT_OUT: every age's wrist and fingertip step, and where the thing was named. */
  every: string[];
  at: string;
  /** His action through the take-off, each change by age. */
  acts: string[];
  act: string;
  /** B9675 (the lead: "both absolute and relative"), no bar: the hand less HIS ACTION ALONE on the same tick. */
  rel: { age: number; m: number };
  relTip: { age: number; m: number };
  relOver: string[];
  /** His action alone on the take-off's ticks: its own steps, and how far the wrist stands from it. */
  aloneWrist: { age: number; m: number };
  aloneTip: { age: number; m: number };
  aloneOver: string[];
  offMost: { age: number; m: number };
  offEnd: number;
  /** Row 4 as measured, and every row that failed. */
  seek: string[];
  fails: string[];
  /** The rows on ages 190 to 228 alone (the exit), and rows 1 and 2 on the ages before them. */
  failsExit: string[];
  failsBefore: string[];
}

/** How far a point stands from the solid of a standing disc (under 0: inside it). */
const fromDisc = (p: THREE.Vector3, c: readonly number[], r: number, h: number): number => {
  const dr = Math.hypot(p.x - c[0]!, p.z - c[2]!) - r;
  const dy = Math.abs(p.y - c[1]!) - h / 2;
  return dr <= 0 && dy <= 0 ? Math.max(dr, dy) : Math.hypot(Math.max(dr, 0), Math.max(dy, 0));
};

const nightOn = async (tier: "rough" | "film"): Promise<Naming[]> => {
  await readTheList();
  const man = await joinFromDisk(tier);
  seatSal(man, config);
  man.stepped = false;
  // HIS ACTION ALONE (B9675): a second man of the tier on the same seat, drawn on every tick of the same world
  // with nothing named by the shop. What he does where no take-off is drawn, on its whole steps as he draws it.
  const alone = await joinFromDisk(tier);
  seatSal(alone, config);
  alone.stepped = false;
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
  const all: THREE.Object3D[] = [];
  man.root.traverse((o) => {
    if ((o as THREE.Bone).isBone) all.push(o);
  });
  const v = new THREE.Vector3();
  const placesOf = (): Float64Array => {
    man.root.updateMatrixWorld(true);
    const out = new Float64Array(all.length * 3);
    for (let i = 0; i < all.length; i++) {
      all[i]!.getWorldPosition(v);
      out[i * 3] = v.x;
      out[i * 3 + 1] = v.y;
      out[i * 3 + 2] = v.z;
    }
    return out;
  };
  const bones = { L: man.root.getObjectByName("hand_L")!, R: man.root.getObjectByName("hand_R")! };
  const tips = { L: FINGERS.map((f) => man.root.getObjectByName(`${f}_3_L`)!), R: FINGERS.map((f) => man.root.getObjectByName(`${f}_3_R`)!) };
  const handBones = (s: "L" | "R"): THREE.Object3D[] => [bones[s], ...FINGERS.flatMap((f) => [1, 2, 3].map((j) => man.root.getObjectByName(`${f}_${j}_${s}`)!))];
  const hands = { L: handBones("L"), R: handBones("R") };
  const bonesAlone = { L: alone.root.getObjectByName("hand_L")!, R: alone.root.getObjectByName("hand_R")! };
  const tipsAlone = { L: FINGERS.map((f) => alone.root.getObjectByName(`${f}_3_L`)!), R: FINGERS.map((f) => alone.root.getObjectByName(`${f}_3_R`)!) };
  const lastAlone: { L: { h: THREE.Vector3; t: THREE.Vector3[]; off: THREE.Vector3; offT: THREE.Vector3[] } | null; R: { h: THREE.Vector3; t: THREE.Vector3[]; off: THREE.Vector3; offT: THREE.Vector3[] } | null } = { L: null, R: null };
  const last: { L: THREE.Vector3 | null; R: THREE.Vector3 | null } = { L: null, R: null };
  const lastTips: { L: THREE.Vector3[] | null; R: THREE.Vector3[] | null } = { L: null, R: null };
  let lastHand: { L: THREE.Vector3[]; R: THREE.Vector3[] } | null = null;
  const namings: Naming[] = [];
  let open: Naming | null = null;
  let after: { n: Naming; ticks: number } | null = null;
  let fieldWas: string | null = null;
  while (w.tick < 16_000 && !w.game.over && w.shop.bought.length < order.length) {
    if (presses[w.tick]) waiting.push(presses[w.tick]!);
    night.engine.step(1);
    man.drawAt(w as never, w.tick);
    man.root.updateMatrixWorld(true);
    alone.drawAt({ ...w, shop: { ...w.shop, takeOff: null } } as never, w.tick);
    alone.root.updateMatrixWorld(true);
    const step = { L: 0, R: 0 }, tipStep = { L: 0, R: 0 };
    const relStep = { L: 0, R: 0 }, relTipStep = { L: 0, R: 0 }, aloneStep = { L: 0, R: 0 }, aloneTipStep = { L: 0, R: 0 }, offNow = { L: 0, R: 0 };
    const handNow = { L: hands.L.map((b) => b.getWorldPosition(new THREE.Vector3())), R: hands.R.map((b) => b.getWorldPosition(new THREE.Vector3())) };
    for (const s of ["L", "R"] as const) {
      const h = handNow[s][0]!;
      const inv = bones[s].matrixWorld.clone().invert();
      const t = tips[s].map((b) => b.getWorldPosition(new THREE.Vector3()).applyMatrix4(inv));
      step[s] = last[s] ? h.distanceTo(last[s]!) : 0;
      tipStep[s] = lastTips[s] ? Math.max(...t.map((p, k) => p.distanceTo(lastTips[s]![k]!))) : 0;
      last[s] = h;
      lastTips[s] = t;
      const hA = bonesAlone[s].getWorldPosition(new THREE.Vector3());
      const invA = bonesAlone[s].matrixWorld.clone().invert();
      const tA = tipsAlone[s].map((b) => b.getWorldPosition(new THREE.Vector3()).applyMatrix4(invA));
      const off = h.clone().sub(hA);
      const offT = t.map((p, k) => p.clone().sub(tA[k]!));
      const was = lastAlone[s];
      if (was) {
        relStep[s] = off.distanceTo(was.off);
        relTipStep[s] = Math.max(...offT.map((p, k) => p.distanceTo(was.offT[k]!)));
        aloneStep[s] = hA.distanceTo(was.h);
        aloneTipStep[s] = Math.max(...tA.map((p, k) => p.distanceTo(was.t[k]!)));
      }
      offNow[s] = off.length();
      lastAlone[s] = { h: hA, t: tA, off, offT };
    }
    const glass = w.things.list.find((t) => t.id === "glass.Sal");
    // The nearest any bone of a hand comes to his glass on the straight way from the tick before, in 8 parts.
    const sweptOf = (s: "L" | "R"): { m: number; bone: string } => {
      let m = Infinity, bone = "";
      if (!glass || glass.where === "away" || !lastHand) return { m, bone };
      for (let i = 0; i < hands[s].length; i++) {
        for (let k = 1; k <= 8; k++) {
          const d = fromDisc(v.lerpVectors(lastHand[s][i]!, handNow[s][i]!, k / 8), glass.p, 0.039, 0.085);
          if (d < m) {
            m = d;
            bone = hands[s][i]!.name;
          }
        }
      }
      return { m, bone };
    };
    const field = w.shop.takeOff;
    const key = field ? `${field.thing}@${field.since}` : null;
    if (key !== fieldWas) {
      if (!field && open) after = { n: open, ticks: 0 };
      open = null;
      if (field) {
        const thing = w.things.list.find((t) => t.id === field.thing)!;
        open = {
          tick: w.tick,
          since: field.since,
          thing: `${field.thing} (${thing.kind})`,
          side: thing.p[0] < 0 ? "R" : "L",
          wrist: { age: -1, m: 0 },
          wristExit: { age: -1, m: 0 },
          tipExit: { age: -1, m: 0 },
          tip: { age: -1, m: 0 },
          clear: { age: -1, m: Infinity, bone: "" },
          restClear: Infinity,
          warm: new Map(),
          snaps: new Map(),
          quiet: null,
          rows: [],
          over: [],
          every: [],
          at: `${thing.where} at [${thing.p.map((x) => x.toFixed(3)).join(", ")}]`,
          acts: [],
          act: "",
          rel: { age: -1, m: 0 },
          relTip: { age: -1, m: 0 },
          relOver: [],
          aloneWrist: { age: -1, m: 0 },
          aloneTip: { age: -1, m: 0 },
          aloneOver: [],
          offMost: { age: -1, m: 0 },
          offEnd: -1,
          seek: [],
          fails: [],
          failsExit: [],
          failsBefore: [],
        };
        namings.push(open);
      }
      fieldWas = key;
    }
    if (open && field) {
      const age = w.tick - field.since;
      const s = open.side;
      const sal = w.men.Sal!;
      const act = `${sal.action}${sal.cutOf ? ` (cut of ${sal.cutOf.action})` : ""}`;
      if (act !== open.act) open.acts.push(`${age} ${act}`);
      open.act = act;
      if (age >= 1) {
        if (tipStep[s] > open.tip.m) open.tip = { age, m: tipStep[s] };
        if (step[s] > open.wrist.m) open.wrist = { age, m: step[s] };
        if (step[s] > WRIST_STEP_M) open.over.push(`${age} wrist ${mm(step[s])}`);
        if (tipStep[s] > TIP_STEP_M) open.over.push(`${age} tip ${mm(tipStep[s])}`);
        if (relStep[s] > open.rel.m) open.rel = { age, m: relStep[s] };
        if (relTipStep[s] > open.relTip.m) open.relTip = { age, m: relTipStep[s] };
        if (relStep[s] > WRIST_STEP_M) open.relOver.push(`${age} wrist ${mm(relStep[s])}`);
        if (relTipStep[s] > TIP_STEP_M) open.relOver.push(`${age} tip ${mm(relTipStep[s])}`);
        if (aloneStep[s] > open.aloneWrist.m) open.aloneWrist = { age, m: aloneStep[s] };
        if (aloneTipStep[s] > open.aloneTip.m) open.aloneTip = { age, m: aloneTipStep[s] };
        if (aloneStep[s] > WRIST_STEP_M) open.aloneOver.push(`${age} wrist ${mm(aloneStep[s])}`);
        if (aloneTipStep[s] > TIP_STEP_M) open.aloneOver.push(`${age} tip ${mm(aloneTipStep[s])}`);
        if (offNow[s] > open.offMost.m) open.offMost = { age, m: offNow[s] };
        if (OUT) open.every.push(`${age} ${mm(step[s])}/${mm(tipStep[s])}`);
      }
      if (age >= EXIT_FROM) {
        if (step[s] > open.wristExit.m) open.wristExit = { age, m: step[s] };
        if (tipStep[s] > open.tipExit.m) open.tipExit = { age, m: tipStep[s] };
        open.warm.set(age, placesOf());
        open.snaps.set(age, structuredClone(w));
        const sw = age >= TAKE_OFF_TICKS.away ? sweptOf(s) : { m: Infinity, bone: "" };
        if (sw.m < open.clear.m) open.clear = { age, m: sw.m, bone: sw.bone };
        open.rows.push(`${age}: wrist ${mm(step[s])} tip ${mm(tipStep[s])}${Number.isFinite(sw.m) ? ` glass ${mm(sw.m)}` : ""}`);
      }
    }
    if (after) {
      after.ticks++;
      const n = after.n, s = n.side;
      const sw = sweptOf(s);
      if (after.ticks === 1) {
        // Age 228, the tick the shop names nothing on and he is home: the last tick of every row.
        const age = TAKE_OFF_TICKS.rest;
        if (tipStep[s] > n.tip.m) n.tip = { age, m: tipStep[s] };
        if (step[s] > n.wrist.m) n.wrist = { age, m: step[s] };
        if (step[s] > n.wristExit.m) n.wristExit = { age, m: step[s] };
        if (tipStep[s] > n.tipExit.m) n.tipExit = { age, m: tipStep[s] };
        if (step[s] > WRIST_STEP_M) n.over.push(`${age} wrist ${mm(step[s])}`);
        if (tipStep[s] > TIP_STEP_M) n.over.push(`${age} tip ${mm(tipStep[s])}`);
        if (relStep[s] > n.rel.m) n.rel = { age, m: relStep[s] };
        if (relTipStep[s] > n.relTip.m) n.relTip = { age, m: relTipStep[s] };
        if (relStep[s] > WRIST_STEP_M) n.relOver.push(`${age} wrist ${mm(relStep[s])}`);
        if (relTipStep[s] > TIP_STEP_M) n.relOver.push(`${age} tip ${mm(relTipStep[s])}`);
        if (aloneStep[s] > n.aloneWrist.m) n.aloneWrist = { age, m: aloneStep[s] };
        if (aloneTipStep[s] > n.aloneTip.m) n.aloneTip = { age, m: aloneTipStep[s] };
        if (aloneStep[s] > WRIST_STEP_M) n.aloneOver.push(`${age} wrist ${mm(aloneStep[s])}`);
        if (aloneTipStep[s] > TIP_STEP_M) n.aloneOver.push(`${age} tip ${mm(aloneTipStep[s])}`);
        if (offNow[s] > n.offMost.m) n.offMost = { age, m: offNow[s] };
        n.offEnd = offNow[s];
        if (sw.m < n.clear.m) n.clear = { age, m: sw.m, bone: sw.bone };
        if (!field) {
          n.warm.set(age, placesOf());
          n.snaps.set(age, structuredClone(w));
        }
        n.rows.push(`${age}: wrist ${mm(step[s])} tip ${mm(tipStep[s])}${Number.isFinite(sw.m) ? ` glass ${mm(sw.m)}` : ""}`);
      } else {
        // The ticks after it: his own rest, and a tick on which the shop names nothing to seek from.
        if (!field && !n.quiet) n.quiet = structuredClone(w);
        if (sw.m < n.restClear) n.restClear = sw.m;
      }
      if (after.ticks >= 4) after = null;
    }
    lastHand = handNow;
  }
  // Row 4: the copies, drawn otherwise than the night drew them.
  const differ = (n: Naming, ages: number[], how: string, reset: boolean): void => {
    let worst = 0, worstAge = -1, worstBone = "", count = 0;
    if (!reset && n.quiet) man.drawAt(n.quiet as never, n.quiet.tick);
    for (const age of ages) {
      const snap = n.snaps.get(age)!;
      if (reset) man.drawAt(n.quiet! as never, n.quiet!.tick);
      man.drawAt(snap as never, snap.tick);
      const got = placesOf(), want = n.warm.get(age)!;
      let most = 0, mostBone = "";
      for (let i = 0; i < all.length; i++) {
        const d = Math.hypot(got[i * 3]! - want[i * 3]!, got[i * 3 + 1]! - want[i * 3 + 1]!, got[i * 3 + 2]! - want[i * 3 + 2]!);
        if (d > most) {
          most = d;
          mostBone = all[i]!.name;
        }
      }
      if (most > SAME_M) count++;
      if (most > worst) {
        worst = most;
        worstAge = age;
        worstBone = mostBone;
      }
    }
    n.seek.push(`${how}: ${count} of ${ages.length} ticks differ, most ${mm(worst)} mm${count ? ` (${worstBone}, age ${worstAge})` : ""}`);
    if (count) n.failsExit.push(`${tier} ${n.thing} ${how}: ${count} of ${ages.length} ticks drawn otherwise than the night drew them; most ${mm(worst)} mm (${worstBone}) at age ${worstAge}`);
    if (count) n.fails.push(`${tier} ${n.thing} ${how}: ${count} of ${ages.length} ticks drawn otherwise than the night drew them; most ${mm(worst)} mm (${worstBone}) at age ${worstAge}`);
  };
  for (const n of namings) {
    const at = `${tier} named on ${n.tick} ${n.thing} hand_${n.side}`;
    // Row 1.
    if (n.wrist.m > WRIST_STEP_M) n.fails.push(`${at}: the wrist's longest step, ${mm(n.wrist.m)} mm into age ${n.wrist.age} (bar ${mm(WRIST_STEP_M)})`);
    // Rows 1 and 2 again, apart: on the exit's ages alone, and on the ages before them.
    const exitAges = `ages ${EXIT_FROM} to ${TAKE_OFF_TICKS.rest}`;
    if (n.wristExit.m > WRIST_STEP_M) n.failsExit.push(`${at}, ${exitAges}: the wrist's longest step, ${mm(n.wristExit.m)} mm into age ${n.wristExit.age} (bar ${mm(WRIST_STEP_M)})`);
    if (n.tipExit.m > TIP_STEP_M) n.failsExit.push(`${at}, ${exitAges}: largest fingertip step, ${mm(n.tipExit.m)} mm into age ${n.tipExit.age} (bar ${mm(TIP_STEP_M)})`);
    const before = n.over.filter((o) => Number(o.split(" ")[0]) < EXIT_FROM);
    if (before.length) n.failsBefore.push(`${at}, ages 1 to ${EXIT_FROM - 1}: over a bar (60 mm the wrist, 20 mm a fingertip): ${before.join(", ")}`);
    // Row 2.
    if (n.tip.m > TIP_STEP_M) n.fails.push(`${at}: largest fingertip step, ${mm(n.tip.m)} mm into age ${n.tip.age} (bar ${mm(TIP_STEP_M)})`);
    // Row 3.
    if (!(n.clear.m >= CLEAR_M)) n.failsExit.push(`${at}: nearest bone to glass.Sal on the way home, ${mm(n.clear.m)} mm (${n.clear.bone}, age ${n.clear.age}; bar ${mm(CLEAR_M)})`);
    if (!(n.clear.m >= CLEAR_M)) n.fails.push(`${at}: nearest bone to glass.Sal on the way home, ${mm(n.clear.m)} mm (${n.clear.bone}, age ${n.clear.age}; bar ${mm(CLEAR_M)})`);
    // Row 4.
    const ages = [...n.snaps.keys()].sort((a, b) => a - b);
    if (ages.length !== TAKE_OFF_TICKS.rest - EXIT_FROM + 1 || !n.quiet) n.failsExit.push(`${at}: ${ages.length} ticks copied of ${TAKE_OFF_TICKS.rest - EXIT_FROM + 1}`);
    if (ages.length !== TAKE_OFF_TICKS.rest - EXIT_FROM + 1 || !n.quiet) n.fails.push(`${at}: ${ages.length} ticks copied of ${TAKE_OFF_TICKS.rest - EXIT_FROM + 1}, a tick after it on which the shop names nothing ${n.quiet ? "found" : "NOT found"}`);
    else {
      differ(n, ages, "each tick by a direct seek", true);
      differ(n, ages.filter((a) => a % 2 === 0), "every second from 190", false);
      differ(n, ages.filter((a) => a % 2 === 1), "every second from 191", false);
    }
  }
  man.dispose();
  alone.dispose();
  for (const n of namings) {
    console.log(
      `B9675 ${tier} named on ${n.tick} ${n.thing} hand_${n.side}, ages 1 to ${TAKE_OFF_TICKS.rest}. HIS ACTION BY AGE: ${n.acts.join(", ")}. ABSOLUTE (rows 1 and 2, bars 60 and 20 mm of the hand itself): wrist ${mm(n.wrist.m)} mm into age ${n.wrist.age}, fingertip ${mm(n.tip.m)} mm into age ${n.tip.age}, over: ${n.over.length ? n.over.join(", ") : "none"}. RELATIVE (the hand less his action alone on the same tick; no bar): wrist ${mm(n.rel.m)} mm into age ${n.rel.age}, fingertip ${mm(n.relTip.m)} mm into age ${n.relTip.age}, over 60 and 20: ${n.relOver.length ? n.relOver.join(", ") : "none"}. HIS ACTION ALONE on those ticks (no take-off drawn): wrist ${mm(n.aloneWrist.m)} mm into age ${n.aloneWrist.age}, fingertip ${mm(n.aloneTip.m)} mm into age ${n.aloneTip.age}, over 60 and 20: ${n.aloneOver.length ? n.aloneOver.join(", ") : "none"}. The wrist's farthest from his action alone ${mm(n.offMost.m)} mm at age ${n.offMost.age}, at age ${TAKE_OFF_TICKS.rest} ${mm(n.offEnd)} mm`,
    );
    console.log(
      `B9626 ${tier} named on ${n.tick} ${n.thing} hand_${n.side}: wrist's longest step ${mm(n.wrist.m)} mm into age ${n.wrist.age} (ages ${EXIT_FROM}+: ${mm(n.wristExit.m)} into ${n.wristExit.age}); fingertip ${mm(n.tip.m)} mm into age ${n.tip.age}; nearest bone to glass.Sal on the way home ${Number.isFinite(n.clear.m) ? `${mm(n.clear.m)} mm (${n.clear.bone}, age ${n.clear.age})` : "-"}, in his rest after ${Number.isFinite(n.restClear) ? mm(n.restClear) : "-"}; ticks over a bar: ${n.over.length ? n.over.join(", ") : "none"}; his action by age: ${n.acts.join(", ")}`,
    );
    if (OUT) console.log(`B9626 ${tier} ${n.thing} named ${n.at}; every age, wrist/fingertip mm: ${n.every.join(" | ")}`);
    if (OUT) console.log(`B9626 ${tier} ${n.thing} ages: ${n.rows.join(" | ")}`);
    for (const k of n.seek) console.log(`B9626 ${tier} seek: ${n.thing} ${k}`);
    // The copies are not kept past the night.
    n.snaps.clear();
    n.warm.clear();
    n.quiet = null;
  }
  return namings;
};

const nights = new Map<string, Promise<Naming[]>>();
const nightOf = (tier: "rough" | "film"): Promise<Naming[]> => {
  let night = nights.get(tier);
  if (!night) nights.set(tier, (night = nightOn(tier)));
  return night;
};
/** He begins a deal while the take-off is under way: his dealing hand is asked for by two at once. */
const meetsDeal = (n: Naming): boolean => n.acts.some((a) => a.split(" ")[1] === "deal");

describe.each(["rough", "film"] as const)("%s: the taking hand's exit from a take-off the shop names (B9626, B9643)", (tier) => {
  // B9697 (the lead): THE EXIT APART FROM WHAT COMES BEFORE IT. Rows 1 to 4 on ages 190 to 228 alone, of every
  // take-off the shop names in the night, whatever he does through it. No bar moved: 60 mm, 20 mm, 20 mm from
  // glass.Sal, every copy as the night drew it.
  it("THE EXIT ALONE, ages 190 to 228 of every take-off: rows 1 to 4", async () => {
    const all = await nightOf(tier);
    expect(all.length, "things the shop named in the night").toBeGreaterThanOrEqual(3);
    expect(all.some((n) => n.side === "L") && all.some((n) => n.side === "R"), "a take-off by each hand").toBe(true);
    const fails = all.flatMap((n) => n.failsExit);
    expect(fails, `${fails.length} rows failed`).toEqual([]);
  });

  // THE AGES BEFORE THE EXIT, 1 to 189, rows 1 and 2 at the same bars. RED as MEASURED on the lead's 2dded612
  // (B9675), both tiers, with and without the change of takeoff.ts: the hairspray named on tick 11948, by his
  // right hand, his action "look at his cards" from age 12: the wrist 86.6, 141.9 and 77.1 mm into ages 45, 51
  // and 54. The same take-off drawn as if his idle had gone on: 25.6 mm at most from age 44 (a scratch man;
  // the grip is laid on from age 40). KEPT RED: no bar moved, the case not taken out.
  it("BEFORE THE EXIT, ages 1 to 189 of every take-off: rows 1 and 2", async () => {
    const fails = (await nightOf(tier)).flatMap((n) => n.failsBefore);
    expect(fails, `${fails.length} take-offs over a bar`).toEqual([]);
  });

  it("through which he begins no deal: rows 1 to 4", async () => {
    const mine = (await nightOf(tier)).filter((n) => !meetsDeal(n));
    expect(mine.length, "things the shop named in the night, no deal begun in their take-off").toBeGreaterThanOrEqual(3);
    expect(mine.some((n) => n.side === "L") && mine.some((n) => n.side === "R"), "a take-off by each hand").toBe(true);
    const fails = mine.flatMap((n) => n.fails);
    expect(fails, `${fails.length} rows failed`).toEqual([]);
  });

  // A SEPARATE CASE, the same bars, none moved. RED as MEASURED on 63e5385a (the lead's join, B9658): the
  // hairspray named on tick 11648, his action "idle", taken by his right hand; at age 12 he begins to deal.
  // Over a bar, both tiers: fingertip 23.4 mm into age 28; wrist 77.8, 78.1 and 120.3 mm into ages 41, 45 and
  // 46; fingertip 40.8, 33.1 and 20.3 mm into ages 196, 200 and 204; wrist 61.7 to 73.9 mm into ages 219 to
  // 222. Without the change of takeoff.ts the same 120.3 mm into age 46, and 90.1 mm into age 196 besides. Its
  // way home drawn by a seek is as the night drew it (row 4 holds). The cause is NOT READ further than this:
  // from age 12 his action is the deal. Skipped in a night in which no take-off meets a deal.
  it("through which he begins a deal: rows 1 to 4", async (ctx) => {
    const mine = (await nightOf(tier)).filter(meetsDeal);
    if (mine.length === 0) return ctx.skip();
    const fails = mine.flatMap((n) => n.fails);
    expect(fails, `${fails.length} rows failed`).toEqual([]);
  });
});
