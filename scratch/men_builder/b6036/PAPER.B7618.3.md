# PAPER.B7618.3 — the men's builder, on B7618 (7). Paper; ZERO starts.

Written 4:19 AM MT, Dec 13 (clock read 4:18:30 AM). Checkout de06a74e, tree clean. Root 1,718 MB free, memory's available column 6,873 MB, pgrep 0 (MEASURED 4:18:30 AM).
Forecast lines pushed before the reads: FORECAST.B7618.1 (0f7de0ed, with C60) and FORECAST.B7618.2 (8f187a9a).
Labels: MEASURED = read by me in a file or my own print; STATED = a document or another says so; SUM = arithmetic on those; UNKNOWN. A read on scratch calls nothing MET. Headset: UNKNOWN; the emulator is not a headset.

## 0. Misses and corrections first

C61 (correction of PAPER.B7615.2's C59, which is not rewritten). C59 said both of my pushes "most likely" carry no stack on their own move, because Donnie's pot stacks 20 to 23 "left on 38,868 to 38,877" and Vince's stack 20 "on 68,312", before their pushes began. Two things in that ground were wrong:
- The ticks are the world's PATH start of each stack (`t.data.pathT0`, my words file l.188), not the table's stamp (`mvFirst`, `mvSince`). No stamp field is in my print (MEASURED, my own print and words file).
- By src/scenes/table/handsteps.ts l.432 to l.435 (MEASURED by file) a stamp whose first tick lies more than one tick after his action's start WAITS, at most `waitTicks`, for him to begin an action, and then takes that action's tick. So a stack shown while he tops up CAN be stamped with the push's own tick if the push begins inside the wait. The number of `waitTicks` is not on the lines I named (it is a parameter at l.406; the header l.399 STATES the gap MEASURED was 0 to 3 ticks).
- So, for Donnie at 38,936: which count he is drawn on is UNKNOWN by name (not "most likely"). For Vince at 68,404: late is 0 by my print either way (drawn step 17, clock step 17, MEASURED), so nothing turns on it there.
- The lead's B7618 (2) "RULED ... stand as read either way" is not touched by this. B7618 (2) "TAKEN C59 as you word it" now differs from my paper: C61 stands.

Other misses:
1. FORECAST.B7618.2 fell on its WORSE side: I forecast the number of `waitTicks` could be told from the rg's lines; it cannot. I stopped that line there. R10 (tests/men.wrists60.test.ts again) is NOT DONE.
2. R4 named tests/men.reach.helpers.ts and tests/men.reach.test.ts whole. Read: helpers l.22 to 79 and l.150 to 362 of 472, and every line a filter printed (imports, rows, nights, stamps); reach.test l.1 to 15 and l.70 to 282 of 282, and the filter's lines of l.16 to 69. NOT READ: helpers l.80 to 149 and l.363 to 472 beyond the filter's lines (`sumOf` among them).
3. Forecast of the cost: 12 to 25 minutes of reading; it took about 5 (4:13:51 to 4:18:30 AM). A miss on the better side.
4. C60 stands as pushed: 13 `it(` lines in tests/men.sipcuts.test.ts. Added by this read (not a correction): two more lines open rows by `(cond ? it.fails : it)(`, l.247 and l.605, which the word `it(` does not match.
5. Inside the forecast: R1, R2, R3 (0 rows each); R4 (0 certain, 4 CAN, forecast 0 to 8); UNKNOWN files 0 (forecast at most 2); (7)(iii) one line, one start; (7)(i) a range at 6 of 6 settings (forecast at least 4).

## 1. (7)(ii) The count, whole or UNKNOWN by name

Asked: rows that read the count from home on a push begun on a cut top up.

| file | lines read | rows that CAN | certain |
|---|---|---|---|
| tests/men.wrists60.test.ts (PAPER.B7615.2) | whole | 3 (l.115; seeds 2, 1987, 3) | 0 |
| tests/men.sipcuts.test.ts | now whole (661) | 0 | 0 |
| tests/men.reach-aftertopup.test.ts (PAPER.B7615.2) | whole | 0 | 0 |
| tests/table.touchtick.test.ts | now whole (297) | 0 | 0 |
| tests/table.touchlate.test.ts | now whole (434) | 0 | 0 |
| tests/men.reach.test.ts with tests/men.reach.helpers.ts | as miss 2 says | 4 (l.172 and l.199, each on rough and film) | 0 |

- THE COUNT: 0 rows certain by my reads; 7 rows CAN (3 + 4). 4 more rows of men.reach.test (l.183 and l.191, each tier) read only what l.172's nights kept (the first tick's share) and move only if those move.
- men.sipcuts (MEASURED by file): every start is written by the file itself, from his rest (`REST`, l.101) or as a cutter of a sip (l.167, l.289, l.482 to 498); l.233 to 399 walk `performanceAt` with no world of stacks; l.600 to 627 draw the man on a second start after a sip's first cutter. No top up is a start anywhere in it. 0.
- table.touchtick, table.touchlate (MEASURED by file): the giver is `madeUp` and the namer made up (touchtick l.95, l.135, l.208; touchlate l.83, l.221, l.355); no man's scene is imported; the nights they walk (hand.whole seeds 2, 5, 9; night.first seeds 2, 1987, 3) are walked with the made-up giver. 0.
- men.reach.test with its helpers (MEASURED by file): `seatMen` (helpers l.45 to 77) joins both men from the files on disk, makes each reach and registers both. `measureNight` (l.198 on) walks a night and draws each man on every tick he has a live stack or plays a push. Rows: l.172 (three whole nights, night.first seeds 2, 1987, 3), l.199 (hand.whole seeds 2, 5, 9 for the preset's seconds), each on rough and film.
- What those rows hold that the home count feeds: the nearest pad at the touch and through the hold within 30 mm (reach.test l.108 to 111), the body on the touch's step at the touch (l.114), and the wrist's steps on the way in (l.128: no step over the larger of 60 mm and the way's even step + 2 mm).
- A LIMIT THAT MATTERS: the way-in bar l.128 is held only on ways whose stacks carry HIS action (`own`, l.87). A way whose live stack carries another action or another tick is `foreign` (helpers l.318) and is printed, not held (reach.test l.95, l.123 to 124: "no reach yet, B843 (3)"). So a push whose stacks still carry the top up's stamp is outside that bar by the row's own words.
- Whether a hand.whole (l.199) holds a top up at all: UNKNOWN by name.
- reach.test l.236 pins `lateOf(clip, top)` to the home form; it is the closed form asked with a top and no start, so it is not such a push; it holds if `lateOf` keeps home (as PAPER.B7608.3 section 3 said).
- The first table's measure, STATED in B7618 (4), not mine: seed 3, Vince, 28,647 on d8ea58d1. If that night is the same on my tree (UNKNOWN by name), the seed 3 night walked by men.wrists60 l.115 and by men.reach.test l.172 (both tiers) goes through that push. Not read by me; called nothing.
- One reading by file for you to carry or not (I send nothing): by handsteps.ts l.416 to l.438 a written `mvSince` is not written again; only `mvCut` is set when he begins another action. A stamp that "turns from by top up to by ante" is then two stamps or a stamp taken off (`unstampMove`, l.411) and laid anew. NOT READ on his tree.

## 2. (7)(iii) The one print line and the start it needs. NOT granted, not run.

- THE LINE: my throwaway words file (out/work/men/b6036/zz_men.b7595.test.ts.txt, l.188, the line that prints `B7527 NS` for each stack of the man) gains, at the end of that same print: `mv ${String(t.data.mvSeat)} ${String(t.data.mvKind)} first ${String(t.data.mvFirst)} since ${String(t.data.mvSince)} action ${String(t.data.mvAction)} cut ${String(t.data.mvCut)} alone ${String(t.data.mvAlone)}`. One line changed in my own file outside the tracked tree; nothing under src, config or tests but the throwaway copy of B6248, removed at once.
- THE READ: by src/scenes/men/reach.ts l.716 to l.733 (MEASURED by file) the home count is taken when a stack of his seat with a push's kind carries `mvSince` equal to his action's first tick (or, on that first tick alone, a stamp with no `mvSince`). So at count 68 (38,936): Donnie's count is from home if one of his stacks reads `since 38892`, and from where he came if none does. At count 92 (68,404): Vince the same with `since 68336`.
- THE START: the same one start as B7602's (the words file copied under tests/, one vitest file, rough, seed 1987, print to /dev/shm, the copy removed at once). Last time 53.727 s, lowest root 1,704 MB, lowest memory 6,355 MB (MEASURED then).
- FORECAST of it, if ever granted: 42 to 67 s; root 1,700 to 1,718 MB at the least; memory 6,300 to 6,900 MB at the least; exit 0, no red. Stop rule: root or memory under 1,600 MB, or the bound of 120 s. The reading: 0 stacks of Donnie's with `since 38892` and 0 of Vince's with `since 68336` (so C59's side); worse side: one or more. I hold this weakly: C61.

## 3. (7)(i) My forecast of the light's ONE start. NOT granted, not run; the files are the light's builder's and I change nothing in them.

What I read (MEASURED by file): src/world/lights.ts l.214 to 223 (donnie: shadowBounce [0.45, 0.30, 0.36], capStart 0.04, capKnee 0.068), l.1641 to 1653 (Donnie's `bsUp` by room z; the bounce times (1 - bsUp); the lift mix to (2.08, 1.26, 1.58) by (1 - bsUp)); config/look.json l.181 to 193 (grade gain [1.13, 0.93, 0.93], lift 0, saturation 1); src/core/headsetgrade.ts l.65 to 81; src/core/sampler.ts l.242 to 265. And my own still's print: page ready 12.1 s, the walk to 38,936 at 16.9 s, the first still of 2720 by 1530 drawn in 25.9 s, later ones 13.4 to 15.9 s; four stills 90.3 s; lowest memory 5,071 MB.

- HOW, as I would build it (my runner under out/work/, nothing on disk under src or config changed): one process; the dev server with a plug that swaps the named lines' text as it serves them; SIX page loads (the numbers are baked into the shader text at load, l.1639 to 1652 `toFixed`), each walked to 38,936 with the words off (B7581 (3)), one still from the over-donnie eye, each box's mean read from the still.
- SECONDS: 150 to 280 s (first load to its still 43 s MEASURED before; five more at 22 to 45 s each). Bound 330 s. This is NOT the light's builder's 45 to 110 s (STATED): six loads at this size do not fit it by my print. A cheaper way: the stills at 1360 by 765 (boxes halved): 80 to 150 s; then setting 1 is not the still of B7581 again.
- MEMORY: before at or over 1,640 MB (now 6,873 MB); least 4,300 to 5,400 MB. ROOT: before at or over 1,640 MB (now 1,718 MB); least 1,700 to 1,718 MB (the stills and the server's cache go to /dev/shm, about 35 MB there).
- STOP RULE: root or memory under 1,600 MB; the bound; any page error, failed request or answer of 400 or over; a setting whose swap did not take (the served text read back does not hold the swapped words). And: if setting 1 does not give the old still's ratio within 3 percent, the others are printed and NO share is read from them.
- UNKNOWN by name before a start: which of headsetgrade.ts l.68, l.79 or sampler.ts l.252 the page's `still("eyes")` in capture mode goes through; the exact swap words for "before tone curve and grade" are the light's builder's to give.

Left over right, mean linear RGB of the two boxes (right (1080,300)-(1380,560), left (2360,330)-(2600,450)), my forecast:

| setting | R | G | B | the side I hold |
|---|---|---|---|---|
| 1. as it stands | 2.80 to 2.96 | 3.88 to 4.12 | 5.70 to 6.06 | the old (2.88, 4.00, 5.88) within 3 percent |
| 2. before tone curve and grade | 2.0 to 7.5 | 2.0 to 7.5 | 2.0 to 7.5 | the largest channel over the smallest UNDER 1.6 (it is 2.04 at setting 1) |
| 3. lift off | 1.2 to 2.0 | 2.7 to 3.7 | 3.1 to 4.8 | lower than setting 1 in every channel, red the most |
| 4. knee off | 0.8 to 3.0 | 0.8 to 3.0 | 0.8 to 3.0 | lower than setting 1 in every channel; the largest single fall of 3, 4, 5 in G and B |
| 5. bounce off | 1.7 to 2.9 | 2.4 to 4.0 | 3.5 to 5.9 | from 0.6 to 1.0 times setting 1 |
| 6. all three off | 0.5 to 2.0 | 0.5 to 2.0 | 0.5 to 2.0 | under 2.0 in every channel |

- Grounds (SUM on the file's numbers and my earlier sums): over the right box `bsUp` is 1.00, so it takes the whole knee, no lift and no bounce; over the left box it is 0.004 to 0.50, so the left takes 50 to 100 percent of the lift (a factor of 1.5 to 2.1, 1.1 to 1.3, 1.3 to 1.6 on its diffuse light) and of the bounce, and little of the knee. The knee holds the right hand's light down from 0.04 on; how far the right hand's light lies over 0.04 without it is UNKNOWN, which is why row 4 is wide.
- Rows 2, 4 and 6 are wide because I cannot sum the tone curve or the lamps' fall on each hand. They are forecasts with a side, not readings.

## 4. NOT DONE by name

Any start; any line under src, config or tests; a build; film; a browser; any fetch; any word to another builder, a reader or the clerk; anything inside references/approved; tests/men.wrists60.test.ts read again (R10); helpers l.80 to 149 and l.363 to 472 and reach.test l.16 to 69 beyond the filter's lines; the number of `waitTicks` and where it is passed; `unstampMove`; the stamps at my two ticks; whether the nights of men.wrists60 and men.reach.test hold such a push; whether a hand.whole holds a top up; whether those rows are green on de06a74e; d8ea58d1 read; the runner of section 3 written; the swap words; the change of PAPER.B7608.3 section 2 typed; seeds 2 and 3; a headset.

Nothing named, offered or laid. No bar MET.
