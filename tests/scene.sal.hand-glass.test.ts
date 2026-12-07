// SAL'S LEFT HAND AND HIS STANDING GLASS, THROUGH A WHOLE NIGHT AS THE GAME PLAYS IT (the men's builder's mail
// of 4:38 AM MT, Dec 7, 2026: "ticks 43,344 to 43,347, sal.action.push-the-pot.1 step 2, the hand 2.37 mm inside
// the standing glass; your B1288 (4) row does not read that clip").
//
// What it reads: the night as the engine alone plays it (autoplay) WITH THE LIST READ (its ticks are the page's),
// Sal joined from the files of public/assets/men and drawn alone by his scene's own `drawAt` on EVERY TICK with his
// face drawn smooth (`stepped: false`, what src/scenes/sal/built/index.ts hands him on the page). On each tick on
// which his glass stands on the felt (`where` "table", `data.on` "felt": the same two words
// src/scenes/sal/built/sip.ts `clearStandingGlass` asks for), every point of his left hand (weight 0.35 or more on
// hand_L and the bones under it, the points tests/scene.sal.sip-glass.test.ts B1288 (4) reads) against the glass's
// kind (radius and half height of src/scenes/table/kinds.ts) at the place the world gives it.
// THE BAR, B1288 (4)'s, said here and not tuned toward: on no such tick does a point of the hand stand more than
// 2 mm inside the glass.
// WHY a night and not the clips: B1288 (4) plays nine named clips, and B1328 (2) every clip, each at its whole
// steps in a world that stands (idle, his look on You, no line). In the game his shoulders turn with his look, his
// chest breathes, and a clip is drawn between two of its steps; the hand rides all three.
// THE ROW'S TICKS (B2461, the lead: "the row for his hand against the standing glass through
// sal.action.push-the-pot.1"): every tick on which the clip he is drawn in is NOT one of his sips. On
// b8784816 those are sal.action.push-the-pot.1 step 2 and sal.action.pull-in-the-pot.1 step 14 (MEASURED).
// NOT in the row, and written out beside it on every run, with no bar: the ticks on which his action is no longer
// "sip" and the clip drawn is still one of his sips (the hand is coming to the glass or leaving it; on b8784816
// 41, 42 and 27 such ticks stand over 2 mm, the deepest 6.43 mm). tests/scene.sal.sip-glass.test.ts reads the sips
// at their whole steps; what stands between two steps of a sip is for a row of its own, by the lead's word.
// Also not read: the ticks of his action "sip"; his right hand; the film files (the night is read on rough, the
// bones are the same; the film hand's points are not read here).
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

describe("Sal's left hand and his standing glass through a night as the game plays it (B1288 (4)'s bar, every tick)", () => {
  for (const seed of SEEDS) {
    it(`night.first, seed ${seed}, the list read, the rough files: on no tick does his left hand stand more than 2 mm inside his standing glass`, async () => {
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
        let stands = 0, near = 0, sips = 0, deepest = 0, deepestAt = "";
        const over: string[] = [];
        const byClip = new Map<string, { ticks: number; most: number }>();
        const bySip = new Map<string, { ticks: number; most: number }>();
        while (!world.game.over && world.tick < 400_000) {
          night.engine.step(1);
          const tick = world.tick;
          const shown = man.drawAt(world as never, tick) as { now?: { name?: string; step?: number } };
          const glass = world.things.list.find((t) => t.id === "glass.Sal");
          if (!glass || glass.where !== "table" || glass.data.on !== "felt") continue;
          const s = world.men.Sal;
          if (s.action === "sip") { sips++; continue; }
          stands++;
          man.root.updateMatrixWorld(true);
          handBone.getWorldPosition(hp);
          if (Math.hypot(hp.x - glass.p[0], hp.y - glass.p[1], hp.z - glass.p[2]) > NEAR) continue;
          near++;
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
            const clip = shown.now?.name ?? "-";
            const at = `tick ${tick}, ${s.action} since ${s.actionSince}, line ${s.lineId ?? "-"}, ${clip} step ${typeof shown.now?.step === "number" ? shown.now.step.toFixed(2) : "-"}`;
            const inSip = clip.startsWith("sal.action.sip.");
            const into = inSip ? bySip : byClip;
            const c = into.get(clip) ?? { ticks: 0, most: 0 };
            c.ticks++;
            if (deep > c.most) c.most = deep;
            into.set(clip, c);
            if (inSip) continue;
            if (over.length < 12) over.push(`${(deep * 1000).toFixed(2)} mm at ${at}`);
            if (deep > deepest) { deepest = deep; deepestAt = at; }
          }
        }
        const overTicks = [...byClip.values()].reduce((n, c) => n + c.ticks, 0);
        const clips = [...byClip.entries()].sort((a, b) => b[1].most - a[1].most).map(([n, c]) => `${n} ${c.ticks} ticks, ${(c.most * 1000).toFixed(2)} mm`).join("; ");
        const sipTicks = [...bySip.values()].reduce((n, c) => n + c.ticks, 0);
        const sipClips = [...bySip.entries()].sort((a, b) => b[1].most - a[1].most).map(([n, c]) => `${n} ${c.ticks} ticks, ${(c.most * 1000).toFixed(2)} mm`).join("; ");
        console.log(`MEASURED seed ${seed} (night.first, ${said}, rough), ${world.tick} ticks: his glass stands and he does not sip on ${stands} (his sip's ticks ${sips}), the hand within ${NEAR} m on ${near}; THE ROW, ticks drawn in no sip's clip with a point of his left hand more than 2 mm inside the glass: ${overTicks}${overTicks ? `; deepest ${(deepest * 1000).toFixed(2)} mm (${deepestAt}); by clip: ${clips}; the first ${over.length}: ${over.join("; ")}` : ""}. NOT IN THE ROW, ticks drawn in a sip's clip while his action is not the sip, over 2 mm: ${sipTicks}${sipTicks ? ` (${sipClips})` : ""}`);
        man.dispose();
        expect(stands, "ticks read").toBeGreaterThan(10_000);
        expect(overTicks, `ticks his left hand stands more than 2 mm inside his standing glass (deepest ${(deepest * 1000).toFixed(2)} mm, ${deepestAt})`).toBe(0);
      });
    }, 300_000);
  }
});
