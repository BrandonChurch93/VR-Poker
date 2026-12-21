// Only the shop scheduling question. One ordinary deal, no object, hit or
// purchase. The oracle uses actual card arrivals AFTER collecting the run.
import { expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { stillInputs, type Vec3, type World } from "../../src/core/world";
import { pokerKeys } from "../../src/hands/shortcuts";
import { gestureFree, handFree } from "../../src/scenes/men/gesture";
import { CATCH } from "../../src/shop/stuck";
import { vinceDartReserved } from "../../src/shop/system";
import { readTheList } from "../../src/sound/testing/listread";
import { seatMen } from "../men.reach.helpers";

const hz = config.clock.tickHz, stride = hz / config.clock.puppetStepHz;
const span = Math.max(1, Math.round(CATCH.holdSeconds * hz));
function observe(w: Readonly<World>, t: number) {
  const v = w.men.Vince, T = t + 1;
  const airborne = w.things.list.filter(c => c.kind === "card" && c.where === "air");
  return {
    t, T, through: T + span, reserved: vinceDartReserved(w, T, hz),
    stage: w.game.view?.stage, action: v.action, busy: v.busyUntil,
    start: w.game.happenings.some(h => h.kind === "deal_started"),
    done: w.game.happenings.some(h => h.kind === "deal_done" && h.seatsDealt.includes("Vince")),
    inbox: v.inbox.some(r => r.when === "cards" && r.must), wait: v.awaits[0]?.since,
    pending: !!w.things.waitingDeal?.hands.Vince,
    own: airborne.filter(c => c.owner === "Vince").map(c => c.id),
    other: airborne.filter(c => c.owner !== "Vince").length,
    cards: v.cards, left: handFree(v, "L"), right: handFree(v, "R"), free: gestureFree(v, T),
  };
}
type Row = ReturnType<typeof observe>;

it("reserves Vince's complete wait for the initial cards, not a stage or the cards in L", async () => {
  await readTheList();
  const seated = await seatMen("rough");
  try {
    const n = startNight({ preset: "night.later", seed: 1987, mode: "live", byHands: true, autoplay: false });
    const e = n.engine, shop = n.set.shop, keys = pokerKeys();
    const rows: Row[] = [], presses: number[] = [];
    const cards: {id:string; slot?:number; dealt:number; leave?:number; rest?:number; landed?:number;
      first?:Vec3; displacement:number}[] = [];
    let offered = false, sawLook = false, freeRun = 0;
    n.setSource({ name: "keys", at(t, w) {
      const input = stillInputs(t, config);
      if (!presses.length && w.game.pending?.actor === "You" && w.game.pending.what === "ante") {
        // One tick after the prompt, rather than immediately as in B15584.
        const a = offered && keys.press(w, "a");
        if (a) { presses.push(t); input.presses.push(a); }
        offered = true;
      }
      return input;
    }});
    const original = shop.step;
    shop.step = function(w, inputs, t, ctx) {
      if (w.tick !== t || w.things.list.some(c => c.kind === "dart")) throw Error("Invalid shop sample");
      const r = observe(w, t);
      rows.push(r);
      for (const h of w.things.happened) {
        if (h.what === "dealt" && h.seat === "Vince" && !h.draw)
          cards.push({id:h.id, slot:h.slot, dealt:t, leave:h.leaveTick, rest:h.restTick, displacement:0});
        const card = cards.find(c => c.id === h.id);
        if (card && h.what === "landed" && card.landed == null) card.landed = t;
      }
      for (const c of cards) if (r.own.includes(c.id) && c.landed == null) {
        const p = w.things.list.find(b => b.id === c.id)!.p;
        c.first ??= [...p];
        const [x,y,z] = c.first;
        c.displacement = Math.max(c.displacement, Math.hypot(p[0]-x,p[1]-y,p[2]-z));
      }
      sawLook ||= r.action === "look at his cards";
      freeRun = sawLook && r.free && r.right && !r.left && r.cards === "held" ? freeRun + 1 : 0;
      return original.call(this,w,inputs,t,ctx);
    };
    try {
      while (e.world.tick < 120*hz && !e.world.game.over && freeRun <= span) e.step(1);
    } finally { shop.step = original; }

    const start = rows.find(r => r.start), done = rows.find(r => r.done);
    const rest = Math.max(...cards.map(c => c.landed ?? -1));
    const moving = rows.find(r => r.own.length && r.other);
    const early = rows.filter(r => done && r.t >= done.t && r.through < rest);
    const boundary = rows.find(r => r.through === rest);
    const samples = rows.filter(r => r.T % stride === 0 && done && r.T >= done.T && r.T < rest);
    const look = rows.find(r => r.action === "look at his cards");
    const leftOnly = rows.slice(-freeRun);
    // An earlier ante push can itself reserve R, independently of this deal.
    const falsePositives = rows.filter(r => r.reserved && !early.includes(r) &&
      (r.free || (start && r.t >= start.t)));
    const misses = early.filter(r => !r.reserved);
    console.log("B15596", JSON.stringify({seed:e.world.seed, presses, hz, stride, span, cards, start, done,
      pending:rows.find(r => r.pending), wait:rows.find(r => r.wait != null), moving,
      last:early.at(-1), boundary, look, leftOnly:leftOnly[0], end:rows.at(-1), freeRun,
      samples:samples.length, freeSamples:samples.filter(r => r.free).map(r => r.T),
      expected:early.length, misses:misses.length, firstMiss:misses[0], falsePositives:falsePositives.length}));
    expect(presses).toHaveLength(1);
    expect(e.world.shop.bought).toEqual([]);
    expect(shop.heardByHands().filter(h => h.by === "throw")).toEqual([]);
    expect(start?.t).toBeLessThan(done!.t);
    expect(done!.inbox || done!.wait != null).toBe(true);
    expect(cards).toHaveLength(5);
    expect(new Set(cards.map(c => c.id)).size).toBe(5);
    for (const c of cards) {
      expect(c.dealt).toBeGreaterThan(done!.t);
      expect(c.displacement).toBeGreaterThan(0);
      expect(c.landed).toBeGreaterThan(c.leave!);
      expect(c.landed).toBe(c.rest);
    }
    expect(moving).toBeDefined();
    expect(early.includes(moving!)).toBe(true);
    expect(samples.length).toBeGreaterThan(span / stride);
    expect(samples.every(r => !r.free)).toBe(true);
    expect(early.at(-1)?.through).toBe(rest - 1);
    expect(boundary?.wait).toBeDefined();
    expect(boundary?.free).toBe(false); // A short wait is not proof of a free hand.
    expect(look!.T).toBeGreaterThan(rest);
    expect(freeRun).toBeGreaterThan(span);
    expect(rows.filter(r => r.t < done!.t && r.free && r.right).length).toBeGreaterThan(span);
    expect(falsePositives).toEqual([]);
    expect(misses[0], "first unprotected whole card reservation").toBeUndefined();
  } finally { seated.leave(); }
}, 80_000);
