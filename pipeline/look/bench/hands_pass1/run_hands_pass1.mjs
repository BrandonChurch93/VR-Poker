#!/usr/bin/env node
// Phase 4 `hands` unit — Pass 1 bench runner.
// Renders sculpted player hands (left + 1980s wristwatch, right) in the real Three.js
// VR Poker scene under live L3 lighting (ZERO lighting overrides), in film & rough tiers,
// at rest, at lamp.knock far point (+0.153983 rad), and in close-up / grip poses.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { args, openPage, pngOf, now, seconds, writeRecord } from "../../../../tools/lib/page.mjs";
import { root, config } from "../../../../tools/lib/paths.mjs";

const a = args();
const cfg = config();
const preset = a.flag("preset", "hand.before-draw");
const seed = Number(a.flag("seed", cfg.seed));
const frame = Number(a.flag("frame", "0"));
const outDir = resolve(a.flag("out", "out/work/hands_pass1/renders"));
const KNOCK_FAR_RAD = 0.153983;

mkdirSync(outDir, { recursive: true });
const started = now();

// Browser-side helper injected into page.evaluate to pose our 25-joint hand rig
// matching src/hands/skeleton.ts (fingerChain / thumbChain / shownCurls).
const POSE_HELPER = `
(() => {
  const HAND = {
    knuckleX: [0.025, 0.004, -0.016, -0.034],
    knuckleZ: -0.09,
    bones: [
      [0.042, 0.025, 0.022],
      [0.046, 0.028, 0.023],
      [0.042, 0.026, 0.022],
      [0.033, 0.019, 0.020],
    ],
    bend: [1.2, 1.3, 0.6],
    thumbBase: [0.022, -0.012, -0.028],
    thumbStraight: [0.62, -0.30, -0.72],
    thumbClose: [-0.75, -0.45, -0.48],
    thumbBones: [0.042, 0.033, 0.027],
    thumbBend: [0.75, 1.5],
  };
  const FINGERS = ["index-finger", "middle-finger", "ring-finger", "pinky-finger"];
  const norm = (v) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0]/l, v[1]/l, v[2]/l]; };
  const dot = (a, b) => a[0]*b[0] + a[1]*b[1] + a[2]*b[2];
  const cross = (a, b) => [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]];
  const sub = (a, b) => [a[0]-b[0], a[1]-b[1], a[2]-b[2]];
  const add = (a, b) => [a[0]+b[0], a[1]+b[1], a[2]+b[2]];
  const scale = (a, s) => [a[0]*s, a[1]*s, a[2]*s];

  const fingerChain = (side, fIdx, curl) => {
    const t = side === "left" ? 1 : -1;
    const b = HAND.bones[fIdx];
    const k = [t * HAND.knuckleX[fIdx], 0, HAND.knuckleZ];
    const a1 = curl * HAND.bend[0];
    const a2 = a1 + curl * HAND.bend[1];
    const a3 = a2 + curl * HAND.bend[2];
    const dir = (a) => [0, -Math.sin(a), -Math.cos(a)];
    const j1 = add(k, scale(dir(a1), b[0]));
    const j2 = add(j1, scale(dir(a2), b[1]));
    const j3 = add(j2, scale(dir(a3), b[2]));
    return [k, j1, j2, j3];
  };
  const thumbFrame = (side) => {
    const t = side === "left" ? 1 : -1;
    const d0 = norm([t * HAND.thumbStraight[0], HAND.thumbStraight[1], HAND.thumbStraight[2]]);
    const raw = [t * HAND.thumbClose[0], HAND.thumbClose[1], HAND.thumbClose[2]];
    const d1 = norm(sub(raw, scale(d0, dot(raw, d0))));
    return { d0, d1, base: [t * HAND.thumbBase[0], HAND.thumbBase[1], HAND.thumbBase[2]] };
  };
  const thumbChain = (side, curl) => {
    const { d0, d1, base } = thumbFrame(side);
    const dir = (a) => add(scale(d0, Math.cos(a)), scale(d1, Math.sin(a)));
    const j1 = add(base, scale(d0, HAND.thumbBones[0]));
    const j2 = add(j1, scale(dir(curl * HAND.thumbBend[0]), HAND.thumbBones[1]));
    const j3 = add(j2, scale(dir(curl * HAND.thumbBend[1]), HAND.thumbBones[2]));
    return [base, j1, j2, j3];
  };
  // Find PINCH curls matching skeleton.ts
  let PINCH = { thumb: 1, index: 0.5, gap: Infinity };
  for (let a = 0; a <= 100; a++) {
    for (let b = 0; b <= 100; b++) {
      const p1 = thumbChain("right", a/100)[3];
      const p2 = fingerChain("right", 0, b/100)[3];
      const g = Math.hypot(p1[0]-p2[0], p1[1]-p2[1], p1[2]-p2[2]);
      if (g < PINCH.gap) PINCH = { thumb: a/100, index: b/100, gap: g };
    }
  }
  const shownCurls = (pinch, curl) => {
    const p = Math.max(0, Math.min(1, pinch));
    return [
      curl[0] + (PINCH.thumb - curl[0]) * p,
      curl[1] + (PINCH.index - curl[1]) * p,
      Math.max(0, Math.min(1, curl[2])),
      Math.max(0, Math.min(1, curl[3])),
      Math.max(0, Math.min(1, curl[4])),
    ];
  };

  // Quaternion helpers (plain arrays [x,y,z,w] -> applied to Three.Quaternion)
  const qAxisAngle = (ax, rad) => {
    const u = norm(ax);
    const s = Math.sin(rad * 0.5);
    return [u[0]*s, u[1]*s, u[2]*s, Math.cos(rad * 0.5)];
  };
  const qFacing = (fingers, palm) => {
    const z = scale(norm(fingers), -1);
    let x = cross(scale(palm, -1), z);
    if (Math.hypot(...x) < 1e-6) x = [1, 0, 0];
    x = norm(x);
    const y = cross(z, x);
    const m00 = x[0], m01 = y[0], m02 = z[0], m10 = x[1], m11 = y[1], m12 = z[1], m20 = x[2], m21 = y[2], m22 = z[2];
    const tr = m00 + m11 + m22;
    if (tr > 0) { const s = Math.sqrt(tr + 1) * 2; return [(m21-m12)/s, (m02-m20)/s, (m10-m01)/s, s/4]; }
    if (m00 > m11 && m00 > m22) { const s = Math.sqrt(1 + m00 - m11 - m22) * 2; return [s/4, (m01+m10)/s, (m02+m20)/s, (m21-m12)/s]; }
    if (m11 > m22) { const s = Math.sqrt(1 + m11 - m00 - m22) * 2; return [(m01+m10)/s, s/4, (m12+m21)/s, (m02-m20)/s]; }
    const s = Math.sqrt(1 + m22 - m00 - m11) * 2; return [(m02+m20)/s, (m12+m21)/s, s/4, (m10-m01)/s];
  };

  window.vrPokerHandsBench = {
    HAND, FINGERS, PINCH, shownCurls, fingerChain, thumbChain, thumbFrame, qFacing, qAxisAngle,
    captureRest(root) {
      const bones = {};
      const restQ = {};
      root.updateMatrixWorld(true);
      root.traverse((o) => {
        if (o.isBone) {
          bones[o.name] = o;
          restQ[o.name] = o.quaternion.clone();
        }
      });
      return { bones, restQ };
    },
    poseHand(entry, side, pos, quat, pinch, curl) {
      const { root, bones, restQ } = entry;
      const c = shownCurls(pinch, curl);
      // Reset all bones to bind pose first
      for (const [name, b] of Object.entries(bones)) b.quaternion.copy(restQ[name]);
      root.position.set(pos[0], pos[1], pos[2]);
      root.quaternion.set(quat[0], quat[1], quat[2], quat[3]);
      root.updateMatrixWorld(true);

      // Helper: apply a rotation around a wrist-local axis to a bone
      const rotateBoneWristAxis = (boneName, wristAxis, angleRad) => {
        const b = bones[boneName];
        if (!b || Math.abs(angleRad) < 1e-6) return;
        const Q = b.quaternion.constructor;
        const V = b.position.constructor;
        const qDeltaWorld = new Q().setFromAxisAngle(
          new V(wristAxis[0], wristAxis[1], wristAxis[2]).normalize().applyQuaternion(root.quaternion),
          angleRad
        );
        // Convert world delta to bone local delta: q_new = q_parent_inv * qDeltaWorld * q_bone_world
        b.parent.updateMatrixWorld(true);
        const qParentW = new Q();
        b.parent.getWorldQuaternion(qParentW);
        const qBoneW = new Q();
        b.getWorldQuaternion(qBoneW);
        qBoneW.premultiply(qDeltaWorld);
        b.quaternion.copy(qParentW.invert().multiply(qBoneW));
        b.updateMatrixWorld(true);
      };

      // 4 fingers: flexion axis in wrist space is -X (right-hand rule: -X rotates -Z toward -Y palmward!)
      for (let fi = 0; fi < 4; fi++) {
        const fname = FINGERS[fi];
        const fc = c[fi + 1];
        rotateBoneWristAxis(fname + "-phalanx-proximal", [-1, 0, 0], fc * HAND.bend[0]);
        rotateBoneWristAxis(fname + "-phalanx-intermediate", [-1, 0, 0], fc * HAND.bend[1]);
        rotateBoneWristAxis(fname + "-phalanx-distal", [-1, 0, 0], fc * HAND.bend[2]);
      }

      // Thumb: rotates in the (d0, d1) plane around axis = cross(d0, d1)
      const { d0, d1 } = thumbFrame(side);
      const thAxis = cross(d0, d1);
      const tc = c[0];
      rotateBoneWristAxis("thumb-phalanx-proximal", thAxis, tc * HAND.thumbBend[0]);
      rotateBoneWristAxis("thumb-phalanx-distal", thAxis, tc * (HAND.thumbBend[1] - HAND.thumbBend[0]));
      root.updateMatrixWorld(true);

      // Measure fingertip alignment against skeleton.ts in wrist-local space
      const invRoot = root.matrixWorld.clone().invert();
      const V = root.position.constructor;
      const tipErrorsMm = {};
      const checkTip = (boneName, expectedLocal) => {
        const b = bones[boneName];
        if (!b) return;
        const wp = new V();
        b.getWorldPosition(wp);
        wp.applyMatrix4(invRoot);
        const err = Math.hypot(wp.x - expectedLocal[0], wp.y - expectedLocal[1], wp.z - expectedLocal[2]) * 1000;
        tipErrorsMm[boneName] = Number(err.toFixed(2));
      };
      checkTip("thumb-tip", thumbChain(side, tc)[3]);
      for (let fi = 0; fi < 4; fi++) {
        checkTip(FINGERS[fi] + "-tip", fingerChain(side, fi, c[fi + 1])[3]);
      }
      return tipErrorsMm;
    },
  };
})();
`;

async function runTier(tier, shotsSpec) {
  const { page, close, consoleLines } = await openPage({
    width: 1280,
    height: 720,
    tier,
    seed,
    query: { preset, bench: "men", lamp: "1" },
  });
  const results = {};
  try {
    await page.evaluate(async ({ preset, seed }) => {
      const t = await window.vrPoker.makeTake({ preset, seed });
      await window.vrPoker.loadTake(t.text);
    }, { preset, seed });
    await page.evaluate((f) => window.vrPoker.still("room.v1", f), frame);
    await page.evaluate(POSE_HELPER);

    // Hide stand-in player hands and install lamp swing hook (zero L3 overrides!)
    await page.evaluate(() => {
      let top = window.vrPokerWorld.bench.group;
      while (top.parent) top = top.parent;
      top.traverse((o) => {
        if (o.userData && (o.userData.standIn === "hands.left-hand" || o.userData.standIn === "hands.right-hand")) {
          o.visible = false;
        }
        if (o.name === "hands.left-hand" || o.name === "hands.right-hand") {
          o.visible = false;
        }
      });
      window.vrPokerHandsSwing = { rad: 0 };
      const lights = window.vrPokerWorld.lights;
      const before = top.onBeforeRender;
      top.onBeforeRender = function (...given) {
        const rad = window.vrPokerHandsSwing.rad;
        if (Math.abs(rad) > 1e-6) {
          // Exact lampPlaces() swing from src/scenes/room/room.ts: pivot=(0,2.6,0), belowY=-0.99
          const belowY = -0.99;
          const bx = -belowY * Math.sin(rad);
          const by = 2.6 + belowY * Math.cos(rad);
          const dx = Math.sin(rad);
          const dy = -Math.cos(rad);
          lights.lamp.position.set(bx, by, 0);
          lights.lamp.target.position.set(bx + dx, by + dy, 0);
          lights.lamp.target.updateMatrixWorld();
          lights.wide.position.set(bx, by, 0);
          lights.wide.target.position.set(bx + dx, by + dy, 0);
          lights.wide.target.updateMatrixWorld();
        }
        return before.apply(this, given);
      };
    });

    // Load left & right hand GLBs via bench.addHead (preserves all PBR materials since names don't contain 'head'/'eyeball')
    const loadGlb = async (side) => {
      const glbPath = resolve(root, `public/models/hands/${side}-hand.${tier}.glb`);
      const b64 = readFileSync(glbPath).toString("base64");
      return await page.evaluate(async ({ side, b64 }) => {
        const raw = atob(b64);
        const bytes = new Uint8Array(raw.length);
        for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
        const info = await window.vrPokerWorld.bench.addHead(bytes.buffer, [0, 0, 0], 0);
        const grp = window.vrPokerWorld.bench.group;
        const added = grp.children[grp.children.length - 1];
        // Reparent directly to scene root so root.position/quaternion are exact room coordinates
        let top = grp;
        while (top.parent) top = top.parent;
        top.add(added);
        added.name = `hands.built.${side}`;
        const { bones, restQ } = window.vrPokerHandsBench.captureRest(added);
        window.vrPokerHands = window.vrPokerHands || {};
        window.vrPokerHands[side] = { root: added, bones, restQ };
        return { ...info, boneCount: Object.keys(bones).length };
      }, { side, b64 });
    };

    const leftInfo = await loadGlb("left");
    const rightInfo = await loadGlb("right");
    results._loaded = { left: leftInfo, right: rightInfo };

    for (const shot of shotsSpec) {
      const t0 = now();
      const res = await page.evaluate(async ({ shot, frame }) => {
        const H = window.vrPokerHandsBench;
        const hands = window.vrPokerHands;
        window.vrPokerHandsSwing.rad = shot.swingRad || 0;

        const tipErrs = {};
        for (const side of ["left", "right"]) {
          const p = shot[side];
          if (!p) {
            hands[side].root.visible = false;
            continue;
          }
          hands[side].root.visible = true;
          const q = H.qFacing(p.fingers, p.palm);
          tipErrs[side] = H.poseHand(hands[side], side, p.pos, q, p.pinch ?? 0, p.curl ?? [0.25, 0.3, 0.32, 0.34, 0.36]);
        }
        window.vrPoker.setCamera(shot.cam ? shot.cam.place : null, shot.cam ? shot.cam.aim : undefined, shot.cam ? shot.cam.fov : undefined);
        const dataUrl = await window.vrPoker.still("room.v1", frame);
        const stats = window.vrPoker.stats();
        return { dataUrl, stats, tipErrs };
      }, { shot, frame });

      const file = resolve(outDir, `${shot.name}.png`);
      writeFileSync(file, pngOf(res.dataUrl));
      writeRecord(file, { what: "hands pass 1 bench", tier, preset, seed, frame, shot: shot.name, swingRad: shot.swingRad || 0, stats: res.stats, tipErrs: res.tipErrs });
      results[shot.name] = { file, stats: res.stats, tipErrs: res.tipErrs };
      console.log(`[bench] ${shot.name} (${tier}): calls=${res.stats.perSample.calls} tris=${res.stats.perSample.triangles} tipErr=${JSON.stringify(res.tipErrs)} (${seconds(t0).toFixed(1)}s)`);
    }

    for (const l of consoleLines.filter((l) => /^(error|pageerror)/.test(l)).slice(-6)) {
      console.log("  page " + l);
    }
  } finally {
    await close();
  }
  return results;
}

// Rest poses matching src/hands/poses.ts restPose() at tableHeightM = 0.74
const REST_LEFT = {
  pos: [-0.15, 0.825, 0.50],
  fingers: [0.06, 0.08, -0.99],
  palm: [0.08, -0.99, -0.08],
  pinch: 0,
  curl: [0.25, 0.30, 0.32, 0.34, 0.36],
};
const REST_RIGHT = {
  pos: [0.15, 0.825, 0.50],
  fingers: [-0.06, 0.08, -0.99],
  palm: [-0.08, -0.99, -0.08],
  pinch: 0,
  curl: [0.25, 0.30, 0.32, 0.34, 0.36],
};

// Seat camera matching V1/H5 (slightly angled down to frame both hands on table + Sal ahead)
const SEAT_CAM = { place: [0, 1.20, 0.90], aim: [0, 0.86, 0.05], fov: 70 };

const FILM_SHOTS = [
  {
    name: "seat_rest_film",
    swingRad: 0,
    cam: SEAT_CAM,
    left: REST_LEFT,
    right: REST_RIGHT,
  },
  {
    name: "seat_knock_film",
    swingRad: KNOCK_FAR_RAD,
    cam: SEAT_CAM,
    left: REST_LEFT,
    right: REST_RIGHT,
  },
  {
    // Close-up of left hand + wristwatch under live L3 lamp
    name: "close_left_watch_film",
    swingRad: 0,
    cam: { place: [-0.04, 1.07, 0.52], aim: [-0.02, 0.88, 0.24], fov: 44 },
    left: {
      pos: [0.0, 0.89, 0.28],
      fingers: [0.35, 0.12, -0.93],
      palm: [-0.12, -0.97, -0.18],
      pinch: 0,
      curl: [0.28, 0.34, 0.36, 0.38, 0.40],
    },
    right: null,
  },
  {
    // Close-up of right hand dorsal + fingernails + denim cuff & brass button
    name: "close_right_dorsal_film",
    swingRad: 0,
    cam: { place: [0.16, 1.04, 0.46], aim: [0.02, 0.87, 0.22], fov: 44 },
    left: null,
    right: {
      pos: [0.03, 0.88, 0.28],
      fingers: [-0.28, 0.05, -0.96],
      palm: [0.18, -0.98, -0.05],
      pinch: 0,
      curl: [0.22, 0.25, 0.28, 0.30, 0.32],
    },
  },
  {
    // Open palm pose (H3 pose 1 comparison)
    name: "pose_open_film",
    swingRad: 0,
    cam: { place: [0.0, 1.06, 0.50], aim: [0.0, 0.90, 0.20], fov: 42 },
    left: {
      pos: [0.0, 0.84, 0.24],
      fingers: [0.0, 0.86, -0.51],
      palm: [0.0, 0.51, 0.86],
      pinch: 0,
      curl: [0.05, 0.08, 0.10, 0.10, 0.10],
    },
    right: null,
  },
  {
    // Pinch / card-hold pose (H3 pose 2-3 comparison)
    name: "pose_pinch_film",
    swingRad: 0,
    cam: { place: [0.14, 1.03, 0.46], aim: [0.0, 0.90, 0.20], fov: 42 },
    left: {
      pos: [0.0, 0.84, 0.24],
      fingers: [0.0, 0.86, -0.51],
      palm: [0.18, 0.50, 0.84],
      pinch: 1.0,
      curl: [0.30, 0.30, 0.72, 0.76, 0.80],
    },
    right: null,
  },
  {
    // Fist / grab pose (H4 roll/bottle grab comparison)
    name: "pose_fist_film",
    swingRad: 0,
    cam: { place: [-0.08, 1.04, 0.48], aim: [0.0, 0.90, 0.20], fov: 42 },
    left: null,
    right: {
      pos: [0.0, 0.84, 0.24],
      fingers: [0.0, 0.86, -0.51],
      palm: [-0.10, 0.50, 0.86],
      pinch: 0,
      curl: [0.85, 0.90, 0.90, 0.90, 0.90],
    },
  },
];

const ROUGH_SHOTS = [
  {
    name: "seat_rest_rough",
    swingRad: 0,
    cam: SEAT_CAM,
    left: REST_LEFT,
    right: REST_RIGHT,
  },
];

const filmRes = await runTier("film", FILM_SHOTS);
const roughRes = await runTier("rough", ROUGH_SHOTS);

const summary = {
  madeSeconds: Number(seconds(started).toFixed(1)),
  knockFarRad: KNOCK_FAR_RAD,
  film: filmRes,
  rough: roughRes,
};
writeFileSync(resolve(outDir, "summary.json"), JSON.stringify(summary, null, 2) + "\n");
console.log(`[bench] Done in ${seconds(started).toFixed(1)}s -> ${outDir}`);
