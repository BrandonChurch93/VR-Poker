# PAGE.B6323.facereads: the next failed name of my list, opened words first. Paper by file; nothing built, nothing run.

The men's builder, Dec 11, 2026, written 10:47 AM MT. B6323 (5): "close the yield NOT MET by name and take the next
failed name of your own list by default." The yield is closed NOT MET by name (N4 on fc51f11b). The next live red
row of the standing line is the bar of tests/men.facereads. Each line below says MEASURED (a raw or a command of
mine shows it), BY READING (I read the code; that is not proof), STATED (a file says so) or UNKNOWN. Every number
is the emulator's unit rows in Node. Headset: UNKNOWN by name. 47016648 stays the named hash.

## 1. The bar, as the file words it (not moved, not reworded)

"A drawing with the pace reads the whole face no more often than the same drawing with no pace laid."
A count, not a clock: calls of the faces' `faceAt` in one drawing of the man, on the second starts of
tests/men.startcost (a sip cut by "call", then "call" cut by "raise"; the first 8 drawn steps of each second start;
each step drawn with the pace and with `paced: false`). Five rows marked expected-fail (Vince sip.1, sip.2;
Donnie sip.1, sip.2, sip.3) and five plain rows that hold the counts to the titles.

## 2. The count now. MEASURED (raw of 8:09:55 to 8:10:32 AM MT today on feff06f0; the same on f0ce806f and c6abe358)

| row | second starts | drawings | with the pace | with none | drawings by calls with the pace |
|---|---|---|---|---|---|
| Vince sip.1 | 717 | 5,736 | 7.80 (most 10) | 2.00 | 4: 360, 6: 400, 8: 4,416, 10: 560 |
| Vince sip.2 | 717 | 5,736 | 7.80 (most 10) | 2.00 | 4: 360, 6: 400, 8: 4,416, 10: 560 |
| Donnie sip.1 | 548 | 4,384 | 16.24 (most 20) | 4.00 | 8: 180, 12: 227, 16: 3,126, 20: 851 |
| Donnie sip.2 | 510 | 4,080 | 16.54 (most 20) | 4.00 | 8: 140, 12: 202, 16: 2,704, 20: 1,034 |
| Donnie sip.3 | 586 | 4,688 | 16.14 (most 20) | 4.00 | 8: 180, 12: 241, 16: 3,506, 20: 761 |

More with the pace in every drawing: 5,736 of 5,736 twice; 4,384 of 4,384; 4,080 of 4,080; 4,688 of 4,688.
The file reads 5 passed, 5 expected fail, 37 s. NOT READ on fc51f11b (N5 was not read there).

ARITHMETIC ONLY, from the table: a drawing's own face is 2 calls for Vince and 4 for Donnie, with the pace or
without. Everything over that is the pace's: each read of the pace is 2 calls for Vince and 4 for Donnie. So a
Vince drawing makes 1 read of the pace in 360 drawings, 2 in 400, 3 in 4,416, 4 in 560 (5.80 calls a drawing, 74 of
100 of his calls); Donnie 1 to 4 reads likewise (12.14 to 12.54 calls a drawing, 75 to 76 of 100).

## 3. Where the calls come from. BY READING (feff06f0)

- src/scenes/vince/built/man.ts 336 to 398, `faceOf(at, offNow, held, pace)`: asks `faceAt` once, lays the head's
  turn on the bones, reads where the eyes then stand, and asks `faceAt` again from there. Two calls.
  src/scenes/donnie/built/man.ts 305 to 374: the same, and each ask is made twice where his face's row is not the
  drawn world's (`withBodyBreath(faceOf(rowWorld), faceOf(world))`: the second gives the breath alone). Four calls.
- Every read of the pace goes through that same `faceOf` and keeps ONE number of what comes back,
  `.shoulders.yaw`: Vince's man.ts lines 471, 486, 532, 565 (paceBeforeOf, walkOutPaceOf, joinedPaceOf) and 634,
  647 (the walked steps); Donnie's 419, 436, 474, 516, 647.
- What such a read uses of the face on its way to that number: `head.yaw`, `head.pitch`, `head.roll` (the faces'
  `applyBody`, src/faces/body.ts 100 to 113, reads `face.head` and nothing else) and `shoulders.yaw` (`keptIn`,
  `lookEased`, `lookPaced` in src/scenes/men/sip.ts 516 to 544 read the two yaws and nothing else). Lids, shapes,
  darts, mouth and breath are computed and thrown away.
- The same reads stand, ported line for line, in src/scenes/men/headsum.ts 380 to 515 (the head's sum the table
  reads); their bar is tests/men.headcost's ("no sum of Vince's asks the whole face; no sum of Donnie's more than
  once"), also marked NOT MET and also waiting on B3302.

## 4. What the bar waits on, and what the files say today

STATED in tests/men.facereads (head, lines 19 to 24): "it WAITS ON B3302, a small reader of the faces' that gives
the turn after the seat's bound without lids, shapes and mouth"; "the mark comes off in the same commit that takes
the faces' helper". STATED in tests/men.headcost (line 21): the reader "comes to this line by the joiner when the
faces' owner names it (the lead's B3576 (3))".

MEASURED by git, 10:44 AM MT:
- The reader is in the tree: `turnAt` in src/faces/face.ts (line 360 on feff06f0), exported from
  src/faces/index.ts, laid by 713cbe29f, "B3302: add turnAt post-bound head/shoulders helper", Dec 8 9:25 AM MT.
  713cbe29f is an ancestor of 47016648, the named hash.
- Its own row, tests/faces.turn-at.test.ts, holds it to `faceAt`'s head and shoulders within 1e-12 rad on 6 ticks
  of one night, 3 men, 4 seats; not to the last bit.
- No file of the men asks it: 0 lines with `turnAt` in vince/built/man.ts, donnie/built/man.ts, men/headsum.ts,
  men/drawn.ts on 47016648, dbdcbcae, f0ce806f, feff06f0 and on the scratch tips 6604b2ff, e9fbd4a3, 353e348f,
  3912e8d9, 1c770e9f.

UNKNOWN: whether the faces' owner has NAMED it through the joiner. I hold no mail that says so. By file nothing
is missing; by word I cannot say. In WORDS.B6170.md (Dec 11) I wrote of this mend "Not mine to take" for that
reason. B6323 (5) now gives me the name by default, so I READ IT AS: a scratch trial in my own files that only
IMPORTS the faces' reader as it stands in 47016648 is inside my folders; src/faces is not edited. Said before, not
after. If the lead means that the naming must come first, say so and the trial is not built.

## 5. The mend on paper (NOT BUILT)

In my files alone (src/scenes/vince/built/man.ts, src/scenes/donnie/built/man.ts, src/scenes/men/headsum.ts; no
line of src/faces, src/core, src/game, src/talk, src/world):
- beside `faceOf` a reader of the turn alone for the pace's reads: the same two asks from the same two seats, each
  made of the faces' `turnAt` in place of `faceAt`; the bones laid by `applyBody` from its head's three numbers as
  now; `keptIn`, `lookEased`, `lookPaced` applied as now; Donnie's breath ask left out of a read of the pace (the
  breath does not move the turn: STATED in the file's head as the faces' owner's word; BY READING `withBodyBreath`
  replaces `breath` alone);
- the six lines of Vince's and the five of Donnie's that keep `.shoulders.yaw` alone call it; the drawn face
  itself (`face = o.face ?? faceOf(tick, offs, held, pace)`), Donnie's `then` (it keeps the breath where his face
  is smooth) and his `.head` of the rise stay on `faceAt`;
- headsum.ts the same, line for line, or the head's sum and the drawn head part.
Size by reading: 30 to 60 lines a file. No new package. No clock, no Math.random.

## 6. Forecast if it were built, and where it is most likely wrong

- THE BAR: 0 of 5,736, 0 of 5,736, 0 of 4,384, 0 of 4,080, 0 of 4,688 drawings read the whole face more often with
  the pace. Counts 2.00 against 2.00 (Vince) and 4.00 against 4.00 (Donnie). MET by its letter.
- THE FILE WOULD THEN PRINT 10 FAILED of 10 as it stands: the five marked rows fail because they pass (the mark is
  theirs to lose "in the same commit that takes the faces' helper", STATED), and the five plain rows fail on their
  strings ("7.80 against 2.00" and so on). Both are a mark and a pin. Neither is mine to move: "No pin is set anew
  to pass a red." A trial leaves them red by name and says so in its bars beforehand.
- tests/men.headcost: Vince 0 whole a sum, Donnie 1.00, as its own head says a trial read at 4:51 AM MT Dec 8
  (STATED there; I hold no raw of it). Its two marked rows and two plain rows would fail the same way.
- DRAWN NUMBERS, the risk. BY READING src/faces/face.ts 84 to 311 against 360 to 465: the two yaws are the same
  calls and the same sums in the same order in both (`lookAtTick`, `addsAt`, the seat's bound): the same to the
  last bit, by reading. The PITCH is not the same code: `faceAt` caps the head's pitch from the mixed shapes' jaw
  (`shapes.jawOpen`, line 247), `turnAt` from a jaw it sums again by its own lines (400 to 435). The pitch is laid on the
  bones before the second ask, and so moves the seat the second ask is made from, and so can move the shoulders'
  turn the pace keeps. FORECAST: the same to the last bit where no line plays and no laugh is on; within 1e-12
  rad elsewhere. MOST LIKELY WRONG HERE: I have not read the cap's two roads to the end; if they part by more
  than rounding in a laugh or in a line's ease, a paced turn moves by more than the last bit, and then the five
  counts, the money-far rows and the nights' sums can move. That is what step A below reads before anything is
  built.
- THE COST, printed with no bar: of a paced drawing's 0.86 to 0.91 ms, 0.24 to 0.25 ms is inside `faceAt` for
  Vince (MEASURED, feff06f0); 74 of 100 of those calls are the pace's (ARITHMETIC). A reader that cost nothing
  would take about 0.18 ms, 20 of 100, off a paced drawing; Donnie about 0.30 of 1.03 to 1.06 ms, 29 of 100.
  `turnAt` costs something: what, UNKNOWN. FORECAST: 5 to 20 of 100 off a paced drawing. It does not bring the
  rows of men.wrists60 and men.sipcuts inside their clocks on the scratch trials (WORDS.B6170.md said why).
- WHAT A PLAYER SEES OF IT: nothing as a shape. Whether a frame comes sooner in a headset: UNKNOWN by name.

## 7. Step A, a read; its words, pushed before it runs

On feff06f0 (scratch/men_builder-b6235-road), where the tree stands; no file of the tree changed. Two throwaway
copies under tests/, each removed at once, git status 0 lines after each, one process at a time, raws to
/dev/shm/men_builder-b6106/b6323f/:
- A1: tests/zz_b6323_f1.test.ts, made from tests/men.headcost.test.ts: its wrapper round `faceAt` also asks the
  real `turnAt` with the same input on every ask the game's own readers make (night.first, seeds 2 and 1987,
  40,000 ticks; lines play, laughs fall) and counts, by man: asks; asks where `head.yaw`, `shoulders.yaw`,
  `head.pitch` differ at all (`!==`); the largest difference of each.
- A2: tests/zz_b6323_f2.test.ts, made from tests/men.facereads.test.ts: the same compare on every ask of its own
  drawings (the page's man, rough; no line plays).
No bar, pin, mark, tick, seed or row is changed in either; the rows' own passes and fails are not a reading of the
tree (a copy with a second ask in its wrapper), and no count of the five is taken from them.
COST FORECAST: A1 20 to 40 s, A2 35 to 60 s; 0 MB kept on disk (two copies of 15 to 20 KB for the length of a
read; raws in /dev/shm). Floor 1,800 MB; 1,864 MB free now (3 MB under the 1,867 of 10:41 AM: my fetch of
origin/main at 10:43 AM, 962190e2, to see where the line stands; not merged); forecast lowest 1,855 or over.
FORECAST OF THE READ: A2: 0 asks differ in any of the three. A1: 0 asks differ in either yaw; the pitch differs
on 0 to 5 of 100 asks, the largest under 1e-12 rad. MOST LIKELY WRONG: the pitch in A1, as said in 6.
WHAT EACH OUTCOME MEANS: a yaw that differs at all, or a pitch over 1e-12 rad: the reader as it stands is not the
whole face's turn, the mend would move drawn numbers, and it goes to the lead for the faces' owner; nothing is
built by me. All within 1e-12: next by default, the bars in words of ONE scratch trial of 5 pushed, then the
trial on scratch alone; nothing named, offered or laid, no src line to the joined line.

## 8. Standing

No bar moved or reworded, no mark changed, no pin changed beyond the two ruled (facereads rows 5, 6), no pin set to
pass a red, no row's tick, seed or clock changed, no row skipped, no title re-worded. The five counts stand red by
name with both counts: feff06f0 Vince 24 of 551 twice, Donnie 40 of 606, 41 of 609, 40 of 606; fc51f11b 27, 27,
40, 41, 40; c6abe358 and f0ce806f 27, 27, 68, 65, 68; the titles 64 of 549, 63 of 550, 68 of 606, 65 of 609, 68 of
606.
