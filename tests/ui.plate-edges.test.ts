// B690 (2)(d): Speaking and refusal plates share one unified four-sided hairline edge across both tiers
// (lamp on and lamp out), and rough caption body sides match film's dark linear luminance lamp-out.
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { captionCard, handNameCard } from "../src/ui/cards";
import { RoughUnlitWordsBatch } from "../src/ui/roughbatch";

const edgePeak = (data: Uint8ClampedArray, width: number, height: number, side: "top" | "bottom" | "left" | "right"): number => {
  let peak = 0;
  const band = 14;
  if (side === "top" || side === "bottom") {
    const x = Math.floor(width / 2);
    for (let d = 0; d < band; d++) {
      const y = side === "top" ? d : height - 1 - d;
      const i = (y * width + x) * 4;
      if (data[i + 3]! > 180) peak = Math.max(peak, data[i]!);
    }
  } else {
    const y = Math.floor(height / 2);
    for (let d = 0; d < band; d++) {
      const x = side === "left" ? d : width - 1 - d;
      const i = (y * width + x) * 4;
      if (data[i + 3]! > 180) peak = Math.max(peak, data[i]!);
    }
  }
  return peak;
};

describe("B690 (2)(d): one clean four-sided plate edge on both tiers, lamp on and lamp out", () => {
  it("draws a symmetric warm-brass perimeter hairline on all four edges of refusal and speaking plates", () => {
    const refusal = handNameCard("Not your turn.", 40);
    const rTop = edgePeak(refusal.pixels.data, refusal.pixels.width, refusal.pixels.height, "top");
    const rBot = edgePeak(refusal.pixels.data, refusal.pixels.width, refusal.pixels.height, "bottom");
    const rLeft = edgePeak(refusal.pixels.data, refusal.pixels.width, refusal.pixels.height, "left");
    const rRight = edgePeak(refusal.pixels.data, refusal.pixels.width, refusal.pixels.height, "right");
    expect(Math.min(rTop, rBot, rLeft, rRight), "all four refusal edges clearly defined").toBeGreaterThan(55);
    expect(Math.max(rTop, rBot, rLeft, rRight) - Math.min(rTop, rBot, rLeft, rRight), "symmetric 4-sided refusal edge").toBeLessThan(12);

    const speak = captionCard({ rows: ["Check."], face: null, speaker: "Sal", capPx: 40 });
    const sTop = edgePeak(speak.pixels.data, speak.pixels.width, speak.pixels.height, "top");
    const sBot = edgePeak(speak.pixels.data, speak.pixels.width, speak.pixels.height, "bottom");
    const sLeft = edgePeak(speak.pixels.data, speak.pixels.width, speak.pixels.height, "left");
    const sRight = edgePeak(speak.pixels.data, speak.pixels.width, speak.pixels.height, "right");
    expect(Math.min(sTop, sBot, sLeft, sRight), "all four speaking plate edges clearly defined").toBeGreaterThan(55);
    expect(Math.max(sTop, sBot, sLeft, sRight) - Math.min(sTop, sBot, sLeft, sRight), "symmetric 4-sided speaking edge").toBeLessThan(12);
  });

  it("keeps rough caption side strips dark in linear space when the lamp is out (no pale dotted border)", () => {
    const batch = new RoughUnlitWordsBatch();
    batch.begin();
    batch.addCaptionSides(new THREE.Matrix4().identity(), 0.006, [0, 1.0, 0], [0, 0, 0, 1], false);
    batch.end();
    const col = batch.mesh.geometry.getAttribute("color") as THREE.BufferAttribute;
    let maxChan = 0;
    for (let i = 0; i < 16; i++) {
      maxChan = Math.max(maxChan, col.getX(i), col.getY(i), col.getZ(i));
    }
    expect(maxChan, "rough lamp-out side strip linear RGB <= 0.03").toBeLessThanOrEqual(0.03);
    batch.dispose();
  });
});
