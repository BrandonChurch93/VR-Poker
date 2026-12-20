// B14834 input recipe, at the two edges of the existing event debounce.
// Scripted wrist input follows tests/whiskey-source/pour.test.ts. No use presses,
// prior temper acts, bottle edits, or writes to the world. Check events, not lines.
import { beforeAll, expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import type { InputSource, Vec3 } from "../../src/core/world";
import { add, lerp3, norm, qAxis, qMul, rot, scale, sub } from "../../src/hands/math";
import { scriptedHands } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";
import { POUR } from "../../src/scenes/table/pour";
import { tiltOf } from "../../src/scenes/table/glass";
import { manAt } from "../../src/shop/hears";
import { readTheList } from "../../src/sound/testing/listread";

beforeAll(async () => { await readTheList(); }, 60_000);

const spacing = Math.round(config.clock.tickHz * config.talk.betweenCausesSeconds);
const bottle = "whiskey_bottle";
const cases = [
  { name: "one tick short", duration: 12, restart: spacing - 1, expected: 1 },
  { name: "exactly at spacing", duration: 12, restart: spacing, expected: 2 },
];

it.each(cases)("Vince, one grip: $name", ({ name, duration, restart, expected }) => {
  const night = startNight({ preset: "night.later", seed: 1987 });
  const { engine } = night, w = engine.world, shop = night.set.shop.engine();
  const hands = scriptedHands(config, tablePort, engine.ctx.random, []);
  let lead: { start: number; to: Vec3 } | undefined;
  const input: InputSource & { gripBlend: number } = {
    name: "scripted", gripBlend: 1,
    at(tick, world) {
      const v = hands.at(tick, world);
      if (lead) {
        const k = tick - lead.start;
        const tip = (k >= 100 && k < 100 + duration) ||
          (restart > 0 && k >= 100 + restart && k < 100 + restart + duration);
        const h = v.hands.left, { p, q } = h.wrist;
        h.wrist = {
          p: lerp3(p, lead.to, Math.min(1, (k + 1) / 40)),
          q: tip ? qMul(q, qAxis(rot(q, [0, 0, -1]), 2 * Math.PI / 3)) : q,
        };
      }
      return v;
    },
  };
  night.setSource(input);
  const step = (n: number) => { for (let i = 0; i < n; i++) engine.step(1); };
  step(910);
  hands.add([{ do: "take", hand: "left", thing: bottle }]);
  step(150);
  const item = w.things.list.find(t => t.id === bottle)!;
  const grip = w.hands.more?.left?.grabbedAt;
  expect(grip).toBeGreaterThanOrEqual(0);
  const mid = w.men.Vince.headDrawn!.p;
  lead = { start: w.tick, to: add(mid, scale(norm(sub(w.hands.head.p, mid)), 0.25)) };
  const spills: { tick: number; share: number; target: string | null }[] = [];
  const flows: { start: number; end: number }[] = [];
  const upright: number[] = [];
  const changes: { tick: number; temper: number; wet: number | null }[] = [];
  for (let k = 0; k < 100 + restart + duration + 40; k++) {
    step(1);
    const tick = w.tick - 1, left = w.hands.more?.left;
    expect([w.hands.left.holds, item.heldBy, left?.grabbedAt]).toEqual([bottle, "left", grip]);
    const target = manAt(w, left?.thing?.p ?? item.p);
    for (const row of w.things.happened) {
      if (row.what === "spill" && row.id === bottle) spills.push({ tick, share: row.speed, target });
    }
    // Spill rows record displaced fill. Actual outflow from the neck is
    // recorded separately by stepPours, including ticks without a new spill.
    if (item.data.pourTick === tick) {
      const last = flows.at(-1);
      if (last && last.end + 1 === tick) last.end = tick;
      else flows.push({ start: tick, end: tick });
    } else if (tiltOf(item) < 0.05 && !item.data.neck) upright.push(tick);
    const temper = shop.temper.temper.Vince, wet = w.shop.marks?.Vince?.wetUntil ?? null;
    const prev = changes.at(-1);
    if (!prev || prev.temper !== temper || prev.wet !== wet) changes.push({ tick, temper, wet });
  }
  const events = shop.raisedEvents.filter(e => e.event === "hands.drink.vince").map(e => e.tick);
  const sounds = w.sound.events.filter(e => e.id === "liquid.poured").map(e => [e.tick, e.source]);
  const dry = flows.length === 2 ? upright.filter(t => t > flows[0]!.end && t < flows[1]!.start).length : 0;
  console.log("POUR", JSON.stringify({ name, spacing, grip, spills, flows, dry, events, sounds, changes }));
  expect(flows).toHaveLength(restart ? 2 : 1);
  expect(spills.map(s => s.target)).toEqual(spills.map(() => "Vince"));
  for (const f of flows) {
    expect(f.end).toBeGreaterThan(f.start);
    expect(spills.some(s => s.tick === f.start && s.share > 0)).toBe(true);
  }
  expect(flows).toEqual([
    { start: 1160, end: 1160 + duration - 1 },
    { start: 1160 + restart, end: 1160 + restart + duration - 1 },
  ]);
  expect(dry).toBe(restart - duration);
  expect(dry).toBeGreaterThanOrEqual(Math.round(POUR.gapSeconds * config.clock.tickHz));
  expect(events).toEqual(flows.slice(0, expected).map(f => f.start));
  expect(changes.slice(1).map(c => c.tick)).toEqual(events);
  expect(sounds).toEqual(events.map(t => [t, "Vince"]));
}, 120_000);
