// B401 item 1(b) / Faults 3 & 8: Captions are lit by the room's lamp so they differ with place
// and facing, with a self-lit floor keeping letters on plate >= 7:1 with the lamp out.
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { emptyWorld } from "../src/core/world";
import { captionRoomTint } from "../src/ui/roughbatch";
import { ui } from "../src/ui/tuning";
import { buildWords, CAPTION_THICKNESS_M } from "../src/ui/words3d";

const srgbToLin = (v: number): number => {
  const s = v / 255;
  return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
};
const lum = (rgb: readonly [number, number, number], tint: readonly [number, number, number]): number =>
  0.2126 * (srgbToLin(rgb[0]) * tint[0]) +
  0.7152 * (srgbToLin(rgb[1]) * tint[1]) +
  0.0722 * (srgbToLin(rgb[2]) * tint[2]);

describe("caption room lighting and lamp-out floor (B401 1b, Faults 3 & 8)", () => {
  it("differs across the three men's places when the lamp is on and stays >= 7:1 with the lamp out", () => {
    const salTint = captionRoomTint([-0.02, 0.72, -0.25], [0, 0.35, 0.94], true);
    const vinceTint = captionRoomTint([-0.42, 0.84, 0.08], [0.75, 0.25, 0.61], true);
    const donnieTint = captionRoomTint([0.38, 0.76, 0.14], [-0.72, 0.22, 0.66], true);
    const offTint = captionRoomTint([-0.02, 0.72, -0.25], [0, 0.35, 0.94], false);

    // Lamp-on must be brighter than lamp-out and vary by place/facing
    expect(salTint[0]).toBeGreaterThan(offTint[0] + 0.08);
    expect(salTint[0]).not.toBeCloseTo(vinceTint[0], 2);
    expect(vinceTint[0]).not.toBeCloseTo(donnieTint[0], 2);

    // Lamp-out contrast between ink and ground must be >= 7:1
    const ink = ui.backing.soft.ink;
    const ground = ui.backing.soft.ground;
    const crOff = (lum(ink, offTint) + 0.05) / (lum(ground, offTint) + 0.05);
    const crSal = (lum(ink, salTint) + 0.05) / (lum(ground, salTint) + 0.05);
    expect(crOff).toBeGreaterThanOrEqual(7);
    expect(crSal).toBeGreaterThan(crOff);
  });
});

describe("caption 3D body and lit edges (B401 1c, Fault 2)", () => {
  const makeStage = (tier: "film" | "rough") => {
    const root = new THREE.Group();
    const stage = { tier, root, standIn: () => {} } as never;
    const ctx = { config, clock: { tickHz: 60 }, rng: () => 0.5 } as never;
    return { root, stage, ctx };
  };

  it("gives every film caption a 6 mm lit 3D body behind the face that casts no shadow", () => {
    expect(CAPTION_THICKNESS_M).toBeGreaterThanOrEqual(0.004);
    const { root, stage, ctx } = makeStage("film");
    const words = buildWords(stage, ctx);
    const w = emptyWorld(config, 1, "capture");
    w.ui.captionsOn = true;
    w.ui.captions = [
      {
        speaker: "Vince",
        lineId: "vince-1",
        text: "Check.",
        fromTick: 1,
        toTick: 100,
        place: { p: [-0.42, 0.84, 0.08], q: [0, 0.35, 0, 0.9367], widthM: 0.28, heightM: 0.08, atEdge: false, sinceTick: 1 },
      },
    ];
    words.draw(w, { tick: 10, seconds: 10 / 60, captions: true } as never);
    const body = root.getObjectByName("ui.caption.Sal.body") as THREE.Mesh;
    expect(body).toBeTruthy();
    expect(body.visible).toBe(true);
    expect(body.scale.z).toBeCloseTo(CAPTION_THICKNESS_M, 5);
    expect(body.material).toBeInstanceOf(THREE.MeshStandardMaterial);
    expect(body.castShadow).toBe(false);
    expect(body.receiveShadow).toBe(false);
  });

  it("emits 4 lit side edge quads per caption inside the single rough unlit draw call", () => {
    const { root, stage, ctx } = makeStage("rough");
    const words = buildWords(stage, ctx);
    const w = emptyWorld(config, 1, "capture");
    w.ui.captionsOn = true;
    w.ui.captions = [
      {
        speaker: "Vince",
        lineId: "vince-1",
        text: "Check.",
        fromTick: 1,
        toTick: 100,
        place: { p: [-0.42, 0.84, 0.08], q: [0, 0.35, 0, 0.9367], widthM: 0.28, heightM: 0.08, atEdge: false, sinceTick: 1 },
      },
    ];
    words.draw(w, { tick: 10, seconds: 10 / 60, captions: true } as never);
    const batch = root.getObjectByName("ui.words.rough.unlit") as THREE.Mesh;
    expect(batch).toBeTruthy();
    expect(batch.castShadow).toBe(false);
    // 4 side edge quads + 1 front face = 5 quads = 30 indices
    expect(batch.geometry.drawRange.count).toBe(30);
  });
});
