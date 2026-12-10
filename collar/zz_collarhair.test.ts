// PROBE (the collar's read, B5477 (3)): no file of the game is changed. Film tier, the files' rest, seated: where the hair's
// lowest points stand against the collar's band and the jacket's yoke under it, on each side and at the back.
import { it } from "vitest";
import * as THREE from "three";
import { config } from "../src/core/config";
import { headOf } from "../src/faces/head";
import { joinDonnie, seatDonnie } from "../src/scenes/donnie/built/man";
import { parseGlb, repoPath } from "../src/scenes/sal/built/testing";
import { appendFileSync } from "node:fs";
const OUT = process.env.OUT ?? "/tmp/gen/wr/collar/hair.out.txt";
const say = (s: string) => appendFileSync(OUT, s + "\n");
it("prints", async () => {
  const tier = "film";
  const body = await parseGlb(repoPath("public", "assets", "men", `donnie-body.${tier}.glb`));
  const head = await parseGlb(repoPath("public", "assets", "men", `donnie-head.${tier}.glb`));
  const man = joinDonnie({ config, body: body.scene, animations: body.animations, head: headOf("Donnie", tier, head.scene), tier } as never);
  seatDonnie(man, config);
  man.pose("", 0);
  man.root.updateMatrixWorld(true);
  const neck = man.bones.find((o) => o.name === "neck")!.getWorldPosition(new THREE.Vector3());
  const pts: Record<string, THREE.Vector3[]> = {};
  const names: string[] = [];
  man.root.traverse((o) => {
    const mesh = o as THREE.SkinnedMesh;
    if (!mesh.isMesh) return;
    names.push(mesh.name);
    const key = /hair/i.test(mesh.name) ? "hair" : mesh.name === "donnie_jacket_rib" ? "band" : mesh.name === "donnie_jacket_body" ? "jacket" : /sleeve/.test(mesh.name) ? "sleeve" : "";
    if (!key) return;
    const pos = mesh.geometry.getAttribute("position");
    const to = (pts[key] ??= []);
    for (let i = 0; i < pos.count; i++) {
      const p = (mesh.isSkinnedMesh ? mesh.getVertexPosition(i, new THREE.Vector3()) : new THREE.Vector3().fromBufferAttribute(pos, i)).applyMatrix4(mesh.matrixWorld);
      to.push(new THREE.Vector3(p.x - neck.x, p.y - neck.y, p.z - neck.z));
    }
  });
  say(`meshes: ${names.join(", ")}`);
  say(`all places in mm from the bone neck (x: behind is +, y: up, z: to a side); he faces -x`);
  const mm = (v: number) => (v * 1000).toFixed(1);
  const band = pts.band.filter((p) => p.y > -0.06);
  for (const k of ["hair", "band", "jacket", "sleeve"]) {
    const a = k === "band" ? band : pts[k];
    const lo = a.reduce((m, p) => (p.y < m.y ? p : m)), hi = a.reduce((m, p) => (p.y > m.y ? p : m));
    say(`${k}: ${a.length} points; lowest y ${mm(lo.y)} at x ${mm(lo.x)} z ${mm(lo.z)}; highest y ${mm(hi.y)} at x ${mm(hi.x)} z ${mm(hi.z)}; z ${mm(Math.min(...a.map((p) => p.z)))} to ${mm(Math.max(...a.map((p) => p.z)))}; x ${mm(Math.min(...a.map((p) => p.x)))} to ${mm(Math.max(...a.map((p) => p.x)))}`);
  }
  // round the neck by angle: 0 = his front (-x), 90 = a side, 180 = his back; each side (z sign) apart
  say(`by angle round the bone neck (0 front, 90 side, 180 back), each side: hair's lowest y and its reach from the axis there; the band's top y, foot y and outer reach; the jacket's highest y (the yoke's top) and its reach; the sleeve's highest y within 40 mm more reach`);
  for (const side of [1, -1]) {
    for (let a0 = 60; a0 < 180; a0 += 15) {
      const inA = (p: THREE.Vector3) => {
        if (Math.sign(p.z) !== side) return false;
        const a = (Math.atan2(Math.abs(p.z), -p.x) * 180) / Math.PI;
        return a >= a0 && a < a0 + 15;
      };
      const r = (p: THREE.Vector3) => Math.hypot(p.x, p.z);
      const h = pts.hair.filter(inA), b = band.filter(inA), j = pts.jacket.filter((p) => inA(p) && p.y > -0.08);
      const hl = h.length ? h.reduce((m, p) => (p.y < m.y ? p : m)) : undefined;
      const hlow = h.filter((p) => hl && p.y < hl.y + 0.02);
      const bt = b.length ? Math.max(...b.map((p) => p.y)) : NaN, bf = b.length ? Math.min(...b.map((p) => p.y)) : NaN, br = b.length ? Math.max(...b.map(r)) : NaN;
      const jt = j.length ? j.reduce((m, p) => (p.y > m.y ? p : m)) : undefined;
      say(`  side z ${side > 0 ? "+" : "-"} ${a0}-${a0 + 15} deg: hair lowest y ${hl ? mm(hl.y) : "none"} (reach ${hl ? mm(r(hl)) : "-"}; reach of its lowest 20 mm ${hlow.length ? mm(Math.min(...hlow.map(r))) + " to " + mm(Math.max(...hlow.map(r))) : "-"}) | band top ${mm(bt)} foot ${mm(bf)} outer reach ${mm(br)} | jacket's top ${jt ? mm(jt.y) : "none"} (reach ${jt ? mm(r(jt)) : "-"}) | hair's lowest over the band's top by ${hl ? mm(hl.y - bt) : "-"}, over its foot by ${hl ? mm(hl.y - bf) : "-"}`);
    }
  }
});
