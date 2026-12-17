// B9618 (the lead, Dec 16, 2026): CAN THE SHOP NAME A TAKE-OFF WHILE SAL'S ARM IS ON ITS WAY HOME FROM A SERVE?
//
// The rows of tests/scene.sal.takeoff-fingers.test.ts and tests/scene.sal.head-takeoff-calledoff.test.ts write
// `world.shop.takeOff` themselves, on the first tick the bought thing lies asleep on the table (2 ticks after its
// delivery): his hand is then 57 ticks from home, and his body shows it (MEASURED there, rough: the hand 608.0 mm
// in one tick at age 57, fingertips up to 98.5 mm). This file asks the shop itself, in a live night, with nothing
// written into the field: the gate is the one the game runs.
//
// THE GATE, as read (src/shop, the lead's; nothing of it is changed here):
//  - takeoff.ts `stepTakeOff` names a thing only if the first order is "waiting" and has been for
//    TAKE_OFF.waitTicks (600), no order is in "taking_payment" | "reaching_under" | "sliding", and the gate is
//    open (no level-1 talk, Sal not dealing, the night not over). Sal's hand is not asked there.
//  - buying.ts makes an order "waiting" only where a serve may begin, and none may while `handNotHome`: Sal's
//    action is "serve" and no order is in a serve phase (B9375). An order whose price was asked before its room
//    (B8838) comes back to "waiting" with the tick it first waited on.
//  So the first tick a thing can be named is 600 ticks after a tick on which his hand was home or his serve
//  was cut by another action; the serve's way home ends SERVE_PUSH_TICKS + SERVE_RETURN_TICKS (76) after the
//  thing is down.
//
// THE STAGE: the live night of tests/shop.pricebeforeroom.test.ts (seed 1, by hands, ten things ordered on
// ticks 30 to 39, the player's left hand keeps the first thing bought), Sal on his seat (rough), drawn on every
// tick as the game draws.
//
// THE ROWS:
//  1. on no tick on which his action is "serve" and no order is in a serve phase is the first order "waiting";
//  2. on every tick the shop names a thing: his action is not "serve", the serve's own way home is over
//     (`serveAfterOf` null), the last delivery is more than 76 ticks back, and the first order has waited
//     TAKE_OFF.waitTicks or more; and one naming at least stands on exactly TAKE_OFF.waitTicks (the first tick
//     the gate allows is one the game does reach);
//  3. over every such take-off no fingertip of the taking hand steps more than 20 mm in one tick in the hand's
//     own frame (the bar and the measure of tests/scene.sal.takeoff-fingers.test.ts, the lead's B3714 (1)).
//
// MEASURED as first written (on ece8cf4af, Dec 16, 2026): 12,244 ticks, 10 things bought, 3 things named
// (ticks 5852, 7572, 8992), each exactly 600 ticks after its order began to wait and 601, 660, 660 ticks after
// the last delivery; his action "idle" on each; 426 ticks with his hand not home, the first order "queued" on
// all of them; the largest fingertip step 19.5 mm.
import { expect, it, vi } from "vitest";
import * as THREE from "three";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { stillInputs, type HandInput, type InputSource, type World } from "../src/core/world";
import { palmPointLocal } from "../src/hands/skeleton";
import { TAKE_OFF } from "../src/shop/takeoff";
import { readTheList } from "../src/sound/testing/listread";
import { seatSal } from "../src/scenes/sal/built/man";
import { SERVE_PUSH_TICKS, SERVE_RETURN_TICKS, serveAfterOf } from "../src/scenes/sal/built/serve";
import { joinFromDisk } from "../src/scenes/sal/built/testing";

vi.setConfig({ testTimeout: 600_000 });
const SEED = 1;
// The lead's B3714 (1), as in tests/scene.sal.takeoff-fingers.test.ts.
const TIP_STEP_M = 0.02;
const FINGERS = ["thumb", "index", "middle", "ring", "little"] as const;
const mm = (m: number): string => (m * 1000).toFixed(1);
const SERVE_PHASES = ["taking_payment", "reaching_under", "sliding"];

interface Naming {
  tick: number;
  thing: string;
  side: "L" | "R";
  action: string;
  afterServe: boolean;
  sinceDelivery: number;
  firstPhase: string;
  waited: number;
  tip: { age: number; m: number };
  hand: { age: number; m: number };
}

it("the shop names no take-off while Sal's hand is on its way home from a serve (B9618)", async () => {
  await readTheList();
  const man = await joinFromDisk("rough");
  seatSal(man, config);
  man.stepped = false;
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
  const bones = { L: man.root.getObjectByName("hand_L")!, R: man.root.getObjectByName("hand_R")! };
  const tips = { L: FINGERS.map((f) => man.root.getObjectByName(`${f}_3_L`)!), R: FINGERS.map((f) => man.root.getObjectByName(`${f}_3_R`)!) };
  const last: { L: THREE.Vector3 | null; R: THREE.Vector3 | null } = { L: null, R: null };
  const lastTips: { L: THREE.Vector3[] | null; R: THREE.Vector3[] | null } = { L: null, R: null };
  const namings: Naming[] = [];
  let open: Naming | null = null;
  let fieldWas: string | null = null;
  let handNotHomeTicks = 0;
  const waitingWithHandNotHome: number[] = [];
  const waitBegan: string[] = [];
  let firstWas = "";
  while (w.tick < 16_000 && !w.game.over && w.shop.bought.length < order.length) {
    if (presses[w.tick]) waiting.push(presses[w.tick]!);
    night.engine.step(1);
    const sal = w.men.Sal!;
    const q = shop.buying.queue as unknown as { phase: string; phaseSinceTick: number; uid: string }[];
    const active = q.some((o) => SERVE_PHASES.includes(o.phase));
    const first = q.find((o) => o.phase === "queued" || o.phase === "waiting");
    // Row 1.
    if (sal.action === "serve" && !active) {
      handNotHomeTicks++;
      if (first?.phase === "waiting") waitingWithHandNotHome.push(w.tick);
    }
    const firstNow = first ? `${first.uid} ${first.phase}` : "";
    if (first?.phase === "waiting" && firstNow !== firstWas)
      waitBegan.push(`${first.uid} on ${w.tick} (his action "${sal.action}", cut of ${sal.cutOf?.action ?? "none"}, the serve's way home ${serveAfterOf(w.things.list, w.tick) ? "not over" : "over"})`);
    firstWas = firstNow;
    man.drawAt(w as never, w.tick);
    man.root.updateMatrixWorld(true);
    const step = { L: 0, R: 0 }, tipStep = { L: 0, R: 0 };
    for (const s of ["L", "R"] as const) {
      const h = bones[s].getWorldPosition(new THREE.Vector3());
      const inv = bones[s].matrixWorld.clone().invert();
      const t = tips[s].map((b) => b.getWorldPosition(new THREE.Vector3()).applyMatrix4(inv));
      step[s] = last[s] ? h.distanceTo(last[s]!) : 0;
      tipStep[s] = lastTips[s] ? Math.max(...t.map((p, k) => p.distanceTo(lastTips[s]![k]!))) : 0;
      last[s] = h;
      lastTips[s] = t;
    }
    const field = w.shop.takeOff;
    const key = field ? `${field.thing}@${field.since}` : null;
    if (key !== fieldWas) {
      open = null;
      if (field) {
        const thing = w.things.list.find((t) => t.id === field.thing)!;
        const lastDelivery = w.shop.bought.reduce((m, b) => Math.max(m, b.tick), -1);
        open = {
          tick: w.tick,
          thing: `${field.thing} (${thing.kind})`,
          side: thing.p[0] < 0 ? "R" : "L",
          action: sal.action,
          afterServe: serveAfterOf(w.things.list, w.tick) !== null,
          sinceDelivery: w.tick - lastDelivery,
          firstPhase: first?.phase ?? "none",
          waited: first ? w.tick - first.phaseSinceTick : -1,
          tip: { age: -1, m: 0 },
          hand: { age: -1, m: 0 },
        };
        namings.push(open);
      }
      fieldWas = key;
    }
    if (open && field) {
      const age = w.tick - field.since;
      if (tipStep[open.side] > open.tip.m) open.tip = { age, m: tipStep[open.side] };
      if (step[open.side] > open.hand.m) open.hand = { age, m: step[open.side] };
    }
  }
  man.dispose();
  console.log(
    `B9618 live seed ${SEED}: ${w.tick} ticks, ${w.shop.bought.length} bought, ${namings.length} named; his hand not home on ${handNotHomeTicks} ticks, the first order "waiting" on ${waitingWithHandNotHome.length} of them; orders began to wait: ${waitBegan.join("; ")}`,
  );
  for (const n of namings)
    console.log(
      `B9618 named on ${n.tick} ${n.thing} hand_${n.side}: his action "${n.action}", the serve's way home ${n.afterServe ? "NOT over" : "over"}, ${n.sinceDelivery} ticks after the last delivery, the first order "${n.firstPhase}" for ${n.waited} ticks; largest fingertip step ${mm(n.tip.m)} mm into age ${n.tip.age}, largest hand step ${mm(n.hand.m)} mm into age ${n.hand.age}`,
    );
  // The stage is one in which the question is asked.
  expect(namings.length, "things the shop named in the night").toBeGreaterThanOrEqual(3);
  expect(handNotHomeTicks, "ticks his action is \"serve\" with no order in a serve phase").toBeGreaterThan(0);
  // Row 1.
  expect(waitingWithHandNotHome, "ticks the first order is \"waiting\" with his hand not home").toEqual([]);
  // Row 2.
  for (const n of namings) {
    const at = `named on ${n.tick} ${n.thing}`;
    expect(n.action, `${at}: his action`).not.toBe("serve");
    expect(n.afterServe, `${at}: the serve's way home not over`).toBe(false);
    expect(n.sinceDelivery, `${at}: ticks after the last delivery`).toBeGreaterThan(SERVE_PUSH_TICKS + SERVE_RETURN_TICKS);
    expect(n.firstPhase, `${at}: the first order`).toBe("waiting");
    expect(n.waited, `${at}: ticks the first order has waited`).toBeGreaterThanOrEqual(TAKE_OFF.waitTicks);
  }
  expect(namings.filter((n) => n.waited === TAKE_OFF.waitTicks).length, "namings on the first tick the gate allows").toBeGreaterThan(0);
  // Row 3.
  for (const n of namings)
    expect(n.tip.m, `named on ${n.tick} ${n.thing}: largest fingertip step of hand_${n.side} in one tick, ${mm(n.tip.m)} mm into age ${n.tip.age} (bar ${mm(TIP_STEP_M)})`).toBeLessThanOrEqual(TIP_STEP_M);
});
