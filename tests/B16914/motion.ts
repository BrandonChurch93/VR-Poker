// npx tsx tests/B16914/motion.ts /absolute/outside/tree
// A geometry inspection, not the game's light or a substitute for browser QA.
// No other man's model, scene preset or calibration photograph is read.
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { join, resolve, sep } from "node:path";
import { type Mesh, Vector3 } from "three";
import { config } from "../../src/core/config";
import { emptyWorld } from "../../src/core/world";
import { faceAt } from "../../src/faces/face";
import { applyFace, headOf, type Head } from "../../src/faces/head";
import { LAUGH_MIX_BY_MAN } from "../../src/faces/live";
import { lineOnDisk, parseGlb } from "../../src/scenes/sal/built/testing";

const git = (...args: string[]) => execFileSync("git", args, { encoding: "utf8" }).trim();
const out = resolve(process.argv[2] ?? ".");
if (out.startsWith(process.cwd() + sep) || out === process.cwd() || git("status", "--porcelain")) throw Error("Clean checkout and external destination required");
mkdirSync(out, { recursive: true });
const info = { commit: git("rev-parse", "HEAD"), tree: git("rev-parse", "HEAD^{tree}") };
const width = 480, height = 240;
// Fixed front projection at 3 pixels/mm. Depth-test the morphed GLB
// triangles including the tapered runtime pick. No resize, retouch or labels.
function capture(head: Head, frame: number) {
  const rgb = Buffer.alloc(width * height * 3, 24);
  const depth = new Float32Array(width * height).fill(-Infinity);
  const skin = head.root.getObjectByName("head") as Mesh;
  const stick = head.own!.node as Mesh;
  head.root.updateMatrixWorld(true);
  for (const mesh of [skin, stick]) {
    const index = mesh.geometry.index!, parts = mesh.geometry.getAttribute("_part");
    const pts = Array.from({ length: mesh.geometry.attributes.position.count }, (_, i) => {
      const p = head.own!.home.worldToLocal(mesh.localToWorld(mesh.getVertexPosition(i, new Vector3())));
      return new Vector3(210 + p.x * 3000, -211 - p.y * 3000, p.z * 3000);
    });
    for (let i = 0; i < index.count; i += 3) {
      const a = pts[index.getX(i)], b = pts[index.getX(i + 1)], c = pts[index.getX(i + 2)];
      const x0 = Math.max(0, Math.ceil(Math.min(a.x,b.x,c.x))), x1 = Math.min(width-1, Math.floor(Math.max(a.x,b.x,c.x)));
      const y0 = Math.max(0, Math.ceil(Math.min(a.y,b.y,c.y))), y1 = Math.min(height-1, Math.floor(Math.max(a.y,b.y,c.y)));
      if (x0 > x1 || y0 > y1) continue;
      const e = b.clone().sub(a), f = c.clone().sub(a), n = e.clone().cross(f);
      if (Math.abs(n.z) < 1e-9) continue;
      const shade = .32 + .68 * Math.abs(n.z - n.y * .44) / n.length() / 1.1;
      const part = parts?.getX(index.getX(i)) ?? 0;
      const color = mesh === stick ? [255, 203, 68] : part === 0 ? [160,169,176] :
        part === 1 || part === 2 ? [250,248,237] : [90,63,66];
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        const u = ((x-a.x)*f.y - (y-a.y)*f.x)/n.z, v = ((y-a.y)*e.x - (x-a.x)*e.y)/n.z;
        if (u < 0 || v < 0 || u+v > 1) continue;
        const z = a.z + u*e.z + v*f.z, k = y*width + x;
        if (z <= depth[k]) continue;
        depth[k] = z;
        for (let j = 0; j < 3; j++) rgb[3*k+j] = color[j]*shade;
      }
    }
  }
  execFileSync("convert", ["-size", width+"x"+height, "-depth", "8", "rgb:-", "-strip", join(out, head.set+"-"+frame+".png")], { input: rgb });
}
const mm = (v: number) => +(v * 1000).toFixed(4);
const rows: unknown[] = [];
for (const tier of ["film", "rough"] as const) {
  const model = await parseGlb("public/assets/men/vince-head." + tier + ".glb");
  const head = headOf("Vince",tier,model.scene), own = head.own!;
  for (const stepped of [false, true]) for (const id of ["F1.29","D2.40","smile","stretch","laugh"]) {
    const perf = id.includes(".") ? lineOnDisk(id)! : null;
    const w = emptyWorld(config, 719), s = w.men.Vince;
    const since = 200, span = perf?.frames ?? 61;
    if (perf) Object.assign(s, {lineId: id, lineSince: since, lineUntil: since + span});
    let last: Vector3 | undefined, prev: Vector3 | undefined;
    const frames = [];
    for (let i = 0; i < span; i++) {
      const q = (stepped ? i - i % 4 : i) / 60;
      w.tick = since + i;
      const face = faceAt({ world:w, man:"Vince", config, tick:w.tick, performance:perf, stepped,
        body:id === "smile" ? { smile:q } : undefined });
      if (id === "stretch") face.shapes.mouthStretchLeft = face.shapes.mouthStretchRight = q*.06;
      if (id === "laugh") {
        const { hold, pulse } = LAUGH_MIX_BY_MAN.Vince;
        for (const name in face.shapes) face.shapes[name] = q*((hold[name] ?? 0) + (pulse[name] ?? 0));
      }
      applyFace(head,face);
      const p = own.node.position.clone(), raw = new Vector3(...own.rest);
      for (const [name,xyz] of Object.entries(own.rideM!)) raw.addScaledVector(new Vector3().fromArray(xyz), face.shapes[name] ?? 0);
      const shift = p.clone().sub(raw);
      frames.push({i, stretch:face.shapes.mouthStretchLeft, smile:face.shapes.mouthSmileLeft,
        jaw:face.shapes.jawOpen, xyz:p.toArray().map(mm), mm:last ? mm(last.distanceTo(p)) : 0,
        added:prev ? mm(prev.distanceTo(shift)) : 0});
      last = p; prev = shift;
      if (!stepped && id === "F1.29" && i >= 18 && i <= 23) capture(head,i);
    }
    const peak = Math.max(...frames.map(f => f.mm)), correction = Math.max(...frames.map(f => f.added));
    const summary = { tier, stepped, id, peak, correction, at:frames.find(f => f.mm === peak)!.i };
    console.log(JSON.stringify(summary));
    rows.push({...summary,frames});
  }
}
writeFileSync(join(out,"motion.json"),JSON.stringify({...info, rows})+"\n");
