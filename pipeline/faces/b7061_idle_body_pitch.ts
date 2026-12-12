import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { config } from "../../src/core/config";
import type { World } from "../../src/core/world";
import { startNight } from "../../src/capture/worldtake";
import { sound as pageSound } from "../../src/sound";
import { headDrawnAt, headTurnAt } from "../../src/scenes/sal/built/headdrawn";
import { turnAt } from "../../src/faces";
import { HEAD_NUMBERS_STATED, lookAtTick } from "../../src/faces/live";
import type { Seat } from "../../src/faces/types";

const DEG = 180 / Math.PI;
const SAL_SEAT_STATIC: Seat = { eyes: [0, 1.29, -0.9], forward: [0, 0, 1], up: [0, 1, 0] };

const qTurn = (q: readonly [number, number, number, number], v: readonly [number, number, number]): [number, number, number] => {
  const [qx, qy, qz, qw] = q;
  const [vx, vy, vz] = v;
  const tx = 2 * (qy * vz - qz * vy);
  const ty = 2 * (qz * vx - qx * vz);
  const tz = 2 * (qx * vy - qy * vx);
  return [
    vx + qw * tx + (qy * tz - qz * ty),
    vy + qw * ty + (qz * tx - qx * tz),
    vz + qw * tz + (qx * ty - qy * tx),
  ];
};

const downPitchDegOfQ = (q: readonly [number, number, number, number]): number => {
  const f = qTurn(q, [0, 0, 1]);
  return Math.atan2(-f[1], Math.hypot(f[0], f[2])) * DEG;
};

const main = async () => {
  const t0 = Date.now();
  const manifestBytes = readFileSync(resolve(process.cwd(), "public/audio/manifest.json"));
  const origFetch = globalThis.fetch;
  globalThis.fetch = (async (input: string | URL | Request): Promise<Response> => {
    const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
    if (url.endsWith("audio/manifest.json")) {
      return new Response(manifestBytes, { status: 200, headers: { "content-type": "application/json" } });
    }
    return new Response(null, { status: 404 });
  }) as typeof fetch;
  const loaded = await pageSound.prepareList();
  globalThis.fetch = origFetch;
  if (!loaded) throw new Error("manifest did not load");

  const played = startNight({ preset: "night.later", seed: 1987, mode: "capture", autoplay: true, captions: false });

  const TARGET = 12024;
  while (played.engine.world.tick < TARGET) {
    played.engine.step(1);
  }

  const w = played.engine.world as World;
  const wm = w.men.Sal;

  // 1. Posed head bone with zero face turn (pure body clip pose from headsteps.json)
  const bare = headDrawnAt(w, TARGET, config, { turn: [0, 0, 0, 0, 0, 0], stepped: true });
  const bodyDownPitchDeg = downPitchDegOfQ(bare.q);
  const bareFwd = qTurn(bare.q, [0, 0, 1]);
  const bareUp = qTurn(bare.q, [0, 1, 0]);

  // 2. Trial posed head (with faceAt / applyBody on scratch ca8375b75)
  const trialTurn = headTurnAt(w, TARGET, config, { stepped: true });
  const trialDrawn = headDrawnAt(w, TARGET, config, { stepped: true });
  const trialWorldDownDeg = downPitchDegOfQ(trialDrawn.q);

  // 3. Uncapped base face turn on the posed seat vs static SAL_SEAT
  // At cut+16t (t=12024), base's 16-tick laugh tail ease is 0, so base is uncapped (capDeg = 30 deg).
  const posedSeat: Seat = {
    eyes: [bare.p[0], bare.p[1], bare.p[2]],
    forward: bareFwd,
    up: bareUp,
  };
  const lookStatic = lookAtTick(w, "Sal", TARGET, config, SAL_SEAT_STATIC, HEAD_NUMBERS_STATED);
  const lookPosed = lookAtTick(w, "Sal", TARGET, config, posedSeat, HEAD_NUMBERS_STATED);

  // Uncapped base turn on posedSeat using appliedLook (look.head.pitch without trial laugh cap)
  const baseTurnPosed: [number, number, number, number, number, number] = [
    trialTurn[0],
    lookPosed.head.pitch,
    trialTurn[2],
    trialTurn[3],
    trialTurn[4],
    trialTurn[5],
  ];
  const baseDrawnPosed = headDrawnAt(w, TARGET, config, { turn: baseTurnPosed, stepped: true });
  const baseWorldDownDeg = downPitchDegOfQ(baseDrawnPosed.q);

  const staticTurnTrial = turnAt({ man: "Sal", world: w, tick: TARGET, config, seat: SAL_SEAT_STATIC, stepped: true });

  const elapsed_s = Number(((Date.now() - t0) / 1000).toFixed(2));
  const out = {
    tick: TARGET,
    action: wm.action,
    actionSince: wm.actionSince,
    cut: Boolean(wm.cut),
    cutOfAction: wm.cutOf?.action ?? null,
    lineId: wm.lineId ?? null,
    bodyDownPitchDeg: Number(bodyDownPitchDeg.toFixed(4)),
    gapFromPageVsNodeDeg: 7.5,
    bodyMinusGapDeg: Number((bodyDownPitchDeg - 7.5).toFixed(4)),
    lookStaticPitchDeg: Number((lookStatic.head.pitch * DEG).toFixed(4)),
    lookPosedPitchDeg: Number((lookPosed.head.pitch * DEG).toFixed(4)),
    baseWorldDownDeg_headdrawn: Number(baseWorldDownDeg.toFixed(4)),
    trialFacePitchDeg_posed: Number((trialTurn[1] * DEG).toFixed(4)),
    trialWorldDownDeg_headdrawn: Number(trialWorldDownDeg.toFixed(4)),
    trialStaticPitchDeg: Number((staticTurnTrial.head.pitch * DEG).toFixed(4)),
    pageBaseB7032Deg: 9.22,
    pageTrialB7032Deg: 0.37,
    nodeBaseB7038Deg: 1.72,
    elapsed_s,
  };
  console.log(JSON.stringify(out, null, 2));
};

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
