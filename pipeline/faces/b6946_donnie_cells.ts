import { writeFileSync } from "node:fs";
import { config } from "../../src/core/config";
import type { World } from "../../src/core/world";
import { startNight } from "../../src/capture/worldtake";
import { faceAt, HEAD_NUMBERS_STATED, lookAtTick, turnTo } from "../../src/faces";
import type { Seat } from "../../src/faces/types";

const OUT = process.argv[2] || "/tmp/b6946_donnie_cells.json";
const DEG = 180 / Math.PI;
const DONNIE_SEAT: Seat = { eyes: [0.86, 1.29, 0.03], forward: [-1, 0, 0], up: [0, 1, 0] };
const TARGETS = new Set([0, 2432, 46284]);

const t0 = Date.now();
const played = startNight({ preset: "night.first", seed: 2, mode: "capture", autoplay: true });
const rows: Array<Record<string, unknown>> = [];

while (true) {
  const w = played.engine.world as World;
  const tick = w.tick;
  if (TARGETS.has(tick)) {
    const wm = w.men.Donnie;
    const look = lookAtTick(w, "Donnie", tick, config, DONNIE_SEAT, HEAD_NUMBERS_STATED);
    const face = faceAt({ man: "Donnie", world: w, tick, config, seat: DONNIE_SEAT, stepped: true });
    const gTarget = turnTo(DONNIE_SEAT, wm.lookPoint);
    const pitchLid = face.head.pitch > 0 ? Math.min(0.35, face.head.pitch * 1.1) : 0;
    rows.push({
      label: tick === 0 ? "rest_t0" : tick === 2432 ? "f1216_t2432" : "t46284_f23142",
      tick,
      frame30: tick / 2,
      action: wm.action,
      lineId: wm.lineId ?? null,
      lookAt: wm.lookAt,
      lookSince: wm.lookSince,
      lookPoint: wm.lookPoint,
      gTargetPitchDeg: Number((gTarget.pitch * DEG).toFixed(4)),
      headPitchDeg: Number((face.head.pitch * DEG).toFixed(4)),
      headYawDeg: Number((face.head.yaw * DEG).toFixed(4)),
      eyeLeftPitchDeg: Number((face.eyes.left.pitch * DEG).toFixed(4)),
      eyeRightPitchDeg: Number((face.eyes.right.pitch * DEG).toFixed(4)),
      eyeLookUpLeft: Number((face.shapes.eyeLookUpLeft ?? 0).toFixed(4)),
      eyeLookUpRight: Number((face.shapes.eyeLookUpRight ?? 0).toFixed(4)),
      eyeLookDownLeft: Number((face.shapes.eyeLookDownLeft ?? 0).toFixed(4)),
      eyeLookDownRight: Number((face.shapes.eyeLookDownRight ?? 0).toFixed(4)),
      pitchLid: Number(pitchLid.toFixed(4)),
      blink: Number(face.blink.toFixed(4)),
      eyeBlinkLeft: Number((face.shapes.eyeBlinkLeft ?? 0).toFixed(4)),
      eyeBlinkRight: Number((face.shapes.eyeBlinkRight ?? 0).toFixed(4)),
      eyeWideLeft: Number((face.shapes.eyeWideLeft ?? 0).toFixed(4)),
      eyeWideRight: Number((face.shapes.eyeWideRight ?? 0).toFixed(4)),
      eyeSquintLeft: Number((face.shapes.eyeSquintLeft ?? 0).toFixed(4)),
      eyeSquintRight: Number((face.shapes.eyeSquintRight ?? 0).toFixed(4)),
      cheekSquintLeft: Number((face.shapes.cheekSquintLeft ?? 0).toFixed(4)),
      cheekSquintRight: Number((face.shapes.cheekSquintRight ?? 0).toFixed(4)),
      held: look.held,
      away: look.away,
    });
  }
  if (tick >= 46284 || w.game.over) break;
  played.engine.step(1);
}

const out = {
  preset: "night.first",
  seed: 2,
  elapsed_s: Number(((Date.now() - t0) / 1000).toFixed(2)),
  rows,
};
writeFileSync(OUT, JSON.stringify(out, null, 2) + "\n");
console.log(JSON.stringify(out, null, 2));
