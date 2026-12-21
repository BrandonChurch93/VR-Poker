// Standalone, not a Vitest test. Compare FFmpeg's native s16 streams independently of the RIFF reader.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { resolve } from "node:path";
import { realpathSync } from "node:fs";

const [cuts, out] = process.argv.slice(2);
function pcm(dir, file) {
  const f = resolve(dir, file);
  assert.ok(f.startsWith(resolve("out/work") + "/") || f.startsWith(resolve("audio/voice/cuts") + "/"));
  assert.equal(realpathSync(f), f);
  const info = JSON.parse(execFileSync("ffprobe", ["-v", "error", "-show_entries",
    "stream=codec_name,sample_rate,channels", "-of", "json", f]));
  assert.deepEqual(info.streams, [{ codec_name: "pcm_s16le", sample_rate: "48000", channels: 1 }]);
  return execFileSync("ffmpeg", ["-v", "error", "-i", f, "-c:a", "copy", "-f", "s16le", "-"]);
}
const sha = b => createHash("sha256").update(b).digest("hex");
const review = pcm(out, "audition.wav");
assert.equal(review.length, 552000);
let after = 0;
for (const [id, start, end] of [["F1.43", 24000, 54240], ["F1.36", 90240, 156480], ["F1.37", 192480, 252000]]) {
  const source = pcm(cuts, id + ".wav"), slice = review.subarray(2 * start, 2 * end);
  assert.equal(start - after, after ? 36000 : 24000);
  assert.ok(!review.subarray(after * 2, start * 2).some(Boolean));
  assert.equal(sha(source), sha(slice));
  assert.ok(source.equals(slice));
  console.log(id, end - start, sha(slice));
  after = end;
}
assert.equal(review.length / 2 - after, 24000);
assert.ok(!review.subarray(after * 2).some(Boolean));
console.log("All three native PCM slices and four zero pads match.");
