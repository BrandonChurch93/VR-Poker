import { beforeAll, describe, expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { stillInputs, type SpokenLine } from "../../src/core/world";
import { lookFromNow } from "../../src/faces";
import type { ManName } from "../../src/game/events";
import { handsPress } from "../../src/shop/gags";
import { readTheList } from "../../src/sound/testing/listread";

const T = 1400, prior = 480;
const step = config.clock.tickHz / config.clock.puppetStepHz;
const men = ["Sal", "Vince", "Donnie"] as const;
const hold = { Sal: 48, Vince: 60, Donnie: 36 };
type Touch = "slap" | "pat" | "hair_ruffle" | "fist" | "throw_other";
beforeAll(async () => { await readTheList(); }, 90_000);

// B14082: live night, no autoplay. Named hand incidents, not a claim about
// tracking. No writes to the clock, temper, men, game or talk.
function play(man: ManName, kind: Touch, first?: Touch, interrupt?: "ante" | "slap" | "leave") {
  const night = startNight({ mode: "live", preset: "night.later", seed: 1, byHands: true, autoplay: false });
  const w = night.engine.world, s = w.men[man], shop = night.set.shop.engine();
  const frames: {
    tick: number; to: string | null; since: number; eyes: number[]; head: number[];
    action: string; began: number; gesture?: string | null; temper: number;
    receipt?: { tick: number; event: string }; over?: boolean;
  }[] = [];
  const lines = new Map<number, SpokenLine>();
  let at = -1;
  night.setSource({ name: "scripted", at(tick) {
    const input = stillInputs(tick, config);
    const touch = tick === prior ? first : tick === T ? kind : tick === at && interrupt === "slap" ? "slap" : null;
    if (touch) input.presses.push(handsPress({ man, kind: touch }));
    if (tick === at && interrupt === "ante") input.presses.push('move:{"do":"push_stacks","stacks":1}');
    if (tick === at && interrupt === "leave") input.presses.push('move:{"do":"leave"}');
    return input;
  } });
  while (w.tick < T + 720) {
    const t = w.tick;
    night.engine.step(1);
    if (t < T) continue;
    for (const l of w.talk.speaking) if (l.speaker === man && l.startTick >= T) {
      lines.set(l.startTick, l);
      if (at < 0 && l.setOffTick === T) at = l.endTick + 8;
    }
    if (w.tick % step === 0) {
      const aim = lookFromNow(w, man, w.tick, config);
      frames.push({ tick: w.tick, to: s.lookAt, since: s.lookSince, eyes: [...aim.eyes], head: [...aim.head],
        action: s.action, began: s.actionSince, gesture: s.gesture?.done ? null : s.gesture?.id,
        temper: s.temper, receipt: w.shop.ownWarning?.[man], over: w.game.view?.nightOver });
    }
  }
  const own = [...lines.values()].find(l => l.setOffTick === T);
  const events = shop.raisedEvents.filter(e => e.tick >= T).map(e => e.event);
  const speech = [...lines.values()].map(l => [l.lineId, l.setOffTick, l.startTick, l.endTick, l.momentId]);
  const turns = frames.filter((p, i) => !i || p.to !== frames[i-1].to || p.action !== frames[i-1].action || p.gesture !== frames[i-1].gesture)
    .map(p => [p.tick, p.to, p.action, p.gesture]);
  console.log(JSON.stringify({ man, kind, first, interrupt, at, events, speech, turns }));
  return { frames, own, events, speech, at };
}

describe("001 §5.6: warn in the act, not in another line", () => {
  for (const man of men) for (const kind of ["slap", "pat"] as const) {
    it(man + " " + kind + ": the same first line on steps one and two; his eyes wait after it only on two", () => {
      const plain = play(man, kind), warning = play(man, kind, "throw_other");
      expect(plain.frames[0].temper).toBe(1);
      expect(warning.frames[0].temper).toBe(2);
      expect(plain.frames[0].receipt).toBeUndefined();
      expect(warning.frames[0].receipt).toEqual({ tick: T, event: warning.events[0] });
      expect(warning.own!.startTick).toBeGreaterThan(T);
      expect(warning.own?.lineId).toMatch(/^H1\./);
      expect(warning.speech).toEqual(plain.speech);
      expect(warning.events).toEqual(["hands." + kind + "." + man.toLowerCase()]);
      const end = warning.own!.endTick;
      const tail = warning.frames.filter(f => f.tick >= end && f.tick < end + hold[man]);
      console.log("held", man, kind, JSON.stringify([tail[0], tail.at(-1)]));
      expect(tail.length).toBe(hold[man] / step);
      expect(tail.every(f => f.to === "You" && f.since === tail[0].since)).toBe(true);
      expect(tail[0].since).toBeLessThan(end);
      expect(plain.frames.some(f => f.tick >= end && f.tick < end + hold[man] && f.to !== "You")).toBe(true);
      expect(warning.frames.find(f => f.tick >= end + hold[man])?.to).not.toBe("You");
      for (const p of tail) for (const aim of [p.head, p.eyes]) {
        expect(aim[0]).toBeCloseTo(0, 5);
        expect(aim[1]).toBeCloseTo(config.seat.eyeHeightM, 5);
        expect(aim[2]).toBeCloseTo(config.seat.tableDiameterM / 2 + .3, 5);
      }
      const moves = (p: typeof tail[number]) => [p.action, p.began, p.gesture];
      expect(warning.frames.map(moves)).toEqual(plain.frames.map(moves));
      if (man !== "Sal") {
        // Same pick and original clock after the held glance, not a new roll.
        const after = (row: typeof warning) => row.frames.filter(p => p.tick >= end + hold[man]).map(p => p.to);
        expect(after(warning)).toEqual(after(plain));
      }
    });
  }
  for (const man of men) it(man + ": a first fist reaches warning directly", () => {
    const row = play(man, "fist");
    expect(row.frames[0].temper).toBe(2);
    expect(row.frames[0].receipt?.tick).toBe(T);
    expect(row.events).toEqual(["hands.fist." + man.toLowerCase()]);
    expect(row.own?.lineId).toBe({ Sal: "H1.04", Vince: "H1.05", Donnie: "H1.06" }[man]);
    const voice = row.frames.filter(p => p.tick > row.own!.startTick && p.tick < row.own!.endTick);
    if (man === "Donnie") {
      expect(new Set(voice.map(p => p.to))).toEqual(new Set(["Sal", "You", "Vince"]));
      expect(row.frames.find(p => p.tick >= row.own!.endTick)?.to).not.toBe("You");
    }
    else expect(voice.some(p => p.to === "You")).toBe(true);
  });
  it("Vince watches his cards through H1.14; stays with your hand at the opening of H1.08", () => {
    const hair = play("Vince", "hair_ruffle", "pat");
    expect(hair.own?.lineId).toBe("H1.14");
    expect(hair.frames.filter(p => p.tick > hair.own!.startTick && p.tick < hair.own!.endTick).every(p => p.to === "cards")).toBe(true);
    const pat = play("Vince", "pat", "slap");
    expect(pat.frames[0].to).toBe("your-hand");
    expect(pat.frames.some(p => p.to === "You" && p.tick < pat.own!.endTick)).toBe(true);
  });
  it("a used-up line gets the existing H2 warning instead", () => {
    const row = play("Sal", "slap", "slap");
    expect(row.events).toContain("temper.sal.2");
    expect(row.frames.every(p => !p.receipt)).toBe(true);
    expect(row.speech.some(l => l[0] === "H2.01")).toBe(true);
  });
  it("the receipt never holds up the next game action or restarts after step three", () => {
    const deal = play("Sal", "slap", "pat", "ante");
    for (const action of ["shuffle", "deal"])
      expect(deal.frames.some(p => p.action === action && p.to === "deck")).toBe(true);
    const hit = play("Donnie", "slap", "pat", "slap");
    expect(hit.frames.some(p => p.temper === 3)).toBe(true);
    expect(hit.frames.filter(p => p.temper === 3).every(p => !p.receipt)).toBe(true);
    expect(hit.events.filter(e => e === "temper.donnie.3")).toHaveLength(1);
    const leave = play("Vince", "pat", "slap", "leave");
    expect(leave.frames.some(p => p.over && p.tick < leave.at + hold.Vince)).toBe(true);
    expect(leave.frames.filter(p => p.over).every(p => !p.receipt)).toBe(true);
  });
  it("seeded replay is identical", () => {
    const take = () => play("Vince", "pat", "throw_other");
    expect(take()).toEqual(take());
  });
});
