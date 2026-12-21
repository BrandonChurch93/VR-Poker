// B15458. The boundary is settled grips in the shop, not a seat, a real
// headset or pixels. Never supply an event, strip or mask to a spatial case.
import { expect, it } from "vitest";
import { Vector3, type Mesh } from "three";
import { config, clockNumbers } from "../../src/core/config";
import { createRandom } from "../../src/core/random";
import { emptyWorld, stillInputs, type ShopHair, type Vec3 } from "../../src/core/world";
import { headOf } from "../../src/faces/head";
import { add, rot } from "../../src/hands/math";
import { parseGlb } from "../../src/scenes/sal/built/testing";
import { makeThing } from "../../src/scenes/table/things";
import box from "../../src/scenes/vince/built/head.json";
import { hairAt } from "../../src/shop/clipzone";
import { shopSystem } from "../../src/shop/system";

const cut = "use.clippers.hair.vince", skin = "use.clippers.skin.vince";
const half = box.halfM as Vec3;
const read = (h: ShopHair & { vinceHairMask?: number }) => h.vinceHairCut ? h.vinceHairMask ?? 1 : 0;
const part = (x: number) => Math.abs(x) < .0235 ? 1 : x < 0 ? 2 : 4;

// Independent of the shop's classification: inspect both shipped meshes in
// the frame used by hairmap.tool. Include only accepted hair directions and
// playback's existing Y range. Report the complete taper separately.
async function sample(tier: "rough" | "film") {
  const { scene } = await parseGlb("public/assets/men/vince-head." + tier + ".glb");
  const head = headOf("Vince", tier, scene);
  head.root.updateMatrixWorld(true);
  const mesh = head.root.getObjectByName("head") as Mesh;
  const m = head.root.matrixWorld.clone().invert().multiply(mesh.matrixWorld);
  const p = mesh.geometry.getAttribute("position"), tags = mesh.geometry.getAttribute("_part");
  const points: { i: number; x: number; at: Vec3; projected: number }[] = [];
  for (let i = 0; i < p.count; i++) {
    if (Math.round(tags.getX(i)) !== 6 || p.getY(i) < -.05) continue;
    const b = new Vector3().fromBufferAttribute(p, i).applyMatrix4(m);
    const v = b.toArray().map((x,j) => x - box.middleOwn[j]) as Vec3;
    if (!hairAt("Vince", "hair", v, half)) continue;
    const r = Math.hypot(...v.map((x,j) => x / half[j]));
    const at = v.map(x => x / r) as Vec3;
    points.push({ i, x: p.getX(i), at, projected: at[0] + box.middleOwn[0] });
  }
  const firm = points.filter(a => Math.abs(a.x) <= .017 || Math.abs(a.x) >= .03);
  const wrong = points.filter(a => part(a.x) !== part(a.projected));
  const misses = firm.filter(a => part(a.x) !== part(a.projected));
  const picks = [-.065, 0, .065].map(x => {
    const cost = (a: typeof points[number]) => Math.abs(a.x - x) + .12 * (half[1] - a.at[1]);
    return firm.filter(a => a.at[1] > .10).sort((a,b) => cost(a) - cost(b))[0];
  });
  console.log(JSON.stringify({ tier, transform: m.elements, eligible: points.length, firm: firm.length,
    discrepancies: wrong.length, outsideTaper: misses.length, examples: misses.slice(0,2), picks }));
  expect(m.elements.slice(0, 13)).toEqual([1,0,0,0,0,1,0,0,0,0,1,0,0]);
  expect(m.elements[14]).toBeCloseTo(.1077300012, 7);
  expect(firm.length).toBeGreaterThan(100);
  expect.soft(misses).toHaveLength(0);
  expect(picks.map(a => part(a.x))).toEqual([2,1,4]);
  expect(picks.map(a => part(a.projected))).toEqual([2,1,4]);
  return picks.map(a => a.at);
}

function fixture(yaw: number) {
  const shop = shopSystem({ config }), w = emptyWorld(config, 1987);
  const ctx = { config, clock: clockNumbers(), random: createRandom(1987) };
  shop.init(w, ctx);
  const e = shop.engine();
  for (const name of ["clippers", "tonic"] as const) {
    e.buyDirect(name);
    e.advanceTicks(10 * config.clock.tickHz);
  }
  w.tick = e.tick;
  e.syncWorld(w);
  expect(w.shop.bought.map(b => b.item)).toEqual(["clippers","tonic"]);
  const tools = (["left", "right"] as const).map((side, i) => {
    const id = w.shop.bought[i].uid;
    const t = makeThing(w.things, i ? "tonic" : "clippers", [0,1,0], { id, owner: "You", data: { bought: id } });
    t.heldBy = side;
    t.where = "hand";
    Object.assign(w.hands[side], { holds: id, tracked: true, gripBlend: 1 });
    return { t, side };
  });
  const p: Vec3 = [-.68, 1.34, -.12], q: [number,number,number,number] = [0,Math.sin(yaw/2),0,Math.cos(yaw/2)];
  w.men.Vince.head = p;
  w.men.Vince.headDrawn = { p, q, halfM: half, radiusM: Math.min(...half) };
  function step(at?: Vec3, pulse?: "left" | "right", restore = false) {
    const input = stillInputs(w.tick, config);
    for (const { t, side } of tools) {
      const own = side === "left" ? at : restore ? [0,.28,0] as Vec3 : undefined;
      t.p = own ? add(p, rot(q, own)) : [side === "left" ? -.2 : .2,.91,.43];
      w.hands.more[side].thing = { p: t.p, q: t.q };
      w.hands.more[side].real.p = [...t.p];
      input.hands[side].tracked = true;
      input.hands[side].pinch = side === pulse ? 1 : 0;
    }
    shop.step(w, input, w.tick, ctx);
    w.tick++;
  }
  const leave = () => { for (let k = 0; k < 96; k++) step(); };
  const heard = () => shop.dispatchedEvents().filter(v => v.event.startsWith("use.")).map(v => v.event);
  const audio = (id: string) => w.sound.events.filter(s => s.id === id).map(s => s.action);
  step(); step(undefined, "right"); step(); step(undefined, "left"); step();
  return { shop, w, e, step, leave, heard, audio };
}

for (const tier of ["rough","film"] as const) {
  it(tier + ": an unbroken sweep, opposite after withdrawal, then revisit and lose the same tool", async () => {
    const [minus, middle, plus] = await sample(tier);
    for (const yaw of [-1.4,1.4]) {
      const { shop, w, e, step, leave, heard, audio } = fixture(yaw);
      const [a,b] = yaw < 0 ? [minus,plus] : [plus,minus];
      step(a);
      const first = w.shop.hair;
      step(middle); step(b);
      expect(w.shop.hair).toBe(first);
      expect(heard()).toEqual([cut]);
      leave();
      step(b);
      const second = w.shop.hair;
      leave();
      const masks = [read(first), read(second)];
      const loops = audio("clip.cut");
      expect(audio("clip.buzz")).toEqual(["play"]);
      expect(e.recovery.room.clippersRunning).toBe(true);
      step(a);
      const uid = w.shop.bought[0].uid;
      const taken = e.buying.looseItems.find(l => l.uid === uid)?.confiscatedByVince;
      console.log(JSON.stringify({ tier, yaw, masks, events: heard(), loops, uid, taken, temper: w.shop.temper.Vince }));
      expect.soft(masks).toEqual([yaw < 0 ? 2 : 4,6]);
      expect.soft(heard()).toEqual([cut,cut,skin]);
      expect.soft(loops).toEqual(["play","stop","play","stop"]);
      expect.soft(w.shop.hair).toEqual(second);
      expect.soft(w.shop.temper.Vince).toBe(3);
      expect.soft(taken).toBe(true);
      shop.dispose();
    }
  }, 30000);
}

it("physical centre has the legacy shape and still permits a new flank", () => {
  const { shop, w, step, leave, heard } = fixture(-.8);
  const centre = { ...w.shop.hair, vinceHairCut: true };
  step([0, half[1], 0]);
  expect(w.shop.hair).toStrictEqual(centre);
  leave();
  step([.5 * half[0], Math.sqrt(.75) * half[1], 0]);
  expect.soft(read(w.shop.hair)).toBe(5);
  expect.soft(heard()).toEqual([cut,cut]);
  shop.dispose();
});

it("tonic clears the exact flank for reuse, then a new night clears it again", () => {
  const { shop, w, e, step, leave, heard } = fixture(.9);
  const flank: Vec3 = [-.5 * half[0], Math.sqrt(.75) * half[1], 0];
  const whole = { ...w.shop.hair };
  step(flank);
  expect.soft(read(w.shop.hair)).toBe(2);
  leave();
  step(undefined, undefined, true);
  expect(w.shop.hair).toStrictEqual(whole);
  leave();
  step(flank);
  expect.soft(read(w.shop.hair)).toBe(2);
  expect(heard()).toEqual([cut,"use.tonic.grow.vince",cut]);
  expect(w.shop.temper.Vince).toBe(2);
  e.onNewNight(); e.syncWorld(w);
  expect(w.shop.hair).toStrictEqual(whole);
  shop.dispose();
});

it("legacy centre remains six fields; Sal's independently grown hair survives a Vince cut and repair", () => {
  const { e, w, shop } = fixture(0);
  const whole = { ...w.shop.hair, salBald: false };
  e.useItem({ item: "tonic", kind: "shake_on_man", man: "Sal" });
  const direct = () => e.useItem({ item: "clippers", kind: "cut", zone: "hair", man: "Vince" }).effect.events[0].event;
  expect(direct()).toBe(cut);
  e.syncWorld(w);
  expect(w.shop.hair).toStrictEqual({ ...whole, vinceHairCut: true });
  expect(direct()).toBe(skin);
  e.useItem({ item: "tonic", kind: "shake_on_man", man: "Vince" });
  e.syncWorld(w);
  expect(w.shop.hair).toStrictEqual(whole);
  shop.dispose();
});
