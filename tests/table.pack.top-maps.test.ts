// What each man's top light's shadow map holds (the lead's B2425 (2), Dec 7, 2026). On the film tier the three
// men's top lights cast, each into a 512 px map of its own (B588). Before this row every caster that is not culled
// was drawn into all three: on film frame 1500 each top map took 62 to 68 draws and 490,417 to 540,342 triangles a
// pass, of which 49 to 53 draws and 390,514 to 464,063 triangles were not its own man's, and left out together
// they moved 0 px (MEASURED with caster_maps.mjs, kept on agent/table-pack in pipeline/look/bench/table_pack/).
// What moved a px for a man in his own map on the 13 frames read (hand.whole 256, 802, 840, 902, 1196, 1884, 2612,
// 3040, 3174, 3310; shop.whiskey_bottle 60, 116, 128) was his own head and body, and the things on the table
// (Donnie's sip, frame 1884, 1,266 px; frame 2612, 752 px; frame 3040, 776 px for Donnie and 37 px for Vince).
// So: a top light's map holds its own man's head and body and the things on the table, and nothing else. The lamp's
// map holds what it held. Nothing is hooked on the rough tier, where no top light casts, so a headset's draw is as it
// was.
//
// Checked here without a browser, on a stand-in of the game's scene that carries the game's own names
// (`sal.built`, `vince.built`, `donnie.built`; `table` and its `every <kind>` shapes), with the shadow pass's own
// steps for one shape: its onBeforeShadow, three's rule for whether the range is drawn, its onAfterShadow.
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import type { FrameInfo } from "../src/core/world";
import { buildLights, SEAT_NAMES, type LightsNow, type WorldLights } from "../src/world";

const frame = (tier: "rough" | "film"): FrameInfo => ({ tick: 0, shutter: 0, next: null, frame: -1, seed: 1987, tier, diagnostic: "none", captions: false });
const now = (lamp: number): LightsNow => ({ lamp, neon: 1, bulb: [0, 1.61, 0], pivot: [0, 2.4, 0] });

const shape = (name: string, under: THREE.Object3D, casts = true): THREE.Mesh => {
  const m = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.1), new THREE.MeshBasicMaterial());
  m.name = name;
  m.castShadow = casts;
  under.add(m);
  return m;
};
const under = (name: string, parent: THREE.Object3D): THREE.Group => {
  const g = new THREE.Group();
  g.name = name;
  parent.add(g);
  return g;
};

/** The game's scene as far as its names go: three men, the hands, the table, the things on it, the room. */
const standIn = () => {
  const scene = new THREE.Scene();
  const game = under("the game", scene);
  const own: Record<string, THREE.Mesh[]> = {};
  for (const seat of SEAT_NAMES) {
    const man = under(`${seat}.built`, under(`scene.${seat}`, game));
    const body = shape(`${seat}_jacket`, under("rig", man));
    const head = shape(`${seat}_head`, under(`${seat}_head_mount`, under("rig", man)));
    own[seat] = [body, head];
  }
  const hands = [shape("left_hand_clay", under("hands.built.left", game)), shape("right_hand_clay", under("hands.built.right", game))];
  const table = under("table", game);
  const tableShapes = [shape("tablefelt", under("Scene", table)), shape("tablerail", under("Scene", table))];
  const things = [shape("every glass", table), shape("every card", table), shape("every chip", table)];
  const farCaster = shape("table.caster", game);
  const room = shape("wall", under("room", scene), false);
  const lights = buildLights(scene, [1.2, 2.0, -1.9]);
  return { scene, game, own, hands, table, tableShapes, things, farCaster, room, lights };
};

const eye = new THREE.PerspectiveCamera();
const depth = new THREE.MeshDepthMaterial();
// three's types name the hooks' second argument a scene; the shadow pass hands the shape itself.
const asGiven = (m: THREE.Mesh) => [null as unknown as THREE.WebGLRenderer, m as unknown as THREE.Scene, eye, m.geometry, depth, null as unknown as THREE.Group] as const;
const before = (m: THREE.Mesh, light: THREE.SpotLight): void => { const [r, o, c, g, d, n] = asGiven(m); m.onBeforeShadow(r, o, c, light.shadow.camera, g, d, n); };
const after = (m: THREE.Mesh, light: THREE.SpotLight): void => { const [r, o, c, g, d, n] = asGiven(m); m.onAfterShadow(r, o, c, light.shadow.camera, g, d, n); };
const range = (m: THREE.Mesh): [number, number] => [m.geometry.drawRange.start, m.geometry.drawRange.count];

/** three's own rule for one draw (WebGLRenderer.renderBufferDirect): the range, cut to the index, drawn unless it is under 0 or without end. */
const drawn = (g: THREE.BufferGeometry): boolean => {
  const end = g.index ? g.index.count : g.attributes.position.count;
  const count = Math.min(g.drawRange.start + g.drawRange.count, end) - Math.max(g.drawRange.start, 0);
  return !(count < 0 || count === Infinity);
};

/** The shapes one light's shadow pass draws, as three walks them: every seen caster, its hook before, the draw, its hook after. */
const drawsInto = (scene: THREE.Object3D, light: THREE.SpotLight): string[] => {
  const names: string[] = [];
  scene.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh || !m.castShadow || !m.visible) return;
    const was = range(m);
    before(m, light);
    if (drawn(m.geometry)) names.push(m.name);
    after(m, light);
    expect(range(m), `${m.name}: its range after ${light.name}'s pass is its range before`).toEqual(was);
  });
  return names.sort();
};
const names = (list: THREE.Mesh[]): string[] => list.map((m) => m.name).sort();
const film = (lights: WorldLights, lamp = 1): void => lights.set(now(lamp), frame("film"));

describe("what each man's top light's shadow map holds (B2425 (2))", () => {
  it("film: each top map holds its own man's head and body and the things on the table, 5 draws here and not 14", () => {
    const s = standIn();
    film(s.lights);
    const all = [...SEAT_NAMES.flatMap((seat) => s.own[seat]), ...s.hands, ...s.tableShapes, ...s.things, s.farCaster];
    expect(all.length).toBe(14);
    for (const seat of SEAT_NAMES) {
      expect(s.lights.men[seat].top.castShadow, `${seat}'s top light casts on film`).toBe(true);
      const into = drawsInto(s.scene, s.lights.men[seat].top);
      expect(into, `${seat}'s top map`).toEqual(names([...s.own[seat], ...s.things]));
      expect(into.length, `${seat}'s top map, draws`).toBe(5);
    }
  });

  it("film: the lamp's map holds every caster, as it did", () => {
    const s = standIn();
    film(s.lights);
    expect(drawsInto(s.scene, s.lights.lamp).length).toBe(14);
    expect(drawsInto(s.scene, s.lights.lamp)).not.toContain("wall");
  });

  it("a shape's own shadow hooks still run: its own range is what its own man's top map and the lamp's map draw, and its own hook has the last word after", () => {
    const s = standIn();
    // As the men's shadow sets and the far table's caster do it: a range of its own for the shadow pass, another after.
    const body = s.own.sal[0];
    const calls: string[] = [];
    body.onBeforeShadow = () => { calls.push("before"); body.geometry.setDrawRange(6, 12); };
    body.onAfterShadow = () => { calls.push("after"); body.geometry.setDrawRange(0, 6); };
    body.geometry.setDrawRange(0, 6);
    film(s.lights);
    const seen: Record<string, [number, number] | null> = {};
    for (const light of [s.lights.lamp, s.lights.men.sal.top, s.lights.men.vince.top, s.lights.men.donnie.top]) {
      before(body, light);
      seen[light.name] = drawn(body.geometry) ? range(body) : null;
      after(body, light);
      expect(range(body), `after ${light.name}'s pass`).toEqual([0, 6]);
    }
    expect(seen).toEqual({
      "world.light.lamp": [6, 12],
      "world.light.man-top-sal": [6, 12],
      "world.light.man-top-vince": null,
      "world.light.man-top-donnie": null,
    });
    expect(calls).toEqual(["before", "after", "before", "after", "before", "after", "before", "after"]);
  });

  it("a shape that comes later, and a shape whose hook is set anew later, are held from the next set() on", () => {
    const s = standIn();
    film(s.lights);
    const late = shape("left_sleeve", s.game);
    const hand = s.hands[0];
    hand.onBeforeShadow = () => hand.geometry.setDrawRange(0, 6);
    hand.onAfterShadow = () => hand.geometry.setDrawRange(0, Infinity);
    film(s.lights);
    for (const seat of SEAT_NAMES) {
      const into = drawsInto(s.scene, s.lights.men[seat].top);
      expect(into, `${seat}'s top map`).not.toContain(late.name);
      expect(into, `${seat}'s top map`).not.toContain(hand.name);
      expect(into.length, `${seat}'s top map, draws`).toBe(5);
    }
    expect(drawsInto(s.scene, s.lights.lamp).length).toBe(15);
  });

  it("rough: no top light casts and no shape is given a hook, so a headset's draw is as it was", () => {
    const s = standIn();
    s.lights.set(now(1), frame("rough"));
    for (const seat of SEAT_NAMES) expect(s.lights.men[seat].top.castShadow).toBe(false);
    s.scene.traverse((o) => {
      expect(Object.prototype.hasOwnProperty.call(o, "onBeforeShadow"), `${o.name} has no hook before`).toBe(false);
      expect(Object.prototype.hasOwnProperty.call(o, "onAfterShadow"), `${o.name} has no hook after`).toBe(false);
    });
  });

  it("film with the lamp out: no top light casts and no shape is given a hook", () => {
    const s = standIn();
    film(s.lights, 0);
    for (const seat of SEAT_NAMES) expect(s.lights.men[seat].top.castShadow).toBe(false);
    s.scene.traverse((o) => expect(Object.prototype.hasOwnProperty.call(o, "onBeforeShadow"), `${o.name} has no hook before`).toBe(false));
  });
});
