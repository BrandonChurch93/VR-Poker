// THE BOUGHT BALL AT DONNIE, PLAYED BY THE PLAYER'S OWN HAND: ONE ANSWER (the lead's B9391, B9405, B9414, Dec 16, 2026).
//
// kit/13-SHOP.md, section 5: the ball "bounces off floor, felt, wall and men. A man it reaches may catch it and
// throw it back"; line 112: "Hitting never changes the cards or the bets. The man flinches at once."
// kit/addenda/001-shop-lines.md: "otherwise it bounces off the man (use.ball.hit.<man>)"; "what does not count: ...
// a caught ball". script/shop_events.json: use.ball.hit.donnie temper 1, no moment.
//
// The ruling (B9414): a bounce gets the flinch; a catch may carry the startle of the body, with no second line, no
// step of his temper and no sound of a hit. Nothing here presses "shop.use:": the ball is bought, served, taken in
// the left hand and thrown, and what is read is the table's own row, the men's startledAt, the shop's events, the
// sounds, his lines, his temper, and the game's happenings beside the same night with no throw.
// Ticks are the game's own steps; the ticks printed are measures.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { Inputs, InputSource, World } from "../src/core/world";
import { faceActsAt } from "../src/faces/acts";
import { scriptedHands } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";

const MAN = "Donnie" as const;
/** The ticks read after the throw is asked: the flight, the answer, the ball's way back and its rest. */
const READ = 600;

const temperOf = (w: World): number | undefined => (w.shop.temper as Record<string, number> | undefined)?.[MAN];
/** A happening of the game's with its ticks left out: what the cards and the money did, not when. */
const bare = (h: unknown): string => JSON.stringify(h, (k, v) => (/tick|Tick|^at$|since|until/i.test(k) ? undefined : v));

/** The night, the ball bought on the 30th tick and served; `wait` ticks on it is thrown at him (or, with `toss` false, left lying). */
const night = (wait: number, toss: boolean) => {
  const n = startNight({ preset: "night.later", seed: 1987 });
  const world = n.engine.world as World;
  const hands = scriptedHands(config, tablePort, n.engine.ctx.random, []);
  let asked = 0;
  n.setSource({
    name: "scripted",
    gripBlend: 1,
    at(tick: number, w: Readonly<World>): Inputs {
      const inputs = (hands as unknown as { at(tick: number, w: Readonly<World>): Inputs }).at(tick, w);
      if (asked === 30) inputs.presses.push("shop.buy:ball");
      asked++;
      return inputs;
    },
  } as unknown as InputSource);
  const before = new Set(world.things.list.map((t) => t.id));
  let id: string | null = null;
  for (let i = 0; i < 2400 && id === null; i++) {
    n.engine.step(1);
    const t = world.things.list.find((x) => !before.has(x.id) && x.kind === "ball");
    if (t && t.asleep) id = t.id;
  }
  expect(id, "the ball was not served in 2,400 ticks").not.toBeNull();
  n.engine.step(wait);
  const eyes = tablePort.layout(world).menEyes[MAN];
  if (toss) hands.add([{ do: "take", hand: "left", thing: id! }, { do: "toss", hand: "left", toward: [eyes[0], eyes[2]] }, { do: "rest", hand: "left" }]);
  const eventsBefore = n.set.shop.dispatchedEvents().length;
  const temperBefore = temperOf(world);
  const hits: { tick: number; action: string }[] = [];
  const sounds: string[] = [];
  const lines: string[] = [];
  const startled: number[] = [];
  const gasp: number[] = [];
  const happenings: string[] = [];
  const tempers: (number | undefined)[] = [];
  let heard = world.sound.events.length;
  let was = world.men[MAN].startledAt;
  for (let i = 0; i < READ; i++) {
    n.engine.step(1);
    // Every tick written down here is the step's own: world.tick after the step, less one.
    const now = world.tick - 1;
    for (const r of world.things.happened) if (r.id === id && r.what === "hit" && r.on === MAN) hits.push({ tick: now, action: world.men[MAN].action });
    for (; heard < world.sound.events.length; heard++) {
      const e = world.sound.events[heard] as unknown as { id: string };
      if (e.id.startsWith("catch.") || e.id === "hit.body" || e.id === "ball.head") sounds.push(`${e.id}@${now}`);
    }
    for (const l of world.talk.started) if (l.speaker === MAN && l.what === "line") lines.push(`${l.momentId} ${l.lineId}@${now}`);
    if (world.men[MAN].startledAt !== was) { was = world.men[MAN].startledAt; if (typeof was === "number") startled.push(was); }
    if (faceActsAt(world, MAN, world.tick, config).some((a) => (a as unknown as { id: string }).id === "F1.42")) gasp.push(now);
    for (const h of world.game.happenings) if (h.kind !== "line_said" && h.kind !== "thing_done") happenings.push(bare(h));
    tempers.push(temperOf(world));
  }
  const events = n.set.shop.dispatchedEvents().slice(eventsBefore).filter((e) => e.event.startsWith("use.") || e.event.startsWith("hands.")).map((e) => e.event);
  const v = world.game.view!;
  const money = v.order.map((s) => `${s} ${v.seats[s].stacks}`).join(", ") + `, pot ${v.potStacks}`;
  return { hits, sounds, lines, startled, gasp, happenings, events, money, temperBefore, temperAfter: temperOf(world), tempers };
};

describe("shop.ballplayed: the bought ball thrown at Donnie by the player's own hand is answered once", () => {
  for (const row of [
    { name: "a bounce (the throw 1,000 ticks after the ball lies: he is in a sip, no hand of his free)", wait: 1000, caught: false },
    { name: "a catch (the throw 120 ticks after the ball lies: he is at rest)", wait: 120, caught: true },
  ]) {
    it(`${row.name}: one row of the table's, his startle on that tick, ${row.caught ? "catch.palm once and no hit.body, use.ball.catch.donnie once, one line of G3.m07, his temper not moved" : "hit.body once and no catch, use.ball.hit.donnie once, no line of his for it, his temper one step"}; the cards and the money as in the same night with no throw`, () => {
      const got = night(row.wait, true);
      const still = night(row.wait, false);
      console.log(`MEASURED ${row.name}: hit ${got.hits.map((h) => `${h.tick} ("${h.action}")`).join(", ")}; startledAt ${got.startled.join(", ")}; F1.42 acted ${got.gasp.length} ticks from ${got.gasp[0]}; sounds ${got.sounds.join(", ")}; events ${got.events.join(", ")}; his lines ${got.lines.join(", ") || "none"}; temper ${got.temperBefore} to ${got.temperAfter} (no throw: ${still.temperBefore} to ${still.temperAfter}); money ${got.money}; ${got.happenings.length} happenings of the game's (no throw: ${still.happenings.length})`);
      // the table says the hit once, on him; the men's step writes his startle on that tick, and his face acts the gasp from it
      expect(got.hits.length).toBe(1);
      const hit = got.hits[0]!.tick;
      expect(got.hits[0]!.action === "idle").toBe(row.caught);
      expect(got.startled).toEqual([hit]);
      expect(got.gasp[0]).toBe(hit);
      expect(got.gasp.length).toBeGreaterThan(0);
      // the same night with no throw: no hit, no startle, no gasp, no sound, no event
      expect([still.hits, still.startled, still.gasp, still.sounds, still.events]).toEqual([[], [], [], [], []]);
      if (row.caught) {
        // one answer: the catch, its one sound on the tick after the hit, its one line; no sound of a hit, no event of a hit
        expect(got.sounds).toEqual([`catch.palm@${hit + 1}`]);
        expect(got.events).toEqual(["use.ball.catch.donnie"]);
        expect(got.lines.filter((l) => l.startsWith("G3.m07 ")).length).toBe(1);
        expect(got.lines.length).toBe(still.lines.length + 1);
        // a caught ball is no bother (addendum 001): his temper as in the night with no throw, on every tick
        expect(got.tempers).toEqual(still.tempers);
      } else {
        // one answer: the bounce, its one sound on the hit's tick, no catch and no line for it
        expect(got.sounds).toEqual([`hit.body@${hit}`]);
        expect(got.events).toEqual(["use.ball.hit.donnie"]);
        expect(got.lines).toEqual(still.lines);
        // script/shop_events.json: temper 1, once
        expect(got.temperAfter).toBe((still.temperAfter ?? 0) + 1);
      }
      // kit/13, line 112: the cards and the bets are not changed: the game's happenings, their ticks left out, and the money
      expect(got.happenings).toEqual(still.happenings);
      expect(got.money).toBe(still.money);
    }, 120_000);
  }
});
