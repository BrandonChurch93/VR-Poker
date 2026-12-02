// Does three.js read the test heads? No browser and no graphics card: this
// only runs three's own glTF loader in Node and looks at what it built.
//
//   node pipeline/blender/test/check_three.mjs out/work/phase0 config/showcase.json
//
// It needs the `three` package where Node can find it from this file (the
// repo's node_modules after `npm install`). For every .glb it reports whether
// every name in faces.shapes is in the head's morphTargetDictionary, how many
// position and normal targets the head has, how far jawOpen moves the farthest
// point, the memory the shapes take once loaded, and the time to parse.
// Exit code 1 if a name is missing. Frame times need a real browser; this
// does not measure them.
import fs from 'node:fs';
import path from 'node:path';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

const [dir, configPath] = process.argv.slice(2);
if (!dir || !configPath) { console.error('usage: check_three.mjs <folder of .glb> <config/showcase.json>'); process.exit(2); }
const shapes = JSON.parse(fs.readFileSync(configPath, 'utf8')).faces.shapes;
const names = [...shapes.arkit, ...shapes.visemes, ...Object.values(shapes.extras).flat()];
console.log(`three r${THREE.REVISION}, node ${process.version}, expecting ${names.length} names`);
console.log('');
console.log('| file | head points | names found | position targets | normal targets | jawOpen: points moved | jawOpen: farthest mm | shapes in memory MB | parse ms | result |');
console.log('| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- |');
let bad = 0;
for (const f of fs.readdirSync(dir).filter((f) => f.endsWith('.glb')).sort()) {
  const buf = fs.readFileSync(path.join(dir, f));
  const ab = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);
  const t0 = performance.now();
  const gltf = await new Promise((res, rej) => new GLTFLoader().parse(ab, '', res, rej));
  const ms = performance.now() - t0;
  let head = null;
  gltf.scene.traverse((o) => { if (o.isMesh && o.name === 'head') head = o; });
  if (!head) { console.log(`| ${f} | - | - | - | - | - | - | - | - | FAIL: no mesh named head |`); bad++; continue; }
  const dict = head.morphTargetDictionary || {};
  const missing = names.filter((n) => !(n in dict));
  const pos = head.geometry.morphAttributes.position || [];
  const nrm = head.geometry.morphAttributes.normal || [];
  let bytes = 0;
  for (const a of [...pos, ...nrm]) bytes += a.array.byteLength;
  let far = 0, moved = 0;
  const j = pos[dict.jawOpen];
  if (j) for (let i = 0; i < j.count; i++) { const d = Math.hypot(j.getX(i), j.getY(i), j.getZ(i)); if (d > 0) moved++; if (d > far) far = d; }
  const ok = missing.length === 0 && pos.length === Object.keys(dict).length && head.morphTargetInfluences.length === pos.length;
  if (!ok) bad++;
  console.log(`| ${f} | ${head.geometry.attributes.position.count} | ${names.length - missing.length} of ${names.length} | ${pos.length} | ${nrm.length} | ${moved} | ${(far * 1000).toFixed(1)} | ${(bytes / 1e6).toFixed(1)} | ${ms.toFixed(0)} | ${ok ? 'PASS' : 'FAIL: missing ' + missing.join(', ')} |`);
}
console.log('');
console.log(bad ? `FAIL: ${bad} file(s)` : 'PASS: three.js finds every shape by name in every file');
process.exit(bad ? 1 : 0);
