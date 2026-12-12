# FORECAST.B7096.1 — the probe on film over seed 3's ante's way home, on f7018a58 (one start, granted by B7096 (1))

Written 10:40:41 AM MT, Dec 12, before the start. Root free 1793M; floor 1,640 MB, stop at 1,600 MB. Checkout f7018a58 (scratch), tree clean.

## Corrections first (pushed files are not rewritten)
- C9, to RUN.B7087.2 (df435afc): "40 lines in and 5 out against 8e8ca908" is the two commits summed. As one diff of src/scenes/men/reach.ts against 8e8ca908 it reads 38 in and 3 out (MEASURED, git diff --shortstat).
- C10, to RUN.B7087.2 and my mail of 10:31 AM: of the probe on film I wrote that it "also gives the rise in mm". It does not. It prints the wrist's height over the felt on each tick; a rise in mm needs the same ticks without the rise on film, and I hold no such print (my print on 8e8ca908 ends at tick 28,700, rough). The rise in mm on a way home stays NOT READ after this start.

## The start
A throwaway copy tests/zz_men_b7096_home.test.ts of tests/men.heldpush.test.ts, 8 lines changed: the men's files .film.glb, Vince's tier film, both heads film, FROM 28,700, TO 28,760, PADS_FROM 28,700, PADS_TO 28,760, the row's title. Seed 3 as it stands. Removed at once after the run. No line of a file of record changes.
`NO_COLOR=1 timeout 120 npx vitest run tests/zz_men_b7096_home.test.ts`, print to /dev/shm/men_builder-b6106/b7096/probe.home.film.txt.

## Cost
45 s (30 to 70). The same row to tick 28,700 on rough took 30.52 s by its own print. Bound 120 s. Root dips about 14 MB, to about 1,779 MB. If it ends by the bound alone it may go once more at 180 s (B6937 (6)); said if so.

## Forecast
- Exit 0, 1 passed, no OVER line: 8 in 10.
- Vince R, the steps after the let go of 28,716 (ticks 28,720, 28,724, 28,728, 28,732, 28,736 and on): none over 60 mm, 8 in 10; the longest of them under 58 mm, 7 in 10.
- The risen mark (share 0.000, late 0) on at least one of those ticks: 8 in 10.
- Pad points under the rail's drawn face from 28,717 on: film 0 ticks, rough rail 0 ticks: 9 in 10 each. (Before 28,716 the hand is on the stack; no forecast there.)
- How many pad points the film body has (229 on rough): UNKNOWN; 229 at 5 in 10.
- Vince L under 10 mm on every tick of the window: 8 in 10.

## Reds by name
- An OVER line, a wrist step over 60 mm in the window: 2 in 10.
- A throw while the film files are joined (a tier film needing what this row does not give): 1 in 10. That would be the copy's, not the rise's.

## Reads beside the run, named before it
While it runs, by git only, no second process of the tree: git diff 8e8ca908 f7018a58 on src/scenes/men/reach.ts; git log and git blame of that file along the scratch line down to 47016648; git show 47016648:src/scenes/men/reach.ts read in memory to see whether each piece of the diff finds its lines there (nothing written, no index, no file).
