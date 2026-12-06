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
- Added 4:52 AM MT (the lead's B1445 (2), B1449 (5)): `names.mjs.txt`, the reader that names a function by its column
  (copy it as `names.mjs` into the repo's root so that it finds esbuild, run it on the json `cols.mjs` wrote, delete
  the copy). `split.mjs.txt`: the engine's step split by system with timers, each system's step wrapped in memory, run
  from a tree's root. `split-hand-whole-seed-2-on-45b59091.txt`: MEASURED on the joiner's tree `45b59091`, the 6,840
  ticks of `hand.whole` seed 2: 12,595.5 ms of stepping with timers (12,887.2 and 12,941.9 ms without), the ui system
  9,687.6 ms (76.9 %, 1.416 ms a tick); by the sampled profile `placeCaption` of `src/ui/placer.ts` 9.06 s of the ui
  step's 10.21 s. Sal's scene's builder read the ui system at 9,792 of 13,638 ms (STATED by the lead).
- THE COMMAND, for any system's seconds before and after a change: `node --cpu-prof --cpu-prof-dir=<dir>
  src/sound/testing/nightguard.mjs --seeds 2 --take-only --takes-dir <a scratch dir>`, alone on the machine; then
  `node read.mjs <dir>/<the file ending .0.001.cpuprofile> <the repo's root with a slash at its end>`; for a system's
  step and its callees `node cols.mjs <profile> <root/> cols.json`, `node names.mjs cols.json 40`, and
  `node kids.mjs <profile> <root/> <file> <column> 1 12` with the file and column `names.mjs` printed.
