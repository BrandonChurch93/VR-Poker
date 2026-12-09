import fs from "node:fs";
import { spawnSync } from "node:child_process";
const root = "/home/user/workspace/VR-Poker";
const { readLedger } = await import(`${root}/pipeline/sound/lib/ledger.mjs`);
const { isRest9Row } = await import(`${root}/pipeline/sound/lib/rest.mjs`);
const { twoHalves, oneWordTwice } = await import(`${root}/pipeline/sound/halves.mjs`);
const lines = JSON.parse(fs.readFileSync(`${root}/script/lines.json`, "utf8"));
const L = new Map(lines.map((l) => [l.id, l]));
for (const r of readLedger(`${root}/audio/LEDGER.csv`).filter(isRest9Row).filter((r) => Number(r.credits_charged) > 0 && r.note.includes("one line alone"))) {
  const l = L.get(r.row_id);
  const spoken = l.spoken ?? l.text ?? "";
  const words = spoken.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w));
  const wav = `${root}/audio/voice/source/${r.row_id}.take1.wav`;
  const rate = Number(spawnSync("ffprobe", ["-v", "error", "-show_entries", "stream=sample_rate", "-of", "csv=p=0", wav], { encoding: "utf8" }).stdout.trim());
  const raw = spawnSync("ffmpeg", ["-v", "error", "-i", wav, "-f", "s16le", "-ac", "1", "-"], { maxBuffer: 1 << 28 }).stdout;
  const s = new Int16Array(raw.buffer, raw.byteOffset, raw.length >> 1);
  const h = twoHalves(s, rate);
  const ow = oneWordTwice(s, rate, spoken); if (ow.applies && (h.silence || ow.twice)) console.log(JSON.stringify(ow), r.row_id, l.speaker, JSON.stringify(spoken), words.length + "w", "lead:", l.sound_lead ?? "", "mid:", l.sound_mid ?? "", "| silence", (h.silence.to - h.silence.from).toFixed(3), "runs", h.runs.map((x) => `${x.from.toFixed(2)}-${x.to.toFixed(2)}`).join(" "), "|", fs.existsSync(`${root}/audio/voice/cuts/other/${r.row_id}.wav`) ? "cut by M27" : /check not passed/.test(r.note) ? "missed" : "PASSED AS IT IS");
}
