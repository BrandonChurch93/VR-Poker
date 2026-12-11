# WORDS.B6323: one scratch trial that narrows the yield; rule, bars and forecast, pushed before any line

men_builder, 10:37 AM MT Dec 11, 2026. Scratch alone, named to no one, nothing to the joiner, no src line to the
joined line. On top of c6abe358, on a new branch scratch/men_builder-b6323-narrow. 47016648 stays the named hash.
Disk 1868 MB (floor 1,800). No src line is changed before this file is on scratch/men_builder-holds.

## What B6323 (3) asks, and where my rule falls short of it, said before the run

ASKED: the yield on the cuts where the far row would otherwise be red, and on no others. On feff06f0 those are 12
cuts (Vince, yaw 0: sip.1 and sip.2 cut after steps 34 to 39 by "raise" variant 2; raise.3's steps 1 and 2).
I CANNOT WRITE THAT RULE IN MY FILES, and I say why by number (MEASURED, the yaw print of 9:52 AM on feff06f0):
the far row's bar there is his own step from rest and 1.0 mm (61.16 and 61.17 mm). The same two steps of raise.3
after the other cuts of "raise" variant 2 (after steps 1 to 9, and step 2 after 41) stand at 61.13 to 61.16 mm,
0.00 to 0.04 mm under it; the 12 stand 0.01 to 0.08 mm over. The yield is chosen in src/scenes/men/drawn.ts by
the arms' own numbers, which leave out what the rest of his body does on the step: tests/men.pacestep's header
STATES call.3's step 1 at 60.2 mm by the arms where the print reads 59.65 to 59.95 mm drawn, up to 0.55 mm apart.
A rule that tells 61.16 from 61.18 mm would be a fit to hundredths of a millimetre that the arms' numbers do not
hold. So I narrow by a rule that needs no such fit, and I say now that it acts on MORE than the 12.

## The rule (one file: src/scenes/men/drawn.ts, the function yieldWay alone)

On a held step the shoulders yield a quarter of a degree only where
 (a) a wrist's step with the shoulders standing is over 60 mm by the arms alone (the far row's bar), AND
 (b) the quarter brings every such wrist back within 60 mm and 1.0 mm (the far row's own room over a step from
     rest), going less far than standing, AND
 (c) no wrist that stood within 60 mm goes over 60 mm by it, and none that stood within the aim (58 mm) goes
     over the aim.
The two numbers are the far row's own (60 mm; 1.0 mm), new constants in drawn.ts; no test, title, pin, tick or
seed is touched. In words: he yields only where a quarter is enough to bring the step back to the bar's room; a
step of 71 to 83 mm is the clip's own and stands as on feff06f0.
CHOSEN WITH THE PRINT IN HAND, said plainly: of the held steps on Vince's 468 cuts the print reads only raise.3's
steps 1 and 2 between 60 and 64 mm drawn; every other held step over 60 mm stands at 71 mm or more.

## Bars, in words, before a line is written

N1. npx tsc --noEmit clean; the diff against c6abe358 is src/scenes/men/drawn.ts and no other file.
N2. tests/men.moneyfar, the two rows at yaw 0, rough and film: 0 of 468 cuts over. They are written to fail; if
    they pass the runner prints them failed for that; I re-word nothing.
N3. The yaw print (copy3.py, the throwaway copy tests/zz_b6295_n.test.ts, removed at once, git status 0 after;
    read once on the trial against this morning's print on feff06f0): the trial's shoulders stand off feff06f0's
    on cuts by "raise" variant 2 and "call" variant 2 alone, and on no cut of any other action.
    B6323 (3) BY ITS LETTER (the 12 and no others): I forecast NOT MET, by about 38 cuts, for the reason above.
N4. tests/men.pacestep, the five counts: each stands nearer feff06f0's count than f0ce806f's: Vince no more than
    25 of 551 twice (24 against 27); Donnie no more than 54 of 606, 53 of 609, 54 of 606 (40, 41, 40 against 68,
    65, 68). No row green on feff06f0 goes red. If N4 is NOT MET the yield is closed NOT MET by name (B6323 (5)).
N5. tests/men.facereads 5 passed and 5 expected fail; scene.men.heads 12; men.walk 5; men.startcost 5;
    men.pacejoin 3; men.secondturn 6; men.wrists60 6; men.sipcuts 42; men.pacebefore 23; men.joinread 8.
If a bar is NOT MET I stop there, say which and by how much, and build nothing further.

## Forecast

HOW MANY OF THE 468 CUTS IT ACTS ON: about 50 (I say 44 to 56): the 34 or so cuts of "raise" variant 2 on which
the hold stands on raise.3's steps 1 and 2 (after steps 1 to 9 and 34 to 41 of each sip), and about 16 cuts of
"call" variant 2 on call.3's step 1 (60.2 mm by the arms), against 442 on c6abe358 and the 12 asked. The most any
cut differs: 0.50 degrees on the raise cuts, 0.25 on the call cuts.
THE FIVE COUNTS: Donnie 40 of 606, 41 of 609, 40 of 606, exactly feff06f0's: the header STATES his long steps at
68.8, 79.9, 74.2 and 58.5 mm by the arms, none between 60 and 61 with a quarter. Vince 24 to 27 of 551 twice;
I say 25: call.3 and raise.3 are 2 of his 9 clips in that file and the whole yield added 3.
THE FAR ROWS: 0 of 468 on rough and on film (raise.3's steps 60.16 to 60.25 mm, as on c6abe358); going-over 0
of 1,728; the clip itself 0 of 7,398. The file's other rows (Vince at yaw -20, Donnie) are not in the bar; NOT
READ by name unless I say otherwise in the mail.
N5: all as on feff06f0. tests/men.secondturn's "the most" for Vince 0.25 to 0.40 degrees (0.40 on c6abe358).
WHERE MOST LIKELY WRONG: (1) Vince's two counts, between 24 and 27, decide N4 and I have no read of which starts
made the 3. (2) A step of Donnie's or of a look or a line I have not listed standing between 60 and 61 mm by the
arms. (3) raise.3's step by the arms (STATED 61.1) against rule (b)'s 61.0 after the quarter: forecast 60.1.

## Runs

One process at a time, raws to /dev/shm, 0 MB of disk forecast, no run under 1,800 MB, the lowest free disk each
run said. Order: tsc; the two far rows (21 s); men.pacestep (14 s); the yaw print (13 s); then facereads, heads,
walk, startcost, pacejoin, secondturn (5 min); wrists60, sipcuts, pacebefore (16 min); joinread last (17 min).
The mail goes by 11:15 AM MT with what is read by then; what is still running is named in it. Nothing drawn.

## As read (MEASURED, 10:41 AM MT; the emulator's unit rows in Node; headset UNKNOWN by name)

Built fc51f11b on scratch/men_builder-b6323-narrow (one file, 6 lines in, 1 out, against c6abe358), pushed 10:38 AM.
N1 MET: tsc clean; drawn.ts alone.
N2 MET: 10:38:45 to 10:39:08 AM, both rows 0 of 468 cuts over (right 0, left 0), rough and film; going-over 0 of
   1,728; the clip itself 0 of 7,398; printed failed because written to fail.
N3 MET, and narrower than forecast: 10:39:22 to 10:39:34 AM, 468 lines; the trial's shoulders stand off feff06f0's
   on 34 of 468 cuts, every one by "raise" variant 2 (I forecast about 50 with 16 of "call" variant 2: none of
   "call" differs); all 12 red cuts are among the 34; 248 of 11,700 drawn steps differ (1,963 on c6abe358); the
   most 0.50 degrees on 32 cuts, 0.464 on one, 0.327 on one. raise.3's steps 1 and 2 read 60.25 mm at the most
   (61.24 on feff06f0). B6323 (3) BY ITS LETTER: NOT MET by 22 cuts (34 against the 12), as said before the run.
N4 NOT MET, on Vince: 10:39:09 to 10:39:21 AM. Vince 27 of 551 twice against my bar of 25: 2 over on each, and
   f0ce806f's own count; in 15 of 36 starts against 12 on feff06f0. Donnie 40 of 606, 41 of 609, 40 of 606:
   exactly feff06f0's, as forecast. So the narrowed yield keeps Donnie's whole gain and gives back Vince's whole
   gain (3 drawn steps a sip). The runner prints 5 failed: Vince's two as before (27 against the titles' 64 and
   63), Donnie's three as on feff06f0 (40, 41, 40 against the titles' 68, 65, 68); 9 passed, 7 expected fail.
N5 NOT READ by name: I stopped at N4 as these words say. No further file was run on fc51f11b.
THE YIELD IS CLOSED NOT MET BY NAME (B6323 (5)). Nothing named, offered or laid; fc51f11b named to no one.
Disk 1,867 MB throughout; lowest sampled 1,867. The copy tests/zz_b6295_n.test.ts removed, git status 0 lines.
