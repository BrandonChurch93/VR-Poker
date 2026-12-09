// Machine-only (B3599): what the rule of the hums' kind (lib/noword.mjs, humFaults; the lead's mail B4173 (5)) reads on kept cuts
// that are no hum and on made tones. Run from the repo's root: node pipeline/sound/scratch/look/mend/b4173/hum.try.mjs <ids>
import { decode } from "../../../../lib/files.mjs";
import { humNotes, humFaults, burstsOf } from "../../../../lib/noword.mjs";
import fs from "node:fs";
const heard = JSON.parse(fs.readFileSync("audio/records/words-heard.json", "utf8")).rows;
const rate = 48000;
const tone = (parts) => { const n = Math.round(parts.reduce((t, p) => t + p[1], 0) * rate); const x = new Float32Array(n); let at = 0; for (const [hz, sec] of parts) { const m = Math.round(sec * rate); for (let i = 0; i < m; i++) { const t = i / rate; const env = Math.min(1, i / 480, (m - i) / 480); x[at + i] = hz ? 0.3 * env * (Math.sin(2 * Math.PI * hz * t) + 0.5 * Math.sin(4 * Math.PI * hz * t) + 0.25 * Math.sin(6 * Math.PI * hz * t)) : 0; } at += m; } return x; };
const show = (name, mono, r, h = [], rowSeconds = 3.53, w = []) => { const notes = humNotes(mono, r); const b = burstsOf(mono, r); console.log(name, (mono.length / r).toFixed(2) + " s", "| bursts", JSON.stringify(b.lengths), "gaps", JSON.stringify(b.gaps), "| notes", notes.length, JSON.stringify(notes), "| heard", JSON.stringify(h), "|", humFaults({ notes, bursts: b, words: w, seconds: mono.length / r, rowSeconds }).join(" ;; ") || "NO FAULT"); };
for (const id of process.argv.slice(2)) { const d = decode(`audio/voice/cuts/${id}.wav`); show(id, d.mono, d.rate, [heard[id]?.first?.heard, heard[id]?.second?.heard].filter(Boolean), 3.53, [...(heard[id]?.first?.got ?? []), ...(heard[id]?.second?.got ?? [])]); }
show("synthetic three held notes", tone([[0, 0.1], [110, 0.4], [123.5, 0.4], [98, 0.5], [0, 0.1]]), rate, ["Mm-hmm"]);
show("synthetic one slide 140 to 100 Hz", (() => { const sec = 0.9; const x = new Float32Array(Math.round(sec * rate)); let ph = 0; for (let i = 0; i < x.length; i++) { const hz = 140 * (100 / 140) ** (i / x.length); ph += 2 * Math.PI * hz / rate; x[i] = 0.3 * Math.min(1, i / 480, (x.length - i) / 480) * (Math.sin(ph) + 0.5 * Math.sin(2 * ph)); } return x; })(), rate, []);

const vib = (parts, noise) => { const n = Math.round(parts.reduce((t, p) => t + p[1], 0) * rate); const x = new Float32Array(n); let at = 0; let ph = 0; let seed = 7; const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648 - 0.5; }; for (const [hz, sec] of parts) { const m = Math.round(sec * rate); for (let i = 0; i < m; i++) { const t = i / rate; const f = hz * 2 ** ((0.3 * Math.sin(2 * Math.PI * 5.5 * t)) / 12); ph += 2 * Math.PI * f / rate; const env = Math.min(1, i / 1440, (m - i) / 1440); x[at + i] = hz ? 0.3 * env * (Math.sin(ph) + 0.5 * Math.sin(2 * ph) + 0.3 * Math.sin(3 * ph)) + noise * rnd() : noise * rnd() * 0.1; } at += m; } return x; };
show("synthetic four notes with a vibrato of 0.3 semitone and noise, breaks of 0.1 s", vib([[0, 0.1], [130, 0.35], [0, 0.1], [146, 0.3], [0, 0.1], [123, 0.3], [130, 0.5], [0, 0.1]], 0.02), rate, ["Hmm hmm hmm"]);
show("synthetic two notes", vib([[0, 0.1], [130, 0.5], [110, 0.5], [0, 0.1]], 0.02), rate, []);
show("synthetic three notes and a silence of 0.7 s", vib([[0, 0.1], [130, 0.4], [110, 0.4], [0, 0.7], [123, 0.4], [0, 0.1]], 0.0), rate, []);
