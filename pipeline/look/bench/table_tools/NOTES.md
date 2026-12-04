# The table unit's working notes (table_builder_twenty)

A running log so the work can be picked up from the repo alone. Times are Mountain Time, Dec 4, 2026.

- 1:54 PM. Merged `origin/main` (fc7c1554) into `agent/blender-table` (tip c40998ad): merge commit b95384a4. MEASURED: 0 conflicts; `main` changed no file in the table's folders since the merge base 49b92567, and the branch changed no file outside them.
- 1:55 PM. On b95384a4: `npx tsc --noEmit` exit 0 (MEASURED); `npm run build` exit 0 (MEASURED); the whole `npm test` started.
- 2:30 PM. The whole run is still going (browser files). One file has failed so far: `tests/page.contextlost.test.ts`, third test, at 240,008 ms (the test's own limit). The first two tests of that file took 181,921 ms and 183,005 ms. To be settled: whether the table's built models (drawn on this branch, not on `main`) make the page slow enough to cross that limit.

## Dec 4, 2026, 2:56 PM MT: why `tests/page.contextlost.test.ts` test 3 times out on the merge (b95384a4)

All MEASURED on this machine (4 cores, headless Chrome drawing in software, 1280x720, rough tier), with a
copy of test 3's own steps that prints the time of each step (not a test; `out/work/prof/t3.mjs`, git-ignored).

| step of test 3 | `origin/main` fc7c1554 | this branch b95384a4 |
|---|---|---|
| open the page on `hand.before-draw` until ready | 13.8 s | 19.0 s |
| "Sit down" until seated | 23.5 s | 36.2 s |
| hand 1 with money in the pot | 3.2 s | 4.4 s |
| 10 + 10 live frames | 36.3 s | 47.3 s |
| loss, 10 frames, end, 10 frames, restore | 2.0 s | 2.6 s |
| 20 frames standing | 38.2 s | 51.2 s |
| "Sit down" again | 23.2 s | 31.3 s |
| 30 live frames | 51.0 s | 67.6 s |
| the whole of test 3 | 191.3 s | 259.6 s |

The test's own limit is 240 s. `main` has 49 s to spare on this machine; the branch is 20 s over. The
difference is the table: on `main` it is unlit stand-ins, on this branch it is the built models, lit by
the room's nine lights. One still of `room.v1`: 1.72 s on `main`, 2.20 to 2.30 s on the branch, 1.72 s
on the branch with the table hidden.

Where the table's time goes (one still, best of 3 or 4, each step on top of the one before):
every opaque table material drawn on one side instead of two 2.17 -> 1.93; no normal maps 1.88; no
shadows cast by the table 1.84; everything but the felt hidden 1.78; all hidden 1.72.
Texture filtering (anisotropy 8 -> 1), the roughness and metal maps, shadows received, and the glass:
each within the noise (0.05 s).

Next: draw the opaque table things on one side only (the models are closed solids; checked by counting
open edges in the GLB files), order the draw so hidden parts are not shaded, then run the file again.
The limit is not touched.

## Dec 4, 2026, 3:13 PM MT: the table's solid materials drawn on the outer side only

MEASURED, same machine and method as above. `src/scenes/table/draw.ts`, `outerSideOnly`.

- One still of `room.v1` at 1280x720: 2.20 to 2.32 s before, 1.93 to 2.01 s after (`main`: 1.72 s).
- The copy of test 3's steps: 259.6 s before, 230.5 s after (`main`: 191.3 s; the limit is 240 s).
  That leaves under 10 s, so more is still to be found before the whole run is made again.
- Pixels changed, of 921,600 in each still (rough tier, `hand.before-draw`, frame 33): `table.top` 35,
  `room.v1` 21, `room.v2` 7, `room.v3` 21, `table.player` 32. Looked at: one-pixel lines, where an inner
  face (a divider in the beer case) showed through a seam when both sides were drawn.
- `still.mjs` says `table.side` and `table.crate` do not exist yet and draws `room.v1` in their place.
- Each of these alone changed the still's time by 0.05 s or less (the noise): texture filtering 8 -> 1,
  2 or 4; no normal maps; no shadows from the small things; the order the table is drawn in; drawing
  the table before the room.

## Dec 4, 2026, 3:36 PM MT: the context-loss file alone, on 4eb0edcf

MEASURED: `npx vitest run tests/page.contextlost.test.ts`: 3 passed of 3, 609.82 s. Case 1: 161.7 s,
case 2: 161.1 s (182 s each on the merge), case 3: 237.3 s of its 240 s (over 240 s on the merge).
A live frame: 2.09 s (62,813 ms for 30 frames); 2.36 s on the merge.

Case 3 has 2.7 s to spare on this machine. What was tried to find more and what it gave (one still of
`room.v1`, 1280x720): the table's eight model parts unlit 1.96 -> 1.84 s; every solid table thing unlit
1.75 s (the time on `main`); the plain material in place of the physical one, with or without the
normal and roughness maps: no change. So what is left of the table's time is the lighting of its pixels
by the room's ten lights, the same sum every lit surface of the room and the men pays. Nothing more was
found that leaves the picture as it is.

The build crop boxes in `crops.json` are now set on the build's own `room.v1` still. The glass crop of
the build is the glass at the left seat, because the hands at rest cover the player's glass.
