// Pure offline geometry on the B14931 desktop recording. Never start XR or the game.
// Launch from the exact joined checkout; argv[2] is the separate B14931 receipt folder.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { gunzipSync } from "node:zlib";
const root = process.argv[2];
const THREE = createRequire(resolve("package.json"))("three");
function log(file, digest) {
  const bytes = readFileSync(resolve(root, file));
  assert.equal(createHash("sha256").update(bytes).digest("hex"), digest);
  const lines = file.endsWith(".gz") ? gunzipSync(bytes) : bytes;
  return lines.toString().trim().split("\n").map(JSON.parse);
}
const run = log("run.jsonl", "b8c7cebe4ca418eb41ca1727c1d2020038b34fb39f11970b74d77b79790d2e1b");
const rows = log("ticks.jsonl.gz", "01ee7da63f0b80ec55f7469e2afcae406d066963a7622fda2151708b87a0c920").flatMap(chunk => chunk.rows);
const [width, height] = run.find(r => r.canvas).canvas;
const floor = rows.find(r => r.where === "floor" && r.asleep);
const home = rows.find(r => r.t > floor.t && r.receipts.some(e => e.what === "landed" && e.speed === 0 && e.on === "felt"));
const turnEnd = rows.find(r => r.t > home.t && r.moves.some(m => m.do === "push_stacks"));
const span = rows.filter(r => r.t >= floor.t && r.t < turnEnd.t);
const fy = JSON.parse(readFileSync("config/showcase.json")).formats.seatFovDegrees;
const camera = new THREE.PerspectiveCamera(fy, width / height, .05, 60);
const radius = Math.hypot(.134, .006, .063) / 2;
const threshold = radius + .06;
const samples = span.map((r, i) => {
  assert.equal(r.t, floor.t + i);
  camera.position.fromArray(r.head.p);
  camera.quaternion.fromArray(r.head.q).normalize();
  camera.updateMatrixWorld(true);
  const field = new THREE.Frustum().setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
  function at(position) {
    const p = new THREE.Vector3(...position);
    const distances = field.planes.map(plane => plane.distanceToPoint(p));
    // Keep only side and vertical planes, matching the desktop exclusion test.
    const margin = -Math.min(...distances.slice(0, 4)) - radius;
    const back = p.applyMatrix4(camera.matrixWorldInverse).z;
    return { margin, back, passesDepthOnly: back > threshold };
  }
  const source = at(floor.p), dest = at(home.p);
  return { tick: r.t, source, dest, desktop: source.margin > 0 && dest.margin > 0,
    depthOnly: source.passesDepthOnly && dest.passesDepthOnly };
});
console.log(JSON.stringify({
  scope: "B14931 desktop head only, fixed source and destination; no XR measurements",
  width, height, fy, threshold, floor: floor.t, actualLanding: home.t, through: span.at(-1).t,
  samples: samples.length, firstDesktop: samples.find(s => s.desktop)?.tick,
  bothPassDepthOnly: samples.filter(s => s.depthOnly).length,
  maxSourceBack: Math.max(...samples.map(s => s.source.back)),
  maxDestBack: Math.max(...samples.map(s => s.dest.back)),
  edges: samples.filter(s => [home.t - 1, home.t, turnEnd.t - 1].includes(s.tick)),
}, null, 2));
