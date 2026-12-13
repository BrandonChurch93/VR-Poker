# RUN.B7625.2 — the ONE start of B7625 (5): the stamps on the stacks at my two ticks

Clock read 4:39:47 AM MT, Sunday December 13, by the men's builder, before this file was written. Checkout de06a74e, tree clean. Root 1,718 MB free, memory's available column 6,876 MB, pgrep 0.
Labels: MEASURED (I ran it and saw it), SUM, STATED, UNKNOWN / NOT READ. A read on scratch calls nothing MET; no finding is re-worded until ruled. Headset: UNKNOWN by name; the emulator is not a headset.
Forecast: FORECAST.B7625.1 at f6f2c322, pushed and read back before the start (with the words, blob 544648f6).

## Misses first

- Miss 1, better side: I forecast the print at about 3.3 MB; it is 2.95 MB.
- Miss 2, WORSE side as I worded it: I forecast a plain number of ticks readable at src/scenes/table/index.ts l.350 to 364. l.357 passes `clock.tickHz / clock.puppetStepHz`: the ticks of one puppet step, a quotient of two numbers of the config, which I did not read. It was the last read; I stopped there. (It is 4 if the clock is as tests/men.sipcuts l.94 has K; the config NOT READ.)
- Inside: 52.842 s (42 to 67; bound 84 not reached); lowest root 1,703 MB (1,700 to 1,718); lowest memory 6,360 MB (6,300 to 6,900); exit 0; one file, one test passed (47.93 s); no red; the reading 0 and 0 (forecast 0 and 0).
- The old print holds: 8,255 lines then and now; every line but NS the same to the digit (0 differ, the two state lines among them); the 2,760 lines NS the same once the added words are cut (0 differ).
- No second run: exit 0, and none is granted.
- Guard: no hash, count or name in B7625 differs from my paper.

## 1. The start (MEASURED)

- Before: pgrep 0; root 1,718 MB, memory 6,888 MB at 4:37:48 AM (run.sh read 1,717 and 6,877). Start 4:37:59 AM, end 4:38:52 AM MT. Exit 0, 52.842 s.
- Lowest root 1,703 MB, lowest memory 6,360 MB. After: root 1,718 MB, memory 6,879 MB. pgrep 0.
- The copy tests/zz_men.b7625.test.ts was made and removed at once; git status 0 lines, references/approved 0 lines after.
- Print: /dev/shm/men_builder-b6106/b7272/stamps.b7625.txt, on my disk. Its lines for the two ticks, the stamps by count of lines and the runner's lines are pushed as stamps.b7625.lines.txt (5 KB).

## 2. The reading (MEASURED on the print)

Donnie, count 68 (tick 38,936; his call since 38,892; drawn step 7, the clock's step 11). 19 lines NS. The stamps of his seat on them:
- stack.Donnie.20, 21, 22, 23 (in the pot, at rest): kind call, first 38868, since 38868, action "top up", cut 38892.
- stack.Donnie.30 to 36 (to his pile, in the air): kind top_up, first 38868, since 38868, action "top up", cut 38892.
- stack.Donnie.18: kind bet, first 38050, since 38052, action "push a bet", cut 38148 (an older push).
- stack.Donnie.8 carries Vince's stamp (raise, since 38544); six stacks carry no stamp.
- NO stack reads since 38892. In the whole print no line NS carries a stamp with since 38892 (0 of 2,760).

Vince, count 92 (tick 68,404; his ante since 68,336; drawn step 17, the clock's step 17). 5 lines NS:
- stack.Vince.20 (in the pot, at rest): kind ante, first 68312, since 68312, action "top up", cut 68336.
- stack.Vince.36 to 39 (to his pile, in the air): kind top_up, first 68312, since 68312, action "top up", cut 68336.
- NO stack reads since 68336. In the whole print no line NS carries a stamp with since 68336 (0 of 2,760).

So, by the outcomes pushed before the start: at these two ticks BOTH men are drawn on the count FROM WHERE HE CAME, not from home.

What else the print shows of the stamps (MEASURED):
- On the top up's own first tick (count 0) the payment's stacks carry first and NO since (4 lines Donnie, 1 Vince); from count 1 they read since = the top up's first tick, action "top up". Written at once, no wait.
- When the push began, only cut was written (38892, 68336). since was not written again on any line. No stamp of either seat reads the push's own tick anywhere in the print.

## 3. Limits

- The line prints the stacks of line NS: those he owns or of his making that are not at rest on a pile and not waiting in his hand's place. A stamp on a stack at rest on a pile or waiting is not printed. "No stack" reads "none among the stacks of line NS".
- "From where he came" is by src/scenes/men/reach.ts l.716 to 733 and l.762 as read at 4:15 AM: with no stack of his action's own tick the drawn step takes `afterTopUp`. The branch itself is not printed; this is the stamps read against the file.
- One seed (1987), rough, one night, two ticks; no picture. Seeds 2 and 3 NOT READ.

## 4. What it says of my papers (nothing re-worded until ruled)

- PAPER.B7608.3 section 3's "four steps late by the home count" and "both of my ticks are such pushes" (withdrawn by C59): by this print neither push carries a stack of its own tick among the stacks of line NS. Donnie's four steps late is the count from where he came.
- C61 said "UNKNOWN by name" for Donnie: this print is the read that was missing, with the limits of section 3.
- So the change of PAPER.B7608.3 section 2 (which touches the home count on a push begun on a cut top up WITH a stack of its own tick) would not move these two ticks. (b), (c), (d), the stills and the finding of B7537 (4) were read on the count from where he came.
- The lead's gloss of B7625 (4)(ii), asked of me: on de06a74e, by handsteps.ts l.432 to 435 as read and by this print, it holds here: the payment's stamp took the action he had begun on the stack's first tick (the top up), at once; the push begun 24 ticks later wrote only cut. Whether my tree holds a second writer (`restampFor`): NOT READ; at these two pushes no since was written over.
- The first table's seed 3 case (a stamp written over on his trial trees) is another tree and another seed: NOT READ by me.

## 5. Processes named

date, df, free, pgrep, git rev-parse, status, ls-remote, hash-object, plumbing for two pushes; awk and diff on my own words file; esbuild's parse of the changed words (exit 0, before the forecast was pushed); cp and rm of the one throwaway copy; the ONE start (run.sh, npx vitest run, one words file); grep, sed, awk, sort, uniq, diff, tail, ls on my own two prints; awk's print of src/scenes/table/index.ts l.350 to 364. No browser, no python, no second start.

## 6. NOT DONE by name

A second start; the six settings; any line under src, config or tests; a build; film; a browser; any fetch; any word to another builder, a reader or the clerk; anything inside references/approved; the config's tickHz and puppetStepHz; `restampFor` on my tree; the stamps on stacks at rest on a pile or waiting; the branch of l.762 printed itself; tests/men.wrists60.test.ts read again; seeds 2 and 3; d8ea58d1 read; a headset.

Nothing named, offered or laid. No bar MET.
