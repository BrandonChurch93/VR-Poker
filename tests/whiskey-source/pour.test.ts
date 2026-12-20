import { beforeAll, expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import type { InputSource, Vec3 } from "../../src/core/world";
import { add, lerp3, norm, qAxis, qMul, rot, scale, sub } from "../../src/hands/math";
import { scriptedHands } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";
import { handsPress, usePress } from "../../src/shop/gags";
import { readTheList } from "../../src/sound/testing/listread";

beforeAll(async () => { await readTheList(); });

const stock = "whiskey_bottle";
const first = "bought.1";
const second = "bought.2";
const cases = [
  { source: stock, spare: "none", release: false, take: null },
  { source: stock, spare: "felt", release: false, take: null },
  { source: stock, spare: "right", release: false, take: null },
  { source: stock, spare: "right", release: true, take: null },
  { source: first, spare: "none", release: false, take: first },
  { source: first, spare: "none", release: true, take: null },
  { source: second, spare: "felt", release: false, take: second },
  { source: second, spare: "right", release: false, take: second },
  { source: second, spare: "right", release: true, take: null },
  { source: "press", spare: "felt", release: false, take: first },
] as const;

it.each(cases)("Vince: $source, spare $spare, release $release → $take", ({ source, spare, release, take }) => {
  const night = startNight({ preset: "night.later", seed: 1987 });
  const { engine, set } = night;
  const w = engine.world;
  const shop = set.shop.engine();
  const hands = scriptedHands(config, tablePort, engine.ctx.random, []);
  const presses: string[] = [];
  let lead: { start: number; to: Vec3 } | undefined;
  const input: InputSource & { gripBlend: number } = {
    name: "scripted", gripBlend: 1,
    at(tick, world) {
      const v = hands.at(tick, world);
      v.presses.push(...presses.splice(0));
      if (lead) {
        // Approach for 40 ticks, stay for 90, tip in the last 30, then return before dropping.
        const k = tick - lead.start;
        const u = k < 40 ? (k + 1) / 40 : k < 130 ? 1 : Math.max(0, 1 - (k - 129) / 40);
        const h = v.hands.left;
        const { p, q } = h.wrist;
        h.wrist = {
          p: lerp3(p, lead.to, u),
          q: k >= 100 && k < 130 ? qMul(q, qAxis(rot(q, [0, 0, -1]), 2 * Math.PI / 3)) : q,
        };
      }
      return v;
    },
  };
  night.setSource(input);
  const step = (n: number) => { for (let i = 0; i < n; i++) engine.step(1); };
  const where = (id: string) => w.things.list.find(t => t.id === id)?.where;
  step(30);
  const count = source === second ? 2 : source === stock && spare === "none" ? 0 : 1;
  for (let i = 1; i <= count; i++) {
    presses.push("shop.buy:whiskey_bottle");
    for (let k = 0; k < 2400 && w.shop.bought.length < i; k++) step(1);
    expect(w.shop.bought[i - 1]).toMatchObject({ uid: `bought.${i}`, item: stock });
  }
  if (!count) step(820);
  step(60);
  if (spare === "right") {
    hands.add([{ do: "take", hand: "right", thing: first }]);
    step(150);
  }
  presses.push(handsPress({ kind: "fist", man: "Vince" }));
  if (source !== "press") hands.add([{ do: "take", hand: "left", thing: source }]);
  step(150);
  expect(w.shop.temper.Vince).toBe(2);
  if (source === "press") {
    // Anonymous scripted use still resolves the loose purchase without a physical grip.
    presses.push(usePress({ item: stock, kind: "pour_on_man", man: "Vince" }));
  } else {
    expect(w.hands.left.holds).toBe(source);
    const mid = w.men.Vince.headDrawn!.p;
    lead = { start: w.tick, to: add(mid, scale(norm(sub(w.hands.head.p, mid)), 0.25)) };
  }
  let hit = -1;
  let response = -1;
  for (let k = 0; k < 1050; k++) {
    step(1);
    const tick = w.tick - 1;
    if (hit < 0 && shop.temper.temper.Vince === 3) {
      hit = tick;
      if (source !== "press") {
        expect(w.things.happened).toContainEqual(expect.objectContaining({ what: "spill", id: source }));
        expect(w.hands.left.holds).toBe(source);
      }
      expect(w.shop.marks?.Vince?.wetUntil).toBe(hit + 480);
      expect(w.hands.right.holds).toBe(spare === "right" ? first : null);
      if (spare === "felt") expect(where(first)).toBe("table");
    }
    if (release && hit >= 0 && tick === hit + 90) hands.add([{ do: "drop", hand: "left" }]);
    if (response < 0 && (shop.temper.vinceDodgingThisHand || shop.temper.vinceConfiscatedUids.length)) {
      response = tick;
      expect(w.hands.left.holds).toBe(release || source === "press" ? null : source);
      expect(w.hands.right.holds).toBe(spare === "right" ? first : null);
      expect([...shop.temper.vinceConfiscatedUids]).toEqual(take ? [take] : []);
      expect(shop.temper.vinceDodgingThisHand).toBe(!take);
    }
  }
  expect(hit).toBeGreaterThanOrEqual(0);
  expect(response).toBeGreaterThan(hit + 90);
  expect(w.sound.events.filter(e => e.id === "liquid.poured").map(e => [e.tick, e.source])).toEqual([[hit, "Vince"]]);
  expect(shop.raisedEvents.filter(e => e.event === "hands.drink.vince").map(e => e.tick)).toEqual([hit]);
  expect(shop.raisedEvents.filter(e => e.event === "temper.vince.3").map(e => e.answerTo?.tick)).toEqual(take ? [hit] : []);
  expect(w.shop.kept?.map(r => [r.id, r.away]) ?? []).toEqual(take ? [[take, true]] : []);
  if (take) expect(where(take)).toBe("away");
  if (spare === "right") expect(w.hands.right.holds).toBe(first);
  if (spare === "felt" && source !== "press") expect(where(first)).toBe("table");
  if (source === stock && !release) expect(w.hands.left.holds).toBe(stock);
}, 120_000);
