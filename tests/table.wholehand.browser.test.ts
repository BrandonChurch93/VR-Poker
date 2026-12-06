// The whole hand is the bar (the lead's ruling B1045 (4), Dec 5, 2026): on the rough tier, from the seat, every
// 10th frame of hand.whole is 100 draws or fewer and 200,000 triangles or fewer (config/showcase.json,
// budgets.rough). Not frame 33 of hand.before-draw alone: tests/table.far.browser.test.ts holds that one.
// Written by the table's packer; it counts the whole frame, every builder's shapes in it.
//
// The counts are the renderer's own for one drawing (vrPoker.stats().calls and .triangles), less the drawing with
// no shape of the game shown (MEASURED 1 draw and 2 triangles: the frame's own), as
// pipeline/look/bench/table_pack/ledger_scan.mjs and far_count.mjs take them. The picture is small because the
// count does not depend on its size.
//
// One page for the file, opened by the first part. MEASURED on the workspace machine, Dec 5, 2026: the page's first
// drawing 21.6 s with two other drawings running beside it, each drawing after it 1.3 to 2.1 s wherever in the
// take it is (a far jump costs no more than the next frame: stepping the take with nothing drawn is 0.2 to 0.5 ms
// a tick). With three other drawings beside it the first 49 frames with the page's opening took 171 s and 49
// frames after it 75 to 94 s. So the 343 frames are taken in 7 parts, each under the 180 s the lead gave this
// builder's browser file (B978): the first, which opens the page, reads 19 frames; the other six read 54 each.
// MEASURED in this form with nothing else drawing on the machine, 4:11 PM MT: 7 of 7 in 163.9 s; the first part
// 34.8 s, the other six 21.1 to 21.9 s each.
// MEASURED on the join 4cbb5116 with this branch in it (the heads out of the lamp's pass, B1067 (2)): most draws
// 99 (frames 260 and 910), most triangles 182,911 (the same two frames); no frame over.
//
// Opens the page (headless Chromium): the file belongs in the `browser` list of vite.config.ts.
import { afterAll, describe, expect, it } from "vitest";
import { config } from "../src/core/config";
// @ts-expect-error plain JavaScript helper command
import { openPage } from "../tools/lib/page.mjs";

const TAKE = "hand.whole";
const STEP = 10;
const PARTS = 7;
/** The frames the first part reads: it opens the page too. */
const FIRST = 19;
const BUDGET = config.budgets.rough;

interface Opened {
  page: { evaluate: (f: unknown, a?: unknown) => Promise<unknown> };
  close: () => Promise<void>;
  frames: number;
  empty: [number, number];
}
/** One row a frame drawn: the frame, its draws, its triangles (the empty frame's taken off). */
type Row = [number, number, number];

let opened: Promise<Opened> | null = null;
const thePage = (): Promise<Opened> =>
  (opened ??= (async () => {
    const { page, close } = await openPage({ width: 160, height: 90, tier: "rough", seed: config.seed, query: { preset: TAKE } });
    const first = (await page.evaluate(
      async ({ seed, take }: { seed: number; take: string }) => {
        /* eslint-disable @typescript-eslint/no-explicit-any */
        const game = (window as any).vrPoker;
        const made = await game.makeTake({ preset: take, seed });
        await game.loadTake(made.text);
        game.still("room.v1", 0);
        let scene = (window as any).vrPokerWorld.lights.group;
        while (scene.parent) scene = scene.parent;
        const all = scene.getObjectByName("the game");
        // The frame's own count: the same drawing with the game not shown.
        all.visible = false;
        game.still("room.v1", 0);
        const none = game.stats();
        all.visible = true;
        (window as any).__wholeHandEmpty = [none.calls, none.triangles];
        return { frames: game.info().take.frames as number, empty: [none.calls, none.triangles] };
        /* eslint-enable @typescript-eslint/no-explicit-any */
      },
      { seed: config.seed, take: TAKE },
    )) as { frames: number; empty: [number, number] };
    return { page, close, ...first };
  })());

const drawn = async (page: Opened["page"], frames: number[]): Promise<Row[]> =>
  (await page.evaluate((list: number[]) => {
    /* eslint-disable @typescript-eslint/no-explicit-any */
    const game = (window as any).vrPoker;
    const none = (window as any).__wholeHandEmpty as [number, number];
    return list.map((f) => {
      game.still("room.v1", f);
      const s = game.stats();
      return [f, s.calls - none[0], s.triangles - none[1]];
    });
    /* eslint-enable @typescript-eslint/no-explicit-any */
  }, frames)) as Row[];

describe(`the rough frame over the whole hand (B1045 (4)): every ${STEP}th frame of ${TAKE}, ${BUDGET.drawCalls} draws or fewer and ${BUDGET.triangles} triangles or fewer`, () => {
  afterAll(async () => {
    if (opened) await (await opened).close();
  });

  for (let part = 0; part < PARTS; part++) {
    it(`part ${part + 1} of ${PARTS}`, async () => {
      const p = await thePage();
      const all: number[] = [];
      for (let f = 0; f < p.frames; f += STEP) all.push(f);
      const size = Math.ceil((all.length - FIRST) / (PARTS - 1));
      const mine = part === 0 ? all.slice(0, FIRST) : all.slice(FIRST + (part - 1) * size, FIRST + part * size);
      const rows = await drawn(p.page, mine);
      const most = (i: 1 | 2) => rows.reduce((m, row) => (row[i] > m[i] ? row : m), rows[0]!);
      const overDraws = rows.filter((row) => row[1] > BUDGET.drawCalls);
      const overTriangles = rows.filter((row) => row[2] > BUDGET.triangles);
      console.log(
        `MEASURED rough, ${TAKE} (${p.frames} frames), frames ${mine[0]} to ${mine[mine.length - 1]} by ${STEP} (${rows.length} drawn), the empty frame ${p.empty[0]} draws and ${p.empty[1]} triangles taken off: ` +
          `most draws ${most(1)[1]} at frame ${most(1)[0]}, most triangles ${most(2)[2]} at frame ${most(2)[0]}; ` +
          `over ${BUDGET.drawCalls} draws at ${overDraws.map((row) => `${row[0]} (${row[1]})`).join(", ") || "no frame"}; ` +
          `over ${BUDGET.triangles} triangles at ${overTriangles.map((row) => `${row[0]} (${row[2]})`).join(", ") || "no frame"}`,
      );
      expect(rows.length).toBe(mine.length);
      expect(mine.length).toBeGreaterThan(0);
      expect(overDraws.map((row) => `frame ${row[0]}: ${row[1]} draws`), `frames over ${BUDGET.drawCalls} draws`).toEqual([]);
      expect(overTriangles.map((row) => `frame ${row[0]}: ${row[2]} triangles`), `frames over ${BUDGET.triangles} triangles`).toEqual([]);
    }, 180000);
  }
});
