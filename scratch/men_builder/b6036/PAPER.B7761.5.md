# PAPER.B7761.5 — (4): the forecast for ONE pair of seat stills on rough, and the least way to set both numbers from outside. ON PAPER; pushed before a line is typed.
The men's builder, 11:56 AM MT, Dec 13. Nothing named, offered, laid; nothing MET. 0.28 is the trial's number, not chosen.

## Of FORECAST.B7761.4
- M1 NOT READ: MEN_BODY_SKIN_GRADE stands at src/world/lights.ts l.193 (a record by man); its numbers are on lines I did not name. Still NOT DONE by name.
- M2 STOOD in part, BY FILE (three, lights_physical_pars_fragment.glsl.js): l.545 the lamp's sheen is added; l.550 to 552 the lamp's light for the rest is scaled by 1 − max3(sheenColor) × max(A at the eye, A at the lamp); l.569 to 571 and l.633 to 636 the fill is scaled by 1 − max3(sheenColor) × A; l.589 the fill's sheen is irradiance × sheenColor × A ÷ π.
- M3 STOOD: the diff reads 20 added lines; the test 17 lines.

## The pair
- Rough, the seat (setCamera() with no word: the player's eyes), preset night.first, seed 1987, tick 68,404, autoplay on, the words off by setCaptions(false), 2,720 by 1,530. Donnie sits at rest there (SEEN in my kept seat still of 8:03 AM, drawn on de06a74e with the words on).
- Still A: hands 1, cloth 1. Still B: hands 0.28, cloth 1.

## The boxes, by px of the 2,720 by 1,530 still (x0, y0) to (x1, y1), right and bottom edge not counted; MEASURED on the kept still
| box | px | kept mean R, G, B |
|---|---|---|
| HL, his left hand (the near one, whole skin: 5,999 of 6,000 px) | (2010, 1070) to (2110, 1130) | 237.4, 133.7, 103.0 |
| HR, his right hand (the far one, shaded, part behind the bottle; skin rows 56 to 81 px wide of 60) | (1920, 942) to (1980, 956) | not read apart |
| C, cloth: the cream panel of his upper arm | (2540, 780) to (2640, 880) | 246.8, 217.1, 195.2 |

## Forecast, B minus A, by box mean (SUM on three's lines above; the lamp's and the fill's shares are RECKONED, so each band is wide)
- C: 0.0 on each channel; I hold it at |Δ| ≤ 0.5. FELL if any channel moves more.
- HL: R 0 to +6; G −3 to +3; B −8 to 0. The back of a hand faces the eye (N·V near 0.5, A = 0.065; 0.010 facing): the lamp's part rises by (1 − 0.28A) ÷ (1 − A), 1.007 to 1.05; the lamp's own sheen there is near nothing (the lobe at sheen roughness 0.28 lives edge on); the fill's white sheen falls to 0.28 of itself and takes most from blue.
- HR: the same signs, each |Δ| ≤ 8.
- By eye: the two backs will be hard to tell apart; the change sits on the rims (edge on A = 0.443: the rest rises up to 1.57 times while the white wash falls to 0.28). Sign on a rim: UNKNOWN by sum.
- Outside the rectangle (1880, 910) to (2200, 1200): under 0.1 % of px differ by more than 2 on a channel. RECKONED: two loads of one night draw the same px.
- Still A against my kept still (another base, words on): HL and C within 6 on each channel. RECKONED.
- This differs from the lead's reckoning in B7761 (2) ("my change lowers the hands alone"): by my sum the hands' backs hardly fall and red may rise. Said so it can FALL.

## The least way to set both numbers from outside, on scratch alone
In src/scenes/donnie/built/wear.ts, ONE line out, TWO in (l.56 of 617c1049):
```ts
-export const PAINTED_SHEEN = { skin: 1, cloth: 1 } as const;
+const sheenAsk = (globalThis as { donnieSheen?: { skin?: number; cloth?: number } }).donnieSheen;
+export const PAINTED_SHEEN = { skin: sheenAsk?.skin ?? 1, cloth: sheenAsk?.cloth ?? 1 };
```
- No address key (whether the page stops on a key it does not know is NOT READ), no line in src/main.ts, src/core or a head's file. With no ask the table reads 1 and 1 (Node, the tests, the game). The numbers are read once when the file loads and are burnt into the shader text and the cache key, so a pair takes two loads of the page.
- Outside the tree: out/work/men/b7761/pair.mjs, 59 lines, pushed whole beside this paper as pair.b7761.mjs. It is my kept still script with: one tick, one camera, a loop over two loads; before the second load page.addInitScript sets globalThis.donnieSheen = { skin: 0.28, cloth: 1 }; each load prints the ask and the table read by the page's own import of wear.ts.
- Processes so far under B7761: python3 (reads of my kept stills), node --check on pair.mjs (exit 0; not a start). Throwaway copies: /dev/shm/men_builder-b6106/b7551/small.t38936.seat-donnie.png and small.t68404.seat-vince.png (kept in /dev/shm, 2.6 MB together; nothing under tests/).

## Forecast for the two starts of (5), each ONE, no retry, on scratch/men_builder-b7761-pair from 617c1049
- (i) npx vitest run tests/men.sheenbyskin.test.ts, bound 60 s: GREEN 1 of 1, its own time under 0.1 s, whole 3 to 7 s, exit 0. Reds forecast by name: none. Root 0 MB.
- (ii) node out/work/men/b7761/pair.mjs, bound 300 s: exit 0, two stills of about 6 MB each in /dev/shm/men_builder-b6106/b7761, whole 70 to 120 s (kept: two rough stills in one load 50.4 s; page ready 7.9 to 12.1 s; a seat still 13.0 to 22.0 s). Reds by name: none forecast; a second load on one page is new to me (RECKONED). Root 0 MB, 2 MB either way. Memory: UNKNOWN by kept print; I hold it over 3,000 MB available.
- The test of (i) is not run again after the two lines of (ii); by reading it stays green (no ask in Node). NOT RUN, said so.
- Typecheck of the two lines: NOT GRANTED, NOT RUN.
