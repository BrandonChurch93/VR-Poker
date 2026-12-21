     1	import { beforeAll, expect, it } from "vitest";
     2	import * as THREE from "three";
     3	import { startNight } from "../../src/capture/worldtake";
     4	import { config } from "../../src/core/config";
     5	import { headsetSource } from "../../src/core/headset";
     6	import { createRandom } from "../../src/core/random";
     7	import { HAND_SIDES, stillInputs, type HandSide, type Thing, type Vec3 } from "../../src/core/world";
     8	import { skinPoints } from "../../src/hands/grips";
     9	import { dist, qAngle, qConj, qMul, toLocal, toRoom } from "../../src/hands/math";
    10	import { shownCurls } from "../../src/hands/skeleton";
    11	import { scriptedHands } from "../../src/hands/sources/scripted";
    12	import { tablePort } from "../../src/hands/table-port";
    13	import { DICE } from "../../src/scenes/table/dice";
    14	import { KINDS } from "../../src/scenes/table/kinds";
    15	import { buildShopScene } from "../../src/shop/draw3d";
    16	import { readTheList } from "../../src/sound/testing/listread";
    17	import { emulatedController } from "../../tools/emulator/controllers-map";
    18	import { leaningHead } from "../lean-input";
    19	
    20	const seed = 1987;
    21	const checks = config.hands.checks;
    22	beforeAll(async () => { await readTheList(); });
    23	
    24	// Read the drawer's transformed vertices in the live die frame. The served
    25	// model is a scaled shop box, not the house die GLB or the menu's paired icon.
    26	function surface(model: THREE.Object3D, die: Thing) {
    27	  const undo = new THREE.Matrix4().compose(new THREE.Vector3(...die.p),
    28	    new THREE.Quaternion(...die.q), new THREE.Vector3(1, 1, 1)).invert();
    29	  const box = new THREE.Box3();
    30	  const v = new THREE.Vector3();
    31	  model.updateWorldMatrix(true, true);
    32	  model.traverse(o => {
    33	    if (!(o instanceof THREE.Mesh)) return;
    34	    const pos = o.geometry.getAttribute("position");
    35	    for (let i = 0; i < pos.count; i++)
    36	      box.expandByPoint(v.fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld).applyMatrix4(undo));
    37	  });
    38	  const half = box.getSize(v).multiplyScalar(0.5).toArray();
    39	  expect(box.getCenter(v).length()).toBeLessThan(1e-7);
    40	  for (const [axis, size] of KINDS.die.size.entries())
    41	    expect(Math.abs(2 * half[axis] - size)).toBeLessThan(1e-7);
    42	  return half;
    43	}
    44	
    45	function contacts(die: Thing, half: number[], points: { at: Vec3; skin: number; tip: boolean }[][]) {
    46	  let deepest = -Infinity;
    47	  let worst = { finger: -1, tip: false, center: [0, 0, 0] as Vec3, radius: 0 };
    48	  const gaps: number[] = [];
    49	  for (const [finger, chain] of points.entries()) for (const p of chain) {
    50	    const d = toLocal(die, p.at).map((x, i) => Math.abs(x) - half[i]);
    51	    const signed = Math.hypot(...d.map(x => Math.max(0, x))) + Math.min(0, Math.max(...d));
    52	    const gap = 1000 * (signed - p.skin);
    53	    if (-gap > deepest) {
    54	      deepest = -gap;
    55	      worst = { finger, tip: p.tip, center: p.at, radius: p.skin };
    56	    }
    57	    if (p.tip) gaps[finger] = gap;
    58	  }
    59	  return { deepest, thumb: gaps[0], index: gaps[1], worst };
    60	}
    61	
    62	// A single order per route. Only head samples, emulated controllers and the
    63	// purchase press go to the engine; neither die's pose or ownership is written.
    64	for (const side of HAND_SIDES) it("free fingers clear both served dice before and after a controller turn: " + side, () => {
    65	  const { engine } = startNight({ preset: "night.later", seed, byHands: true, autoplay: false });
    66	  const w = engine.world;
    67	  const hands = scriptedHands(config, tablePort, createRandom(seed), [], { fingersOnly: true });
    68	  const lean = leaningHead();
    69	  const xr = headsetSource((tick, world) => {
    70	    const a = hands.at(tick, world);
    71	    const ctl = (s: HandSide) => ({ ...emulatedController(a.hands[s]), joints: null });
    72	    return { head: lean(a), left: ctl("left"), right: ctl("right") };
    73	  }, stillInputs(0, config));
    74	  let count = 0;
    75	  engine.setSource({ name: "controllers", at(tick, world) {
    76	    const input = xr.at(tick, world);
    77	    if (++count === 31) input.presses.push("shop.buy:dice");
    78	    return input;
    79	  } });
    80	  const served = () => w.things.list.filter(t => t.kind === "die" && t.data.bought &&
    81	    t.data.bought === w.shop.bought[0]?.uid);
    82	  while (w.tick < 2400 && (w.tick < 828 || served().length !== 2 || !served().every(d => d.asleep))) engine.step(1);
    83	  engine.step(60);
    84	  const dice = served();
    85	  expect(dice).toHaveLength(2);
    86	  const [first, mate] = dice;
    87	  const uid = w.shop.bought[0].uid;
    88	  expect(dice.map(d => d.data.pair)).toEqual([uid, uid]);
    89	  expect(dice.every(d => d.asleep && d.where === "table")).toBe(true);
    90	  const at: [number, number] = [first.p[0], first.p[2]];
    91	  const drawers = (["film", "rough"] as const).map(tier => {
    92	    const scene = new THREE.Scene(), root = new THREE.Group();
    93	    scene.add(root);
    94	    return { tier, view: buildShopScene({ scene, root, tier, camera: new THREE.PerspectiveCamera(),
    95	      standIn: id => { throw Error(id); } }, engine.ctx) };
    96	  });
    97	  hands.add([{ do: "take", hand: side, thing: first.id }, { do: "look", hand: side },
    98	    { do: "wait", seconds: 1.5 }, { do: "put", hand: side, at }, { do: "rest", hand: side }]);
    99	  const start = w.tick;
   100	  let grab = -1, release = -1, held = 0, closed = 0, settle = 0, turn = 0, drift = 0, twist = 0;
   101	  let initial: { offset: Vec3; relative: Thing["q"]; q: Thing["q"] } | undefined;
   102	  const stats = dice.map(d => ({ id: d.id, worst: -Infinity, tick: -1, before: -Infinity,
   103	    after: -Infinity, maxThumbGap: -Infinity, maxIndexGap: -Infinity, closedContact: 0 }));
   104	  try {
   105	    for (let i = 0; i < 1200; i++) {
   106	      if (hands.idle() && ++settle > 90) break;
   107	      engine.step(1);
   108	      const h = w.hands[side];
   109	      for (const s of HAND_SIDES) {
   110	        expect(w.hands[s].tracked && xr.kinds()[s] === "controller").toBe(true);
   111	        if (s !== side) expect(w.hands[s].holds).toBeNull();
   112	      }
   113	      const carrying = h.holds !== null;
   114	      if (carrying) {
   115	        expect(release).toBe(-1);
   116	        expect([h.holds, first.heldBy, mate.heldBy, mate.data.with]).toEqual([first.id, side, side, first.id]);
   117	        if (grab < 0) grab = w.tick;
   118	        held++;
   119	        if (h.gripBlend === 1) closed++;
   120	        const offset = toLocal(first, mate.p), relative = qMul(qConj(first.q), mate.q);
   121	        initial ??= { offset, relative, q: [...first.q] };
   122	        turn = Math.max(turn, qAngle(first.q, initial.q));
   123	        drift = Math.max(drift, dist(offset, initial.offset));
   124	        twist = Math.max(twist, qAngle(relative, initial.relative));
   125	        expect(dist(first.p, mate.p)).toBeCloseTo(DICE.besideM, 8);
   126	      } else {
   127	        if (held && release < 0) release = w.tick;
   128	        expect([first.heldBy, mate.heldBy]).toEqual([null, null]);
   129	        expect(mate.data.with).toBeUndefined();
   130	        expect(mate.data.besideFace).toBeUndefined();
   131	      }
   132	      const points = shownCurls(h.pinch, h.curl).map((curl, f) =>
   133	        skinPoints(side, f, curl, 0).map(p => ({ ...p, at: toRoom(h.wrist, p.at) })));
   134	      for (const { tier, view } of drawers) {
   135	        view.draw(w, { tick: w.tick, frame: w.tick, seed, tier, shutter: 0, next: null, diagnostic: "none", captions: false },
   136	          { open: false, pickedUpTonight: false, category: "Buy it again", view: "grid", selectedItemId: null, hoveredItemId: null }, 500);
   137	        for (const [j, die] of dice.entries()) {
   138	          const model = view.activePropsGroup.children.find(m => m.userData.thingId === die.id)!;
   139	          const c = contacts(die, surface(model, die), points);
   140	          const row = stats[j];
   141	          if (!carrying) {
   142	            // Keep the empty-hand contact record separate from the held-grip
   143	            // rule. w.tick is the post-step state; the input was w.tick - 1.
   144	            if (c.deepest > 0) console.log("FREE_CONTACT", JSON.stringify({
   145	              side, tier, tick: w.tick, inputTick: w.tick - 1, phase: held ? "withdrawal" : "approach",
   146	              id: die.id, asleep: die.asleep, where: die.where, p: die.p, q: die.q,
   147	              wrist: h.wrist, pinch: h.pinch, curl: h.curl, ...c,
   148	            }));
   149	            expect.soft(c.deepest, `${side} ${tier} ${die.id} free at ${w.tick}`).toBeLessThanOrEqual(0);
            if (held) row.after = Math.max(row.after, c.deepest);
   150	            else row.before = Math.max(row.before, c.deepest);
   151	            continue;
   152	          }
   153	          if (c.deepest > row.worst) { row.worst = c.deepest; row.tick = w.tick; }
   154	          if (h.gripBlend === 1) {
   155	            row.maxThumbGap = Math.max(row.maxThumbGap, c.thumb);
   156	            row.maxIndexGap = Math.max(row.maxIndexGap, c.index);
   157	            if (c.deepest >= 0) row.closedContact++;
   158	          }
   159	        }
   160	      }
   161	    }
   162	  } finally {
   163	    for (const { view } of drawers) view.dispose();
   164	  }
   165	  const rest = 1000 * Math.hypot(first.p[0] - at[0], first.p[2] - at[1]);
   166	  console.log("B15035", JSON.stringify({ side, start, grab, release, end: w.tick, held, closed, turn,
   167	    drift, twist, rest, stats, final: dice.map(d => [d.where, d.asleep, d.data.face]) }));
   168	  expect(hands.skipped).toEqual([]);
   169	  expect(settle).toBeGreaterThan(90);
   170	  expect(release - grab).toBe(held);
   171	  expect(closed).toBeGreaterThanOrEqual(config.clock.tickHz);
   172	  expect(held - closed).toBeLessThanOrEqual(Math.round(checks.blendInSeconds * config.clock.tickHz));
   173	  expect(turn).toBeGreaterThan(Math.PI / 4);
   174	  expect(drift).toBeLessThan(1e-8);
   175	  expect(twist).toBeLessThan(1e-6);
   176	  for (const row of stats) {
   177	    expect(row.worst, row.id + " at " + row.tick).toBeLessThanOrEqual(checks.skinDeepMm);
   178	    expect(row.closedContact).toBe(closed * drawers.length);
   179	  }
   180	  // The named seat is on the primary. The mate sits laterally, not centered on the thumb.
   181	  expect(stats[0].maxThumbGap).toBeLessThanOrEqual(checks.thumbSeatMm);
   182	  expect(stats[0].maxIndexGap).toBeLessThanOrEqual(checks.thumbSeatMm);
   183	  for (const die of dice) {
   184	    expect([die.where, die.asleep]).toEqual(["table", true]);
   185	    expect(die.data.throwTick).toBeUndefined();
   186	  }
   187	  expect(rest).toBeLessThanOrEqual(checks.returnToleranceMm);
   188	}, 30_000);
   189
