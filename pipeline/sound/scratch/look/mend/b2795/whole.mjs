const root = "/home/user/workspace/VR-Poker";
const { decode } = await import(`file://${root}/pipeline/sound/lib/files.mjs`);
const { burstsOf } = await import(`file://${root}/pipeline/sound/lib/noword.mjs`);
for (const s of ["F1.17.take1", "F1.17.take1.remake"]) { const d = decode(`${root}/audio/voice/source/${s}.wav`); const b = burstsOf(d.mono, d.rate); console.log(s, JSON.stringify({ lengths: b.lengths, gaps: b.gaps, by: b.stopStart.by })); }
