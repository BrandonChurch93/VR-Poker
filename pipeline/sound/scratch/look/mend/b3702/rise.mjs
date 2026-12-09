// How long the rise to the loudest sample takes, from its floor to its top. node rise.mjs FILE
import { execFileSync } from "node:child_process";
const db = (x) => (x > 0 ? 20 * Math.log10(x) : -Infinity);
for (const file of process.argv.slice(2)) {
  const raw = execFileSync("ffmpeg", ["-v", "error", "-i", file, "-f", "f32le", "-ac", "2", "-ar", "48000", "-"], { maxBuffer: 1 << 28 });
  const s = new Float32Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength));
  const n = s.length / 2, a = new Float32Array(n);
  let top = 0, at = 0;
  for (let i = 0; i < n; i++) { a[i] = Math.max(Math.abs(s[2 * i]), Math.abs(s[2 * i + 1])); if (a[i] > top) { top = a[i]; at = i; } }
  console.log(`${file}: loudest sample ${db(top).toFixed(1)} dB at ${(at / 48).toFixed(2)} ms`);
  // peak of each 1 ms window from 60 ms before the top to 20 ms after
  const w = 48, k0 = Math.floor(at / w) - 60;
  const row = [];
  for (let k = k0; k < k0 + 80; k++) { let p = 0; for (let i = k * w; i < (k + 1) * w; i++) p = Math.max(p, a[i]); row.push({ ms: k, db: db(p) }); }
  console.log(" peak of each 1 ms window, dB:");
  for (let j = 0; j < row.length; j += 10) console.log(`  ${row[j].ms} ms: ${row.slice(j, j + 10).map((r) => r.db.toFixed(0).padStart(4)).join(" ")}`);
  // the floor: the loudest sample of the 20 ms that end 30 ms before the top; the rise starts at the last sample before the top that is at or under the floor
  for (const back of [30, 15]) {
    let floor = 0; for (let i = at - (back + 20) * 48; i < at - back * 48; i++) floor = Math.max(floor, a[i]);
    let start = at; while (start > 0 && a[start] > floor) start--;
    const cross = (d) => { const lvl = top * Math.pow(10, -d / 20); let i = start; while (i < at && a[i] < lvl) i++; return i; };
    console.log(` floor (the loudest sample of the 20 ms ending ${back} ms before the top): ${db(floor).toFixed(1)} dB; the last sample at or under it stands ${((at - start) / 48).toFixed(2)} ms before the top (at ${(start / 48).toFixed(2)} ms); from there the level first reaches 20 dB under the top after ${((cross(20) - start) / 48).toFixed(2)} ms, 6 dB under after ${((cross(6) - start) / 48).toFixed(2)} ms, the top after ${((at - start) / 48).toFixed(2)} ms`);
  }
}
