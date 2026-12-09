// B3885 (3): what every take of a row with no word bought alone was sent as, beside its bursts, MEASURED on the
// take's whole file by the check's own counter (burstsOf of pipeline/sound/lib/noword.mjs; the tool reads the cut,
// this print the take as bought). No call. Run in the clone's root: node sent-and-bursts.mjs
import fs from "node:fs";
import { burstsOf } from "./pipeline/sound/lib/noword.mjs";
const dir = "audio/voice/source";
const first = JSON.parse(fs.readFileSync("pipeline/sound/rest/first.json", "utf8"));
const ids = new Set(first.rows.map((r) => r.id));
const man = new Map(first.rows.map((r) => [r.id, r.man]));
const wav = (p) => {
  const b = fs.readFileSync(p); let o = 12, fmt = null, data = null;
  while (o + 8 <= b.length) { const id = b.toString("latin1", o, o + 4), n = b.readUInt32LE(o + 4); if (id === "fmt ") fmt = { ch: b.readUInt16LE(o + 10), rate: b.readUInt32LE(o + 12), bits: b.readUInt16LE(o + 22) }; if (id === "data") data = b.subarray(o + 8, o + 8 + n); o += 8 + n + (n % 2); }
  const n = data.length / 2 / fmt.ch; const mono = new Float32Array(n);
  for (let i = 0; i < n; i++) { let s = 0; for (let c = 0; c < fmt.ch; c++) s += data.readInt16LE((i * fmt.ch + c) * 2); mono[i] = s / fmt.ch / 32768; }
  return { mono, rate: fmt.rate, seconds: n / fmt.rate };
};
const out = [];
for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".json")).sort()) {
  const j = JSON.parse(fs.readFileSync(`${dir}/${f}`, "utf8"));
  if (!ids.has(j.piece) || !Array.isArray(j.inputs) || j.inputs.length !== 1) continue;
  const w = `${dir}/${f.replace(/\.json$/, ".wav")}`; if (!fs.existsSync(w)) continue;
  const c = wav(w); const b = burstsOf(c.mono, c.rate);
  out.push({ id: j.piece, man: man.get(j.piece), take: j.take, sent: j.inputs[0].text, seconds: c.seconds, b });
}
const order = [...ids];
out.sort((a, z) => order.indexOf(a.id) - order.indexOf(z.id) || a.take.localeCompare(z.take));
for (const r of out) console.log(`${r.b.stopStart.named ? "NAMED by " + r.b.stopStart.by.join(", ") : "not named"}\t${r.id}\t${r.man}\t${r.take}\t${JSON.stringify(r.sent)}\t${r.seconds.toFixed(2)} s\t${r.b.count} burst${r.b.count === 1 ? "" : "s"} ${r.b.lengths.join(", ")}${r.b.gaps.length ? "; gaps " + r.b.gaps.join(", ") : ""}`);
const n = out.filter((r) => r.b.stopStart.named).length;
console.log(`takes ${out.length}; named stop-start ${n}; not named ${out.length - n}`);
