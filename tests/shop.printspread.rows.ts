// THE ROWS OF THE LENS'S DRAW SPREAD OVER FRAMES (the lead's B5656 and B5672, Dec 9, 2026): P16.1 to P16.8 of
// kit/notes/shop/PRINT-PICTURE-BARS.md, written before a line of the build. Not a test file: called by
// tests/shop.printpicture.browser.test.ts, so no file is added to the browser project's list.
//
// THE ROAD (kit/notes/shop/LENS-SPREAD-WORDS.md, ruled): the lens's draw of a snap is made in parts, whole shapes
// each, on the snap's frame and on the frames after it, of the world as it stood on the snap's tick; the paper's
// picture is held at share 0 until every part is drawn.
//
// HOW THE ROWS READ. Four nights on the rough tier: the test's (the camera on the table, the snap on T0, the first whole second after the camera rests);
// the held one (the right hand holds the camera, by the hands' own "take"; the snap on the first frame's tick after
// it holds); the lamp-out one (the lamp's chain pulled on T + 3, after the snap's frame and before the next); the
// flare's (a road flare struck on tick 540 burns at the snap). Each frame from the snap's (T + 2) to T + 12 is drawn
// three times, one after another: first (the drawer may draw a part after it), again (the row's own one-frame draw
// through its own lens is made after the snap's frame's second draw), and with the fields given no layer.
// What the drawer's own lens draws is counted HERE, not by the drawer: the renderer's count and the ms between the
// scene's before-draw and after-draw hooks of every draw into a target named shop.print.picture.*, and each
// shape's own after-draw hook. The drawer's tool (window.vrPokerShop.printPictures().parts) is then laid against it.
// On film the whole draw is one part on the snap's frame (P16.4, my default, named there): one night, two stills.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
// @ts-expect-error plain JavaScript helpers shared with the tools
import { openPage } from "../tools/lib/page.mjs";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { Inputs, InputSource, World } from "../src/core/world";
import { scriptedHands } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";
import { HAND_ROOT, PRINT_PICTURE } from "../src/shop/printpicture";
import { DEVELOP, PER, PRESET, SIZE, SNAP, T0, differing, differingBytes, firstUseTick, frameOf, lensFrom, load, memoryOf, shot, targetRead } from "./shop.printpicture.rows";
import type { Ask, Page, Pictures, Script, Shot, Tier } from "./shop.printpicture.rows";

// T0 IS THE PICTURE ROWS' (tests/shop.printpicture.rows.ts, firstUseTick; the lead's B9545): the first whole second
// at least 60 ticks after the camera rests on the felt, where it was 600. The flare's night buys two things and has
// its own: the first whole second after both rest, the flare struck 60 ticks before it as it was.
const FLARE_T = firstUseTick([{ tick: 30, item: "camera" }, { tick: 40, item: "flare" }]);
/** The snap's frame and the 5 after it: one more than the bar of 5 frames a whole draw may take. */
const FRAMES = 6;
const MOST_FRAMES = 5;
const STRIKE = `shop.use:${JSON.stringify({ item: "flare", kind: "strike" })}`;
const PX = PRINT_PICTURE.px * PRINT_PICTURE.px;

/** The held night, as tests/shop.lenshand.test.ts L2 makes it: every tick's inputs written down, the snap pressed on the first frame's tick after the right hand holds the camera. */
const heldNight = (): { T: number; ticks: number; rows: Script } => {
  const night = startNight({ preset: PRESET, seed: config.seed });
  const world = night.engine.world as World;
  const hands = scriptedHands(config, tablePort, night.engine.ctx.random, []);
  let n = 0;
  let snapNow = false;
  let T = -1;
  const rows: Script = [];
  night.setSource({
    name: "scripted",
    gripBlend: 1,
    at(tick: number, w: Readonly<World>): Inputs {
      const inputs = (hands as unknown as { at(tick: number, w: Readonly<World>): Inputs }).at(tick, w);
      if (n === 30) inputs.presses.push("shop.buy:camera");
      if (snapNow && T < 0 && (tick - night.startTick) % PER === 0) {
        inputs.presses.push(SNAP);
        T = tick - night.startTick;
      }
      rows.push(JSON.parse(JSON.stringify({ tick: tick - night.startTick, head: inputs.head, left: inputs.hands.left, right: inputs.hands.right, presses: inputs.presses })));
      n++;
      return inputs;
    },
  } as unknown as InputSource);
  const had = new Set(world.things.list.map((t) => t.id));
  let id: string | null = null;
  for (let i = 0; i < 2400 && id === null; i++) {
    night.engine.step(1);
    const t = world.things.list.find((x) => !had.has(x.id) && x.kind === "camera");
    if (t && t.asleep) id = t.id;
  }
  expect(id, "the held night: the camera was served in 2,400 ticks").not.toBeNull();
  night.engine.step(120);
  hands.add([{ do: "take", hand: "right", thing: id! }]);
  night.engine.step(240);
  expect(world.hands.right.holds, "the held night: the right hand holds the camera").toBe(id);
  snapNow = true;
  night.engine.step(2 + FRAMES * PER + 2 * PER);
  expect(T, "the held night: the snap was pressed").toBeGreaterThan(0);
  expect(world.shop.prints.map((p) => p.tick - night.startTick), "the held night: the snap's one row").toEqual([T]);
  return { T, ticks: n, rows };
};

interface Night {
  name: string;
  T: number;
  ticks: number;
  script: Script;
  asks: Ask[];
  shots: Shot[];
}
const pictures = (s: Shot): Pictures => {
  expect(s.pictures, `window.vrPokerShop.printPictures() is not on the page (frame ${s.frame}, tick ${s.tick})`).not.toBeNull();
  return s.pictures!;
};
const NO_PARTS = "the drawer's tool tells no parts (printPictures().parts): the spread is not built";
const partsOf = (s: Shot): NonNullable<Pictures["parts"]> => {
  const p = pictures(s).parts;
  expect(p, NO_PARTS).toBeDefined();
  return p!;
};

export const printSpreadRows = (tier: Tier): void => void describe(`the lens's draw spread over frames, ${tier} tier (B5656, B5672: P16.1 to P16.8)`, () => {
  const rough = tier === "rough";
  const budget = config.budgets.rough;
  /** The stills of a rough night: each frame first, again (the snap's frame's with the row's own draw) and with the fields left out. */
  const asksOf = (T: number, more: number[] = []): Ask[] => {
    const asks: Ask[] = [];
    for (let k = 0; k < FRAMES; k++) {
      const frame = frameOf(T + 2) + k;
      asks.push({ frame, px: T, shapes: true }, { frame, px: T, shapes: true, own: k === 0 }, { frame, out: true });
    }
    for (const t of more) asks.push({ frame: frameOf(t), px: T }, { frame: frameOf(t), px: T }, { frame: frameOf(t), out: true });
    return asks;
  };
  const filmAsks = (T: number): Ask[] => [{ frame: frameOf(T + 2), px: T, shapes: true }, { frame: frameOf(T + 2), px: T, shapes: true, own: true }];
  const plain = (name: string, script: Script, more: number[] = []): Night => ({ name, T: T0, ticks: T0 + 200, script, asks: rough ? asksOf(T0, more) : filmAsks(T0), shots: [] });
  const nights: Night[] = [plain("the test's night", [{ tick: 30, presses: ["shop.buy:camera"] }, { tick: T0, presses: [SNAP] }], [T0 + 120])];
  if (rough) {
    nights.push({ name: "the held night", T: -1, ticks: 0, script: [], asks: [], shots: [] });
    nights.push(plain("the lamp-out night", [{ tick: 30, presses: ["shop.buy:camera"] }, { tick: T0, presses: [SNAP] }, { tick: T0 + 3, presses: ["lamp.chain"] }]));
    nights.push({ name: "the flare's night", T: FLARE_T, ticks: FLARE_T + 200, script: [{ tick: 30, presses: ["shop.buy:camera"] }, { tick: 40, presses: ["shop.buy:flare"] }, { tick: FLARE_T - 60, presses: [STRIKE] }, { tick: FLARE_T, presses: [SNAP] }], asks: asksOf(FLARE_T), shots: [] });
  }
  const closes: (() => Promise<void>)[] = [];
  const costs: string[] = [];
  const seconds = (from: number): string => ((Date.now() - from) / 1000).toFixed(1);
  let page: Page | null = null;
  // One page at a time: each is shut before the next is opened. A hook draws at most 3 stills, as the picture's rows do.
  for (const night of nights) {
    beforeAll(async () => {
      const from = Date.now();
      if (night.T < 0) {
        const held = heldNight();
        night.T = held.T;
        night.ticks = held.ticks;
        night.script = held.rows;
        night.asks = asksOf(held.T);
        costs.push(`${night.name}: its ${held.ticks} ticks of inputs made in ${seconds(from)} s`);
      }
      const opening = Date.now();
      const shut = closes.pop();
      if (shut) await shut();
      page = null;
      const opened = await openPage({ ...SIZE, tier, seed: config.seed, query: { preset: PRESET } });
      closes.push(opened.close);
      page = opened.page as Page;
      const taking = Date.now();
      await load(page, night.script, night.ticks);
      costs.push(`${night.name}: the page ${((taking - opening) / 1000).toFixed(1)} s, the take ${seconds(taking)} s`);
    }, 240_000);
    // The held night's asks are known only when its inputs are made: 3 stills a hook, FRAMES hooks.
    const hooks = night.T < 0 ? FRAMES : Math.ceil(night.asks.length / 3);
    for (let h = 0; h < hooks; h++) {
      beforeAll(async () => {
        for (const ask of night.asks.slice(h * 3, h * 3 + 3)) {
          const from = Date.now();
          const first = night.shots[0];
          const holder = first ? first.holder : null;
          const lens = ask.own && first && first.camera ? lensFrom(first.camera) : null;
          night.shots.push(await shot(page!, ask, lens, ask.own && holder ? HAND_ROOT[holder as "left" | "right"] : null));
          costs.push(`${night.name} still ${night.shots.length - 1}, tick ${ask.frame * PER}: ${seconds(from)} s`);
        }
      }, 240_000);
    }
  }
  afterAll(async () => {
    console.log(`TIMES ${tier}, the spread: ${costs.join("; ")}`);
    for (const close of closes) await close();
    for (const night of nights) night.shots.length = 0;
  });

  /** The first draw of frame k of a night, its second draw and its draw with the fields left out. */
  const first = (n: Night, k: number): Shot => n.shots[rough ? k * 3 : 0];
  const second = (n: Night, k: number): Shot => n.shots[rough ? k * 3 + 1 : 1];
  const out = (n: Night, k: number): Shot => n.shots[k * 3 + 2];
  const frames = rough ? FRAMES : 1;
  const drawn = (n: Night): void => expect(n.shots.length, `${n.name}: its stills were drawn`).toBe(n.asks.length);
  /** The frame after whose first draw the target is whole: the last on which the page counted a lens's draw, if the drawer then says the row has its picture. */
  const wholeAt = (n: Night): number => {
    let k = -1;
    for (let i = 0; i < frames; i++) if (first(n, i).lens.renders > 0) k = i;
    return k;
  };

  it("P16, not on nothing: every still is of its own tick and size and holds the snap's one row and the camera; the right hand holds the camera in the held night and no hand in the others; the lamp goes out after the snap's frame in the lamp-out night; a flare burns at the snap in the flare's night; the row's own draw is made and is not all one colour; the page counts a lens's draw on the snap's frame; two nights' own draws differ", () => {
    for (const n of nights) {
      drawn(n);
      for (const [i, s] of n.shots.entries()) {
        expect([s.frame, s.tick, s.w, s.h], `${n.name}, still ${i}`).toEqual([n.asks[i].frame, n.asks[i].frame * PER, SIZE.width, SIZE.height]);
        expect(s.renders, `${n.name}, still ${i} drew the scene`).toBeGreaterThan(0);
        expect(s.rows.map((r) => r.tick), `${n.name}, still ${i}: the snap's one row`).toEqual([n.T]);
        expect(s.camera, `${n.name}, still ${i}: the camera's thing is in the room`).not.toBeNull();
        expect(s.holder, `${n.name}, still ${i}: the hand that holds the camera`).toBe(n.name === "the held night" ? "right" : null);
      }
      expect(first(n, 0).tick, `${n.name}: the first still is the snap's frame`).toBe(n.T + 2);
      expect(first(n, 0).lens.renders, `${n.name}: the lens's draws the page counted on the snap's frame`).toBeGreaterThan(0);
      expect(second(n, 0).own, `${n.name}: the row's own draw: ${second(n, 0).ownSaid}`).not.toBeNull();
      expect(targetRead(second(n, 0).own).colours, `${n.name}: colours in the row's own draw`).toBeGreaterThan(1);
      expect(second(n, 0).shapes?.filter((x) => x.own > 0).length ?? 0, `${n.name}: shapes counted in the row's own draw`).toBeGreaterThan(0);
    }
    if (rough) {
      const [, , dark, flare] = nights;
      expect([first(dark, 0).lampOn, first(dark, 1).lampOn], "the lamp-out night: the lamp at the snap's frame and at the next").toEqual([true, false]);
      for (const n of nights) if (n !== dark) expect(first(n, FRAMES - 1).lampOn, `${n.name}: the lamp at its last frame`).toBe(true);
      const f = first(flare, 0).flare;
      expect(f, "the flare's night: a flare is told by the world at the snap's frame").not.toBeNull();
      expect([f!.since <= flare.T, f!.until > flare.T + 2 + FRAMES * PER], `the flare's night: it burns from ${f!.since} until ${f!.until}, over the snap (${flare.T}) and every frame drawn`).toEqual([true, true]);
      for (const n of nights) if (n !== flare) expect(first(n, 0).flare, `${n.name}: no flare`).toBeNull();
      expect(differingBytes(second(nights[0], 0).own, second(flare, 0).own, 4), "px differing between the test's night's own draw and the flare's night's").toBeGreaterThan(0);
      expect(differingBytes(second(nights[0], 0).own, second(nights[1], 0).own, 4), "px differing between the test's night's own draw and the held night's").toBeGreaterThan(0);
    }
    console.log(`MEASURED ${tier}, the spread's nights: ${nights.map((n) => `${n.name} (snap ${n.T}, ${n.shots.length} stills, the row's own draw ${second(n, 0).ownCount ? `${second(n, 0).ownCount!.calls} draws and ${second(n, 0).ownCount!.triangles} triangles` : "not counted"}, ${second(n, 0).ownSaid})`).join("; ")}`);
  });

  (rough ? it : it.skip)("P16.1: every frame from the snap's to the one the target is whole on is within budgets.rough by the page's count: the scene and everything else the frame draws, and that frame's part", () => {
    const over: string[] = [];
    const told: string[] = [];
    for (const n of nights) {
      drawn(n);
      const each: string[] = [];
      for (let k = 0; k < FRAMES; k++) {
        const s = first(n, k);
        const calls = s.calls / s.renders + s.lens.calls;
        const triangles = s.triangles / s.renders + s.lens.triangles;
        each.push(`tick ${s.tick}: ${s.calls / s.renders} + ${s.lens.calls} draws, ${s.triangles / s.renders} + ${s.lens.triangles} triangles`);
        if (calls > budget.drawCalls || triangles > budget.triangles) over.push(`${n.name}, tick ${s.tick}: ${calls} draws and ${triangles} triangles`);
        for (const again of [second(n, k), out(n, k)]) {
          if (again.calls / again.renders > budget.drawCalls || again.triangles / again.renders > budget.triangles) over.push(`${n.name}, tick ${again.tick} drawn again: ${again.calls / again.renders} draws and ${again.triangles / again.renders} triangles`);
        }
      }
      told.push(`${n.name}: ${each.join("; ")}`);
    }
    console.log(`MEASURED rough, P16.1, each frame's scene + the lens's part by the page's count: ${told.join(" | ")}`);
    expect(over, `frames over budgets.rough (${budget.drawCalls} draws, ${budget.triangles} triangles)`).toEqual([]);
  });

  it("P16.2: FORM A as the count: every shape the lens draws is drawn as often as in the row's own one-frame draw and no more, none is drawn that the one-frame draw does not draw, the draw begins on the snap's frame, and the drawer's tool tells every part's tick, draws and triangles as the page counted them", () => {
    const told: string[] = [];
    for (const n of nights) {
      drawn(n);
      const shapes = second(n, frames - 1).shapes ?? [];
      const wrong = shapes.filter((x) => x.parts !== 0 && x.parts !== x.own).map((x) => `${x.name}: ${x.parts} in the lens's parts, ${x.own} in the one-frame draw`);
      const leftOut = shapes.filter((x) => x.parts === 0 && x.own > 0);
      const sum = { renders: 0, calls: 0, triangles: 0 };
      for (let k = 0; k < frames; k++) {
        const s = first(n, k);
        sum.renders += s.lens.renders;
        sum.calls += s.lens.calls;
        sum.triangles += s.lens.triangles;
      }
      const own = second(n, 0).ownCount;
      told.push(`${n.name}: ${shapes.filter((x) => x.parts > 0).length} shapes in ${sum.renders} parts, ${sum.calls} draws and ${sum.triangles} triangles in sum; the one-frame draw ${own ? `${own.calls} draws and ${own.triangles} triangles` : "not counted"}; ${leftOut.length} shapes of the one-frame draw not drawn by the lens (${leftOut.map((x) => x.name).join(", ") || "none"})`);
      expect(wrong, `${n.name}: shapes not drawn as often as in the one-frame draw`).toEqual([]);
      expect(shapes.filter((x) => x.parts > 0).length, `${n.name}: shapes the lens drew`).toBeGreaterThan(0);
      expect(own, `${n.name}: the one-frame draw was counted`).not.toBeNull();
      expect(sum.calls, `${n.name}: the parts' draws in sum against the one-frame draw's`).toBeLessThanOrEqual(own!.calls);
      expect(sum.triangles, `${n.name}: the parts' triangles in sum against the one-frame draw's`).toBeLessThanOrEqual(own!.triangles);
      expect(first(n, 0).lens.renders, `${n.name}: the lens's draw begins on the snap's frame`).toBeGreaterThan(0);
      for (let k = 0; k < frames; k++) {
        expect(second(n, k).lens.renders, `${n.name}, tick ${second(n, k).tick} drawn a second time: no part`).toBe(0);
        if (rough) expect(out(n, k).lens.renders, `${n.name}, tick ${out(n, k).tick} drawn with the fields left out: no part`).toBe(0);
      }
    }
    console.log(`MEASURED ${tier}, P16.2: ${told.join(" | ")}`);
    for (const n of nights) {
      const parts = partsOf(n.shots[n.shots.length - 1]);
      const byTick = new Map<number, { calls: number; triangles: number }>();
      for (const p of parts) {
        const at = byTick.get(p.tick) ?? { calls: 0, triangles: 0 };
        at.calls += p.calls;
        at.triangles += p.triangles;
        byTick.set(p.tick, at);
      }
      const page: [number, number, number][] = [];
      for (let k = 0; k < frames; k++) if (first(n, k).lens.renders > 0) page.push([first(n, k).tick, first(n, k).lens.calls, first(n, k).lens.triangles]);
      expect([...byTick.entries()].map(([tick, c]) => [tick, c.calls, c.triangles]), `${n.name}: the tool's parts by tick (tick, draws, triangles) against the page's count`).toEqual(page);
      expect(pictures(n.shots[n.shots.length - 1]).lensTicks, `${n.name}: the tick the lens's one whole draw began on`).toEqual([n.T + 2]);
    }
  });

  it("P16.3: the picture is of one tick: the target when whole against the row's own one-frame draw of the snap's frame, 0 px differing, on every night", () => {
    const told: string[] = [];
    const px: number[] = [];
    for (const n of nights) {
      drawn(n);
      const k = wholeAt(n);
      expect(k, `${n.name}: a frame on which the page counted a lens's draw`).toBeGreaterThanOrEqual(0);
      // The target is read at the still after the last part: the same frame drawn a second time.
      const s = second(n, k);
      expect(pictures(s).prints[0]?.picture, `${n.name}: the row has its picture after the last part (tick ${s.tick})`).toBe(true);
      expect(s.target, `${n.name}: the target was read at tick ${s.tick}`).not.toBeNull();
      const d = differingBytes(s.target, second(n, 0).own, 4);
      px.push(d);
      const last = n.shots[n.shots.length - 1];
      const kept = rough ? differingBytes(n.shots[n.shots.length - 2].target, s.target, 4) : 0;
      told.push(`${n.name}: whole after tick ${first(n, k).tick}, ${d} px of ${PX} differ from the one-frame draw (${second(n, 0).ownSaid}); at tick ${last.tick} ${kept} px differ from the whole one`);
      expect(kept, `${n.name}: px of the target at the last frame against the whole one`).toBe(0);
    }
    console.log(`MEASURED ${tier}, P16.3: ${told.join(" | ")}`);
    expect(px, `px differing on ${nights.map((n) => n.name).join(", ")}`).toEqual(nights.map(() => 0));
  });

  it(`P16.4: ${rough ? `the parts fall on the snap's frame and the frames next after it, no more than ${MOST_FRAMES} in all, and on no other` : "on film the whole draw is one part's frame: every part falls on the snap's frame"}, by the page's count and by the drawer's tool`, () => {
    const told: string[] = [];
    for (const n of nights) {
      drawn(n);
      const on: number[] = [];
      for (let k = 0; k < frames; k++) if (first(n, k).lens.renders > 0) on.push(first(n, k).tick);
      told.push(`${n.name}: the page counted lens's draws on ticks ${on.join(" ")}`);
      expect(on.length, `${n.name}: frames with a part`).toBeLessThanOrEqual(rough ? MOST_FRAMES : 1);
      expect(on, `${n.name}: the frames with a part are the snap's and the ones next after it`).toEqual(on.map((_, i) => n.T + 2 + i * PER));
      if (rough) for (const t of n.asks.slice(FRAMES * 3).keys()) expect(n.shots[FRAMES * 3 + t].lens.renders, `${n.name}: no part at tick ${n.shots[FRAMES * 3 + t].tick}`).toBe(0);
    }
    console.log(`MEASURED ${tier}, P16.4: ${told.join(" | ")}`);
    for (const n of nights) {
      const on: number[] = [];
      for (let k = 0; k < frames; k++) if (first(n, k).lens.renders > 0) on.push(first(n, k).tick);
      expect([...new Set(partsOf(n.shots[n.shots.length - 1]).map((p) => p.tick))], `${n.name}: the ticks the tool tells a part on`).toEqual(on);
    }
  });

  (rough ? it : it.skip)("P16.5: the eye's picture is untouched: each frame drawn a second time straight after its first is the same px, 0 differing", () => {
    const told: string[] = [];
    const px: number[] = [];
    for (const n of nights) {
      drawn(n);
      const each = Array.from({ length: FRAMES }, (_, k) => differing(first(n, k), second(n, k)));
      px.push(...each);
      told.push(`${n.name}: ${each.join(" ")} px (frames with a part: ${Array.from({ length: FRAMES }, (_, k) => first(n, k).lens.renders).join(" ")})`);
    }
    console.log(`MEASURED rough, P16.5, each frame against itself drawn again: ${told.join(" | ")}`);
    expect(px.filter((x) => x !== 0), "frames whose second draw differs from their first").toEqual([]);
  });

  (rough ? it : it.skip)("P16.6: the paper: the field is drawn with share 0 through the frame of the last part and the still is the same still with the fields left out, 0 px differing; from the next frame on the field is drawn with the share the row's two ticks give; at T + 120 the field moves the still", () => {
    const told: string[] = [];
    for (const n of nights) {
      drawn(n);
      const k = wholeAt(n);
      const twins = Array.from({ length: k + 1 }, (_, i) => differing(second(n, i), out(n, i)));
      told.push(`${n.name}: the last part on tick ${first(n, k).tick}; to there the still against the fields left out ${twins.join(" ")} px; the row's share ${Array.from({ length: FRAMES }, (_, i) => Number(pictures(first(n, i)).prints[0]?.share).toFixed(4)).join(" ")}; drawn with ${Array.from({ length: FRAMES }, (_, i) => String(pictures(first(n, i)).prints[0]?.drawn)).join(" ")}`);
      expect(twins, `${n.name}: px differing from the same still with the fields left out, to the frame of the last part`).toEqual(twins.map(() => 0));
    }
    const test = nights[0];
    const far = FRAMES * 3;
    const moved = differing(test.shots[far + 1], test.shots[far + 2]);
    console.log(`MEASURED rough, P16.6: ${told.join(" | ")}; the test's night at tick ${test.shots[far].tick}: ${moved} px differ from the same still with the fields left out`);
    expect(test.shots[far].tick, "the far still").toBe(T0 + 120);
    expect(moved, "px the field moves at T + 120").toBeGreaterThan(0);
    for (const n of nights) {
      const k = wholeAt(n);
      for (let i = 0; i < FRAMES; i++) {
        const p = pictures(first(n, i)).prints[0];
        const row = Math.min(1, Math.max(0, (first(n, i).tick - n.T) / DEVELOP));
        expect(p?.share, `${n.name}, tick ${first(n, i).tick}: the row's share by its ticks`).toBeCloseTo(row, 9);
        expect(p?.drawn, `${n.name}, tick ${first(n, i).tick}: the share the field is drawn with, as the tool tells it`).toBeDefined();
        expect(p!.drawn, `${n.name}, tick ${first(n, i).tick}: the share the field is drawn with (the last part on tick ${first(n, k).tick})`).toBeCloseTo(i <= k ? 0 : row, 9);
        expect(p?.picture, `${n.name}, tick ${first(n, i).tick}: the tool says the row has its picture only when it is whole`).toBe(i >= k);
      }
    }
  });

  (rough ? it : it.skip)("P16.7: nothing is made after the snap's frame: from its second draw to T + 120 the renderer's textures, geometries and programs do not rise and the drawer makes nothing, on the test's night", () => {
    const n = nights[0];
    drawn(n);
    const from = second(n, 0);
    const rose: string[] = [];
    for (const s of n.shots.slice(2)) {
      for (const key of ["textures", "geometries", "programs"] as const) if (s.memory![key] > from.memory![key]) rose.push(`tick ${s.tick}: ${key} ${from.memory![key]} to ${s.memory![key]}`);
    }
    const made = (s: Shot): string => JSON.stringify(pictures(s).made);
    console.log(`MEASURED rough, P16.7: after the snap's frame's second draw ${memoryOf(from)}, made ${made(from)}; at tick ${n.shots[n.shots.length - 1].tick} ${memoryOf(n.shots[n.shots.length - 1])}, made ${made(n.shots[n.shots.length - 1])}; after the snap's frame's first draw ${memoryOf(first(n, 0))}`);
    expect(rose, "the renderer's counts that rose after the snap's frame").toEqual([]);
    expect([...new Set(n.shots.slice(1).map(made))], "what the drawer has made, at every still after the snap's frame's first draw").toEqual([made(from)]);
    // No line lays the snap's frame's first draw against its second: the row's own draw, made here between the two, makes
    // its own target (SEEN Dec 9, 2026, with no spread built: textures 127 to 130, geometries 80 to 81, programs 67 to 72).
  });

  it("P16.8: the ms are printed, not barred: each frame's part as the drawer times it (with the keeping and the handing back), the same part's draw as the page times it, and a draw of the scene", () => {
    const told: string[] = [];
    for (const n of nights) {
      drawn(n);
      const each: string[] = [];
      for (let k = 0; k < frames; k++) {
        const s = first(n, k);
        if (s.lens.renders > 0) each.push(`tick ${s.tick}: the scene ${s.sceneMs.toFixed(1)} ms, the part's draw ${s.lens.ms.toFixed(1)} ms`);
      }
      const parts = pictures(n.shots[n.shots.length - 1]).parts;
      told.push(`${n.name}: ${each.join("; ")}; by the drawer's tool: ${parts ? parts.map((p) => `tick ${p.tick} ${p.shapes} shapes ${p.ms.toFixed(1)} ms`).join(", ") : "nothing told"}; a scene's draw with no part ${second(n, 0).sceneMs.toFixed(1)} ms`);
    }
    console.log(`MEASURED ${tier}, P16.8 (this machine's software drawing; the headset UNKNOWN): ${told.join(" | ")}`);
    for (const n of nights) {
      const parts = partsOf(n.shots[n.shots.length - 1]);
      expect(parts.length, `${n.name}: parts the tool tells`).toBeGreaterThan(0);
      for (const p of parts) expect(Number.isFinite(p.ms) && p.ms >= 0, `${n.name}: the part of tick ${p.tick} has its ms (${p.ms})`).toBe(true);
    }
  });
});
