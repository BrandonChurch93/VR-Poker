// A THING IN A MAN'S HAND, BY THE REAL MOUSE (the lead's B8077, B8121, B8139). Seed 2, his ante pushed, his turn: the
// men hold their fans. The hands' port says what the men hold (TablePort.theirs, read only); the mouse's press on
// one sends the empty hand to it and closes there where the arm of the leaned shoulder reaches (held E), and the
// table says the contact: one "grabbed" row on the man (src/scenes/table/queries.ts). Nothing is taken or moved:
//   - Donnie's fan, the right hand, leaning: the hand closes, one row on Donnie naming a card of his, the hand holds
//     nothing on any tick, his five cards stay in his hand (where "man", no hand of the player's), the game's
//     pending move is the same;
//   - Donnie's fan from the seat (no lean): past the arm, no closing, no row;
//   - Sal's fan, leaning: past the arm of the leaned shoulder, no closing, no row.
// Asserted by ticks and rows; metres are printed.
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { makeSystems } from "../src/core/systems";
import type { HandSide, InputSource, Vec3 } from "../src/core/world";
import { dist } from "../src/hands/math";
import { shoulderOf } from "../src/hands/sleeve";
import { mouseHands, mouseKeys, type MouseDo } from "../src/hands/sources/mouse";
import { tablePort } from "../src/hands/table-port";
import { fanAimOf } from "../src/scenes/table/fanhold";
import { readTheList } from "../src/sound/testing/listread";

const hz = config.clock.tickHz;
const night = async () => {
  await readTheList();
  const { systems } = makeSystems({ playerByHands: true });
  const engine = createEngine({ seed: 2, systems });
  const world = engine.world;
  const mouse = mouseHands(config, tablePort);
  const pressed: string[] = [];
  const source: InputSource = {
    name: mouse.name,
    at: (tick, w) => {
      const from = mouse.at(tick, w);
      return pressed.length ? { ...from, presses: [...from.presses, ...pressed.splice(0)] } : from;
    },
  };
  engine.setSource(source);
  const until = (what: string) => {
    for (let i = 0; i < 400 && !(world.game.pending?.actor === "You" && world.game.pending.what === what); i++) engine.step(30);
  };
  until("ante");
  pressed.push(`move:${JSON.stringify({ do: "push_stacks", stacks: config.game.anteStacks })}`);
  until("turn");
  const code = (d: MouseDo) => mouseKeys.keys.find((k) => k.do === d)!.codes[0];
  const key = (d: MouseDo, down: boolean) => mouse.push(world.tick, { type: "key", code: code(d), down });
  const cardsOf = (man: string) => world.things.list.filter((t) => t.kind === "card" && t.owner === man && t.where === "man");
  let x = 0;
  let y = -0.2;
  const to = (point: Vec3, ticks: number) => {
    const s = mouse.screenOf(point);
    if (!s) return;
    const [x0, y0] = [x, y];
    for (let i = 1; i <= ticks; i++) {
      x = x0 + ((s[0] - x0) * i) / ticks;
      y = y0 + ((s[1] - y0) * i) / ticks;
      mouse.push(world.tick, { type: "move", x, y });
      engine.step(1);
    }
  };
  /** The pointer onto the man's nearest held card, E held or not, the button down 120 ticks, then up and E let go. */
  const press = (man: string, side: HandSide, lean: boolean) => {
    const sh = shoulderOf(side, config);
    // RESTATED Dec 16, 2026 (the lead's B8309): the pointer goes to where the card is drawn in his hand
    // (src/scenes/table/fanhold.ts, `fanAimOf`, the place the hands' port gives of it), not to the card's own
    // place in the world, where a closing is no longer told while the man is there. What is asked is as it was.
    const seen = (t: (typeof world.things.list)[number]): Vec3 => fanAimOf(world.things.list, world.men, world.tick)(t) ?? [t.p[0], t.p[1], t.p[2]];
    const nearest = cardsOf(man).sort((a, b) => dist(seen(a), sh) - dist(seen(b), sh))[0]!;
    const card = { get p(): Vec3 { return seen(nearest); } };
    const far = dist(card.p, sh);
    const pending = JSON.stringify(world.game.pending);
    to(card.p, 24);
    engine.step(10);
    if (lean) {
      key("lean", true);
      engine.step(hz);
      to(card.p, 18);
      engine.step(10);
      to(card.p, 6);
      engine.step(10);
    }
    const head: Vec3 = [...world.hands.head.p];
    mouse.push(world.tick, { type: "down" });
    const rows: { id: string; on?: string }[] = [];
    let closed = false;
    let held = false;
    for (let i = 0; i < 120; i++) {
      engine.step(1);
      for (const r of world.things.happened) if (r.what === "grabbed") rows.push({ id: r.id, on: r.on });
      closed ||= world.hands[side].pinch >= 0.9;
      held ||= world.hands.left.holds !== null || world.hands.right.holds !== null;
    }
    mouse.push(world.tick, { type: "up" });
    if (lean) key("lean", false);
    engine.step(hz * 2);
    return { far, head, rows, closed, held, samePending: JSON.stringify(world.game.pending) === pending, sat: dist(world.hands.head.p, [0, 1.2, 0.9]) };
  };
  return { world, press, cardsOf };
};

describe("a thing in a man's hand, by the mouse", () => {
  it("Donnie's held fan: leaning, the empty hand closes on it and the table says one grabbed row on Donnie; nothing is taken", async () => {
    const n = await night();
    const his = n.cardsOf("Donnie").map((t) => t.id);
    expect(his.length).toBe(5);
    const got = n.press("Donnie", "right", true);
    expect(got.closed).toBe(true);
    expect(got.rows.length).toBe(1);
    expect(got.rows[0]!.on).toBe("Donnie");
    expect(his).toContain(got.rows[0]!.id);
    expect(got.held).toBe(false);
    expect(got.samePending).toBe(true);
    expect(n.cardsOf("Donnie").map((t) => t.id)).toEqual(his);
    expect(n.cardsOf("Donnie").every((t) => t.heldBy !== "left" && t.heldBy !== "right")).toBe(true);
    expect(got.sat).toBeLessThan(0.001);
    console.log(
      `Donnie's fan, MEASURED (seed 2, his turn, real mouse): the nearest card ${got.far.toFixed(3)} m from the seat's right shoulder; leaning, the head ` +
        `${dist(got.head, [0, 1.2, 0.9]).toFixed(3)} m from its place; the hand closed, rows ${JSON.stringify(got.rows)}, no hold on any tick, his 5 cards still in his hand, pending the same`,
    );
  }, 120_000);

  it("Donnie's fan from the seat, and Sal's fan leaning: past the arm, the hand does not close and no row is said", async () => {
    const a = await night();
    const seat = a.press("Donnie", "right", false);
    expect(seat.closed).toBe(false);
    expect(seat.rows).toEqual([]);
    expect(seat.held).toBe(false);
    const b = await night();
    const sal = b.press("Sal", "right", true);
    expect(sal.closed).toBe(false);
    expect(sal.rows).toEqual([]);
    expect(sal.held).toBe(false);
    expect(sal.samePending).toBe(true);
    expect(b.cardsOf("Sal").length).toBe(5);
    console.log(`past the arm, MEASURED: Donnie's nearest card ${seat.far.toFixed(3)} m from the seat's right shoulder with no lean (the arm 0.56): no closing, no row; Sal's ${sal.far.toFixed(3)} m, leaning ${dist(sal.head, [0, 1.2, 0.9]).toFixed(3)} m: no closing, no row`);
  }, 180_000);
});
