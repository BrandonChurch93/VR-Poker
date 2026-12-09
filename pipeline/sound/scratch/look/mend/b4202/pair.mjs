import { decode } from "/home/user/workspace/VR-Poker/pipeline/sound/lib/files.mjs";
import { burstsOf, burstsWords } from "/home/user/workspace/VR-Poker/pipeline/sound/lib/noword.mjs";
for (const f of process.argv.slice(2)) { const d = decode(f); const b = burstsOf(d.mono, d.rate); let pk = 0; for (const x of d.mono) pk = Math.max(pk, Math.abs(x)); console.log(f.split("/").pop(), d.seconds.toFixed(3), "s |", burstsWords(b), "| named:", b.stopStart.named, JSON.stringify(b.stopStart.by ?? []), JSON.stringify(b.stopStart.why ?? []), "| peak", (20 * Math.log10(pk)).toFixed(1), "dB"); }
