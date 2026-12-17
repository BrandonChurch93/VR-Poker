// A LOOSE QUARTER THROWN AT DONNIE IN THE JOINED NIGHT, WITH THE HANDS' OWN UNIT (the lead's 12:31 AM and B8281,
// Dec 16, 2026: "does a loose quarter hit, then ever land within Donnie's seated reach? Supply a throw fixture
// with actual starting points, velocity or controller inputs that triggers in the joined night").
//
// Night.first, seed 1987, autoplay, every system (makeSystems). The inputs are a tracked right wrist and a pinch
// alone: the roll is bought by the press, taken off the felt, struck on the rail, and each quarter that lies in
// reach is pinched up and thrown. What is asserted is what the table says (the roll struck, quarters made, a hit
// on Donnie); where each quarter comes to rest is printed and measured against his seat and his hands.
// A headset: UNKNOWN.
import { describe, expect, it, vi } from "vitest";
import { Vector3 } from "three";
import { clockNumbers, config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { makeSystems } from "../src/core/systems";
import { stillInputs, type Inputs, type Thing, type Vec3, type World } from "../src/core/world";
import { pinchPointLocal } from "../src/hands/skeleton";
import { BAR_MM, seatThree } from "../src/scenes/men/nightwrists.tool";
import { linePoseAt } from "../src/scenes/men/lineplay";
import { SEATS, TABLE } from "../src/scenes/table";
import { COINS } from "../src/shop/coins";

vi.setConfig({ testTimeout: 900_000 });
const clock = clockNumbers();
const hz = clock.tickHz;
const far = (a: readonly number[], b: readonly number[]) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const flat = (a: readonly number[], b: readonly number[]) => Math.hypot(a[0] - b[0], a[2] - b[2]);
const r3 = (v: readonly number[]) => v.map((x) => Number(x.toFixed(3)));
const quiet = (w: World): boolean => w.men.Sal.action === "idle" && w.things.waitingDeal === null && !w.things.list.some((t) => t && (t.kind === "card" || t.kind === "stack") && t.data.path === true);

/** THE THROWS: where the pinch point is when the hand opens, the point it is swung toward, and how fast, metres a second. */
type Throw = { name: string; from: Vec3; toward: Vec3; mps: number };
const DX = SEATS.Donnie.at[0], DZ = SEATS.Donnie.at[1];
export const QUARTER_THROWS: Record<string, readonly Throw[]> = {
  A: [
    { name: "level at his chest, 2.0", from: [0.35, 1.0, 0.55], toward: [DX, 1.0, DZ], mps: 2.0 },
    { name: "level at his chest, 3.0", from: [0.35, 1.0, 0.55], toward: [DX, 1.0, DZ], mps: 3.0 },
    { name: "up at his head, 3.0", from: [0.35, 0.95, 0.55], toward: [DX, 1.25, DZ], mps: 3.0 },
    { name: "low over the felt, 1.5", from: [0.3, 0.85, 0.45], toward: [DX, 0.9, DZ], mps: 1.5 },
    { name: "a lob, 2.5", from: [0.3, 1.0, 0.5], toward: [DX, 1.45, DZ], mps: 2.5 },
    { name: "level at his chest, 4.5", from: [0.35, 1.0, 0.55], toward: [DX, 1.0, DZ], mps: 4.5 },
  ],
  B: [
    { name: "level at his chest, 3.5", from: [0.35, 1.0, 0.55], toward: [DX, 1.0, DZ], mps: 3.5 },
    { name: "level at his chest, 4.0", from: [0.35, 1.0, 0.55], toward: [DX, 1.0, DZ], mps: 4.0 },
    { name: "level at his chest, 5.0", from: [0.35, 1.0, 0.55], toward: [DX, 1.0, DZ], mps: 5.0 },
    { name: "level at his chest, 6.0", from: [0.35, 1.0, 0.55], toward: [DX, 1.0, DZ], mps: 6.0 },
    { name: "up at his head, 4.5", from: [0.35, 0.95, 0.55], toward: [DX, 1.25, DZ], mps: 4.5 },
    { name: "up at his head, 6.0", from: [0.35, 0.95, 0.55], toward: [DX, 1.25, DZ], mps: 6.0 },
    { name: "from nearer the middle, level, 3.0", from: [0.25, 1.0, 0.3], toward: [DX, 1.0, DZ], mps: 3.0 },
    { name: "from nearer the middle, level, 4.5", from: [0.25, 1.0, 0.3], toward: [DX, 1.0, DZ], mps: 4.5 },
    { name: "level at his chest again, 4.5", from: [0.35, 1.0, 0.55], toward: [DX, 1.0, DZ], mps: 4.5 },
  ],
};

describe("a loose quarter out of the cracked roll, thrown at Donnie with the hands' unit in the joined night", () => {
  it.each(Object.keys(QUARTER_THROWS))("set %s: the roll is bought, taken, struck on the rail; each quarter in reach is pinched up and thrown: the hit on Donnie and where it lies after", async (setName) => {
    const set = makeSystems();
    const engine = createEngine({ seed: 1987, mode: "capture", preset: "night.first", config, systems: set.systems, autoplay: true });
    const w = engine.world;
    for (let i = 0; i < 15000 && w.game.view?.stage !== "before_draw"; i++) engine.step(1);
    for (let i = 0; i < 3000 && !quiet(w); i++) engine.step(1);
    const wrist: Vec3 = [0.3, 1.1, 0.75];
    let pinch = 0;
    let press: string[] = [];
    engine.setSource({
      name: "scripted",
      at: (tick): Inputs => {
        const inputs = stillInputs(tick, config);
        inputs.hands.right = { tracked: true, wrist: { p: [wrist[0], wrist[1], wrist[2]], q: [0, 0, 0, 1] }, pinch, curl: [0, 0, 0, 0, 0], joints: null };
        (inputs as { presses: string[] }).presses = press;
        press = [];
        return inputs;
      },
    });
    const fate = new Map<string, { tick: number; key: string; p: Vec3; donnie: string }[]>();
    const spent: string[] = [];
    // Read the actual object on the felt, including the last tick on which
    // the player can still see it. Never move a coin into a waiting hand.
    const observed = "made.1.7";
    const frames: World[] = [];
    let since = -1, touch = -1, taken = -1;
    const rows: { tick: number; what: string; id: string; on: string; speed: number; at: Vec3; cue?: string }[] = [];
    const step = (n = 1) => {
      for (let i = 0; i < n; i++) {
        engine.step(1);
        if (setName === "B") {
          const r = w.shop.coinReach, receipt = w.shop.coinsTaken?.find(x => x.ids.includes(observed));
          if (r?.ids.includes(observed)) {
            since = r.since;
            touch = r.touch;
          }
          if (receipt) taken = receipt.tick;
          if (since >= 0 && w.tick <= touch + COINS.recoverTicks + 5 &&
              (w.tick % 4 === 0 || Math.abs(w.tick - 1 - touch) <= 1)) {
            frames.push(JSON.parse(JSON.stringify(w)));
          }
        }
        for (const h of w.things.happened) rows.push({ tick: w.tick - 1, what: h.what, id: h.id, on: h.on, speed: h.speed, at: [h.at[0], h.at[1], h.at[2]], cue: h.cue });
        // What becomes of a thrown quarter after it lies: each change of where it is, who holds it, its way and its stamp.
        for (const t of w.things.list) {
          if (!t || t.kind !== "quarter" || t.data.used !== true) continue;
          const key = `${t.where}${t.heldBy ? ` held ${t.heldBy}` : ""}${t.data.path === true ? " on a way" : ""}${typeof t.data.mvKind === "string" ? ` stamp ${t.data.mvKind} by ${String(t.data.mvSeat)}` : ""}${t.owner ? ` owner ${t.owner}` : ""}`;
          if (fate.get(t.id)?.at(-1)?.key !== key) (fate.get(t.id) ?? fate.set(t.id, []).get(t.id)!).push({ tick: w.tick - 1, key, p: [t.p[0], t.p[1], t.p[2]], donnie: String(w.men.Donnie.action) });
        }
        for (const h of w.game.happenings) if (h.kind === "money_spent") spent.push(`${h.tick} ${JSON.stringify(h).slice(0, 160)}`);
      }
    };
    const local = pinchPointLocal("right");
    const pinchAt = (): Vec3 => [wrist[0] + local[0], wrist[1] + local[1], wrist[2] + local[2]];
    const go = (want: Vec3, ticks: number, mps = 1.0) => {
      for (let i = 0; i < ticks; i++) {
        const g = pinchAt();
        const d: Vec3 = [want[0] - g[0], want[1] - g[1], want[2] - g[2]];
        const k = Math.min(1, mps / hz / Math.max(Math.hypot(d[0], d[1], d[2]), 1e-9));
        wrist[0] += d[0] * k; wrist[1] += d[1] * k; wrist[2] += d[2] * k;
        step(1);
      }
    };
    const take = (t: Thing): boolean => {
      pinch = 0;
      // B10219: at 90 ticks the empty hand waited so long that Donnie had
      // finished betting before the seventh coin left the hand. Keep the same
      // speed and target, shorten only B's wait over the object before pinching.
      const above: Vec3 = [t.p[0], t.p[1] + 0.12, t.p[2]];
      go(above, setName === "B" ? 68 : 90, 1.0);
      expect(far(pinchAt(), above), "the empty hand reached its mark").toBeLessThan(1e-6);
      go([t.p[0], t.p[1], t.p[2]], 40, 0.3);
      step(6);
      pinch = 1;
      for (let i = 0; i < 8 && w.hands.right.holds !== t.id; i++) step(1);
      return w.hands.right.holds === t.id;
    };

    // 1. THE ROLL: bought by the press, served by Sal.
    step(2);
    const b0 = w.tick;
    press = ["shop.buy:quarters"];
    let roll: Thing | undefined;
    for (let i = 0; i < 6000; i++) {
      step(1);
      roll = w.things.list.find((t) => t && t.kind === "quarters" && t.where === "table" && t.heldBy === null && t.data.path !== true && t.asleep);
      if (roll) break;
    }
    expect(roll, "the roll lies on the table").toBeDefined();
    console.log(`QUARTER 1: Buy pressed on tick ${b0}; the roll ${roll!.id} lies at ${JSON.stringify(r3(roll!.p))} from tick ${w.tick - 1} (+${w.tick - 1 - b0})`);

    // 2. TAKEN AND STRUCK ON THE RAIL: over the leather before the player, then down.
    expect(take(roll!), "the hand holds the roll").toBe(true);
    const railR = (TABLE.feltRadius + TABLE.radius) / 2;
    const railX = 0.2;
    const rail: Vec3 = [railX, TABLE.feltY + TABLE.railRise, Math.sqrt(railR * railR - railX * railX)];
    go([rail[0], rail[1] + 0.2, rail[2]], 90, 1.0);
    step(4);
    const before = rows.length;
    let struck = -1;
    for (let i = 0; i < 40 && struck < 0; i++) {
      go([rail[0], rail[1] - 0.02, rail[2]], 1, 1.5);
      const row = rows.slice(before).find((r) => r.what === "struck" && r.id === roll!.id);
      if (row) struck = row.tick;
    }
    expect(struck, "the roll struck on the rail").toBeGreaterThan(0);
    const hit = rows.find((r) => r.what === "struck" && r.id === roll!.id)!;
    console.log(`QUARTER 2: struck on tick ${struck} at ${JSON.stringify(r3(hit.at))}, ${hit.speed.toFixed(2)} m/s; the wrist then ${JSON.stringify(r3(wrist))}`);
    pinch = 0;
    let coins: Thing[] = [];
    for (let i = 0; i < 30 && coins.length === 0; i++) {
      step(1);
      coins = w.things.list.filter((t) => t && t.kind === "quarter" && typeof t.data.made === "string");
    }
    expect(coins.length, "loose quarters made").toBeGreaterThan(0);
    const madeTick = w.tick - 1;
    go([0.3, 1.1, 0.75], 40, 1.0);
    for (let i = 0; i < 600 && !coins.every((t) => t.asleep || t.where === "away"); i++) step(1);
    console.log(`QUARTER 3: ${coins.length} quarters made on tick ${madeTick} (+${madeTick - struck} after the strike), the roll ${roll!.where}; they lie: ${coins.map((t) => `${t.id} ${t.where} ${JSON.stringify(r3(t.p))}`).join("; ")}`);

    // 3. EACH THROW: a quarter that lies where the hand reaches is pinched up, carried, swung and let go.
    const D: Vec3 = [SEATS.Donnie.at[0], TABLE.feltY, SEATS.Donnie.at[1]];
    const out: string[] = [];
    let hits = 0;
    for (const th of QUARTER_THROWS[setName]) {
      const coin = coins.find((t) => t.where !== "away" && t.heldBy === null && t.asleep && t.data.thrownBy === undefined && t.p[1] > TABLE.feltY - 0.05 && Math.hypot(t.p[0], t.p[2]) < TABLE.radius && t.data.used !== true);
      if (!coin) { out.push(`${th.name}: no quarter in reach`); continue; }
      coin.data.used = true;
      const lay: Vec3 = [coin.p[0], coin.p[1], coin.p[2]];
      if (!take(coin)) { out.push(`${th.name}: ${coin.id} at ${JSON.stringify(r3(lay))} NOT taken by the pinch (holds ${w.hands.right.holds})`); pinch = 0; go([0.3, 1.1, 0.75], 40); continue; }
      const d: Vec3 = [th.toward[0] - th.from[0], th.toward[1] - th.from[1], th.toward[2] - th.from[2]];
      const len = Math.hypot(d[0], d[1], d[2]);
      const u: Vec3 = [d[0] / len, d[1] / len, d[2] / len];
      const runIn = 10;
      const back: Vec3 = [th.from[0] - (u[0] * th.mps * runIn) / hz, th.from[1] - (u[1] * th.mps * runIn) / hz, th.from[2] - (u[2] * th.mps * runIn) / hz];
      go(back, 90, 0.8);
      step(8);
      const r0 = rows.length;
      go([th.from[0] + u[0], th.from[1] + u[1], th.from[2] + u[2]], runIn, th.mps);
      pinch = 0;
      let freeTick = -1;
      for (let i = 0; i < 8 && freeTick < 0; i++) {
        go([th.from[0] + u[0], th.from[1] + u[1], th.from[2] + u[2]], 1, th.mps);
        if (coin.heldBy === null) freeTick = w.tick - 1;
      }
      const left: Vec3 = [coin.p[0], coin.p[1], coin.p[2]];
      const v0: Vec3 = [coin.v[0], coin.v[1], coin.v[2]];
      // the hand stops and goes home; the coin flies
      go([0.3, 1.1, 0.75], 30, 1.0);
      let restTick = -1;
      for (let i = 0; i < 900; i++) {
        step(1);
        if (coin.where === "away" || coin.asleep) { restTick = w.tick - 1; break; }
      }
      const mine = rows.slice(r0).filter((r) => r.id === coin.id && (r.what === "hit" || r.what === "landed" || r.what === "left_table"));
      const onDonnie = mine.find((r) => r.what === "hit" && r.on === "Donnie");
      if (onDonnie) hits++;
      const men = w.men.Donnie as unknown as { handL?: Vec3; handR?: Vec3; action?: string };
      const hands = [men.handL, men.handR].filter((h): h is Vec3 => Array.isArray(h));
      const toHand = hands.length ? Math.min(...hands.map((h) => far(h, coin.p))) : NaN;
      out.push(
        `${th.name}: ${coin.id} from ${JSON.stringify(r3(lay))}; free on tick ${freeTick} at ${JSON.stringify(r3(left))} v ${JSON.stringify(r3(v0))} (${Math.hypot(v0[0], v0[1], v0[2]).toFixed(2)} m/s); rows ${mine.map((r) => `${r.what} on ${r.on} +${r.tick - freeTick} ${r.speed.toFixed(2)}`).join(", ") || "none"}; ` +
          `lies ${coin.where} at ${JSON.stringify(r3(coin.p))} from tick ${restTick} (+${restTick - freeTick}); from Donnie's seat level ${flat(coin.p, D).toFixed(3)} m, height over the felt ${(coin.p[1] - TABLE.feltY).toFixed(3)} m; nearest hand of his ${toHand.toFixed(3)} m (handL ${JSON.stringify(men.handL ? r3(men.handL) : null)}, handR ${JSON.stringify(men.handR ? r3(men.handR) : null)}, action ${men.action})`,
      );
    }
    for (const line of out) console.log(`QUARTER THROW ${setName}: ${line}`);
    step(600);
    for (const [id, f] of fate) console.log(`QUARTER FATE ${setName} ${id}: ${f.map((x) => `${x.tick} ${x.key} ${JSON.stringify(r3(x.p))} (Donnie ${x.donnie})`).join(" -> ")}`);
    console.log(`QUARTER SPENT ${setName}: ${spent.join(" | ") || "no money_spent"}`);
    console.log(`QUARTER: shop rows since: usedUp ${JSON.stringify((w.shop as unknown as { usedUp?: unknown }).usedUp ?? null)}; quarters away ${coins.filter((t) => t.where === "away").map((t) => t.id).join(",") || "none"}`);
    expect(hits, "throws the table said hit Donnie").toBeGreaterThan(0);
    if (setName === "B") {
      const hit = rows.find(r => r.what === "hit" && r.on === "Donnie" && r.id === observed)!;
      const cut = frames.find(frame => frame.men.Donnie.action === "push a bet" && frame.men.Donnie.coinFrom);
      expect(cut, "the bet must actually interrupt the first reach").toBeDefined();
      const first = frames.find(frame => frame.shop.coinReach?.ids.includes(observed))!.shop.coinReach!;
      console.log("MEASURED interrupted coin reach", { first: first.since, due: first.touch, cut: cut!.tick, share: cut!.men.Donnie.coinFrom!.share, since, touch, taken });
      expect(first.since).toBeLessThan(cut!.tick);
      expect(cut!.tick).toBeLessThan(first.touch);
      expect(cut!.tick).toBeLessThan(since);
      expect(cut!.shop.coinReach).toBeUndefined();
      expect(cut!.shop.coinsTaken?.some(row => row.ids.includes(observed))).not.toBe(true);
      expect(cut!.things.list.find(t => t.id === observed)?.where).toBe("table");
      expect(cut!.men.Donnie.coinFrom!.share).toBeGreaterThan(0);
      expect(cut!.men.Donnie.coinFrom!.share).toBeLessThan(1);
      expect(w.men.Donnie.coinFrom).toBeUndefined();
      expect(hit.tick).toBeLessThan(since);
      expect(touch - since).toEqual(COINS.approachTicks);
      expect(taken).toBe(touch + 1);
      expect(fate.get(observed)!.at(-1)!).toMatchObject({ tick: taken, key: "away owner You" });
      const last = frames.find(x => x.tick - 1 === touch)!;
      const coin = last.things.list.find(t => t.id === observed)!;
      expect(coin.where).toBe("table");
      expect(coin.heldBy).toBeNull();
      const p = new Vector3(...coin.p);
      for (const tier of ["rough", "film"] as const) {
        const seats = await seatThree(tier, true);
        try {
          const m = seats.men.Donnie, wrist = seats.bones.Donnie.R;
          const finger = m.root.getObjectByName("index_3_R")!;
          let prev: Vector3 | undefined, at: Vector3 | undefined, startOfBet: Vector3 | undefined;
          let worst = 0, worstTick = 0, approach = 0, back = 0, low = Infinity;
          for (const frame of frames) {
            const drawn = m.drawAt(frame, frame.tick) as { order: string[] };
            const pose = linePoseAt(frame, "Donnie", frame.tick, 4, drawn.order.includes("answer"));
            const now = wrist.getWorldPosition(new Vector3());
            const pad = finger.getWorldPosition(new Vector3());
            if (frame === cut) {
              expect(drawn.order).toContain("reach");
              expect(drawn.order).not.toContain("line");
              startOfBet = now;
            }
            if (prev && prev.distanceTo(now) * 1000 > worst) {
              worst = prev.distanceTo(now) * 1000;
              worstTick = frame.tick;
            }
            prev = now;
            if (Math.hypot(pad.x, pad.z) < TABLE.feltRadius) low = Math.min(low, pad.y - TABLE.feltY);
            if (pose?.id === "G3.12" && drawn.order.includes("line")) {
              if (frame.tick - 1 < touch) approach++;
              if (frame.tick - 1 > taken) back++;
            }
            if (frame === last) at = pad;
          }
          console.log("MEASURED G3.12", tier, { hit: hit.tick, since, touch, taken, approach, back, low,
            worst, worstTick, gap: at!.distanceTo(p), coin: p.toArray(), pad: at!.toArray() });
          expect.soft(approach).toBeGreaterThanOrEqual(14);
          expect.soft(back).toBeGreaterThanOrEqual(14);
          expect.soft(worst, "right wrist at " + worstTick).toBeLessThanOrEqual(BAR_MM);
          expect.soft(low).toBeGreaterThanOrEqual(0);
          expect.soft(at!.distanceTo(p)).toBeLessThan(0.012);
          const saved = JSON.stringify(cut);
          m.drawAt(cut!, cut!.tick);
          expect(wrist.getWorldPosition(new Vector3()).distanceTo(startOfBet!)).toBeLessThan(0.00001);
          expect(JSON.stringify(cut)).toBe(saved);
          const before = JSON.stringify(last);
          m.drawAt(last, last.tick);
          expect(finger.getWorldPosition(new Vector3()).distanceTo(at!)).toBeLessThan(0.00001);
          expect(JSON.stringify(last)).toBe(before);
        } finally { seats.leave(); }
      }
    }
  });
});
