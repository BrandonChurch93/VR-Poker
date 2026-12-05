// Triangles taken down by meshoptimizer's simplifier (node_modules/meshoptimizer), the UVs held as attributes so that
// the picture stays where it was. Called by intake.py:  node simplify.mjs <folder with p.bin uv.bin f.bin> <triangles>
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
const require = createRequire(join(process.cwd(), "package.json"));
const { MeshoptSimplifier } = await import(require.resolve("meshoptimizer"));
await MeshoptSimplifier.ready;
const dir = process.argv[2], want = Number(process.argv[3]);
const f32 = (n) => { const b = readFileSync(join(dir, n)); return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)); };
const p = f32("p.bin"), uv = f32("uv.bin");
const fb = readFileSync(join(dir, "f.bin")); const f = new Uint32Array(fb.buffer.slice(fb.byteOffset, fb.byteOffset + fb.byteLength));
let out = f, err = 0;
// the error allowed is opened in steps until the count is met: the simplifier stops at its error before its count
for (const e of [0.01, 0.03, 0.1, 0.3, 1]) { [out, err] = MeshoptSimplifier.simplifyWithAttributes(f, p, 3, uv, 2, [0.5, 0.5], null, want * 3, e, []); if (out.length <= want * 3 * 1.02) break; }
writeFileSync(join(dir, "out.bin"), Buffer.from(out.buffer, out.byteOffset, out.byteLength));
console.log(`[simplify] ${f.length / 3} -> ${out.length / 3} triangles (asked ${want}), error ${err.toFixed(5)} of the mesh's size`);
