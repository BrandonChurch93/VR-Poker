// SAL'S LEFT HAND AND HIS STANDING GLASS BETWEEN TWO STEPS OF HIS BODY, HIS FACE DRAWN SMOOTH (Sal's scene's second
// builder's note of 3:32 AM MT, Dec 7, 2026, on cb91bd57: "the left hand's clearances ... are solved on the step's
// chest, then the live chest is copied back and the arm rides it ... a read of left hand to standing glass (B1162
// (5)(a), B1288 (4)) on the ticks between steps, face smooth, shoulders turning, would say it").
//
// What it reads: the night as the engine alone plays it (autoplay) WITH THE LIST READ (B810: its ticks are the
// page's), Sal joined from the rough files and drawn alone by his scene's own `drawAt` on EVERY TICK with his face
// drawn smooth (`stepped: false`, what the page hands him). On each tick his glass stands on the felt and he is not
// between a sip's grab and back (src/scenes/sal/built/glass.json; there the glass is in his hand): every point of
// his left hand (the body's points weighing 0.35 or more on hand_L and the joints under it, the points
// tests/scene.sal.sip-glass reads for B1288 (4)) against the glass's cylinder where the table stands it.
// THE BAR, B1288 (4)'s, said here and not tuned toward: on a tick between two steps of his body no point of the
// hand is over INSIDE_MM inside the glass, unless the hand stood so on his body's last step. What a step's own pose
// carries into the glass is the clips' row's to hold (tests/scene.sal.sip-glass); this row counts those ticks and
// prints them, and holds what the ticks between two steps add.
// THE SAME READ OF THE LIFT'S CLEARANCE ON HIS LEFT (Sal's scene's second builder, 4:37 AM MT, Dec 7: "the same
// step's chest is used for wristGuard and the lift's clearance on the left, so the row should count those too"):
// the points `liftBlendClearance` in src/scenes/sal/built/man.ts holds over the table (his left hold, hand_L, the
// second and third joints of his fingers, thumb_3, and each fingertip 35 mm past its third joint) against the
// table's top where they stand over it (the felt out to 83 mm inside the table's edge, the rail 12 mm higher
// beyond; the numbers are that function's). THE BAR, said here and not tuned toward: on a tick between two steps
// no such point is over UNDER_MM under the top, unless one stood under the top on the step. 0.5 mm is the lead's
// bar for what his breath's ride between two steps may move (B2409 (4), tests/men.salholdstands); the guard's own
// margin is 2 mm over the top. The ticks under the top at all are printed.
// The wrist's guard: its angles are of hand_L on forearm_L and a chest laid back does not move them (STATED from
// src/scenes/sal/built/wrist.ts); its other part, the two hands' joints 76 mm apart, is printed here (the least
// distance between the joints of his two hands on the ticks between two steps) and holds no bar in this row.
// NOT what it reads: his forearm and cuff (B1328 (2); MEASURED with the hand by the probe, seed 2: nearest 0.33 mm
// outside, 0 ticks inside); the film files; Vince and Donnie; his right hand.
//
// MEASURED before the mend, on 02a71e7a's bytes (src/scenes/sal/built/man.ts 306b03ef, sal-body.rough.glb e770c8fa,
// sal-head.rough.glb 9a9ba351), seeds 2 / 1987 / 3: 95 / 168 / 136 ticks over 2 mm inside between two steps, the
// look turning his shoulders on them, deepest 4.79 / 5.03 / 4.79 mm (seed 2: tick 15,003, idle since 14,996); with
// a2493a11's man.ts (7f7f447a, before the hold's mend of cb91bd57) seed 2 reads 0 such ticks, nearest 0.90 mm
// outside. THE CAUSE: cb91bd57 solved the standing glass's clearing with the YAW of his body's last step on his
// chest and laid the live chest back after it, so his arm rode up to three ticks of the look's turn.
// THE MEND (src/scenes/sal/built/man.ts): the step's read keeps the LIVE yaw on his chest and takes the step's
// shapes on his head and the step's breath; and the step's breath only where his live breath stands within
// STEP_BREATH_RIDE_M (1 mm, the margin the clearing keeps over the glass) of it, else the live breath. The second
// part was found by this row: with the live yaw alone seed 3 still read 2 ticks (81,513 and 81,514, a laugh's
// first step: his chest 3.4 mm lower one tick after his step, his hand 2.21 mm inside).
// With the mend: 0 / 0 / 0 ticks, nearest 1.21 / 2.00 / 1.97 mm inside. The 2.00 and the 1.97 are NOT margin: they
// are the ticks beside a step that itself stood over the bar (seed 1987: tick 8,350, the step and the ticks round
// it 2.19 mm inside and over; seed 3: push the pot since 91,408), the step's own leftover, Sal's scene's builder's
// to mend in the clip (his word of 5:11 AM MT, Dec 7). The lift's clearance 0 / 0 / 0 over 0.5 mm
// under the top (2 / 10 / 6 ticks under it at all, 0.13 / 0.36 / 0.40 mm at the most; the same before the mend on
// seed 2); tests/men.salholdstands as before it (3.8 / 3.9 / 3.9 mm, the named ticks 0.19 mm).
// Carried by the steps themselves on every tree read (also with his face in its steps), named and not this row's:
// seed 2, ticks 43,344 to 43,347, push the pot since 43,336 (sal.action.push-the-pot.1 step 2), 2.37 mm inside;
// seed 1987, pull in the pot since 8,292 (sal.action.pull-in-the-pot.1 step 14), 2.19 mm; seed 3, push the pot
// since 68,656 (the same clip and step), 2.52 mm.
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { World } from "../src/core/world";
import { sinceBodyStep } from "../src/scenes/men/lookhold";
import glassSteps from "../src/scenes/sal/built/glass.json";
import { seatSal } from "../src/scenes/sal/built/man";
import { joinFromDisk } from "../src/scenes/sal/built/testing";
import { kindOf } from "../src/scenes/table/kinds";
import { readTheList } from "../src/sound/testing/listread";

/** B1288 (4)'s bar: a point of the hand this far inside the standing glass or less, mm. */
const INSIDE_MM = 2;
/** The lift's clearance: a point this far under the table's top or less between two steps, mm (the breath's ride, B2409 (4)). */
const UNDER_MM = 0.5;
/** The look turns his shoulders on a tick: their yaw changed by more than this from the tick before, degrees. */
const YAW_STANDS_DEG = 0.005;
const K = config.clock.tickHz / config.clock.puppetStepHz;
const SEEDS = [2, 1987, 3] as const;
const ROWS = (glassSteps as { performances: Record<string, { grab: number; back: number }> }).performances;

describe("Sal's left hand and his standing glass between two steps of his body, his face drawn smooth", () => {
  for (const seed of SEEDS) {
    it(`night.first, seed ${seed}, the list read, the rough files: between two steps no point of his left hand is over ${INSIDE_MM} mm inside the standing glass and none of the lift's clearance on his left over ${UNDER_MM} mm under the table's top, that did not stand so on the step`, async () => {
      const said = (await readTheList()) ? "the list read" : "silent lengths";
      expect(said, "this row's ticks are the page's").toBe("the list read");
      const man = await joinFromDisk("rough", { stepped: false });
      seatSal(man, config);
      const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
      const world = night.engine.world as World;
      const size = kindOf("glass").size;
      const radius = size[0] / 2, half = size[1] / 2;
      const joints = new Set<string>();
      man.body.root.getObjectByName("hand_L")!.traverse((o: THREE.Object3D) => { if ((o as THREE.Bone).isBone) joints.add(o.name); });
      const points: { mesh: THREE.SkinnedMesh; i: number }[] = [];
      man.body.root.traverse((o: THREE.Object3D) => {
        const mesh = o as THREE.SkinnedMesh;
        if (!mesh.isSkinnedMesh) return;
        const sw = mesh.geometry.getAttribute("skinWeight"), si = mesh.geometry.getAttribute("skinIndex");
        if (!sw || !si) return;
        for (let i = 0; i < sw.count; i++) {
          let w = 0;
          for (let j = 0; j < 4; j++) { const b = mesh.skeleton.bones[si.getComponent(i, j)]; if (b && joints.has(b.name)) w += sw.getComponent(i, j); }
          if (w >= 0.35) points.push({ mesh, i });
        }
      });
      expect(points.length, "points of his left hand").toBeGreaterThan(100);
      const v = new THREE.Vector3();
      const w = new THREE.Vector3();
      const jointsL: THREE.Object3D[] = [], jointsR: THREE.Object3D[] = [];
      man.body.root.getObjectByName("hand_L")!.traverse((o: THREE.Object3D) => { if ((o as THREE.Bone).isBone) jointsL.push(o); });
      man.body.root.getObjectByName("hand_R")!.traverse((o: THREE.Object3D) => { if ((o as THREE.Bone).isBone) jointsR.push(o); });
      // the lift's clearance on his left: the points and the table's top of `liftBlendClearance` (src/scenes/sal/built/man.ts)
      const tableRadius = config.seat.tableDiameterM / 2, feltRadius = tableRadius - 0.083, feltY = config.seat.tableHeightM, railY = feltY + 0.012;
      const probes: THREE.Object3D[] = [man.body.holds.L as THREE.Object3D, ...jointsL.filter((b) => /^(?:hand|index_[23]|middle_[23]|ring_[23]|little_[23]|thumb_3)_L$/.test(b.name))];
      const tips = jointsL.filter((b) => /^(?:index|middle|ring|little|thumb)_3_L$/.test(b.name));
      expect(probes.length + tips.length, "points of the lift's clearance on his left").toBeGreaterThanOrEqual(15);
      const overTop = (): number => {
        let least = Infinity;
        const check = (): void => { const r = Math.hypot(w.x, w.z); if (r > tableRadius) return; least = Math.min(least, (w.y - (r <= feltRadius ? feltY : railY)) * 1000); };
        for (const p of probes) { w.setFromMatrixPosition(p.matrixWorld); check(); }
        for (const t of tips) { w.set(0, 0.035, 0).applyMatrix4(t.matrixWorld); check(); }
        return least;
      };
      const handsApart = (): number => {
        let least = Infinity;
        for (const a of jointsL) { w.setFromMatrixPosition(a.matrixWorld); for (const b of jointsR) least = Math.min(least, w.distanceToSquared(v.setFromMatrixPosition(b.matrixWorld))); }
        return Math.sqrt(least) * 1000;
      };
      let stepTop = Number.NaN, topRead = 0, topLeast = Infinity, topAt = "", topCarried = 0, underTop = 0, apartLeast = Infinity, apartAt = "", stepApart = Number.NaN, apartNew = 0;
      const under: string[] = [];
      let yawWas = Number.NaN, stepMm = Number.NaN;
      let between = 0, turning = 0, deepest = Infinity, deepestAt = "", carriedByStep = 0, carriedDeepest = Infinity, carriedAt = "";
      const over: string[] = [];
      while (!world.game.over && world.tick < 400_000) {
        night.engine.step(1);
        const tick = world.tick;
        const shown = man.drawAt(world as never, tick) as { face: { shoulders: { yaw: number } } | null; now?: { name?: string; step?: number; as?: string } };
        const yaw = ((shown.face?.shoulders.yaw ?? Number.NaN) * 180) / Math.PI;
        const turns = Number.isFinite(yaw) && Number.isFinite(yawWas) && Math.abs(yaw - yawWas) > YAW_STANDS_DEG;
        yawWas = yaw;
        const s = world.men.Sal;
        const gone = sinceBodyStep(tick, s.actionSince, K);
        const glass = world.things.list.find((t) => t.id === "glass.Sal");
        const row = shown.now?.as === "PLAYS" && shown.now.name ? ROWS[shown.now.name] : undefined;
        const inHand = !!row && typeof shown.now?.step === "number" && shown.now.step >= row.grab && shown.now.step <= row.back;
        man.root.updateMatrixWorld(true);
        const where = (): string => `tick ${tick}, ${gone} after his step, ${s.action} since ${s.actionSince}, line ${s.lineId ?? "-"}, ${shown.now?.name ?? "-"} step ${typeof shown.now?.step === "number" ? shown.now.step.toFixed(2) : "-"}, his shoulders ${turns ? "turning" : "standing"}`;
        // the lift's clearance on his left and the two hands apart, on every tick
        const top = overTop(), apart = handsApart();
        if (gone === 0) { stepTop = top; stepApart = apart; }
        else {
          topRead++;
          if (top < 0 && stepTop < 0) topCarried++;
          else { if (top < topLeast) { topLeast = top; topAt = where(); } if (top < 0) underTop++; if (top < -UNDER_MM) under.push(`${(-top).toFixed(2)} mm under at ${where()}`); }
          if (apart < apartLeast) { apartLeast = apart; apartAt = where(); }
          if (apart < 76 && !(stepApart < 76)) apartNew++;
        }
        if (!glass || glass.where !== "table" || glass.data.on !== "felt" || inHand) { if (gone === 0) stepMm = Number.NaN; continue; }
        const [gx, gy, gz] = glass.p as [number, number, number];
        const seen = new Set<THREE.Skeleton>();
        let near = Infinity;
        for (const q of points) {
          if (!seen.has(q.mesh.skeleton)) { q.mesh.skeleton.update(); seen.add(q.mesh.skeleton); }
          q.mesh.getVertexPosition(q.i, v).applyMatrix4(q.mesh.matrixWorld);
          const dr = Math.hypot(v.x - gx, v.z - gz) - radius, dy = Math.abs(v.y - gy) - half;
          const d = (dr <= 0 && dy <= 0 ? Math.max(dr, dy) : Math.hypot(Math.max(dr, 0), Math.max(dy, 0))) * 1000;
          if (d < near) near = d;
        }
        if (gone === 0) { stepMm = near; continue; }
        between++;
        if (turns) turning++;
        const at = where();
        if (near < -INSIDE_MM && stepMm < -INSIDE_MM) {
          carriedByStep++;
          if (near < carriedDeepest) { carriedDeepest = near; carriedAt = at; }
          continue;
        }
        if (near < deepest) { deepest = near; deepestAt = at; }
        if (near < -INSIDE_MM) over.push(`${(-near).toFixed(2)} mm inside at ${at}`);
      }
      console.log(`MEASURED seed ${seed} (night.first, ${said}), ${world.tick} ticks, Sal alone, his face smooth, ${points.length} points of his left hand: ticks between two steps of his body with his glass standing ${between} (his shoulders turning on ${turning}); over ${INSIDE_MM} mm inside the glass ${over.length}; nearest ${deepest.toFixed(2)} mm (minus is inside) at ${deepestAt}; ticks the step itself stood over ${INSIDE_MM} mm inside, not this row's: ${carriedByStep}${carriedByStep ? `, deepest ${(-carriedDeepest).toFixed(2)} mm at ${carriedAt}` : ""}`);
      console.log(`MEASURED seed ${seed}, the lift's clearance on his left, ${probes.length + tips.length} points, ticks between two steps ${topRead}: over ${UNDER_MM} mm under the table's top ${under.length}, under it at all ${underTop}; least over the top ${topLeast.toFixed(2)} mm at ${topAt}; ticks the step itself stood under, not this row's: ${topCarried}. His two hands' joints: least apart between two steps ${apartLeast.toFixed(1)} mm at ${apartAt}; ticks under 76 mm that the step was not: ${apartNew} (printed, no bar)`);
      expect(between, "ticks read").toBeGreaterThan(10_000);
      expect(turning, "ticks between two steps with his shoulders turning (the lead's B2864 and B2894 (1): his body reads the shoulders' turn at its own whole step, so there are none; the ticks read are counted the line above)").toBe(0);
      expect(over.length, `ticks between two steps with a point of his left hand over ${INSIDE_MM} mm inside his standing glass; the first: ${over.slice(0, 5).join("; ")}`).toBe(0);
      expect(under.length, `ticks between two steps with a point of the lift's clearance on his left over ${UNDER_MM} mm under the table's top; the first: ${under.slice(0, 5).join("; ")}`).toBe(0);
    }, 300_000);
  }
});
