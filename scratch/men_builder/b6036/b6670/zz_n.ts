// B6670 (3): THROWAWAY, removed at once after its one run. No night is run and no page: both men are seated as
// tests/men.reach.helpers `seatMen` seats them, and each man's top-up clip is posed step by step as the file has
// it. Printed per step, in the room, metres: the joint of hand_R (the wrist) and the middle and the lowest point
// of each finger's pad (the skin that hangs most on the last bone of each finger of the right hand, as
// src/scenes/men/reach.ts 354 and 383-399 take them). The table's point (holdPointOf) and MAN_HOLD are printed too.
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { holdPointOf } from "../src/scenes/table/cards";
import { MAN_HOLD, SEATS, TABLE } from "../src/scenes/table/layout";
import { seatMen } from "./men.reach.helpers";

const PAD = /^(thumb|index|middle|ring|little|pinky)_3_R$/;
const CLIPS = { Vince: "vince.action.top-up-his-money.1", Donnie: "donnie.action.top-up-his-money.1" } as const;
type Posed = { root: THREE.Object3D; bones: THREE.Object3D[]; clips: Map<string, { steps: number }>; pose(name: string, step: number): void };
const f = (v: THREE.Vector3) => `${v.x.toFixed(5)} ${v.y.toFixed(5)} ${v.z.toFixed(5)}`;

describe("B6670 (3): the top-up clips against the table's point, step by step", () => {
  it("both men, every step", async () => {
    const seated = await seatMen("rough");
    const out: string[] = [];
    out.push(`B6670N MAN_HOLD fromSeatM ${MAN_HOLD.fromSeatM} aboveFeltM ${MAN_HOLD.aboveFeltM}; TABLE feltY ${TABLE.feltY} railRise ${TABLE.railRise} feltRadius ${TABLE.feltRadius} radius ${TABLE.radius}`);
    for (const seat of ["Vince", "Donnie"] as const) {
      const man = seated.men[seat] as unknown as Posed;
      const name = CLIPS[seat];
      const clip = man.clips.get(name);
      const hand = man.bones.find((o) => o.name === "hand_R");
      const p = holdPointOf(seat);
      out.push(`B6670N ${seat} POINT ${p[0].toFixed(5)} ${p[1].toFixed(5)} ${p[2].toFixed(5)}; seat at ${SEATS[seat].at.join(" ")} facing ${SEATS[seat].facing.join(" ")}; clip ${name} steps ${clip ? clip.steps : "NONE"}; hand_R ${hand ? "found" : "NONE"}`);
      if (!clip || !hand) continue;
      const pads = new Map<string, { mesh: THREE.SkinnedMesh; i: number }[]>();
      man.root.traverse((o) => {
        const mesh = o as THREE.SkinnedMesh;
        if (!mesh.isSkinnedMesh) return;
        const si = mesh.geometry.getAttribute("skinIndex");
        const sw = mesh.geometry.getAttribute("skinWeight");
        for (let i = 0; i < si.count; i++) {
          let most = 0;
          for (let c = 1; c < 4; c++) if (sw.getComponent(i, c) > sw.getComponent(i, most)) most = c;
          const m = PAD.exec(mesh.skeleton.bones[si.getComponent(i, most)]?.name ?? "");
          if (!m) continue;
          const list = pads.get(m[1]!) ?? [];
          list.push({ mesh, i });
          pads.set(m[1]!, list);
        }
      });
      out.push(`B6670N ${seat} PADS ${[...pads.entries()].map(([k, l]) => `${k} ${l.length} points`).join(", ")}`);
      const a = new THREE.Vector3();
      for (let s = 0; s < clip.steps; s++) {
        man.pose(name, s);
        man.root.updateMatrixWorld(true);
        const w = hand.getWorldPosition(new THREE.Vector3());
        const seen = new Set<THREE.Skeleton>();
        const parts: string[] = [];
        for (const finger of [...pads.keys()].sort()) {
          const sum = new THREE.Vector3();
          let lowest = Infinity;
          for (const q of pads.get(finger)!) {
            if (!seen.has(q.mesh.skeleton)) { q.mesh.skeleton.update(); seen.add(q.mesh.skeleton); }
            q.mesh.getVertexPosition(q.i, a).applyMatrix4(q.mesh.matrixWorld);
            sum.add(a);
            lowest = Math.min(lowest, a.y);
          }
          sum.multiplyScalar(1 / pads.get(finger)!.length);
          parts.push(`pad ${finger} ${f(sum)} low ${lowest.toFixed(5)}`);
        }
        out.push(`B6670N ${seat} STEP ${s}: wrist ${f(w)}; ${parts.join("; ")}`);
      }
    }
    console.log(out.join("\n"));
    expect(out.length).toBeGreaterThan(3);
  }, 300_000);
});
