// B6135 (2), scratch print, no bar: the tips, the lift's turn at the keys' call, the chest's yaw and the lean, at whole
// steps of the keys' part. Env PL_SEED. Read with four reading lines put into built/man.ts in the working tree alone
// (the runner b6135.print.sh holds them); they write to globalThis.__b6135 and change no sum.
import * as THREE from "three";
import { it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { Thing, World } from "../src/core/world";
import { registerSalHandSteps } from "../src/scenes/sal/built/handsteps";
import { seatSal } from "../src/scenes/sal/built/man";
import { builtOnDisk, joinFromDisk } from "../src/scenes/sal/built/testing";
import { TABLE } from "../src/scenes/table/layout";
import { drawnOnMove } from "../src/scenes/table/onmove";
import { readTheList } from "../src/sound/testing/listread";
const seed = Number(process.env.PL_SEED ?? 3);
const mm = (n: number) => (n * 1000).toFixed(1);
const P = (v: { x: number; y: number; z: number }) => `${mm(v.x)},${mm(v.y)},${mm(v.z)}`;
const A = (a: readonly number[]) => `${mm(a[0])},${mm(a[1])},${mm(a[2])}`;
const deg = (r: number) => ((r * 180) / Math.PI).toFixed(2);
type G = { lifts: { call: string; side: string; iter: number; angle: number; maxDip: number; x: number; y: number; z: number }[]; keys: { restSh: number[]; restHold: number[]; plan: { target: number[]; armWeight: number; leanRad: number } | null; palmReach: number } | null; lean: number | null; yaw: { face: number; take: number } | null; call: string };
it.skipIf(!builtOnDisk("rough"))(`b6135 print, seed ${seed}`, async () => {
  await readTheList();
  const man = await joinFromDisk("rough");
  seatSal(man, config);
  const off = registerSalHandSteps(man, config);
  const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
  const world = night.engine.world as World;
  const hs = () => world.game.happenings as unknown as { kind: string }[];
  let lost = -1;
  for (let i = 0; i < 400_000 && !world.game.over; i++) { night.engine.step(1); if (hs().some((h) => h.kind === "keys_lost")) { lost = world.tick; break; } }
  const get = (n: string) => man.root.getObjectByName(n)!;
  const upperR = get("upper_arm_R"), upperL = get("upper_arm_L");
  const tipNames = ["index", "middle", "ring", "little", "thumb"].map((f) => `${f}_3_R`);
  const probeRe = /^(?:hand|index_[23]|middle_[23]|ring_[23]|little_[23]|thumb_3)_R$/;
  const probes = man.bones.filter((b) => probeRe.test(b.name));
  const feltY = TABLE.feltY;
  const g: G = { lifts: [], keys: null, lean: null, yaw: null, call: "" };
  (globalThis as unknown as { __b6135: G }).__b6135 = g;
  const v = new THREE.Vector3(), h = new THREE.Vector3(), sR = new THREE.Vector3(), sL = new THREE.Vector3();
  let since = -1;
  console.log(`PR seed ${seed} keys_lost ${lost}; felt ${mm(feltY)} mm`);
  for (let i = 0; i < 400 && !world.game.over; i++) {
    const sal = world.men.Sal!;
    if (since < 0 && sal.action === "take the keys") since = sal.actionSince;
    g.lifts = []; g.keys = null; g.lean = null; g.yaw = null; g.call = "";
    man.drawAt(world, world.tick);
    man.root.updateMatrixWorld(true);
    if (since >= 0) {
      const age = world.tick - since;
      if (age % 4 === 0 && age <= 36) {
        man.body.holds.R.getWorldPosition(h); upperR.getWorldPosition(sR); upperL.getWorldPosition(sL);
        const tips = tipNames.map((n) => { v.set(0, 0.035, 0).applyMatrix4(get(n).matrixWorld); return { n, y: v.y - feltY, at: v.clone() }; });
        const lowTip = tips.reduce((a, b) => (b.y < a.y ? b : a));
        let lowP = { n: "sal_hold_R", y: h.y - feltY };
        for (const b of probes) { const y = b.getWorldPosition(v).y - feltY; if (y < lowP.y) lowP = { n: b.name, y }; }
        const k = (world.things.list as Thing[]).find((t) => t && t.kind === "keys")!;
        const d = drawnOnMove(world, k, world.tick);
        const kp = d ? d.p : k.p;
        const keysLifts = g.lifts.filter((l) => l.call === "keys" && l.side === "R");
        const otherR = g.lifts.filter((l) => l.call !== "keys" && l.side === "R");
        const sum = (ls: typeof g.lifts) => ls.reduce((a, l) => a + l.angle, 0);
        const near = (l: { x: number; y: number; z: number }) => { let best = "?", bd = Infinity; for (const t of tips) { const dd = Math.hypot(t.at.x - l.x, t.at.z - l.z); if (dd < bd) { bd = dd; best = t.n; } } return `${best} (${mm(bd)} off, flat)`; };
        console.log(`PR seed ${seed} age ${age} "${sal.action}" TIPS over the felt: ${tips.map((t) => `${t.n} ${mm(t.y)}`).join(", ")}; lowest tip ${lowTip.n} ${mm(lowTip.y)}; lowest probe ${lowP.n} ${mm(lowP.y)}; hold ${mm(h.y - feltY)}`);
        console.log(`PR seed ${seed} age ${age} LIFT at the keys' call: ${keysLifts.length} rounds, turn ${sum(keysLifts).toFixed(4)} rad (${deg(sum(keysLifts))} deg)${keysLifts.map((l) => `; round ${l.iter}: ${l.angle.toFixed(4)} rad, dip ${mm(l.maxDip)}, the point ${mm(l.y - feltY)} over the felt, nearest tip now ${near(l)}`).join("")} | other lifts of his right arm on this draw: ${otherR.length} rounds, ${sum(otherR).toFixed(4)} rad`);
        const ky = g.keys;
        const dist = ky && ky.plan ? Math.hypot(ky.plan.target[0] - ky.restSh[0], ky.plan.target[1] - ky.restSh[1], ky.plan.target[2] - ky.restSh[2]) : NaN;
        console.log(`PR seed ${seed} age ${age} LEAN applied ${g.lean === null ? "none read" : deg(g.lean)} deg; the keys' plan ${ky && ky.plan ? `asks ${deg(ky.plan.leanRad)} deg, arm's weight ${ky.plan.armWeight.toFixed(3)}, aim ${A(ky.plan.target)}, rest shoulder ${A(ky.restSh)}, rest hold ${A(ky.restHold)}, aim from rest shoulder ${mm(dist)}, palm's reach ${mm(ky.palmReach)}` : "none"} | YAW the look's shoulders ${g.yaw ? deg(g.yaw.face) : "?"} deg, the take-off's ${g.yaw ? deg(g.yaw.take) : "?"} deg; the line left shoulder to right, flat: ${deg(Math.atan2(sR.z - sL.z, sR.x - sL.x))} deg; shoulder R ${P(sR)} L ${P(sL)}; hold ${P(h)}; keys drawn ${A(kp as unknown as number[])}; look ${String((sal as unknown as { look?: unknown }).look ?? "?")}`);
      }
      if (age >= 36) break;
    }
    night.engine.step(1);
  }
  off();
}, 300_000);
