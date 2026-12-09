// THE THREE DARTS OF ONE ORDER ON THE CLOTH, FROM THE SEAT: CLOTH BETWEEN THEIR FLIGHTS (the lead's B4430, B4576 (3),
// Dec 8, 2026).
//
// FOUND by the readers of the things' sheet: the three darts' flights read as one red band, 70 to 94 px wide. PRINTED
// (the shop, Mail 124): a dart is drawn 22.0 mm across its flights and 140.0 mm long; the three of an order lie in
// one turn, 20 mm from middle to middle (the kind's 12 mm and the table's 8 mm beside, src/scenes/table/bought.ts),
// so the flights overlap by 2.0 mm and there is no cloth between them. NOT MET, by name.
//
// THE ROW. From the seat (the view "eyes", as tools/still.mjs draws it) at 1360 by 765, tick 1080 of the take
// shop.darts (the order lies on the first place of the darts' list), on both tiers: between the flights of each two
// neighbouring darts, cloth shows.
//
// HOW IT IS MEASURED, with no number of its own. The flights are read from the shapes AS DRAWN: a dart's red corners
// (its tail's shaft and its four fins) and its other corners (barrel and point) each lie evenly about the dart's
// length, so the line through their two middles is the dart's length; the fins' corners are the red ones further
// from that line than half way between the nearest and the furthest red corner; the flights' middle line runs along
// the length from the fins' first corner to their last. Between two neighbouring darts the place read is the
// four-cornered patch of the picture between their two flights' middle lines. A px of that patch is cloth when it is
// greener than it is red (the cloth is green; the flights are red).
//
// THE SECOND ROW holds the trial to the table's lists (B4576 (3): "no dart further out of the order's outline than
// today"): no corner of a dart as drawn lies further out of the order's outline (src/scenes/table/bought.ts,
// orderKind) than a corner of the dart as its maker builds it and the table lays it.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import * as THREE from "three";
// @ts-expect-error plain JavaScript helpers shared with the tools
import { openPage } from "../tools/lib/page.mjs";
import { config } from "../src/core/config";
import { KINDS } from "../src/scenes/table/kinds";
import { memberStep, orderKind } from "../src/scenes/table/bought";
import { orderUidOfThing, thingIdsOfOrder } from "../src/shop/buying";
import { buildShopKindMesh } from "../src/shop/props3d";

const TAKE = "shop.darts";
const TICK = 1080;
const SIZE = { width: 1360, height: 765 } as const;
const TIERS = ["film", "rough"] as const;
type Tier = (typeof TIERS)[number];

interface DartRead { id: string; p: number[]; q: number[]; corners: number[] }
interface Read { w: number; h: number; lens: { inverse: number[]; projection: number[] }; darts: DartRead[]; box: { x0: number; y0: number; x1: number; y1: number }; rgb: number[] }

const read = async (tier: Tier): Promise<Read> => {
  const { page, close } = await openPage({ ...SIZE, tier, seed: config.seed, query: { preset: TAKE } });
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
        // The darts as drawn: each corner of each shape in the room, and whether it is red (r, g, b times 4 a corner: x, y, z, red).
        const darts: { id: string; p: number[]; q: number[]; corners: number[] }[] = [];
        scene.traverse((o: any) => {
          if (!o.userData || o.userData.kind !== "dart" || typeof o.userData.thingId !== "string" || !Array.isArray(o.userData.middle)) return;
          o.updateMatrixWorld(true);
          const corners: number[] = [];
          o.traverse((m: any) => {
            if (!m.isMesh) return;
            const mat = Array.isArray(m.material) ? m.material[0] : m.material;
            const at = m.geometry.attributes.position;
            const own = mat.vertexColors ? m.geometry.attributes.color : undefined;
            const e = m.matrixWorld.elements;
            for (let i = 0; i < at.count; i++) {
              const x = at.getX(i);
              const y = at.getY(i);
              const z = at.getZ(i);
              const r = mat.color.r * (own ? own.getX(i) : 1);
              const g = mat.color.g * (own ? own.getY(i) : 1);
              corners.push(e[0] * x + e[4] * y + e[8] * z + e[12], e[1] * x + e[5] * y + e[9] * z + e[13], e[2] * x + e[6] * y + e[10] * z + e[14], r > 2 * g ? 1 : 0);
            }
          });
          // The thing's own place: the model's middle point in the room.
          const mid = o.userData.middle as number[];
          const e = o.matrixWorld.elements;
          const k = o.scale.x;
          const p = [e[0] * (mid[0] / k) + e[4] * (mid[1] / k) + e[8] * (mid[2] / k) + e[12], e[1] * (mid[0] / k) + e[5] * (mid[1] / k) + e[9] * (mid[2] / k) + e[13], e[2] * (mid[0] / k) + e[6] * (mid[1] / k) + e[10] * (mid[2] / k) + e[14]];
          darts.push({ id: o.userData.thingId, p, q: o.quaternion.toArray(), corners });
        });
        // The part of the picture the darts stand in, 4 px about it.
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
        let x0 = Infinity;
        let y0 = Infinity;
        let x1 = -Infinity;
        let y1 = -Infinity;
        for (const d of darts)
          for (let i = 0; i < d.corners.length; i += 4) {
            const [x, y] = px(d.corners[i], d.corners[i + 1], d.corners[i + 2]);
            x0 = Math.min(x0, x);
            y0 = Math.min(y0, y);
            x1 = Math.max(x1, x);
            y1 = Math.max(y1, y);
          }
        const box = darts.length > 0 ? { x0: Math.max(0, Math.floor(x0) - 4), y0: Math.max(0, Math.floor(y0) - 4), x1: Math.min(img.naturalWidth - 1, Math.ceil(x1) + 4), y1: Math.min(img.naturalHeight - 1, Math.ceil(y1) + 4) } : { x0: 0, y0: 0, x1: 0, y1: 0 };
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

interface Flights { id: string; first: THREE.Vector3; last: THREE.Vector3; acrossM: number; longM: number }

/** The flights' middle line of one dart as drawn (see the head of this file). */
const flightsOf = (d: DartRead): Flights => {
  const red: THREE.Vector3[] = [];
  const other: THREE.Vector3[] = [];
  for (let i = 0; i < d.corners.length; i += 4) (d.corners[i + 3] === 1 ? red : other).push(new THREE.Vector3(d.corners[i], d.corners[i + 1], d.corners[i + 2]));
  const middleOf = (list: THREE.Vector3[]): THREE.Vector3 => list.reduce((s, v) => s.add(v), new THREE.Vector3()).divideScalar(Math.max(1, list.length));
  const tail = middleOf(red);
  const along = middleOf(other).sub(tail).normalize();
  const off = red.map((v) => {
    const rel = v.clone().sub(tail);
    const s = rel.dot(along);
    return { s, far: rel.addScaledVector(along, -s).length() };
  });
  const least = Math.min(...off.map((o) => o.far));
  const most = Math.max(...off.map((o) => o.far));
  const fins = off.filter((o) => o.far > (least + most) / 2);
  const s0 = Math.min(...fins.map((o) => o.s));
  const s1 = Math.max(...fins.map((o) => o.s));
  return { id: d.id, first: tail.clone().addScaledVector(along, s0), last: tail.clone().addScaledVector(along, s1), acrossM: 2 * most, longM: s1 - s0 };
};

describe("the three darts of one order on the cloth, from the seat: cloth shows between their flights (B4430, B4576 (3))", () => {
  const reads = new Map<Tier, Read>();
  beforeAll(async () => {
    // One page at a time.
    for (const tier of TIERS) reads.set(tier, await read(tier));
  }, 240_000);
  afterAll(() => reads.clear());

  const pxOf = (r: Read, v: THREE.Vector3): [number, number] => {
    const n = v.clone().applyMatrix4(new THREE.Matrix4().fromArray(r.lens.inverse)).applyMatrix4(new THREE.Matrix4().fromArray(r.lens.projection));
    return [((n.x + 1) / 2) * r.w, ((1 - n.y) / 2) * r.h];
  };
  /** The darts' flights in the picture, from the left to the right. */
  const across = (r: Read): { f: Flights; a: [number, number]; b: [number, number] }[] =>
    r.darts
      .map((d) => flightsOf(d))
      .map((f) => ({ f, a: pxOf(r, f.first), b: pxOf(r, f.last) }))
      .sort((p, q) => p.a[0] + p.b[0] - (q.a[0] + q.b[0]));
  const inside = (quad: [number, number][], x: number, y: number): boolean => {
    let sign = 0;
    for (let i = 0; i < 4; i++) {
      const [ax, ay] = quad[i];
      const [bx, by] = quad[(i + 1) % 4];
      const side = (bx - ax) * (y - ay) - (by - ay) * (x - ax);
      if (side === 0) continue;
      if (sign === 0) sign = Math.sign(side);
      else if (Math.sign(side) !== sign) return false;
    }
    return true;
  };

  for (const tier of TIERS) {
    it(`${tier}: three darts are drawn, and the reading finds each one's flights as the maker builds them`, () => {
      const r = reads.get(tier)!;
      expect([r.w, r.h]).toEqual([SIZE.width, SIZE.height]);
      expect(r.darts.length).toBe(config.shop.dartsPerBuy);
      // The dart as its maker builds it, scaled as the shop draws it (its longest side the kind's).
      const row = KINDS.dart;
      const model = buildShopKindMesh("dart", null, { shape: row.shape, size: row.size, colour: row.colour });
      model.updateMatrixWorld(true);
      const size = new THREE.Box3().setFromObject(model).getSize(new THREE.Vector3());
      const k = row.size[2] / size.z;
      const fl = r.darts.map((d) => flightsOf(d));
      console.log(`MEASURED ${tier}, ${TAKE}, tick ${TICK}: ${fl.map((f) => `${f.id}: flights ${(f.acrossM * 1000).toFixed(1)} mm from corner to corner across, ${(f.longM * 1000).toFixed(1)} mm long, their middle line from (${f.first.toArray().map((x) => x.toFixed(4)).join(", ")}) to (${f.last.toArray().map((x) => x.toFixed(4)).join(", ")})`).join("; ")}; the maker's dart is ${(size.x * k * 1000).toFixed(1)} mm across`);
      for (const f of fl) {
        // From corner to corner a flight is no less than its width and no more than its width's diagonal.
        expect(f.acrossM).toBeGreaterThanOrEqual(size.x * k - 1e-6);
        expect(f.acrossM).toBeLessThanOrEqual(size.x * k * Math.SQRT2);
        expect(f.longM).toBeGreaterThan(0);
      }
    });

    it(`${tier}: CLOTH SHOWS BETWEEN THE FLIGHTS OF EACH TWO NEIGHBOURING DARTS, from the seat`, () => {
      const r = reads.get(tier)!;
      const order = across(r);
      const bw = r.box.x1 - r.box.x0 + 1;
      const gaps: { between: string; px: number; cloth: number }[] = [];
      for (let i = 0; i + 1 < order.length; i++) {
        const quad: [number, number][] = [order[i].a, order[i].b, order[i + 1].b, order[i + 1].a];
        let px = 0;
        let cloth = 0;
        for (let y = r.box.y0; y <= r.box.y1; y++)
          for (let x = r.box.x0; x <= r.box.x1; x++) {
            if (!inside(quad, x + 0.5, y + 0.5)) continue;
            px++;
            const at = ((y - r.box.y0) * bw + (x - r.box.x0)) * 3;
            if (r.rgb[at + 1] > r.rgb[at]) cloth++;
          }
        gaps.push({ between: `${order[i].f.id} and ${order[i + 1].f.id}`, px, cloth });
      }
      const told = gaps.map((g) => `between the flights of ${g.between}: ${g.cloth} cloth px of ${g.px}`).join("; ");
      console.log(`MEASURED ${tier}, ${TAKE}, tick ${TICK}, from the seat at ${SIZE.width}x${SIZE.height}: ${told}`);
      expect(gaps.length, told).toBe(config.shop.dartsPerBuy - 1);
      for (const g of gaps) {
        expect(g.px, told).toBeGreaterThan(0);
        expect(g.cloth, told).toBeGreaterThan(0);
      }
    });

    it(`${tier}: no corner of a dart as drawn lies further out of the order's outline than the maker's dart as the table lays it`, () => {
      const r = reads.get(tier)!;
      const outline = orderKind("darts")!.size;
      const row = KINDS.dart;
      const model = buildShopKindMesh("dart", null, { shape: row.shape, size: row.size, colour: row.colour });
      model.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(model);
      const size = box.getSize(new THREE.Vector3());
      const k = row.size[2] / size.z;
      // Out of the outline across and along, of the maker's dart at the order's outermost step.
      const step = Math.abs(memberStep("darts", 0, 0)[0]);
      const outOf = (x: number, z: number): number => Math.hypot(Math.max(0, Math.abs(x) - outline[0] / 2), Math.max(0, Math.abs(z) - outline[2] / 2));
      const asLaid = outOf(step + (size.x * k) / 2, (size.z * k) / 2);
      // Each thing carries the outline: in the thing's own place and turn, the outline's middle is the thing's step back.
      let worst = { out: 0, id: "" };
      for (const d of r.darts) {
        const n = thingIdsOfOrder(orderUidOfThing(d.id) ?? "", config.shop.dartsPerBuy).indexOf(d.id);
        expect(n, d.id).toBeGreaterThanOrEqual(0);
        const own = memberStep("darts", n, 0)[0];
        const place = new THREE.Vector3().fromArray(d.p);
        const back = new THREE.Quaternion().fromArray(d.q).invert();
        for (let i = 0; i < d.corners.length; i += 4) {
          const rel = new THREE.Vector3(d.corners[i], d.corners[i + 1], d.corners[i + 2]).sub(place).applyQuaternion(back);
          const out = outOf(rel.x + own, rel.z);
          if (out > worst.out) worst = { out, id: d.id };
        }
      }
      const told = `the order's outline is ${(outline[0] * 1000).toFixed(1)} by ${(outline[2] * 1000).toFixed(1)} mm; the maker's dart as the table lays it is ${(asLaid * 1000).toFixed(2)} mm out of it; the furthest corner drawn is ${(worst.out * 1000).toFixed(2)} mm out (${worst.id})`;
      console.log(`MEASURED ${tier}, ${TAKE}, tick ${TICK}: ${told}`);
      expect(worst.out, told).toBeLessThanOrEqual(asLaid + 1e-6);
    });
  }
});
