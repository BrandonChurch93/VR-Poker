# PAPER.B7615.2: which rows of five test files read the home count on a push begun on a cut top up (men's builder, 3:58 AM MT, Dec 13)

By file, zero starts, no build, no browser, no fetch. Tree read: de06a74e as it is (scratch, CLOSED). Forecast line pushed first: FORECAST.B7615.1 at 576937fb (with C58). Labels: MEASURED, STATED, SUM, UNKNOWN.

## 0. Misses, first

1. C59, a correction of substance to PAPER.B7608.3.md section 3 (the pushed file is not rewritten). It says "Both of my ticks are such pushes" and that Donnie's call at 38,936 is "four steps late by the home count". Neither was read; both are WITHDRAWN. By my own print (SUM and MEASURED lines below) both pushes most likely carry NO stack on their own move, so by reach.ts l.762 they take the top up's own count (`afterTopUp`, from where he came), not `lateOn` from home:
   - Donnie: his stacks that went to the pot near that push are stack.Donnie.20 to 23, first ticks 38,868, 38,871, 38,874, 38,877 (print lines 2541 to 2544): they left with the top up of 38,868, before his call began on 38,892. No stack of his in the print left for the pot on or after 38,892. On 38,892 his wrist was at (0.699, 0.691, -0.210), under the felt's level (print line 7490); SUM: 345.0 mm straight from his wrist at 38,936. Four steps late fits a way counted from there and does not fit a way from home.
   - Vince: his one stack to the pot is stack.Vince.20, first tick 68,312, the top up's own tick; none left on or after his ante's 68,336. At 68,404 he is drawn on the clock's own step (17 and 17): late 0.
   - LIMIT: the stamps' own `mvSince` is not in my print; "most likely" is a sum, not a read.
   - What it changes: the change of PAPER.B7608.3 section 2 would then most likely NOT move my two ticks; (b), (c), (d), the four stills and the finding of B7537 (4) were read on pushes that already count from where he came. Your B7615 (5) rules they stand as read and none is withdrawn: that holds either way. But its words "both of your ticks ... are such pushes" rest on my wrong line; by the guard my paper now differs and I say so.
2. I named each of the five files whole. Read whole: tests/men.wrists60.test.ts (151 lines), tests/men.reach-aftertopup.test.ts (109 lines). Read in part: tests/men.sipcuts.test.ts l.18 to 60, l.400 to 470, l.628 to 661 of 661; tests/table.touchtick.test.ts l.26 to 60 of 297; tests/table.touchlate.test.ts l.14 to 50 of 434; and for all five every line the one rg printed. The rest of those three: NOT READ. tests/men.reach.helpers.ts was not read further: none of the five takes its walk from it.
3. FORECAST: inside on each file but one part. I forecast UNKNOWN by name for at most 2 files: it is 1 (men.wrists60). No forecast number fell on the worse side.
4. Guard: no hash or count of B7615 differs from my paper but the words of (5) named in 1.

The next correction is C60.

## 1. The count asked: rows that read the count from home on a push begun on a cut top up

What I counted as such a row: one `it` whose walk or written starts can hold a bet, call or raise with a stack on its own move begun while his top up's clip is still drawn, and whose reading passes through `lateOn` (reach.ts l.689).

| file | rows in the file (by the rg) | rows that read it | how I know |
|---|---|---|---|
| tests/men.wrists60.test.ts | 6 | 3 CAN; whether they DO is UNKNOWN by name | read whole |
| tests/men.sipcuts.test.ts | 14 `it(` lines, more by their loops | 0 | read in part, and the rg |
| tests/men.reach-aftertopup.test.ts | 2 | 0 | read whole |
| tests/table.touchtick.test.ts | 5 | 0 | l.26 to 60, the rg, its own header |
| tests/table.touchlate.test.ts | 6 | 0 | l.14 to 50, the rg, its own header |

In all: 0 rows read it for certain; 3 rows can and are UNKNOWN by name.

## 2. File by file

- tests/men.wrists60.test.ts (MEASURED by file, whole). l.115 to 150: `it.each(SEEDS)`, seeds 2, 1987 and 3: night.first played to its end with the list read, each man's reach made and its giver registered (l.99 to 101), each man drawn on EVERY tick, both wrists' step from tick to tick held to WRIST_PACE_M (l.136 to 149). These three rows read every push of three nights as the page draws it, so they read `lateOn` wherever a stack is on the move. Whether any of the three nights holds a push with a stack on its own move begun on a cut top up: UNKNOWN by name. By C59 the two pushes after a top up that my print holds (seed 1987) most likely carry no stack. The other three rows of the file (l.53, l.64, l.69) read the band's numbers and no count.
- A note on those three rows, with its limit: their bar is the very one a way of 73.2 mm in one step would break (60 mm from one tick to the next). Whether they are green on de06a74e: NOT READ by me in this ruling.
- tests/men.sipcuts.test.ts (by file, in part). It makes each man by join and seat on a night of seed 2 stepped one drawn step (l.412 to 428) and writes its own starts: from his rest (l.454 to 458) and as cutters of a sip. The rg over the file finds none of the words top up, top-up, topUp. Its rows on the money (l.648 to 660) read what is named as drawn after a sip's cut, by `lateOfStart` (l.632 to 642). No start comes from a top up: 0 rows. LIMIT: l.61 to 399 and l.471 to 627 read only where the rg printed them.
- tests/men.reach-aftertopup.test.ts (MEASURED by file, whole). Two rows (l.37, l.38: Vince, Donnie). Each hands `drawnOf` a world with no things (`none`, l.43, l.79) and a made-up way in from every step of every top up clip (l.77), so `on` is null and the count read is `afterTopUp`'s, from where he came. `lateOf(clip, null)` at l.69 is asked for `first` alone. 0 rows read the home count. STATED by its header (l.4): the case is "a push clip with none of his stacks on its move (they went with the top up before it)".
- tests/table.touchtick.test.ts and tests/table.touchlate.test.ts (by file, in part). Neither imports src/scenes/men or a man's scene (touchtick l.26 to 32, touchlate l.14 to 21); both register a made-up giver from the move alone (touchtick l.43 to 55, touchlate l.29 to 41) and a made-up namer. STATED by their headers: "No scene is built here: the giver of steps and the namer are MADE UP ... these rows hold the table's reader, not any man's road." No reach is made, so `lateOn` never runs: 0 rows each. LIMIT: the rest of both files read only where the rg printed them.

## 3. What this makes of (7)(iii), as rows

- Certain to move if the change of PAPER.B7608.3 section 2 were ever typed AND head.json's table gained a field: 1 row, tests/men.headdrawn.test.ts l.455.
- Can move, UNKNOWN by name: 3 rows, tests/men.wrists60.test.ts l.115 (seeds 2, 1987, 3).
- Not moved, by file: Vince's two red rows of tests/men.pacestep.test.ts; the 2 rows of men.reach-aftertopup; the rows of men.sipcuts, table.touchtick and table.touchlate as far as read.
- NOT READ: the rows of tests/men.reach.test.ts that walk nights through tests/men.reach.helpers.ts (not among the five asked).

## 4. One thing for you to carry, in words (I send nothing)

A print of `lateOf(clip, top)` is the closed form asked with a top; it does not say that a stack was on that push's own move in the night. By file (reach.ts l.762) the drawn step takes the home count only where a stack stamped with that action's own first tick is on its move; with none, it takes `afterTopUp`'s count from where he came, and the 73.2 mm of my SUM does not arise. So the question that settles his case is: at 28,647 on d8ea58d1, was a stack stamped with the ante's own since on its move. On de06a74e, at the two pushes after a top up that my print holds, by C59 most likely none was.

## 5. Processes run for this paper

date, df, free, pgrep, git rev-parse, git status, git ls-remote (2 before this paper's push, 2 with it), git plumbing for two pushes, cat, rg (1, over the six files), awk prints of the named lines (with a line count of each file printed), grep, sed and cut on my own print, python3 (1, two distances on typed numbers). No vitest, no esbuild, no node, no browser.

## 6. Root and memory (MEASURED)

3:55:11 AM MT: root 1,718 MB free, memory available 6,890 MB (the forecast line prints 6,870: read a second later). At this paper's writing: root 1718M free, memory available 6874 MB, pgrep 0.

## 7. NOT DONE by name

Any start; any line under src, config or tests; a build; film; a browser; any fetch; any word to another builder, a reader or the clerk; anything inside references/approved; men.sipcuts l.61 to 399 and l.471 to 627, table.touchtick l.61 to 297 and table.touchlate l.51 to 434 beyond the rg's lines; tests/men.reach.helpers.ts and tests/men.reach.test.ts read further; src/scenes/men/nightwrists.tool; the stamps' mvSince at my two ticks; whether the three nights of men.wrists60 hold a push with a stack on its move begun on a cut top up; whether those rows are green on de06a74e; d8ea58d1 read; the one read of two lines more (not granted); seeds 2 and 3; a headset.

## 8. Standing

Nothing named, offered, laid or joined; nothing called MET; a read on scratch calls nothing MET. de06a74e is closed and scratch, with 186b70d5 and every other scratch hash. c1b279ea, 9bb19190, c3d3f898 and d8ea58d1 are the first table's scratch and are called nothing by me. 47016648 stays the named hash. Vince's two rows of tests/men.pacestep.test.ts stay red by name until a lay. No title re-worded, no count pinned again. T5, T7 and the rail on the held payments stay NOT MET by name; the words of tests/men.test.ts 418 stay. No bar, pin, limit, tick, seed or test of record changed. FOUND, NOT MENDED: (a) as B7551 (5) words it; (b); (c) with nine cells; (d) as B7595 (3) and B7608 (3) word it, with its limits; Donnie's two hands in two colours as B7602 (4) words it, the cause not settled; the finding of B7537 (4) as B7547 (4) words it, with its limits and B7556 (2). The change of PAPER.B7608.3 section 2 stays paper, not chosen, nothing typed. None of M1, M2, T1, T2, T3 chosen or typed. The one line at onmove.ts 161, 162 NOT TYPED. Headset: UNKNOWN by name; the emulator is not a headset. An eye that leans and film stay NOT READ. Vince's lean back after his raise, the drawn look of the ride, and the landing's sound stay NOT READ by name. The browser files beyond tests/table.wholehand.browser and tests/scene.sal.collar.browser stay UNKNOWN by name until the third reader's next whole read after a laying; the tree is not read.
