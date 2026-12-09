import { decode } from "/home/user/workspace/VR-Poker/pipeline/sound/lib/files.mjs";
import { burstsOf, burstsWords } from "/home/user/workspace/VR-Poker/pipeline/sound/lib/noword.mjs";
for (const p of process.argv.slice(2)) {
  const d = decode(p); const b = burstsOf(d.mono, d.rate);
  console.log(p, d.seconds.toFixed(3), "s |", JSON.stringify({count:b.count, lengths:b.lengths, gaps:b.gaps, widest:b.widest, apart:b.apart}));
  try { console.log("   ", burstsWords(b)); } catch(e) { console.log("   (words:", e.message, ")"); }
}
