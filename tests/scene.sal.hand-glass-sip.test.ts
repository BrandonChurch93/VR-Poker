// SAL'S LEFT HAND AND HIS STANDING GLASS ON THE TICKS BESIDE A SIP (B2587 (5), the lead: "the ticks of the sip's
// clip that you name stay out of this mend: a row of their own, seen failing first").
//
// tests/scene.sal.hand-glass.test.ts reads a whole night as the game plays it and holds, on every tick drawn in a
// clip that is NOT one of his sips, B1288 (4)'s bar: no point of his left hand more than 2 mm inside his standing
// glass. It writes out, with no bar, the ticks it leaves: those on which his glass stands on the felt, his action
// is not "sip", and the clip he is drawn in is still one of his sips (sal.action.sip.N): the hand is coming to
// the glass before the world hands it to him, or leaving it after the world has stood it on the felt again.
// THIS ROW holds the same bar on those ticks, read the same way: the night as the engine alone plays it
// (autoplay) with the list read, Sal joined from the files of public/assets/men and drawn alone by his scene's own
// `drawAt` on every tick, his face smooth (`stepped: false`); every point of his left hand (weight 0.35 or more on
// hand_L and the bones under it) against the glass's kind (src/scenes/table/kinds.ts) at the place the world
// gives it. THE BAR, B1288 (4)'s, said here and not tuned toward: 0 such ticks with a point more than 2 mm inside.
// Written out on every run: the ticks by clip, and by side of the sip (BEFORE: his last action was not "sip";
// AFTER: it was), with the deepest of each and the steps of the clip between which they fall.
// Also the stretches of such ticks on end, each with the ticks since his last sip ended and the ticks to his next.
// Not read here: the ticks of his action "sip" (the glass is in his hand); the ticks drawn in any other clip
// (tests/scene.sal.hand-glass.test.ts); his right hand; the film files.
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { World } from "../src/core/world";
import { seatSal } from "../src/scenes/sal/built/man";
import { joinFromDisk } from "../src/scenes/sal/built/testing";
import { kindOf } from "../src/scenes/table/kinds";
import { readTheList } from "../src/sound/testing/listread";

/** B1288 (4)'s bar: a point of the hand further inside the standing glass than this is counted, metres. */
const INSIDE_MOST = 0.002;
/** The hand's points are read when hand_L stands nearer the glass's middle than this, metres (the hand is 0.2 m long). */
const NEAR = 0.3;
const SEEDS = [2, 1987, 3] as const;

const withPublicMen = async <T>(fn: () => Promise<T>): Promise<T> => {
  const prevBody = process.env.FACES_BODY_DIR;
  const prevHead = process.env.FACES_HEAD_DIR;
  process.env.FACES_BODY_DIR = "public/assets/men";
  process.env.FACES_HEAD_DIR = "public/assets/men";
  try {
    return await fn();
  } finally {
    if (prevBody === undefined) delete process.env.FACES_BODY_DIR;
    else process.env.FACES_BODY_DIR = prevBody;
    if (prevHead === undefined) delete process.env.FACES_HEAD_DIR;
    else process.env.FACES_HEAD_DIR = prevHead;
  }
};

describe("Sal's left hand and his standing glass on the ticks drawn in a sip's clip while he does not sip (B2587 (5); B1288 (4)'s bar)", () => {
  for (const seed of SEEDS) {
    it(`night.first, seed ${seed}, the list read, the rough files: on no tick drawn in a sip's clip, his action not the sip and his glass standing, does his left hand stand more than 2 mm inside the glass`, async () => {
      await withPublicMen(async () => {
        const said = (await readTheList()) ? "the list read" : "silent lengths";
        expect(said, "this row's ticks are the page's").toBe("the list read");
        const man = await joinFromDisk("rough", { stepped: false });
        seatSal(man, config);
        const kind = kindOf("glass");
        const rad = kind.size[0] / 2;
        const halfH = kind.size[1] / 2;

        const handBone = man.body.root.getObjectByName("hand_L")!;
        const names = new Set<string>();
        handBone.traverse((o) => { if ((o as THREE.Bone).isBone) names.add(o.name); });
        const meshes: THREE.SkinnedMesh[] = [];
        const points: { mesh: THREE.SkinnedMesh; i: number }[] = [];
        man.body.root.traverse((o) => {
          const m = o as THREE.SkinnedMesh;
          if (!m.isSkinnedMesh) return;
          const sw = m.geometry.getAttribute("skinWeight");
          const si = m.geometry.getAttribute("skinIndex");
          if (!sw || !si) return;
          let any = false;
          for (let i = 0; i < sw.count; i++) {
            let w = 0;
            for (let j = 0; j < 4; j++) {
              const b = m.skeleton.bones[si.getComponent(i, j)];
              if (b && names.has(b.name)) w += sw.getComponent(i, j);
            }
            if (w >= 0.35) { points.push({ mesh: m, i }); any = true; }
          }
          if (any) meshes.push(m);
        });
        expect(points.length, "points of his left hand").toBeGreaterThan(100);

        const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
        const world = night.engine.world as World;
        const v = new THREE.Vector3();
        const hp = new THREE.Vector3();
        let stands = 0, inSipClip = 0, sips = 0, deepest = 0, deepestAt = "";
        /** His last action that was not the one he is in: "sip" on the ticks after a sip. */
        let lastAction = "", nowAction = "", sipEnded = -1;
        /** The row's ticks as stretches of ticks on end, each with its side, its clip and its deepest. */
        type Stretch = { from: number; to: number; most: number; clip: string; side: "before" | "after"; sinceSip: number; toSip: number; action: string; line: string; stepFrom: number; stepTo: number };
        const stretches: Stretch[] = [];
        type Count = { ticks: number; most: number; from: number; to: number };
        const byClip = new Map<string, Count>();
        const bySide = { before: { ticks: 0, most: 0, longest: 0 }, after: { ticks: 0, most: 0, longest: 0 } };
        while (!world.game.over && world.tick < 400_000) {
          night.engine.step(1);
          const tick = world.tick;
          const shown = man.drawAt(world as never, tick) as { now?: { name?: string; step?: number } };
          const s = world.men.Sal;
          if (s.action !== nowAction) {
            if (nowAction === "sip") sipEnded = tick;
            if (s.action === "sip") for (const st of stretches) if (st.toSip < 0) st.toSip = tick - st.to;
            lastAction = nowAction; nowAction = s.action;
          }
          const glass = world.things.list.find((t) => t.id === "glass.Sal");
          if (!glass || glass.where !== "table" || glass.data.on !== "felt") continue;
          if (s.action === "sip") { sips++; continue; }
          stands++;
          const clip = shown.now?.name ?? "-";
          if (!clip.startsWith("sal.action.sip.")) continue;
          inSipClip++;
          man.root.updateMatrixWorld(true);
          handBone.getWorldPosition(hp);
          if (Math.hypot(hp.x - glass.p[0], hp.y - glass.p[1], hp.z - glass.p[2]) > NEAR) continue;
          for (const m of meshes) m.skeleton.update();
          let deep = 0;
          for (const pt of points) {
            pt.mesh.getVertexPosition(pt.i, v).applyMatrix4(pt.mesh.matrixWorld);
            const inY = halfH - Math.abs(v.y - glass.p[1]);
            if (inY <= INSIDE_MOST) continue;
            const inR = rad - Math.hypot(v.x - glass.p[0], v.z - glass.p[2]);
            if (inR <= INSIDE_MOST) continue;
            const d = Math.min(inR, inY);
            if (d > deep) deep = d;
          }
          if (deep > INSIDE_MOST) {
            const step = typeof shown.now?.step === "number" ? shown.now.step : NaN;
            const side = lastAction === "sip" ? "after" : "before";
            const since = side === "after" ? tick - sipEnded : tick - s.actionSince;
            const at = `tick ${tick}, ${s.action} since ${s.actionSince}, ${side} the sip${side === "after" ? ` by ${since} ticks` : ""}, line ${s.lineId ?? "-"}, ${clip} step ${Number.isNaN(step) ? "-" : step.toFixed(2)}`;
            const c = byClip.get(clip) ?? { ticks: 0, most: 0, from: Infinity, to: -Infinity };
            c.ticks++;
            if (deep > c.most) c.most = deep;
            if (step < c.from) c.from = step;
            if (step > c.to) c.to = step;
            byClip.set(clip, c);
            const sd = bySide[side];
            sd.ticks++;
            if (deep > sd.most) sd.most = deep;
            if (side === "after" && since > sd.longest) sd.longest = since;
            const last = stretches[stretches.length - 1];
            if (last && last.to === tick - 1 && last.clip === clip) {
              last.to = tick;
              if (deep > last.most) last.most = deep;
              if (step < last.stepFrom) last.stepFrom = step;
              if (step > last.stepTo) last.stepTo = step;
            } else stretches.push({ from: tick, to: tick, most: deep, clip, side, sinceSip: sipEnded < 0 ? -1 : tick - sipEnded, toSip: -1, action: s.action, line: s.lineId ?? "-", stepFrom: step, stepTo: step });
            if (deep > deepest) { deepest = deep; deepestAt = at; }
          }
        }
        const overTicks = [...byClip.values()].reduce((n, c) => n + c.ticks, 0);
        const clips = [...byClip.entries()].sort((a, b) => b[1].most - a[1].most).map(([n, c]) => `${n} ${c.ticks} ticks, ${(c.most * 1000).toFixed(2)} mm, steps ${c.from.toFixed(2)} to ${c.to.toFixed(2)}`).join("; ");
        console.log(`MEASURED seed ${seed} (night.first, ${said}, rough), ${world.tick} ticks: his glass stands and he does not sip on ${stands} (his sip's ticks ${sips}), of those drawn in a sip's clip ${inSipClip}; THE ROW, such ticks with a point of his left hand more than 2 mm inside the glass: ${overTicks}${overTicks ? `; deepest ${(deepest * 1000).toFixed(2)} mm (${deepestAt}); before a sip ${bySide.before.ticks} ticks, ${(bySide.before.most * 1000).toFixed(2)} mm; after a sip ${bySide.after.ticks} ticks, ${(bySide.after.most * 1000).toFixed(2)} mm, the last of them ${bySide.after.longest} ticks after it; by clip: ${clips}; in ${stretches.length} stretches of ticks on end (ticks from-to, deepest, action, line, clip and its steps, ticks since his last sip ended, ticks from the stretch's end to his next sip): ${stretches.slice(0, 24).map((st) => `${st.side} ${st.from}-${st.to} ${(st.most * 1000).toFixed(2)} mm ${st.action} ${st.line} ${st.clip.slice(11)} ${st.stepFrom.toFixed(0)}-${st.stepTo.toFixed(0)} since ${st.sinceSip < 0 ? "none" : st.sinceSip} to ${st.toSip < 0 ? "none" : st.toSip}`).join(" | ")}` : ""}`);
        man.dispose();
        expect(stands, "ticks read").toBeGreaterThan(10_000);
        expect(inSipClip, "ticks drawn in a sip's clip while he does not sip").toBeGreaterThan(0);
        expect(overTicks, `ticks drawn in a sip's clip, his action not the sip, on which his left hand stands more than 2 mm inside his standing glass (deepest ${(deepest * 1000).toFixed(2)} mm, ${deepestAt})`).toBe(0);
      });
    }, 300_000);
  }
});
