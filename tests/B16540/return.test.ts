import { expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import type { InputSource, Thing, Vec3 } from "../../src/core/world";
import { add, lerp3, norm, qAxis, qMul, rot, scale, sub } from "../../src/hands/math";
import { scriptedHands } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";
import { litresOf } from "../../src/scenes/table/pour";
import { handsPress } from "../../src/shop/gags";
import { readTheList } from "../../src/sound/testing/listread";

const ml = (t: Thing) => 1000 * (Number(t.data.fill) * litresOf(t.kind) + Number(t.data.neck ?? 0));
const spare = "bought.1", target = "bought.2", kind = "whiskey_bottle";

// Extend whiskey-source's two-bottle pose through Vince's return. As in
// B15689, the capture driver supplies orders, a fist and poker decisions;
// it never reports a spill, a hold, a take, a landing or a hand end.
it("Vince returns the paid pouring bottle for another grip while the other purchase stays held", async () => {
  await readTheList();
  const night = startNight({ preset: "night.later", seed: 1987, mode: "capture", autoplay: false });
  const { engine } = night, w = engine.world;
  const hands = scriptedHands(config, tablePort, engine.ctx.random, []);
  const presses: string[] = [], paid: string[] = [];
  let lead: { tick: number; to: Vec3 } | undefined;
  const source: InputSource & { gripBlend: number } = {
    name: "scripted", gripBlend: 1,
    at(tick, world) {
      const sample = hands.at(tick, world);
      sample.presses.push(...presses.splice(0));
      if (lead) {
        const k = tick - lead.tick, h = sample.hands.left, { p, q } = h.wrist;
        const u = k < 40 ? (k + 1) / 40 : k < 130 ? 1 : Math.max(0, 1 - (k - 129) / 40);
        h.wrist = { p: lerp3(p, lead.to, u),
          q: k >= 100 && k < 130 ? qMul(q, qAxis(rot(q, [0, 0, -1]), 2 * Math.PI / 3)) : q };
      }
      return sample;
    },
  };
  night.setSource(source);
  const thing = (id: string) => w.things.list.find(t => t.id === id)!;
  const log = (what: string, data: unknown) => console.log(JSON.stringify({ tick: w.tick - 1, what, data }));
  let guard = false, extra = 0, hit = -1, taken = -1, end = -1, back = -1;
  let frozen = -1, hiddenTicks = 0, previous = "";
  const tick = () => {
    engine.step(1);
    const at = w.tick - 1;
    for (const e of w.game.happenings) {
      if (e.kind === "money_spent") paid.push(e.what);
      if (["money_spent", "hand_ended", "pot_pushed", "move", "move_refused"].includes(e.kind)) log("game", e);
      if (e.kind === "hand_ended" && end < 0) end = at;
    }
    if (!guard) return;
    const a = thing(spare), b = thing(target);
    if (w.hands.right.holds !== spare || a.heldBy !== "right" || a.where !== "hand" || a.data.broken)
      throw Error("spare lost at " + at + " " + JSON.stringify([w.hands.right.holds, a.heldBy, a.where]));
    if (w.things.happened.some(e => e.id === target && e.what === "spill") && hit < 0) {
      hit = at;
      log("spill", [b.id, b.heldBy, ml(b), w.shop.temper.Vince]);
    }
    if (w.shop.taken?.length) {
      log("taken", [w.shop.taken, b.heldBy, w.shop.kept]);
      expect(w.shop.taken).toEqual([target]);
      expect(b.heldBy).toBe("left");
      expect(taken).toBe(-1);
      taken = at;
      frozen = ml(b);
    }
    if (b.where === "away" && back < 0) {
      hiddenTicks++;
      if (ml(b) !== frozen) throw Error("volume changed in custody at " + at);
    }
    const rows = (w.shop as { back?: { id: string }[] }).back;
    if (rows?.length) {
      log("back", rows);
      expect(rows.map(r => r.id)).toEqual([target]);
      expect(back).toBe(-1);
      back = at;
    }
    const state = [b.where, b.heldBy, b.asleep, !!b.data.broken].join("/");
    if (state !== previous) {
      previous = state;
      log(state, { id: b.id, p: b.p, v: b.v, ml: ml(b), neck: b.data.neck, spareML: ml(a) });
    }
    extra++;
  };
  const step = (n: number) => { for (let i = 0; i < n; i++) tick(); };
  step(30);
  for (const id of [spare, target]) {
    presses.push("shop.buy:" + kind);
    for (let i = 0; i < 2400 && !w.shop.bought.some(t => t.uid === id); i++) tick();
    expect(w.shop.bought).toContainEqual(expect.objectContaining({ uid: id, item: kind }));
    log("served", [id, thing(id).p, ml(thing(id))]);
  }
  step(60);
  expect(paid).toEqual([kind, kind]);
  hands.add([{ do: "take", hand: "right", thing: spare }]);
  step(150);
  guard = true;
  presses.push(handsPress({ kind: "fist", man: "Vince" }));
  hands.add([{ do: "take", hand: "left", thing: target }]);
  step(150);
  expect([w.shop.temper.Vince, w.hands.left.holds]).toEqual([2, target]);
  const mid = w.men.Vince.headDrawn!.p;
  lead = { tick: w.tick, to: add(mid, scale(norm(sub(w.hands.head.p, mid)), .25)) };
  for (let i = 0; i < 1050 && taken < 0; i++) tick();
  expect(hit).toBeGreaterThanOrEqual(0);
  expect(taken).toBeGreaterThan(hit);
  lead = undefined;
  step(3);
  expect(w.shop.kept).toMatchObject([{ id: target, man: "Vince", away: true }]);
  expect(w.hands.left.holds).toBeNull();
  hands.add([{ do: "drop", hand: "left" }, { do: "rest", hand: "left" }]);
  step(120);
  for (let i = 0; i < 6000 && back < 0; i++) {
    const p = w.game.pending;
    if (i % 60 === 0 && p?.actor === "You")
      presses.push("move:" + JSON.stringify(p.what === "ante" ? { do: "push_stacks", stacks: 1 } :
        p.what === "draw" ? { do: "knock" } : { do: "cards_past_line", cards: [0, 1, 2, 3, 4] }));
    tick();
  }
  expect(end).toBeGreaterThan(taken);
  expect(back).toBeGreaterThanOrEqual(end);
  expect(hiddenTicks).toBeGreaterThan(0);
  const b = thing(target);
  for (let i = 0; i < 1600; i++) {
    tick();
    if (b.data.broken || (b.asleep && b.where !== "away" && b.where !== "air")) break;
  }
  log("landing", { hit, taken, end, back, hiddenTicks, frozen, where: b.where, p: b.p, ml: ml(b), broken: !!b.data.broken, extra });
  expect(b.data.broken).not.toBe(true);
  expect(b.asleep).toBe(true);
  expect(b.where).not.toBe("away");
  expect(b.data.bought).toBe(target);
  expect(ml(b)).toBeGreaterThanOrEqual(0);
  expect(ml(b)).toBeLessThanOrEqual(frozen + 1e-7);
  hands.add([{ do: "take", hand: "left", thing: target }]);
  step(240);
  log("grips", { left: w.hands.left.holds, right: w.hands.right.holds, ml: ml(b), spareML: ml(thing(spare)), extra, paid });
  expect([b.where, b.heldBy, w.hands.left.holds, w.hands.right.holds]).toEqual(["hand", "left", target, spare]);
  expect(w.things.list.filter(t => t.id === target)).toHaveLength(1);
  expect(paid).toEqual([kind, kind]);
}, 220_000);
