import * as THREE from "three";
import { config } from "../../../../../../src/core/config";
import { headOf } from "../../../../../../src/faces/head";
import { joinDonnie, seatDonnie } from "../../../../../../src/scenes/donnie/built/man";
import { joinVince, seatVince } from "../../../../../../src/scenes/vince/built/man";
import { parseGlb, repoPath } from "../../../../../../src/scenes/sal/built/testing";
import { fanDownAt, fanHoldOf } from "../../../../../../src/scenes/men/holds";
import * as T from "../../../../../../src/scenes/table/cards";
const file = (man: string, part: string): string => repoPath("public", "assets", "men", `${man}-${part}.rough.glb`);
const lines = { get: () => null as never };
const vb = await parseGlb(file("vince", "body")), vh = await parseGlb(file("vince", "head"));
const vince: any = joinVince({ config, body: vb.scene, animations: vb.animations, tier: "rough", head: headOf("Vince", "rough", vh.scene), lines } as never); seatVince(vince, config);
const db = await parseGlb(file("donnie", "body")), dh = await parseGlb(file("donnie", "head"));
const donnie: any = joinDonnie({ config, body: db.scene, animations: db.animations, head: headOf("Donnie", "rough", dh.scene), lines } as never); seatDonnie(donnie, config);
const p = new THREE.Vector3(), q = new THREE.Quaternion(), s = new THREE.Vector3();
for (const [who, m] of [["Vince", vince], ["Donnie", donnie]] as const) {
  const row = (T as any).rowCardPose(who, 2, false).p as number[];
  for (const name of [...m.clips.keys()].filter((k: string) => /action\.fold\.\d+$/.test(k)).sort()) {
    const steps = m.clips.get(name).steps; const out: string[] = [];
    for (let st = 0; st < steps; st++) {
      m.pose(name, st); m.root.updateMatrixWorld(true);
      m.body.holds.L.matrixWorld.decompose(p, q, s);
      const fan = fanHoldOf(who, { p: [p.x, p.y, p.z], q: [q.x, q.y, q.z, q.w] });
      const d = Math.hypot(fan.p[0] - row[0], fan.p[1] - row[1], fan.p[2] - row[2]) * 1000;
      out.push(`${st}:${d.toFixed(0)}${fanDownAt(who, { name, step: st, as: "PLAYS" } as never, m.clips) ? "v" : ""}`);
    }
    console.log(`${name} (${steps} steps), row's middle card at ${row.map((x) => x.toFixed(3)).join(", ")}; step:mm from the fan's hold to it (v = said down): ${out.join(" ")}`);
  }
}
