# Where one night's take goes (the lead's B1398 (7); Dec 6, 2026)

Written Dec 6, 2026, 4:42 AM MT by the sound's ninth owner. Labels: MEASURED (this owner ran it and read the number),
STATED, UNKNOWN. Nothing in `src/` was changed for it or by it; the numbers were named to the joiner and the lead at
4:41 AM MT.

- `profile-seed-2.txt`: MEASURED, alone on the machine, on `agent/pipeline-sound` at `571a70f2` (which holds main
  `8863ae34`): `node --cpu-prof --cpu-prof-dir=<dir> src/sound/testing/nightguard.mjs --seeds 2 --take-only`, the
  command `tests/livesound.listread.test.ts` runs. Plain 24.09 s; profiled 24.38 s; 24.22 s sampled; 71,508 ticks.
- The three largest costs, inclusive, by the engine's direct callees: the page's words (`step` of `src/ui/system.ts`)
  7.90 s, of which `placeCaption` of `src/ui/placer.ts` 4.69 s and the men's pose made again for the captions 2.04 s;
  the table (`step` of `src/scenes/table/index.ts`) 4.17 s, of which `stepFreeThings` 1.86 s; the shop (`step` of
  `src/shop/system.ts`) 3.53 s, of which `handPoints` of `src/hands/skeleton.ts` 2.72 s. The sound's own step: 0.47 s.
- `read.mjs.txt`, `cols.mjs.txt`, `kids.mjs.txt`: the three readers AS THEY RAN (`.txt` so that no tool compiles
  them): self and inclusive time by function and file; the same by file and column; the direct callees of one function.
- STATED, this owner's reading: tsx hands V8 each file as one line, so the profile holds no line numbers. A function
  was named by its column in esbuild's output with tsx's settings (`keepNames`, `minifyWhitespace`, loader `ts`) and
  the const it is assigned to. A name could be wrong where two functions start within a few characters.
- UNKNOWN: whether any of it can be made lighter without changing a night. `tests/livesound.listread.test.ts` stands
  as it is, its limit of 240 s untouched (B1398 (7)).
