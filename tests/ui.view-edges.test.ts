import { beforeAll, describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import * as THREE from "three";
import { startNight } from "../src/capture/worldtake";
import { gameViews } from "../src/capture/views";
import { config } from "../src/core/config";
import { readTheList } from "../src/sound/testing/listread";
import { boxOfPlacement, eyesView, overlaps, placeCaptionCalls, rectOfBox, resetPlaceCaptionCalls, type SeatView } from "../src/ui/placer";
import { captionsForView, faceBox, playerCardsBox, trialEPlayerObstacles } from "../src/ui/system";
import type { World } from "../src/core/world";

const MEN = ["Sal", "Vince", "Donnie"] as const;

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

function playerHandBoxesOf(world: Readonly<World>) {
  const { cardsHandObstacles, reachObstacles, restObstacles } = trialEPlayerObstacles(world, config);
  const out = [...cardsHandObstacles, ...reachObstacles, ...restObstacles];
  const cards = playerCardsBox(world);
  if (cards) out.push(cards);
  return out;
}

describe("B2099 (3): caption plates stay inside the drawn camera view edge", () => {
  beforeAll(async () => {
    await readTheList();
  }, 30000);

  it("row 1: hand.whole (seeds 1987 and 2) drawn from room.v1 has 0 frames cut by view edge and clears speaker head and player hands", () => {
    const v1 = roomV1View();
    for (const seed of [1987, 2]) {
      const { engine } = startNight({ preset: "hand.whole", seed, captions: true, autoplay: true, mode: "capture" });
      let capFrames = 0;
      let cutFrames = 0;
      let headOverlaps = 0;
      let handOverlaps = 0;
      let firstHeadFrame = -1;
      let firstHandFrame = -1;
      for (let f = 0; f < 6840 && !engine.world.game.over; f++) {
        const w = engine.world;
        const origCaps = w.ui.captions;
        if (origCaps.length > 0) {
          capFrames++;
          // Verify null view returns exact reference untouched (eyes/live invariance).
          expect(captionsForView(w, null, config)).toBe(origCaps);
          const beforeJson = JSON.stringify(origCaps);
          const drawnCaps = captionsForView(w, v1, config);
          // Verify world.ui.captions is not mutated by drawing from room.v1.
          expect(JSON.stringify(w.ui.captions)).toBe(beforeJson);

          let frameCut = false;
          let frameHead = false;
          let frameHand = false;
          const handBoxes = playerHandBoxesOf(w);
          for (const c of drawnCaps) {
            if (!c.place) continue;
            if (wordsBoxCutByEdge(v1, c.place)) frameCut = true;
            const pr = rectOfBox(v1, boxOfPlacement(c.place));
            if (!pr) continue;
            for (const m of MEN) {
              const hr = rectOfBox(v1, faceBox(w, m, config));
              if (hr && overlaps(pr, hr)) frameHead = true;
            }
            for (const hb of handBoxes) {
              const hbr = rectOfBox(v1, hb);
              if (hbr && overlaps(pr, hbr)) frameHand = true;
            }
          }
          if (frameCut) cutFrames++;
          if (frameHead) {
            headOverlaps++;
            if (firstHeadFrame < 0) firstHeadFrame = f;
          }
          if (frameHand) {
            handOverlaps++;
            if (firstHandFrame < 0) firstHandFrame = f;
          }
        }
        engine.step(1);
      }
      expect(cutFrames, `hand.whole s${seed} room.v1 cut: ${cutFrames}/${capFrames}`).toBe(0);
      expect(headOverlaps, `hand.whole s${seed} room.v1 speaker head overlap: ${headOverlaps}/${capFrames} (first f=${firstHeadFrame})`).toBe(0);
      expect(handOverlaps, `hand.whole s${seed} room.v1 player hands/cards overlap: ${handOverlaps}/${capFrames} (first f=${firstHandFrame})`).toBe(0);
    }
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

  it("row 3 (B2118 2): captionsForView is bound to named cameras alone; eyes view and drawHeadset make 0 draw-time placeCaption calls over a full hand", () => {
    const apiSrc = readFileSync(resolve(process.cwd(), "src/capture/api.ts"), "utf8");
    const drawGameStart = apiSrc.indexOf("const drawGame =");
    const drawHeadsetStart = apiSrc.indexOf("const drawHeadset =");
    expect(drawGameStart).toBeGreaterThan(-1);
    expect(drawHeadsetStart).toBeGreaterThan(drawGameStart);
    const drawGameBody = apiSrc.slice(drawGameStart, drawHeadsetStart);
    const drawHeadsetBody = apiSrc.slice(drawHeadsetStart, apiSrc.indexOf("};", drawHeadsetStart) + 2);
    // drawHeadset never calls captionsForView.
    expect(drawHeadsetBody).not.toContain("captionsForView");
    // drawGame only calls captionsForView when `named` is non-null (a named or free camera, never eyes).
    expect(drawGameBody).toMatch(/named\s*&&[\s\S]*?captionsForView\(/);

    // Over a full hand (hand.whole seed 1987), eyes / headset draw (view === null) makes 0 placeCaption calls.
    resetPlaceCaptionCalls();
    const { engine } = startNight({ preset: "hand.whole", seed: 1987, captions: true, autoplay: true, mode: "capture" });
    let captionFrames = 0;
    let drawPlaceCalls = 0;
    for (let f = 0; f < 6840 && !engine.world.game.over; f++) {
      const w = engine.world;
      if (w.ui.captions.length > 0) captionFrames++;
      const before = placeCaptionCalls();
      const res = captionsForView(w, null, config);
      const after = placeCaptionCalls();
      drawPlaceCalls += after - before;
      expect(res).toBe(w.ui.captions);
      engine.step(1);
    }
    expect(captionFrames).toBeGreaterThan(3000);
    expect(drawPlaceCalls, `eyes/headset draw placeCaption calls over ${captionFrames} caption frames`).toBe(0);
  }, 60000);
});
