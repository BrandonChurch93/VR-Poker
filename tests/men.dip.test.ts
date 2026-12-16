import { beforeAll, expect, it } from "vitest";
import { Matrix4, Quaternion, Vector3, type Object3D } from "three";
import { startNight } from "../src/capture/worldtake";
import { clockNumbers } from "../src/core/config";
import type { ManState, World } from "../src/core/world";
import type { Head } from "../src/faces/head";
import { bendAt, FOLD, noteDip, stepDip } from "../src/scenes/men/dip";
import { mouthOf } from "../src/scenes/men/holds.tool";
import { BAR_MM, seatThree } from "../src/scenes/men/nightwrists.tool";
import headTable from "../src/scenes/donnie/built/head.json";
import { TABLE } from "../src/scenes/table/layout";
import { readTheList } from "../src/sound/testing/listread";

const k = clockNumbers().tickHz / clockNumbers().puppetStepHz;
const position = (o: Object3D) => o.getWorldPosition(new Vector3());
const routes = [
  ["hands.fist.donnie", "H1.06"],
  ["use.firecrackers.string", "G4.16"],
  ["use.bottle_rocket.launch", "G4.18"],
] as const;
beforeAll(async () => { await readTheList(); }, 90_000);

it("a busy hand defers the turn; a second noise cannot reset a turn in progress", () => {
  const s = { action: "ante", args: [] } as unknown as ManState;
  noteDip(s, "hands.fist.vince", 0);
  expect(s.dip).toBeUndefined();
  noteDip(s, routes[0][0], k);
  stepDip(s, 2 * k, k);
  expect(s.dip?.since).toBeUndefined();
  s.action = "idle";
  stepDip(s, 3 * k, k);
  noteDip(s, routes[1][0], 5 * k);
  expect(s.dip).toEqual({ id: routes[0][1], cue: k, since: 3 * k });
  expect(bendAt(s, 16 * k, k)).toBe(FOLD);
  stepDip(s, 41 * k, k);
  expect(s.dip).toBeUndefined();
});

for (const tier of ["rough", "film"] as const) {
  it(tier + ": action first, full head below the edge, both wrists, contacts, return and recorded pose", async () => {
    const seats = await seatThree(tier);
    try {
      const body = seats.men.Donnie, head = (body as unknown as { head: Head }).head;
      // The night writes the continuous face used by the page. The wrist
      // bench joins with a stepped face by default, unlike the page.
      (body as unknown as { stepped: boolean }).stepped = false;
      const bones = [seats.bones.Donnie.R, seats.bones.Donnie.L];
      for (const [gag, id] of routes) {
        const e = startNight({ preset: "night.later", seed: 1987, autoplay: false, gag }).engine;
        const w = e.world, s = w.men.Donnie;
        let cue = -1, spoke = -1, start = -1, home = -1, ante = -1, low = 0;
        let jump = 0, gap = 0, lips = 0, forecast = 0, top = 0, rotation = 0;
        let last: Vector3[] | undefined, predicted: Vector3 | undefined;
        let saved: { world: World; points: Vector3[] } | undefined;
        for (let t = 0; t < 1340; t++) {
          e.step(1);
          if (w.game.happenings.some(h => h.kind === "thing_done" && h.name === gag)) cue = w.tick;
          if (w.talk.started.some(l => l.lineId === id)) spoke = w.tick;
          if (s.action === "ante" && ante < 0 && cue >= 0) ante = w.tick;
          if (home >= 0 && spoke >= 0) break;
          if (cue < 0 || home >= 0) continue;
          const out = body.drawAt(w, w.tick) as { order: string[] };
          const wrists = bones.map(position);
          if (last) for (const [i, wrist] of wrists.entries()) jump = Math.max(jump, wrist.distanceTo(last[i]));
          last = wrists;
          if (s.dip?.since != null && start < 0) start = w.tick;
          const h = s.headDrawn!;
          const p = head.root.localToWorld(new Vector3().fromArray(headTable.middleOwn));
          const turn = head.root.getWorldQuaternion(new Quaternion()).normalize();
          gap = Math.max(gap, p.distanceTo(new Vector3(...h.p)));
          rotation = Math.max(rotation, turn.angleTo(new Quaternion(...h.q)));
          if (predicted) forecast = Math.max(forecast, p.distanceTo(predicted));
          predicted = new Vector3(...h.next!.p);
          const bend = bendAt(s, w.tick, k);
          expect(out.order.includes("dip")).toBe(bend !== 0);
          if (start >= 0 && !s.dip) {
            home = w.tick;
            expect(p.y).toBeGreaterThan(1.1);
          }
          if (bend !== FOLD) continue;
          low++;
          // Top of the actual oriented head box, not its centre.
          const m = new Matrix4().makeRotationFromQuaternion(turn).elements;
          const y = p.y + h.halfM.reduce((sum, size, axis) => sum + size * Math.abs(m[4 * axis + 1]), 0);
          top = Math.max(top, y);
          expect(Math.hypot(p.x, p.z)).toBeGreaterThan(TABLE.radius + h.radiusM);
          expect(s.own!.chain![1]).toBeLessThan(0.85);
          if (!saved) {
            lips = mouthOf(head).distanceTo(new Vector3(...h.mouth!));
            saved = { world: JSON.parse(JSON.stringify(w)), points: [...wrists, position(head.root)] };
          }
        }
        console.log("MEASURED", tier, id, { cue, start, low, home, ante, spoke, top, jump, gap, lips, forecast, rotation });
        expect(cue).toBeGreaterThan(0);
        expect(start).toBeGreaterThanOrEqual(cue);
        expect(start - cue).toBeLessThanOrEqual(k);
        expect(low).toBeGreaterThanOrEqual(4 * k);
        expect(home).toBeGreaterThan(start);
        expect(home).toBeLessThan(spoke);
        if (id === "H1.06") expect(home).toBeLessThan(ante);
        expect(top).toBeLessThan(TABLE.feltY + TABLE.railRise);
        expect(jump * 1000).toBeLessThanOrEqual(BAR_MM);
        expect(gap).toBeLessThan(0.015);
        expect(forecast).toBeLessThan(0.015);
        expect(lips).toBeLessThan(0.015);
        expect(rotation).toBeLessThan(0.04);
        expect(saved).toBeDefined();
        const slice = saved!.world, before = JSON.stringify(slice);
        body.drawAt(slice, slice.tick);
        [...bones, head.root].forEach((bone, i) => expect(position(bone).distanceTo(saved!.points[i])).toBeLessThan(1e-5));
        expect(JSON.stringify(slice)).toBe(before);
      }
    } finally { seats.leave(); }
  }, 120_000);
}
