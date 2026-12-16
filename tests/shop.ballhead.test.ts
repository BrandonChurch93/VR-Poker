// THE BALL OFF SAL'S HEAD (kit/13-SHOP.md, section 5: "It bounces off floor, felt, wall and men"; the rule's row
// use.ball.head.sal, src/shop/items.ts). Before this the hands' throw never said where the ball hit: every hit on
// Sal was use.ball.hit.sal. Now the place the table says the ball hit him is read against his head AS DRAWN
// (src/shop/hears.ts, ballOnHead), and a hit on it is the head's row.
// NOT HERE, NOT BUILT: a man catching the ball and throwing it back (the men's and the table's).
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { Thing, Vec3, World } from "../src/core/world";
import { KINDS } from "../src/scenes/table/kinds";
import { createShopEngine } from "../src/shop";
import { BALL_ON_HEAD_M, BALL_RADIUS_M, ballOnHead, throwsHeard } from "../src/shop/hears";

const night = () => {
  const n = startNight({ preset: "night.later", seed: 1987 });
  n.engine.step(30);
  const world = n.engine.world as World;
  const head = world.men.Sal.headDrawn!;
  return { world, head };
};
/** A place straight over the middle of a drawn head (the head's own up, its turn applied), `m` metres from it. */
const over = (head: { p: Vec3; q: readonly number[] }, m: number): Vec3 => {
  const [x, y, z, w] = head.q;
  // The head's own +y turned into the room.
  const up: Vec3 = [2 * (x * y - w * z), 1 - 2 * (x * x + z * z), 2 * (y * z + w * x)];
  return [head.p[0] + up[0] * m, head.p[1] + up[1] * m, head.p[2] + up[2] * m];
};
const ball = (): Thing => ({ id: "ball.t", kind: "ball", p: [0, 1, 0], q: [0, 0, 0, 1], v: [0, 0, 0], w: [0, 0, 0], asleep: false, heldBy: null, where: "air", owner: null, data: {} });
const thrown = (world: World, on: string, at: Vec3) => {
  if (!world.things.list.some((t) => t.id === "ball.t")) world.things.list.push(ball());
  world.things.happened.push({ what: "hit", id: "ball.t", at, speed: 3, on });
  world.hands.more.left.lastHeld = "ball.t";
  world.hands.more.left.letGoAt = world.tick - 10;
  return throwsHeard(world, world.tick, config.clock.tickHz, new Set()).map((t) => t.act);
};

describe("the ball off Sal's head", () => {
  it("(1) the ball's radius here is the table's kind's; Sal's head is written as drawn on tick 30", () => {
    expect(KINDS.ball.size[0] / 2).toBeCloseTo(BALL_RADIUS_M, 9);
    const { head } = night();
    expect(head.halfM.every((n) => n > 0)).toBe(true);
  });

  it("(2) a place on the head's top, and one a ball's radius and 20 mm over it, are on his head; 40 mm further out, and his chest, are not; a world with no drawn head has none", () => {
    const { world, head } = night();
    const top = head.halfM[1];
    console.log(`MEASURED Sal's head as drawn, tick 30: middle ${head.p.map((n) => n.toFixed(3)).join(" ")}, half sizes ${head.halfM.map((n) => (n * 1000).toFixed(0)).join(" ")} mm; on the head out to ${((top + BALL_RADIUS_M + BALL_ON_HEAD_M) * 1000).toFixed(0)} mm over its middle`);
    expect(ballOnHead(world, "Sal", over(head, top))).toBe(true);
    expect(ballOnHead(world, "Sal", over(head, top + BALL_RADIUS_M + 0.02))).toBe(true);
    expect(ballOnHead(world, "Sal", over(head, top + BALL_RADIUS_M + BALL_ON_HEAD_M + 0.03))).toBe(false);
    expect(ballOnHead(world, "Sal", over(head, -(top + 0.3)))).toBe(false);
    expect(ballOnHead(world, "Sal", [Number.NaN, 0, 0])).toBe(false);
    const bare = { ...world, men: { ...world.men, Sal: { ...world.men.Sal, headDrawn: undefined } } } as unknown as World;
    expect(ballOnHead(bare, "Sal", over(head, top))).toBe(false);
  });

  it("(3) the hands' throw: the ball that hit Sal on his head is heard with hitHead, on his chest without; on Vince's head without (the rule's row is Sal's)", () => {
    const { world, head } = night();
    expect(thrown(world, "Sal", over(head, head.halfM[1]))).toEqual([{ use: { item: "ball", kind: "throw_at_man", man: "Sal", hitHead: true } }]);
    world.things.happened.length = 0;
    expect(thrown(world, "Sal", over(head, -(head.halfM[1] + 0.3)))).toEqual([{ use: { item: "ball", kind: "throw_at_man", man: "Sal" } }]);
    world.things.happened.length = 0;
    const vince = world.men.Vince.headDrawn!;
    expect(thrown(world, "Vince", over(vince, vince.halfM[1]))).toEqual([{ use: { item: "ball", kind: "throw_at_man", man: "Vince" } }]);
  });

  it("(4) the rule: with hitHead the event is use.ball.head.sal, without it use.ball.hit.sal", () => {
    const head = createShopEngine().useItem({ item: "ball", kind: "throw_at_man", man: "Sal", hitHead: true });
    expect(head.effect.events.map((e) => e.event)).toEqual(["use.ball.head.sal"]);
    const body = createShopEngine().useItem({ item: "ball", kind: "throw_at_man", man: "Sal" });
    expect(body.effect.events.map((e) => e.event)).toEqual(["use.ball.hit.sal"]);
  });
});
