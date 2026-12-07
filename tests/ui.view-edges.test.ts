import { beforeAll, describe, expect, it } from "vitest";
import * as THREE from "three";
import { startNight } from "../src/capture/worldtake";
import { gameViews } from "../src/capture/views";
import { config } from "../src/core/config";
import { readTheList } from "../src/sound/testing/listread";
import { eyesView, type SeatView } from "../src/ui/placer";

function roomV1View(aspect = config.formats.preview.width / config.formats.preview.height): SeatView {
  const v1 = gameViews["room.v1"];
  const cam = new THREE.PerspectiveCamera(v1.fovDegrees, aspect, 0.01, 100);
  cam.position.set(...v1.from);
  cam.lookAt(...v1.aim);
  cam.updateMatrixWorld(true);
  const q = cam.quaternion;
  const fovY = v1.fovDegrees;
  const fovX = THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(fovY) / 2) * aspect));
  return { eye: v1.from, q: [q.x, q.y, q.z, q.w], fovYDegrees: fovY, fovXDegrees: fovX };
}

function wordsBoxCutByEdge(
  view: SeatView,
  place: { p: readonly [number, number, number]; q: readonly [number, number, number, number]; widthM: number; heightM: number },
  aspect = config.formats.preview.width / config.formats.preview.height,
): boolean {
  const cam = new THREE.PerspectiveCamera(view.fovYDegrees, aspect, 0.01, 100);
  cam.position.set(...view.eye);
  cam.quaternion.set(...view.q);
  cam.updateMatrixWorld(true);
  cam.updateProjectionMatrix();
  const q = new THREE.Quaternion(...place.q);
  const right = new THREE.Vector3(1, 0, 0).applyQuaternion(q);
  const up = new THREE.Vector3(0, 1, 0).applyQuaternion(q);
  const center = new THREE.Vector3(...place.p);
  // Inset slightly for the words' box inside the plate margin (8% X, 14% Y).
  const hw = (place.widthM / 2) * (1 - 2 * 0.08);
  const hh = (place.heightM / 2) * (1 - 2 * 0.14);
  for (const sx of [-1, 1]) {
    for (const sy of [-1, 1]) {
      const pt = center.clone().addScaledVector(right, sx * hw).addScaledVector(up, sy * hh);
      const ahead = pt.clone().applyMatrix4(cam.matrixWorldInverse).z < 0;
      const ndc = pt.project(cam);
      if (!ahead || ndc.x < -1 || ndc.x > 1 || ndc.y < -1 || ndc.y > 1) return true;
    }
  }
  return false;
}

describe("B2099 (3): caption plates stay inside the drawn camera view edge", () => {
  beforeAll(async () => {
    await readTheList();
  }, 30000);

  it("row 1: hand.whole (seeds 1987 and 2) drawn from room.v1 has 0 frames with a caption words box cut by the view edge", () => {
    const v1 = roomV1View();
    const counts: Record<number, { capFrames: number; cutFrames: number }> = {};
    for (const seed of [1987, 2]) {
      const { engine } = startNight({ preset: "hand.whole", seed, captions: true, autoplay: true, mode: "capture" });
      let capFrames = 0;
      let cutFrames = 0;
      for (let f = 0; f < 6840 && !engine.world.game.over; f++) {
        const caps = engine.world.ui.captions;
        if (caps.length > 0) {
          capFrames++;
          if (caps.some((c) => c.place && wordsBoxCutByEdge(v1, c.place))) cutFrames++;
        }
        engine.step(1);
      }
      counts[seed] = { capFrames, cutFrames };
    }
    expect(counts[1987].cutFrames, `hand.whole s1987 room.v1: ${counts[1987].cutFrames}/${counts[1987].capFrames}`).toBe(0);
    expect(counts[2].cutFrames, `hand.whole s2 room.v1: ${counts[2].cutFrames}/${counts[2].capFrames}`).toBe(0);
  }, 60000);

  it("row 2: eyes view over hand.whole and night.first (seeds 2 and 1987) has 0 frames with a caption words box cut by the view edge", () => {
    for (const [preset, seed, maxTicks] of [
      ["hand.whole", 1987, 6840],
      ["hand.whole", 2, 6840],
      ["night.first", 2, 7200],
      ["night.first", 1987, 7200],
    ] as const) {
      const { engine } = startNight({ preset, seed, captions: true, autoplay: true, mode: "capture" });
      let capFrames = 0;
      let cutFrames = 0;
      for (let f = 0; f < maxTicks && !engine.world.game.over; f++) {
        const w = engine.world;
        const caps = w.ui.captions;
        if (caps.length > 0) {
          capFrames++;
          const eyes = eyesView(w.hands.head, config);
          if (caps.some((c) => c.place && wordsBoxCutByEdge(eyes, c.place))) cutFrames++;
        }
        engine.step(1);
      }
      expect(cutFrames, `${preset} s${seed} eyesView: ${cutFrames}/${capFrames}`).toBe(0);
    }
  }, 60000);
});
