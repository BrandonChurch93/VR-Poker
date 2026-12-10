// SCRATCH PRINT, NO BAR, NOT COMMITTED TO THE LINE (the lead's B5561 (3)(a), Dec 9, 2026): what the slot's mouth
// alone costs in draws and triangles in the shop's own drawing of a bought camera in the room, on both tiers.
// The room is the shop's drawer with no table system (tests/shop.things-helper.ts stands in), as
// tests/shop.slotpaper.test.ts builds it. A draw is one shown shape, or one group of a shape that has groups.
// The mouth is told by its colour (0x0c0c0d): on film a shape with that material, on rough the triangles of the
// one merged shape whose three corners carry that colour. No src line is changed.
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { emptyWorld, type Ctx, type FrameInfo, type Stage, type World } from "../src/core/world";
import { buildShopScene } from "../src/shop/draw3d";
import type { HouseCardState } from "../src/shop/menu";
import { tableStandIn } from "./shop.things-helper";

const MOUTH = 0x0c0c0d;
const closed: HouseCardState = { open: false, pickedUpTonight: false, category: "Buy it again", view: "grid", selectedItemId: null, hoveredItemId: null };
const read = (tier: "rough" | "film"): string => {
  const scene = new THREE.Scene(); const root = new THREE.Group(); scene.add(root);
  const stage = { scene, root, tier, standIn: () => {} } as unknown as Stage;
  const drawer = buildShopScene(stage, { config } as unknown as Ctx);
  const world: World = emptyWorld(config, config.seed, "capture", "hand.before-draw");
  world.shop.bought = [{ uid: "bought.1", item: "camera", tick: 10 }];
  tableStandIn(world);
  world.tick = 500;
  drawer.draw(world, { frame: 500, dt: 1 / 60, t: 500 / 60, diagnostic: "none" } as unknown as FrameInfo, closed, 500);
  scene.updateMatrixWorld(true);
  const model = (drawer as unknown as { activePropsGroup: THREE.Group }).activePropsGroup.children.find((m) => m.userData.kind === "camera") as THREE.Object3D | undefined;
  const others: string[] = [];
  scene.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh && m.visible && /still|shadow/.test(m.name)) others.push(`${m.name} (${(m.geometry.index ? m.geometry.index.count : m.geometry.attributes.position.count) / 3} triangles)`); });
  if (!model) return `MOUTH ${tier}: no drawn camera found`;
  const want = new THREE.Color(MOUTH);
  let draws = 0, tris = 0, mouthDraws = 0, mouthTris = 0, hidden = 0; const shapes: string[] = [];
  (model as THREE.Object3D).traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh) return;
    let shown = true; for (let p: THREE.Object3D | null = o; p; p = p.parent) if (!p.visible) shown = false;
    if (!shown) hidden++;
    const g = m.geometry; const n = (g.index ? g.index.count : g.attributes.position.count) / 3;
    const mats = Array.isArray(m.material) ? m.material : [m.material];
    const d = Array.isArray(m.material) && g.groups.length > 0 ? g.groups.length : 1;
    draws += d; tris += n;
    let own = 0;
    void want;
    const whole = mats.length === 1 && (mats[0] as THREE.MeshStandardMaterial).color && (mats[0] as THREE.MeshStandardMaterial).color.getHex() === MOUTH && !(mats[0] as THREE.MeshStandardMaterial).vertexColors;
    if (whole) { own = n; mouthDraws += d; }
    else if (g.attributes.color) {
      const c = g.attributes.color; const at = (i: number): number => (g.index ? g.index.getX(i) : i);
      const tint = (mats[0] as THREE.MeshStandardMaterial).color; const k = new THREE.Color();
      const is = (i: number): boolean => k.setRGB(c.getX(i) * tint.r, c.getY(i) * tint.g, c.getZ(i) * tint.b).getHex() === MOUTH;
      for (let t = 0; t < n; t++) if (is(at(t * 3)) && is(at(t * 3 + 1)) && is(at(t * 3 + 2))) own++;
    }
    mouthTris += own;
    shapes.push(`${m.name || "(no name)"}${shown ? "" : " (not shown)"}, ${mats.map((x) => x.type + ((x as THREE.MeshStandardMaterial).vertexColors ? " with corner colours" : " #" + (x as THREE.MeshStandardMaterial).color.getHexString())).join("+")}: ${d} draw${d === 1 ? "" : "s"}, ${n} triangles${own ? `, ${own} of them the mouth's` : ""}, cast ${m.castShadow}`);
  });
  return `MOUTH ${tier}: the drawn camera is ${draws} draws and ${tris} triangles in the eye's draw; the mouth alone is ${mouthDraws} draw${mouthDraws === 1 ? "" : "s"} and ${mouthTris} triangles; with the mouth struck it would be ${draws - mouthDraws} draws and ${tris - mouthTris} triangles. ${hidden} of its shapes are not shown. Its shapes: ${shapes.join("; ")}. Other shapes shown whose name holds still or shadow: ${others.join(", ") || "none"}`;
};
describe("SCRATCH PRINT, NO BAR: the slot's mouth alone", () => {
  it("draws and triangles, both tiers", () => {
    for (const tier of ["rough", "film"] as const) console.log(read(tier));
    expect(true).toBe(true);
  });
});
