import { execFileSync } from "node:child_process";
const [commit, path] = process.argv.slice(2);
const buf = execFileSync("git", ["show", `${commit}:${path}`], { maxBuffer: 1 << 28 });
const jlen = buf.readUInt32LE(12);
const j = JSON.parse(buf.subarray(20, 20 + jlen).toString("utf8"));
const binStart = 20 + jlen + 8;
const out = [];
for (const im of j.images ?? []) {
  const bv = j.bufferViews[im.bufferView];
  const b = buf.subarray(binStart + (bv.byteOffset ?? 0), binStart + (bv.byteOffset ?? 0) + bv.byteLength);
  let size = "?";
  if (b.subarray(1, 4).toString() === "PNG") size = b.readUInt32BE(16) + "x" + b.readUInt32BE(20);
  else if (b.subarray(1, 7).toString().startsWith("KTX 20")) size = b.readUInt32LE(20) + "x" + b.readUInt32LE(24) + " ktx2";
  else if (b[0] === 0xff && b[1] === 0xd8) size = "jpeg";
  else if (b.subarray(8, 12).toString() === "WEBP") size = "webp";
  out.push(`${im.name ?? ""} ${im.mimeType} ${size} ${bv.byteLength}B`);
}
const targets = (j.meshes ?? []).map((m) => `${m.name}:${m.primitives.map((p) => (p.targets?.length ?? 0) + "t" + (p.targets?.[0] ? "[" + Object.keys(p.targets[0]).join(",") + "]" : "")).join("/")}`);
console.log(commit.slice(0, 8), path, buf.length, "B |", out.join(" ; "), "|", targets.filter((t) => !t.endsWith(":0t")).join(" ; "));
