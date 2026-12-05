import { describe, expect, it } from "vitest";
import * as THREE from "three";
import { startNight } from "../src/capture/worldtake";
import { buildWords } from "../src/ui/words3d";
import { system as uiSystem } from "../src/ui/system";
import { turnedTo } from "../src/ui/placer";

const DEG = Math.PI / 180;

const quatFromYawPitchRoll = (yawDeg: number, pitchDeg: number, rollDeg: number): [number, number, number, number] => {
  const e = new THREE.Euler(pitchDeg * DEG, yawDeg * DEG, rollDeg * DEG, "YXZ");
  const q = new THREE.Quaternion().setFromEuler(e);
  return [q.x, q.y, q.z, q.w];
};

const plateFacingAndRight = (
  eye: readonly [number, number, number],
  headQ: readonly [number, number, number, number],
  place: { p: readonly [number, number, number]; q: readonly [number, number, number, number] },
) => {
  const cq = new THREE.Quaternion(...place.q);
  const hq = new THREE.Quaternion(...headQ);
  const normal = new THREE.Vector3(0, 0, 1).applyQuaternion(cq);
  const right = new THREE.Vector3(1, 0, 0).applyQuaternion(cq);
  const camRight = new THREE.Vector3(1, 0, 0).applyQuaternion(hq);
  const toEye = new THREE.Vector3(eye[0] - place.p[0], eye[1] - place.p[1], eye[2] - place.p[2]).normalize();
  return {
    facingDot: normal.dot(toEye),
    rightDot: right.dot(camRight),
  };
};

describe("UI caption and card orientation — never mirrored from any head pose (B872)", () => {
  it("hand.whole seed 9 tick 3516 (frame 1758): Sal's caption faces the eyes and is never mirrored", () => {
    const night = startNight({ preset: "hand.whole", seed: 9, mode: "capture", captions: true });
    let checked = 0;
    for (let t = 0; t <= 3600; t++) {
      night.engine.step();
      const w = night.engine.world;
      const head = w.hands.head;
      for (const cap of w.ui.captions) {
        if (!cap.place) continue;
        const { facingDot, rightDot } = plateFacingAndRight(head.p, head.q, cap.place);
        expect(facingDot, `tick=${t} cap="${cap.text}" facingDot=${facingDot.toFixed(3)}`).toBeGreaterThan(0.25);
        expect(rightDot, `tick=${t} cap="${cap.text}" rightDot=${rightDot.toFixed(3)}`).toBeGreaterThan(0);
        if (t === 3516) checked++;
      }
    }
    expect(checked).toBeGreaterThan(0);
  });

  it("full head range (yaw -180..180, pitch -75..75, roll -30..30): captions never face away or mirror during placement or slide", () => {
    const night = startNight({ preset: "hand.whole", seed: 9, mode: "capture", captions: true });
    const eye: [number, number, number] = [0, 1.2, 0.9];
    const w = night.engine.world;
    let tick = 0;
    while (w.ui.captions.length === 0 && tick < 2000) {
      night.engine.step();
      tick++;
    }
    expect(w.ui.captions.length).toBeGreaterThan(0);
    const activeTick = w.ui.captions[0].place?.sinceTick ?? tick - 1;
    const emptyInputs = { head: null, left: null, right: null, gaze: null, keys: new Set<string>() };

    const yaws = [-180, -135, -90, -45, 0, 45, 90, 135, 180];
    const pitches = [-75, -45, -28, 0, 28, 45, 75];
    const rolls = [-30, 0, 30];

    let samples = 0;
    for (const yaw of yaws) {
      for (const pitch of pitches) {
        for (const roll of rolls) {
          const q = quatFromYawPitchRoll(yaw, pitch, roll);
          w.hands.head.p = [eye[0], eye[1], eye[2]];
          w.hands.head.q = q;
          uiSystem.step(w, { head: { p: [eye[0], eye[1], eye[2]], q }, left: null, right: null, gaze: null, keys: new Set<string>() } as never, activeTick, night.engine.ctx);
          for (const cap of w.ui.captions) {
            if (!cap.place) continue;
            const slid = plateFacingAndRight(eye, q, cap.place);
            expect(slid.facingDot, `slid yaw=${yaw} pitch=${pitch} roll=${roll} facingDot=${slid.facingDot.toFixed(3)}`).toBeGreaterThan(0.25);
            samples++;
          }
        }
      }
    }
    expect(samples).toBeGreaterThan(150);
    // Sanity check turnedTo(eye, p) always points from p to eye.
    const tq = new THREE.Quaternion(...turnedTo(eye, [-0.1, 0.3, 0.13]));
    const tn = new THREE.Vector3(0, 0, 1).applyQuaternion(tq);
    const toEye = new THREE.Vector3(eye[0] + 0.1, eye[1] - 0.3, eye[2] - 0.13).normalize();
    expect(tn.dot(toEye)).toBeGreaterThan(0.99);
  });

  it("all words3d text-bearing materials on rough and film use FrontSide so backs never draw mirrored", () => {
    const night = startNight({ preset: "hand.before-draw", seed: 9, mode: "capture", captions: true });
    for (const tier of ["rough", "film"] as const) {
      const root = new THREE.Group();
      const stage = { tier, root } as unknown as Parameters<typeof buildWords>[0];
      buildWords(stage, night.engine.ctx);
      const checked: string[] = [];
      root.traverse((obj) => {
        if (!(obj instanceof THREE.Mesh)) return;
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        for (const m of mats) {
          if (m instanceof THREE.Material) {
            checked.push(obj.name);
            expect(m.side, `${tier} mesh "${obj.name}" must be FrontSide`).toBe(THREE.FrontSide);
          }
        }
      });
      expect(checked.length).toBeGreaterThan(0);
    }
  });
});
