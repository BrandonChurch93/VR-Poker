// The seated frame's draws on the rough tier (the lead's ruling B967 (5)(i), Dec 5, 2026): on hand.before-draw,
// frame 33, the table draws 6 times or fewer into the lamp's shadow picture (8 before B1045 (1) took the peanut
// bowls and the cigar box at rest out of it) and the whole frame is 100 draws or fewer. MEASURED on the join
// 4a1e7ed3 before the change: 19 and 106 (the budget is 100).
//
// The counts are the renderer's own (vrPoker.stats().calls for one drawing), as
// pipeline/look/bench/table_pack/far_count.mjs takes them: the frame is the drawing with every shape of the game
// shown, less the drawing with none shown; the table's lamp's pass is the drawing with only the table's shapes,
// less the same with none of them casting.
//
// Opens the page (headless Chromium): the file belongs in the `browser` list of vite.config.ts.
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
// @ts-expect-error plain JavaScript helper command
import { openPage } from "../tools/lib/page.mjs";

interface Counted {
  frame: number;
  tableLamp: number;
  tableMain: number;
  caster: boolean;
  /** Under the three men's head mounts: the mounts found, the head and eyeball shapes that cast, and the cigar's shapes and how many of them cast. */
  heads: { mounts: number; headShapes: number; casting: string[]; cigar: number; cigarCasting: number };
}
const TAKE = "hand.before-draw";
const FRAME = 33;

const counted = async (query: Record<string, string> = {}): Promise<Counted> => {
  const { page, close } = await openPage({ width: 320, height: 180, tier: "rough", seed: config.seed, query: { preset: TAKE, ...query } });
  try {
    return (await page.evaluate(
      async ({ seed, take, frame }: { seed: number; take: string; frame: number }) => {
        /* eslint-disable @typescript-eslint/no-explicit-any */
        const game = (window as any).vrPoker;
        const made = await game.makeTake({ preset: take, seed });
        await game.loadTake(made.text);
        game.still("room.v1", frame);
        let scene = (window as any).vrPokerWorld.lights.group;
        while (scene.parent) scene = scene.parent;
        const all = scene.getObjectByName("the game");
        const shapes: { o: any; mask: number; table: boolean; casts: boolean }[] = [];
        const walk = (o: any, table: boolean, seen: boolean): void => {
          const here = seen && o.visible;
          // The caster hangs beside the table's group and is the table's.
          if (here && (o.isMesh || o.isPoints || o.isLine || o.isSprite)) shapes.push({ o, mask: o.layers.mask, table: table || o.name === "table.caster", casts: !!o.castShadow });
          for (const c of o.children) walk(c, table, here);
        };
        for (const c of all.children) walk(c, c.name === "table", all.visible);
        const draws = (keep: (s: { table: boolean }) => boolean): number => {
          for (const s of shapes) s.o.layers.mask = keep(s) ? s.mask : 0;
          game.still("room.v1", frame);
          return game.stats().calls;
        };
        draws(() => true);
        const whole = draws(() => true);
        const empty = draws(() => false);
        const tableOnly = draws((s) => s.table);
        for (const s of shapes) if (s.table) s.o.castShadow = false;
        const tableNoShadow = draws((s) => s.table);
        for (const s of shapes) {
          s.o.castShadow = s.casts;
          s.o.layers.mask = s.mask;
        }
        // The heads and the lamp's pass (B1067 (2)): what hangs under each man's head mount, as the game drew it.
        const heads = { mounts: 0, headShapes: 0, casting: [] as string[], cigar: 0, cigarCasting: 0 };
        for (const man of ["sal", "vince", "donnie"]) {
          const mount = all.getObjectByName(`${man}_head_mount`);
          if (!mount) continue;
          heads.mounts++;
          const under = (o: any, inCigar: boolean): void => {
            const cigar = inCigar || o.name === "cigar";
            if (o.isMesh && cigar) {
              heads.cigar++;
              if (o.castShadow) heads.cigarCasting++;
            } else if (o.isMesh && (o.name === "head" || /^eyeball_[LR](_\d+)?$/.test(o.name))) {
              heads.headShapes++;
              if (o.castShadow) heads.casting.push(`${man} ${o.name}`);
            }
            for (const c of o.children) under(c, cigar);
          };
          under(mount, false);
        }
        return { frame: whole - empty, tableLamp: tableOnly - tableNoShadow, tableMain: tableNoShadow - empty, caster: !!scene.getObjectByName("table.caster"), heads };
        /* eslint-enable @typescript-eslint/no-explicit-any */
      },
      { seed: config.seed, take: TAKE, frame: FRAME },
    )) as Counted;
  } finally {
    await close();
  }
};

/** The game as it stands, counted once for the tests that read it. */
let stands: Promise<Counted> | null = null;
const asItStands = (): Promise<Counted> => (stands ??= counted());

describe("the seated frame on the rough tier: the table's lamp's pass and the frame's draws (B967)", () => {
  it("as it stands: the table's lamp's pass is 6 draws or fewer and the frame 100 or fewer", async () => {
    const r = await asItStands();
    console.log(`MEASURED rough, ${TAKE} frame ${FRAME}, room.v1, 320 by 180: the frame ${r.frame} draws; the table ${r.tableMain} in the main pass and ${r.tableLamp} in the lamp's pass`);
    expect(r.caster).toBe(true);
    expect(r.tableLamp).toBeLessThanOrEqual(6);
    expect(r.frame).toBeLessThanOrEqual(100);
  }, 180000);

  // What the change takes away is held as a difference, not as a total: the frame's total moves with every
  // builder's shapes. MEASURED with the heads of the join 4a1e7ed3: 92 draws as it stands and 105 with both asked
  // off; with Brandon's heads (agent/tripo-heads-in-game ac647ab8, which draw 5 fewer): 87 and 100. The table's
  // lamp's pass 6 and 19 on both: 13 draws.
  it("with both asked off the lamp's pass is over 8 and the frame draws that many more: what the change takes away", async () => {
    const now = await asItStands();
    const r = await counted({ tableOneCaster: "0", tableRestNoShadow: "none" });
    console.log(`MEASURED rough, both asked off: the frame ${r.frame} draws (as it stands ${now.frame}); the table ${r.tableMain} in the main pass and ${r.tableLamp} in the lamp's pass (as it stands ${now.tableLamp})`);
    expect(r.caster).toBe(false);
    expect(r.tableLamp).toBeGreaterThan(8);
    expect(r.tableMain).toBe(now.tableMain);
    expect(r.frame - now.frame).toBe(r.tableLamp - now.tableLamp);
  }, 180000);
});

// The lead's ruling B1067 (2), Dec 5, 2026: on rough no head and no eyeball of the three men is in the lamp's
// shadow pass, and Sal's cigar is (src/faces/headcast.ts; with the cigar out too, hand.whole frame 260 changes
// 406 pixels of 1280 by 720). Read on the drawn game: the page of the first test above, and one page more with the heads asked back.
describe("the rough heads and the lamp's pass in the drawn game (B1067 (2))", () => {
  it("no head and no eyeball casts; Sal's cigar casts; asked back with ?headsCast=1 the heads cast and the frame draws more", async () => {
    const r = await asItStands();
    const back = await counted({ headsCast: "1" });
    console.log(`MEASURED rough, ${TAKE} frame ${FRAME}: ${r.heads.mounts} head mounts, ${r.heads.headShapes} head and eyeball shapes, casting: ${r.heads.casting.join(", ") || "none"}; the cigar ${r.heads.cigarCasting} of ${r.heads.cigar} shapes casting; the frame ${r.frame} draws. With ?headsCast=1: casting ${back.heads.casting.join(", ") || "none"}; the frame ${back.frame} draws`);
    expect(r.heads.mounts).toBe(3);
    expect(r.heads.headShapes).toBeGreaterThanOrEqual(9);
    expect(r.heads.casting).toEqual([]);
    expect(r.heads.cigar).toBeGreaterThan(0);
    expect(r.heads.cigarCasting).toBe(r.heads.cigar);
    expect(back.heads.casting.length).toBeGreaterThanOrEqual(3);
    expect(back.heads.cigarCasting).toBe(back.heads.cigar);
    expect(back.frame).toBeGreaterThan(r.frame);
  }, 180000);
});

// The lead's rulings B1765 (2), B1969 and B2032 (1) to (3), Dec 6, 2026: the heads stay out of the lamp's pass
// on rough, and that this loses nothing seen is pinned here. hand.whole from the seat at 1280 by 720, the heads
// in the pass against out in one page. MEASURED on 81685149 (the join's scratch after batch (a)): every tenth
// frame 0 to 3420, 343 of 343 the same bytes both ways. The twelve frames below are the ten that differed on
// earlier heads and the two that bound the first run of them:
//   a06ad906 and main's tip aa7af350: 930 106 px, 940 131, 950 398, 960 678, 970 505 (steps 6, 7, 12, 13, 18);
//     1040 8 px, 1110 6, 1120 195, 2280 12, 3160 54 (steps 11, 16, 13, 11, 5); 920 and 980 the same bytes.
//   83d52402 (batch (a)): 930 106 px, 940 132, 950 409, 960 678, 970 504, 2280 12 (steps 7, 8, 12, 14, 19, 11).
//   81685149 and ac150967 (next19, merged under this commit): the twelve the same bytes, 1 draw more in the pass.
// Three rows of four frames, each with a limit of 120,000 ms (the lead's B2095 (2): the two rows before held
// 360,000 ms between them and the three hold the same, so the split lengthens no limit). MEASURED alone on the
// packer's machine on 4a9d9ac8 (next20's tip): 56,885 ms, 56,687 ms and 54,494 ms, each under half its limit.
// As two rows the eight frames took 84,453 ms on ac150967 and 101,075 ms on 4a9d9ac8, and the four 56,296 ms
// and 56,673 ms, of 180,000. If a head's pose brings a shadow back at one of them the
// row goes red with the pixels that differ and the largest step, and the lead rules again; the bound goes
// upward only with the lead's word.
const HEADS_TAKE = "hand.whole";
const HEADS_FRAMES_A = [920, 930, 940, 950];
const HEADS_FRAMES_B = [960, 970, 980, 2280];
const HEADS_FRAMES_C = [1040, 1110, 1120, 3160];
const HEADS_ROW_LIMIT_MS = 120000;
interface LossRow {
  frame: number;
  shapes: number;
  drawsOut: number;
  drawsIn: number;
  px: number;
  step: number;
}
const headsInAgainstOut = async (frames: number[]): Promise<LossRow[]> => {
  const { page, close } = await openPage({ width: 1280, height: 720, tier: "rough", seed: config.seed, query: { preset: HEADS_TAKE, headsCast: "1" } });
  let rows: LossRow[] = [];
  try {
    rows = (await page.evaluate(
      async ({ seed, take, frames }: { seed: number; take: string; frames: number[] }) => {
        /* eslint-disable @typescript-eslint/no-explicit-any */
        const game = (window as any).vrPoker;
        const made = await game.makeTake({ preset: take, seed });
        await game.loadTake(made.text);
        game.still("room.v1", 0);
        let scene = (window as any).vrPokerWorld.lights.group;
        while (scene.parent) scene = scene.parent;
        const all = scene.getObjectByName("the game");
        const pixels = async (url: string): Promise<Uint8ClampedArray> => {
          const img = new Image();
          await new Promise<void>((res, rej) => {
            img.onload = () => res();
            img.onerror = () => rej(new Error("the picture did not load"));
            img.src = url;
          });
          const c = document.createElement("canvas");
          c.width = img.width;
          c.height = img.height;
          const ctx = c.getContext("2d", { willReadFrequently: true })!;
          ctx.drawImage(img, 0, 0);
          return ctx.getImageData(0, 0, img.width, img.height).data;
        };
        const out: { frame: number; shapes: number; drawsOut: number; drawsIn: number; px: number; step: number }[] = [];
        for (const frame of frames) {
          // The shapes are found again at each frame: the game may swap what hangs under a mount.
          const heads: any[] = [];
          const walk = (o: any, under: boolean): void => {
            const u = under || /^(sal|vince|donnie)_head_mount$/.test(o.name);
            if (u && o.isMesh && o.castShadow && (o.name === "head" || /^eyeball_[LR](_\d+)?$/.test(o.name))) heads.push(o);
            for (const c of o.children) walk(c, u);
          };
          walk(all, false);
          for (const o of heads) o.castShadow = false;
          const off = game.still("room.v1", frame) as string;
          const drawsOut = game.stats().calls as number;
          for (const o of heads) o.castShadow = true;
          const on = game.still("room.v1", frame) as string;
          const drawsIn = game.stats().calls as number;
          let px = 0;
          let step = 0;
          if (off !== on) {
            const a = await pixels(off);
            const b = await pixels(on);
            for (let i = 0; i < a.length; i += 4) {
              const d = Math.max(Math.abs(a[i]! - b[i]!), Math.abs(a[i + 1]! - b[i + 1]!), Math.abs(a[i + 2]! - b[i + 2]!));
              if (d > 0) px++;
              if (d > step) step = d;
            }
          }
          out.push({ frame, shapes: heads.length, drawsOut, drawsIn, px, step });
        }
        return out;
        /* eslint-enable @typescript-eslint/no-explicit-any */
      },
      { seed: config.seed, take: HEADS_TAKE, frames },
    )) as LossRow[];
  } finally {
    await close();
  }
  console.log(`MEASURED rough, ${HEADS_TAKE}, room.v1, 1280 by 720, the heads in the lamp's pass against out: ${rows.map((r) => `frame ${r.frame} ${r.px} px, step ${r.step}, ${r.drawsIn} draws against ${r.drawsOut}`).join("; ")}`);
  return rows;
};
const sameBytes = (rows: LossRow[], frames: number[]): void => {
  expect(rows.map((r) => r.frame)).toEqual(frames);
  for (const r of rows) {
    // The reading is a reading only if the heads were switched: three or more shapes, and more draws with them in.
    expect(r.shapes, `frame ${r.frame}: the head and eyeball shapes switched`).toBeGreaterThanOrEqual(3);
    expect(r.drawsIn, `frame ${r.frame}: draws with the heads in the pass`).toBeGreaterThan(r.drawsOut);
    expect(r.px, `frame ${r.frame}: pixels that differ (the largest step ${r.step} of 255)`).toBe(0);
  }
};
describe("what the rough heads out of the lamp's pass lose (B1765 (2), B2032)", () => {
  it(`${HEADS_TAKE} from the seat at 1280 by 720, the heads in the lamp's pass against out: frames ${HEADS_FRAMES_A.join(", ")} are the same bytes`, async () => {
    sameBytes(await headsInAgainstOut(HEADS_FRAMES_A), HEADS_FRAMES_A);
  }, HEADS_ROW_LIMIT_MS);
  it(`the same at the frames ${HEADS_FRAMES_B.join(", ")}: the same bytes`, async () => {
    sameBytes(await headsInAgainstOut(HEADS_FRAMES_B), HEADS_FRAMES_B);
  }, HEADS_ROW_LIMIT_MS);
  it(`the same at the frames ${HEADS_FRAMES_C.join(", ")}, which differed on earlier heads: the same bytes`, async () => {
    sameBytes(await headsInAgainstOut(HEADS_FRAMES_C), HEADS_FRAMES_C);
  }, HEADS_ROW_LIMIT_MS);
});
