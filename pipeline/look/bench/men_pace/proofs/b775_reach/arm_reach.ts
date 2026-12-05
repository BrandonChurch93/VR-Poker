import * as THREE from "three";
import { config } from "../../../../../../src/core/config";
import { headOf } from "../../../../../../src/faces/head";
import { joinDonnie, seatDonnie } from "../../../../../../src/scenes/donnie/built/man";
import { joinVince, seatVince } from "../../../../../../src/scenes/vince/built/man";
import { parseGlb, repoPath } from "../../../../../../src/scenes/sal/built/testing";
const file = (man: string, part: string): string => repoPath("public", "assets", "men", `${man}-${part}.rough.glb`);
const lines = { get: () => null as never };
const vb = await parseGlb(file("vince", "body")), vh = await parseGlb(file("vince", "head"));
const vince: any = joinVince({ config, body: vb.scene, animations: vb.animations, tier: "rough", head: headOf("Vince", "rough", vh.scene), lines } as never); seatVince(vince, config);
const db = await parseGlb(file("donnie", "body")), dh = await parseGlb(file("donnie", "head"));
const donnie: any = joinDonnie({ config, body: db.scene, animations: db.animations, head: headOf("Donnie", "rough", dh.scene), lines } as never); seatDonnie(donnie, config);
for (const [n, m] of [["Vince", vince], ["Donnie", donnie]] as const) {
  const rest = [...m.clips.keys()].find((k: string) => /idle-at-the-table\.1$/.test(k))!;
  m.pose(rest, 0); m.root.updateMatrixWorld(true);
  const bones: Record<string, THREE.Vector3> = {}; const names: string[] = [];
  m.root.traverse((o: any) => { if (o.isBone) { names.push(o.name); bones[o.name] = o.getWorldPosition(new THREE.Vector3()); } });
  const armNames = names.filter((x) => /_R$/.test(x) && /(shoulder|upper|arm|clav|hand|fore)/i.test(x));
  console.log(n, armNames.join(" "));
  for (const b of armNames) console.log("  ", b, bones[b]!.toArray().map((x) => x.toFixed(3)).join(", "));
  const hold = m.body.holds.R.getWorldPosition(new THREE.Vector3());
  console.log("   hold R", hold.toArray().map((x: number) => x.toFixed(3)).join(", "));
  // farthest pad from hand bone
  let far = 0; const v = new THREE.Vector3();
  m.root.traverse((o: any) => { if (!o.isSkinnedMesh) return; o.skeleton.update(); const si = o.geometry.getAttribute("skinIndex"), sw = o.geometry.getAttribute("skinWeight"); for (let i = 0; i < si.count; i++) { let b = 0; for (let k = 1; k < 4; k++) if (sw.getComponent(i, k) > sw.getComponent(i, b)) b = k; const bn = o.skeleton.bones[si.getComponent(i, b)].name; if (/^(index|middle|ring)_3_R$/.test(bn)) { o.getVertexPosition(i, v).applyMatrix4(o.matrixWorld); far = Math.max(far, v.distanceTo(bones["hand_R"]!)); } } });
  console.log("   farthest pad point of index/middle/ring from hand_R:", (far * 1000).toFixed(0), "mm");
}
