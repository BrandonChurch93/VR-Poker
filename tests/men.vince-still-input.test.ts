// B8624 real player-input witnesses for the four VINCE_STILL interactions (no presetOfGag, no SHOP_GAGS).
// Verifies thing_done from real hand input, vinceHeldStill, shop mark (where applicable), answer line,
// temper +1, and zero non-game/non-idle actions begun by Vince through the end of his answer line.
import { beforeAll, describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { HandSide, Inputs, InputSource, Quat, Vec3, World } from "../src/core/world";
import { qAxis, qConj, qMul, rot } from "../src/hands/math";
import { scriptedHands } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";
import { ACTIONS } from "../src/scenes/sal/puppet/actions";
import { vinceHeldStill } from "../src/scenes/vince/still";
import { nozzleOf } from "../src/shop/stream";
import { readTheList } from "../src/sound/testing/listread";

interface Lead {
  side: HandSide;
  from: number;
  ticks: number;
  hold: number;
  to: Vec3;
  work: boolean;
  aimVince?: boolean;
}

const aimedAtVince = (w: Readonly<World>, side: HandSide, at: Vec3): Quat | null => {
  const hand = w.hands[side];
  const thing = hand.holds === null ? undefined : w.things.list.find((t) => t.id === hand.holds);
  const head = w.men.Vince.headDrawn?.p;
  if (!thing || !head) return null;
  const pose = (w.hands as unknown as { more?: Record<HandSide, { thing?: { p: Vec3; q: Quat } }> }).more?.[side]?.thing ?? thing;
  const nozzle = nozzleOf({ kind: thing.kind, p: pose.p as Vec3, q: pose.q as Quat });
  if (nozzle === null) return null;
  const sub = (a: readonly number[], b: readonly number[]): Vec3 => [a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!];
  const unit = (a: readonly number[]): Vec3 => {
    const l = Math.hypot(a[0]!, a[1]!, a[2]!);
    return [a[0]! / l, a[1]! / l, a[2]! / l];
  };
  const inv = qConj(hand.wrist.q as Quat);
  const fromOwn = rot(inv, sub(nozzle.from, hand.wrist.p));
  const alongOwn = rot(inv, nozzle.along);
  let q = [...hand.wrist.q] as Quat;
  for (let i = 0; i < 12; i++) {
    const o = rot(q, fromOwn);
    const a = rot(q, alongOwn);
    const b = unit(sub(head, [at[0] + o[0], at[1] + o[1], at[2] + o[2]]));
    const c = Math.min(1, Math.max(-1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]));
    if (c > 1 - 1e-12) break;
    let axis: Vec3 = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    if (Math.hypot(axis[0], axis[1], axis[2]) < 1e-9) axis = Math.abs(a[1]) < 0.9 ? [a[2], 0, -a[0]] : [0, -a[2], a[1]];
    q = qMul(qAxis(unit(axis), Math.acos(c)), q);
  }
  return q;
};

const standOffVince = (w: World, dist = 0.4): Vec3 => {
  const mid = w.men.Vince.headDrawn!.p;
  const head = w.hands.head.p;
  const d = Math.hypot(head[0] - mid[0], head[1] - mid[1], head[2] - mid[2]);
  return [mid[0] + ((head[0] - mid[0]) * dist) / d, mid[1] + ((head[1] - mid[1]) * dist) / d, mid[2] + ((head[2] - mid[2]) * dist) / d];
};

const nightWithHands = (buyPress: string | null) => {
  const night = startNight({ preset: "night.later", seed: 1987 });
  const world = night.engine.world;
  const hands = scriptedHands(config, tablePort, night.engine.ctx.random, []);
  let n = 0;
  let lead: Lead | null = null;
  const source = {
    name: "scripted",
    gripBlend: 1,
    at(tick: number, w_: Readonly<World>): Inputs {
      const inputs = (hands as unknown as { at(tick: number, w: Readonly<World>): Inputs }).at(tick, w_);
      if (buyPress !== null && n === 30) inputs.presses.push(buyPress);
      if (lead && n >= lead.from && n < lead.from + 2 * lead.ticks + lead.hold) {
        const k = n - lead.from;
        const u = k < lead.ticks ? (k + 1) / lead.ticks : k < lead.ticks + lead.hold ? 1 : 1 - (k - lead.ticks - lead.hold + 1) / lead.ticks;
        const hand = inputs.hands[lead.side];
        const base = hand.wrist.p;
        const p: Vec3 = [base[0] + (lead.to[0] - base[0]) * u, base[1] + (lead.to[1] - base[1]) * u, base[2] + (lead.to[2] - base[2]) * u];
        let q = hand.wrist.q;
        let pinch = hand.pinch;
        let turnedOver = false;
        if (lead.work && k >= lead.ticks && k < lead.ticks + lead.hold) {
          const h = (k - lead.ticks) / lead.hold;
          if (h < 2 / 3) pinch = Math.floor(h * 6) % 2 === 1 ? 1 : 0;
          else {
            turnedOver = true;
            q = qMul(q, qAxis(rot(q, [0, 0, -1]), (2 * Math.PI) / 3));
          }
        }
        if (lead.aimVince && u >= 0.5 && !turnedOver) {
          q = aimedAtVince(w_, lead.side, lead.to) ?? q;
        }
        inputs.hands[lead.side] = { ...hand, wrist: { p, q }, pinch };
      }
      n += 1;
      return inputs;
    },
  } as unknown as InputSource;
  night.setSource(source);
  const setLead = (l: Omit<Lead, "from">) => {
    lead = { ...l, from: n };
  };
  return { night, world, hands, setLead };
};

interface StillAudit {
  eventTick: number;
  heldStillAtEvent: boolean;
  lineFrom: number;
  lineTo: number;
  markActive: boolean;
  temperAfter: number;
  began: string[];
}

const watchStillness = (
  night: ReturnType<typeof startNight>,
  world: World,
  event: string,
  lineId: string,
  mark: "sootUntil" | "frostUntil" | "wetUntil" | null,
  maxTicks = 2400,
): StillAudit => {
  let eventTick = -1;
  let heldStillAtEvent = false;
  let lineFrom = -1;
  let lineTo = -1;
  let markActive = false;
  const began: string[] = [];
  let was = "";
  for (let i = 0; i < maxTicks; i++) {
    night.engine.step(1);
    const s = world.men.Vince;
    if (eventTick < 0) {
      if ((world.game.happenings ?? []).some((e) => e.kind === "thing_done" && (e as { name?: string }).name === event)) {
        eventTick = world.tick;
        heldStillAtEvent = vinceHeldStill(world, world.tick);
        was = `${s.action}@${s.actionSince}`;
      }
      continue;
    }
    const said = world.talk.speaking.find((l) => l.lineId === lineId && l.speaker === "Vince");
    if (said) {
      if (lineFrom < 0) lineFrom = world.tick;
      lineTo = said.endTick;
    }
    if (mark !== null) {
      const until = world.shop.marks.Vince[mark];
      if (typeof until === "number" && until > world.tick) markActive = true;
    }
    const now = `${s.action}@${s.actionSince}`;
    if (now !== was) {
      began.push(s.action);
      was = now;
    }
    if (lineFrom >= 0 && world.tick >= lineTo) break;
  }
  return { eventTick, heldStillAtEvent, lineFrom, lineTo, markActive, temperAfter: world.shop.temper.Vince, began };
};

const waitBought = (night: ReturnType<typeof startNight>, world: World): string => {
  const before = new Set(world.things.list.map((t) => t.id));
  for (let i = 0; i < 2400; i++) {
    night.engine.step(1);
    const t = world.things.list.find((x) => !before.has(x.id) && x.id.startsWith("bought"));
    if (t && t.asleep) return t.id;
  }
  throw new Error("bought item was not served in 2400 ticks");
};

describe("B8624 real player-input witnesses for the four VINCE_STILL interactions", () => {
  beforeAll(async () => {
    await readTheList();
  }, 90_000);

  it("1. hands.slap.vince: fast open bare hand across Vince cheek holds him still through H1.02", () => {
    const { night, world, setLead } = nightWithHands(null);
    night.engine.step(60);
    const h = world.men.Vince.headDrawn!;
    const face = rot(h.q, [0, 0, 1]);
    const cheek: Vec3 = [h.p[0] + face[0] * 0.02, h.p[1] - 0.04 + face[1] * 0.02, h.p[2] + face[2] * 0.02];
    setLead({ side: "right", ticks: 8, hold: 2, to: cheek, work: false });

    const r = watchStillness(night, world, "hands.slap.vince", "H1.02", null);
    expect(r.eventTick).toBeGreaterThan(0);
    expect(r.heldStillAtEvent).toBe(true);
    expect(r.lineFrom).toBeGreaterThan(r.eventTick);
    expect(r.temperAfter).toBeGreaterThanOrEqual(1);
    for (const a of r.began) expect(ACTIONS[a]?.kind === "game" || a === "idle", `began ${a}`).toBe(true);
    console.log(`MEASURED real-input hands.slap.vince: event=${r.eventTick} heldStill=${r.heldStillAtEvent} H1.02=${r.lineFrom}..${r.lineTo} temper=${r.temperAfter} began=${r.began.join(",") || "none"}`);
  });

  it("2. hands.drink.vince: real poured whiskey_bottle at Vince holds him still with wetUntil through H1.11", () => {
    const { night, world, hands, setLead } = nightWithHands("shop.buy:whiskey_bottle");
    const id = waitBought(night, world);
    night.engine.step(60);
    hands.add([{ do: "take", hand: "left", thing: id }]);
    night.engine.step(150);
    setLead({ side: "left", ticks: 40, hold: 90, to: standOffVince(world, 0.25), work: true });

    const r = watchStillness(night, world, "hands.drink.vince", "H1.11", "wetUntil");
    expect(r.eventTick).toBeGreaterThan(0);
    expect(r.heldStillAtEvent).toBe(true);
    expect(r.markActive).toBe(true);
    expect(r.lineFrom).toBeGreaterThan(r.eventTick);
    expect(r.temperAfter).toBeGreaterThanOrEqual(1);
    for (const a of r.began) expect(ACTIONS[a]?.kind === "game" || a === "idle", `began ${a}`).toBe(true);
    console.log(`MEASURED real-input hands.drink.vince: event=${r.eventTick} heldStill=${r.heldStillAtEvent} wet=${r.markActive} H1.11=${r.lineFrom}..${r.lineTo} temper=${r.temperAfter} began=${r.began.join(",") || "none"}`);
  });

  it("3. use.extinguisher.blast.vince: real aimed extinguisher blast holds Vince still with frostUntil through G4.23", () => {
    const { night, world, hands, setLead } = nightWithHands("shop.buy:extinguisher");
    const id = waitBought(night, world);
    night.engine.step(60);
    hands.add([{ do: "take", hand: "left", thing: id }]);
    night.engine.step(150);
    setLead({ side: "left", ticks: 40, hold: 90, to: standOffVince(world, 0.4), work: true, aimVince: true });

    const r = watchStillness(night, world, "use.extinguisher.blast.vince", "G4.23", "frostUntil");
    expect(r.eventTick).toBeGreaterThan(0);
    expect(r.heldStillAtEvent).toBe(true);
    expect(r.markActive).toBe(true);
    expect(r.lineFrom).toBeGreaterThan(r.eventTick);
    expect(r.temperAfter).toBeGreaterThanOrEqual(1);
    for (const a of r.began) expect(ACTIONS[a]?.kind === "game" || a === "idle", `began ${a}`).toBe(true);
    console.log(`MEASURED real-input use.extinguisher.blast.vince: event=${r.eventTick} heldStill=${r.heldStillAtEvent} frost=${r.markActive} G4.23=${r.lineFrom}..${r.lineTo} temper=${r.temperAfter} began=${r.began.join(",") || "none"}`);
  });

  it("4. use.hairspray.fire.vince: real lit lighter + aimed hairspray fireball holds Vince still with sootUntil through G4.09", () => {
    const { night, world, hands, setLead } = nightWithHands("shop.buy:hairspray");
    const id = waitBought(night, world);
    night.engine.step(60);
    hands.add([{ do: "take", hand: "left", thing: "lighter" }]);
    night.engine.step(150);
    hands.add([{ do: "take", hand: "right", thing: id }]);
    night.engine.step(150);
    // Flick lighter in left hand
    setLead({ side: "left", ticks: 2, hold: 60, to: [...world.hands.left.wrist.p] as Vec3, work: true });
    night.engine.step(80);
    expect(world.shop.lighterLit, "lighter must be lit").toBe(true);
    // Bring hairspray in right hand to lighter flame and spray aimed toward Vince
    const flame = world.things.list.find((t) => t.id === "lighter")!.p;
    const from = world.things.list.find((t) => t.id === id)!.p;
    const wrist = world.hands.right.wrist.p;
    const to: Vec3 = [wrist[0] + flame[0] - from[0], wrist[1] + flame[1] - from[1] + 0.05, wrist[2] + flame[2] - from[2]];
    setLead({ side: "right", ticks: 40, hold: 90, to, work: true, aimVince: true });

    const r = watchStillness(night, world, "use.hairspray.fire.vince", "G4.09", "sootUntil");
    expect(r.eventTick).toBeGreaterThan(0);
    expect(r.heldStillAtEvent).toBe(true);
    expect(r.markActive).toBe(true);
    expect(r.lineFrom).toBeGreaterThan(r.eventTick);
    expect(r.temperAfter).toBeGreaterThanOrEqual(1);
    for (const a of r.began) expect(ACTIONS[a]?.kind === "game" || a === "idle", `began ${a}`).toBe(true);
    console.log(`MEASURED real-input use.hairspray.fire.vince: event=${r.eventTick} heldStill=${r.heldStillAtEvent} soot=${r.markActive} G4.09=${r.lineFrom}..${r.lineTo} temper=${r.temperAfter} began=${r.began.join(",") || "none"}`);
  });
});
