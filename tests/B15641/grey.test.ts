1	// B15641: settled grips as in B15613, not player reach or a live performance.
     2	import { expect, it } from "vitest";
     3	import regions from "../../src/faces/hair.regions.json";
     4	import { config, clockNumbers } from "../../src/core/config";
     5	import { createRandom } from "../../src/core/random";
     6	import { emptyWorld, stillInputs, type ShopHair, type Vec3 } from "../../src/core/world";
     7	import { headOf } from "../../src/faces/head";
     8	import { add, rot } from "../../src/hands/math";
     9	import { parseGlb } from "../../src/scenes/sal/built/testing";
    10	import { makeThing } from "../../src/scenes/table/things";
    11	import box from "../../src/scenes/sal/built/headsteps.json";
    12	import { shopSystem } from "../../src/shop/system";
    13	
    14	    15	import { applyHair, hairShown } from "../../src/faces/hair";
    16	import { createShopEngine } from "../../src/shop/engine";
    17	import { writeShopMemory } from "../../src/shop/memory";
    18	
    19	const half = box.halfM as Vec3;
    20	const cut = "use.clippers.sides.sal", skin = "use.clippers.skin.sal";
// Both measured directions behind the ears in shop.hairmap.test.ts.
const at = (sign: number): Vec3 => [sign * half[0] * .7, .08, -half[2] * .7];

function fixture(yaw: number) {
    26	  const shop = shopSystem({ config }), w = emptyWorld(config, 1987);
    27	  const ctx = { config, clock: clockNumbers(), random: createRandom(1987) };
    28	  shop.init(w, ctx);
    29	  const e = shop.engine();
    30	  for (const name of ["clippers", "tonic"] as const) {
    31	    e.buyDirect(name);
    32	    e.advanceTicks(10 * config.clock.tickHz);
    33	  }
    34	  w.tick = e.tick;
    35	  e.syncWorld(w);
    36	  expect(w.shop.bought.map(b => b.item)).toEqual(["clippers","tonic"]);
    37	  const tools = (["left", "right"] as const).map((side, i) => {
    38	    const id = w.shop.bought[i].uid;
    39	    const t = makeThing(w.things, i ? "tonic" : "clippers", [0,1,0], { id, owner: "You", data: { bought: id } });
    40	    t.heldBy = side;
    41	    t.where = "hand";
    42	    Object.assign(w.hands[side], { holds: id, tracked: true, gripBlend: 1 });
    43	    return { t, side };
    44	  });
    45	  const p: Vec3 = [0, 1.34, -.62], q: [number,number,number,number] = [0,Math.sin(yaw/2),0,Math.cos(yaw/2)];
    46	  w.men.Sal.head = p;
    47	  w.men.Sal.headDrawn = { p, q, halfM: half, radiusM: Math.min(...half) };
    48	  function step(at?: Vec3, pulse?: "left" | "right", restore = false) {
    49	    const input = stillInputs(w.tick, config);
    50	    for (const { t, side } of tools) {
    51	      const own = side === "left" ? at : restore ? [0,.28,0] as Vec3 : undefined;
    52	      t.p = own ? add(p, rot(q, own)) : [side === "left" ? -.2 : .2,.91,.43];
    53	      w.hands.more[side].thing = { p: t.p, q: t.q };
    54	      w.hands.more[side].real.p = [...t.p];
    55	      input.hands[side].tracked = true;
    56	      input.hands[side].pinch = side === pulse ? 1 : 0;
    57	    }
    58	    shop.step(w, input, w.tick, ctx);
    59	    w.tick++;
    60	  }
    61	  const leave = () => { for (let k = 0; k < 96; k++) step(); };
    62	  const heard = () => shop.dispatchedEvents().filter(v => v.event.startsWith("use.")).map(v => v.event);
    63	  const audio = (id: string) => w.sound.events.filter(s => s.id === id).map(s => s.action);
    64	  step(); step(undefined, "right"); step(); step(undefined, "left"); step();
    65	  return { shop, w, e, p, q, step, leave, heard, audio };
    66	}
    67	
    68	for (const sign of [-1,1]) {
  it("accepted contacts only, first ear sign " + sign, () => {
    const { shop, w, e, step, leave, heard, audio } = fixture(sign * 1.4);
    const whole = w.shop.hair;
    step(at(sign));
    const first = w.shop.hair;
    step(at(-sign)); // same continuous pass: no second cut
    expect(heard()).toEqual([cut]);
    expect(w.shop.hair).toBe(first);
    leave(); step(at(sign)); leave(); step(at(-sign));
    const both = w.shop.hair;
    leave(); step(at(-sign)); leave();
    const events = heard(), loop = audio("clip.cut");
    step(undefined, undefined, true);
    const grown = w.shop.hair;
    console.log({ sign, first, both, events, loop, grown });
    expect.soft(events).toEqual([cut,skin,cut,skin]);
    expect.soft(loop).toEqual(["play","stop","play","stop"]);
    expect.soft(audio("clip.buzz")).toEqual(["play"]);
    expect.soft(first).toStrictEqual({ ...whole, salSidesCut: true, salSidesMask: sign < 0 ? 2 : 4 });
    expect.soft(both).toStrictEqual({ ...whole, salSidesCut: true, salSidesMask: 6 });
    expect(heard().at(-1)).toBe("use.tonic.grow.sal");
    expect(grown).toStrictEqual({ ...whole, salBald: false });
    e.onNewNight(); e.syncWorld(w);
    expect(w.shop.hair).toStrictEqual(whole);
    shop.dispose();
  });
}

it("partial cut survives same-night restore only; legacy true covers both", () => {
  const { shop, w, e, step } = fixture(.9);
  const whole = w.shop.hair, before = e.exportMemory();
  step(at(-1));
  const saved = writeShopMemory(e.exportMemory());
  const fresh = createShopEngine();
  const read = (data: unknown) => {
    fresh.restoreMemory(data); fresh.syncWorld(w);
    return w.shop.hair;
  };
  expect.soft(read(saved)).toStrictEqual({ ...whole, salSidesCut: true, salSidesMask: 2 });
  expect(read(before)).toStrictEqual(whole);
  for (const bad of [0,1,3,5,7,2.5,"2",null]) {
    expect(read({ ...before, hair: { ...before.hair, salSidesMask: bad } })).toStrictEqual(whole);
  }
  const legacy = { ...before, hair: { ...before.hair, salSidesCut: true } };
  expect.soft(read(legacy).salSidesCut).toBe(true);
  const direct = () => fresh.useItem({ item: "clippers", kind: "cut", man: "Sal", zone: "sides" }).effect.events[0].event;
  expect.soft(direct()).toBe(skin);
  read(before);
  expect(direct()).toBe(cut);
  fresh.syncWorld(w);
  expect(w.shop.hair).toStrictEqual({ ...whole, salSidesCut: true });
  e.onNewNight(); e.syncWorld(w);
  expect(w.shop.hair).toStrictEqual(whole);
  shop.dispose();
});

for (const tier of ["rough","film"] as const) {
  it(tier + ": both orders match original grey paint, tint and displacement", async () => {
    const { scene } = await parseGlb("public/assets/men/sal-head." + tier + ".glb");
    const head = headOf("Sal", tier, scene);
    const g = head.skins[0]!.mesh.geometry;
    const pos = g.getAttribute("position");
    const grey = atob(regions.men.sal[tier].sides);
    const snapshot = () => {
      const color = g.getAttribute("color");
      return Float32Array.from({ length: pos.count * 6 }, (_,j) =>
        (j%6 < 3 ? pos : color).getComponent(Math.floor(j/6), j%3));
    };
    const rest = snapshot();
    const results = [];
    for (const sign of [-1,1]) {
      const { shop, w, step, leave } = fixture(sign * 1.4);
      const whole: ShopHair = w.shop.hair;
      expect(applyHair(head, { ...whole, salSidesCut: true })).toBe(true);
      const full = snapshot();
      applyHair(head, whole);
      for (const side of [sign, -sign]) {
        step(at(side));
        const wrote = applyHair(head, w.shop.hair);
        expect(applyHair(head, w.shop.hair)).toBe(false);
        expect(hairShown(head).key).toBe("sal.sides");
        const now = snapshot();
        let eligible = 0, wrong = 0, moved = 0;
        for (let i = 0; i < pos.count; i++) {
          const j = i*6;
          const painted = (grey.charCodeAt(i >> 3) >> (i & 7)) & 1;
          const target = painted && (side !== sign || (rest[j] < 0 ? -1 : 1) === sign) ? full : rest;
          if (target === full) eligible++;
          if (now[j] !== rest[j] || now[j+1] !== rest[j+1] || now[j+2] !== rest[j+2]) moved++;
          for (let c = 0; c < 6; c++) if (now[j+c] !== target[j+c]) wrong++;
        }
        results.push({ sign, side, wrote, eligible, moved, wrong });
        leave();
      }
      step(undefined, undefined, true);
      applyHair(head, w.shop.hair);
      expect(hairShown(head).key).toBe("sal.grown");
      expect(snapshot().every((v,i) => v === rest[i])).toBe(true);
      applyHair(head, whole);
      expect(hairShown(head).key).toBe("");
      shop.dispose();
    }
    console.log({ tier, points: pos.count, results });
    expect(results.every(r => r.wrote && r.eligible > 0 && r.eligible === r.moved && !r.wrong)).toBe(true);
  }, 30000);
}
