// THE THREE DARTS OF ONE ORDER AS THE READERS READ THEM: THREE RED TAILS, NOT ONE RED SHAPE (the lead's B4730 (2)
// and B4744 (3), Dec 9, 2026).
//
// FOUND by the two readers of the darts' sheet (m365, ka7 and rq3): in every picture of every lot (as it stood, the
// eighth turn alone, the eighth turn with a turn and a slide of each dart's own) the three red tails are ONE joined
// red shape, never three. The row beside this one (tests/shop.dartsapart.browser.test.ts) counts cloth px between the
// flights' middle lines and passes on 3 px of 113: it does not hold what the readers read. This row is their measure.
//
// THE ROW. Tick 1080 of the take shop.darts, the view "eyes" as tools/still.mjs draws it, on both tiers, FROM THE
// SEAT (1360 by 765) and CLOSE (the same view at 2720 by 1530, twice the px on the same darts): no px of one
// tail's red lies against a px of another tail's red, by a side or by a corner, nor on it.
//
// HOW IT IS MEASURED, with no number of its own. A tail's red is read from the shapes AS DRAWN and from the picture:
// a px belongs to a dart's tail when its middle lies inside one of that dart's red triangles (its tail's shaft and
// its fins: every corner of the triangle red) through the still's own camera, AND the px in the picture is redder
// than it is green (the cloth is greener than it is red). Two px lie against one another when they are the same px
// or neighbours by a side or by a corner.
//
// RED BY NAME (B4744 (3)): the flights are 17.0 mm across as they lie and the darts 20 mm from middle to middle,
// so the room between two tails is 3.0 mm, under a px from the seat. Its way to passing is the darts' lay on the
// table (src/scenes/table/bought.ts, the table's file), not the shop's shape.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
// @ts-expect-error plain JavaScript helpers shared with the tools
import { openPage } from "../tools/lib/page.mjs";
import { config } from "../src/core/config";

const TAKE = "shop.darts";
const TICK = 1080;
const VIEWS = [
  { name: "from the seat", width: 1360, height: 765 },
  { name: "close", width: 2720, height: 1530 },
] as const;
const TIERS = ["rough", "film"] as const;
type Tier = (typeof TIERS)[number];

/** `red`: the dart's red triangles in the room, nine numbers a triangle. */
interface DartRead { id: string; red: number[] }
interface Read { w: number; h: number; lens: { inverse: number[]; projection: number[] }; darts: DartRead[]; box: { x0: number; y0: number; x1: number; y1: number }; rgb: number[] }

const read = async (tier: Tier, width: number, height: number): Promise<Read> => {
  const { page, close } = await openPage({ width, height, tier, seed: config.seed, query: { preset: TAKE } });
  try {
    return (await page.evaluate(
      async ({ seed, take, frame }: { seed: number; take: string; frame: number }) => {
        /* eslint-disable @typescript-eslint/no-explicit-any */
        const w = window as any;
        const v = w.vrPoker;
        const made = await v.makeTake({ preset: take, seed });
        await v.loadTake(made.text);
        let scene = w.vrPokerWorld.lights.group;
        while (scene.parent) scene = scene.parent;
        let lens: { inverse: number[]; projection: number[] } | null = null;
        const was = scene.onBeforeRender;
        scene.onBeforeRender = function (...a: any[]) {
          if (!lens && a[2] && a[2].isPerspectiveCamera) lens = { inverse: Array.from(a[2].matrixWorldInverse.elements), projection: Array.from(a[2].projectionMatrix.elements) };
          return was.apply(this, a);
        };
        const url: string = await v.still("eyes", frame);
        scene.onBeforeRender = was;
        const img = new Image();
        img.src = url;
        await img.decode();
        const px = (x: number, y: number, z: number): [number, number] => {
          const a = lens!.inverse;
          const b = lens!.projection;
          const cx = a[0] * x + a[4] * y + a[8] * z + a[12];
          const cy = a[1] * x + a[5] * y + a[9] * z + a[13];
          const cz = a[2] * x + a[6] * y + a[10] * z + a[14];
          const nx = b[0] * cx + b[4] * cy + b[8] * cz + b[12];
          const ny = b[1] * cx + b[5] * cy + b[9] * cz + b[13];
          const nw = b[3] * cx + b[7] * cy + b[11] * cz + b[15];
          return [((nx / nw + 1) / 2) * img.naturalWidth, ((1 - ny / nw) / 2) * img.naturalHeight];
        };
        // The darts as drawn: each triangle whose three corners are red, in the room.
        const darts: { id: string; red: number[] }[] = [];
        let x0 = Infinity;
        let y0 = Infinity;
        let x1 = -Infinity;
        let y1 = -Infinity;
        scene.traverse((o: any) => {
          if (!o.userData || o.userData.kind !== "dart" || typeof o.userData.thingId !== "string") return;
          o.updateMatrixWorld(true);
          const red: number[] = [];
          o.traverse((m: any) => {
            if (!m.isMesh) return;
            const mat = Array.isArray(m.material) ? m.material[0] : m.material;
            const at = m.geometry.attributes.position;
            const own = mat.vertexColors ? m.geometry.attributes.color : undefined;
            const index = m.geometry.index;
            const e = m.matrixWorld.elements;
            const isRed = (i: number): boolean => mat.color.r * (own ? own.getX(i) : 1) > 2 * mat.color.g * (own ? own.getY(i) : 1);
            const n = index ? index.count : at.count;
            for (let k = 0; k + 2 < n; k += 3) {
              const tri = [0, 1, 2].map((c) => (index ? index.getX(k + c) : k + c));
              if (!tri.every(isRed)) continue;
              for (const i of tri) {
                const x = at.getX(i);
                const y = at.getY(i);
                const z = at.getZ(i);
                const p = [e[0] * x + e[4] * y + e[8] * z + e[12], e[1] * x + e[5] * y + e[9] * z + e[13], e[2] * x + e[6] * y + e[10] * z + e[14]];
                red.push(p[0], p[1], p[2]);
                const [sx, sy] = px(p[0], p[1], p[2]);
                x0 = Math.min(x0, sx);
                y0 = Math.min(y0, sy);
                x1 = Math.max(x1, sx);
                y1 = Math.max(y1, sy);
              }
            }
          });
          darts.push({ id: o.userData.thingId, red });
        });
        // The part of the picture the tails stand in, 4 px about it.
        const box = Number.isFinite(x0) ? { x0: Math.max(0, Math.floor(x0) - 4), y0: Math.max(0, Math.floor(y0) - 4), x1: Math.min(img.naturalWidth - 1, Math.ceil(x1) + 4), y1: Math.min(img.naturalHeight - 1, Math.ceil(y1) + 4) } : { x0: 0, y0: 0, x1: 0, y1: 0 };
        const c = document.createElement("canvas");
        c.width = img.naturalWidth;
        c.height = img.naturalHeight;
        const g2 = c.getContext("2d", { willReadFrequently: true }) as CanvasRenderingContext2D;
        g2.drawImage(img, 0, 0);
        const bw = box.x1 - box.x0 + 1;
        const bh = box.y1 - box.y0 + 1;
        const data = g2.getImageData(box.x0, box.y0, bw, bh).data;
        const rgb: number[] = [];
        for (let i = 0; i < bw * bh; i++) rgb.push(data[i * 4], data[i * 4 + 1], data[i * 4 + 2]);
        return { w: img.naturalWidth, h: img.naturalHeight, lens, darts, box, rgb };
        /* eslint-enable @typescript-eslint/no-explicit-any */
      },
      { seed: config.seed, take: TAKE, frame: TICK / (config.clock.tickHz / config.clock.captureFps) },
    )) as Read;
  } finally {
    await close();
  }
};

/** Each dart's tail in the picture: 1 where a px of the read box is that tail's red (see the head of this file). */
const tailsOf = (r: Read): { id: string; mask: Uint8Array; px: number; middle: number }[] => {
  const bw = r.box.x1 - r.box.x0 + 1;
  const bh = r.box.y1 - r.box.y0 + 1;
  const a = r.lens.inverse;
  const b = r.lens.projection;
  const through = (x: number, y: number, z: number): [number, number] => {
    const cx = a[0] * x + a[4] * y + a[8] * z + a[12];
    const cy = a[1] * x + a[5] * y + a[9] * z + a[13];
    const cz = a[2] * x + a[6] * y + a[10] * z + a[14];
    const nx = b[0] * cx + b[4] * cy + b[8] * cz + b[12];
    const ny = b[1] * cx + b[5] * cy + b[9] * cz + b[13];
    const nw = b[3] * cx + b[7] * cy + b[11] * cz + b[15];
    return [((nx / nw + 1) / 2) * r.w, ((1 - ny / nw) / 2) * r.h];
  };
  return r.darts
    .map((d) => {
      const mask = new Uint8Array(bw * bh);
      let sumX = 0;
      let corners = 0;
      for (let k = 0; k + 8 < d.red.length; k += 9) {
        const p = [0, 1, 2].map((c) => through(d.red[k + c * 3], d.red[k + c * 3 + 1], d.red[k + c * 3 + 2]));
        for (const q of p) {
          sumX += q[0];
          corners++;
        }
        const xa = Math.max(r.box.x0, Math.floor(Math.min(p[0][0], p[1][0], p[2][0])));
        const xb = Math.min(r.box.x1, Math.ceil(Math.max(p[0][0], p[1][0], p[2][0])));
        const ya = Math.max(r.box.y0, Math.floor(Math.min(p[0][1], p[1][1], p[2][1])));
        const yb = Math.min(r.box.y1, Math.ceil(Math.max(p[0][1], p[1][1], p[2][1])));
        const side = (i: number, x: number, y: number): number => (p[(i + 1) % 3][0] - p[i][0]) * (y - p[i][1]) - (p[(i + 1) % 3][1] - p[i][1]) * (x - p[i][0]);
        for (let y = ya; y <= yb; y++)
          for (let x = xa; x <= xb; x++) {
            const s = [0, 1, 2].map((i) => side(i, x + 0.5, y + 0.5));
            if (!(s.every((v) => v >= 0) || s.every((v) => v <= 0))) continue;
            const at = (y - r.box.y0) * bw + (x - r.box.x0);
            // redder than it is green in the picture
            if (r.rgb[at * 3] > r.rgb[at * 3 + 1]) mask[at] = 1;
          }
      }
      let px = 0;
      for (let i = 0; i < mask.length; i++) px += mask[i];
      return { id: d.id, mask, px, middle: corners > 0 ? sumX / corners : 0 };
    })
    .sort((p, q) => p.middle - q.middle);
};

/** How many px of one tail's red are a px of the other's, or lie against one by a side or by a corner. */
const against = (r: Read, one: Uint8Array, other: Uint8Array): number => {
  const bw = r.box.x1 - r.box.x0 + 1;
  const bh = r.box.y1 - r.box.y0 + 1;
  let n = 0;
  for (let y = 0; y < bh; y++)
    for (let x = 0; x < bw; x++) {
      if (!one[y * bw + x]) continue;
      let hit = false;
      for (let dy = -1; dy <= 1 && !hit; dy++)
        for (let dx = -1; dx <= 1; dx++) {
          const xx = x + dx;
          const yy = y + dy;
          if (xx < 0 || yy < 0 || xx >= bw || yy >= bh) continue;
          if (other[yy * bw + xx]) {
            hit = true;
            break;
          }
        }
      if (hit) n++;
    }
  return n;
};

describe("the three darts of one order as the readers read them: three red tails, no px of one against the next (B4730 (2), B4744 (3))", () => {
  const reads = new Map<string, Read>();
  beforeAll(async () => {
    // One page at a time.
    for (const tier of TIERS) for (const view of VIEWS) reads.set(`${tier} ${view.name}`, await read(tier, view.width, view.height));
  }, 900_000);
  afterAll(() => reads.clear());

  for (const tier of TIERS)
    for (const view of VIEWS) {
      it(`${tier}, ${view.name} (${view.width} by ${view.height}): three darts are drawn, and each one's tail has red px of its own in the picture`, () => {
        const r = reads.get(`${tier} ${view.name}`)!;
        expect([r.w, r.h]).toEqual([view.width, view.height]);
        expect(r.darts.length).toBe(config.shop.dartsPerBuy);
        const tails = tailsOf(r);
        console.log(`MEASURED ${tier}, ${TAKE}, tick ${TICK}, ${view.name} at ${view.width}x${view.height}: ${tails.map((t) => `${t.id}: ${t.px} red px`).join("; ")}; read box ${r.box.x1 - r.box.x0 + 1} by ${r.box.y1 - r.box.y0 + 1} px`);
        for (const t of tails) expect(t.px, t.id).toBeGreaterThan(0);
      });

      it(`${tier}, ${view.name} (${view.width} by ${view.height}): THE THREE TAILS ARE THREE RED SHAPES: 0 px of one tail's red against the next by a side or by a corner`, () => {
        const r = reads.get(`${tier} ${view.name}`)!;
        const tails = tailsOf(r);
        const pairs: { between: string; px: number }[] = [];
        for (let i = 0; i < tails.length; i++) for (let j = i + 1; j < tails.length; j++) pairs.push({ between: `${tails[i].id} and ${tails[j].id}`, px: against(r, tails[i].mask, tails[j].mask) + against(r, tails[j].mask, tails[i].mask) });
        const told = pairs.map((p) => `${p.between}: ${p.px} px against one another`).join("; ");
        console.log(`MEASURED ${tier}, ${TAKE}, tick ${TICK}, ${view.name} at ${view.width}x${view.height}: ${told}`);
        expect(pairs.length, told).toBe((config.shop.dartsPerBuy * (config.shop.dartsPerBuy - 1)) / 2);
        for (const p of pairs) expect(p.px, told).toBe(0);
      });
    }
});
