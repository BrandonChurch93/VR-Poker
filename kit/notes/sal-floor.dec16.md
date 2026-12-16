# Sal's 15 rows not built: the floor as read on the rehearsal (Dec 16, 2026)

Commit read: scratch/whole-game-rehearsal-on-d cc0486fc74a3 (D d436a9f3b + table 7bb58e5331 + men d0719bde13 + receipts 025ddaa5ea + price guard + shop 39fcf17dfb5b + men 1847d7440a).
How: kit/notes/runs/sal-floor.probe.ts.txt laid in tests/ and run with one worker (about 100 s). It steps the game's own nights with no body and reads, on every tick, the performance and step his body is told to draw (`performanceAt`, src/scenes/sal/built/played.ts), his action starts, his lines and the things done. Rows: kit/notes/runs/sal-floor-on-cc0486fc7.txt.
A: night.first as played, seeds 1987 and 2, 30,000 ticks. B: each gag's own night, 2,400 ticks.
All numbers below are MEASURED there unless marked. NOT READ by this probe: a wrist, a hold, a card or a stack against his hand; a picture. A headset: UNKNOWN. Nothing is called MET. No register edit is mine.

| Row | What the game path does | Counterexample or open |
| --- | --- | --- |
| sal.action.deal-the-draw | .1, .2, .3 all drawn: seed 1987 4 + 7 + 3 runs, seed 2 4 + 6 + 4, each 80 ticks (20 steps, the draw's stroke) | Never the file's whole 62 to 66 steps (highest file step drawn 15, 24, 35): the stroke is by design. Contact of card and hand not read here |
| sal.action.call-the-ante | .1, .2, .3 all drawn, by the hand's number | 4 of 10 runs do not reach the file's last step (1987: .1 one of two, .2 one of two; seed 2: .2 none of two, highest step 29 of 39). In every buy.* gag night it is drawn 24 ticks (steps 0 to 5 of 32): "serve" begins at 148 |
| sal.action.show-his-cards | .1 drawn: 3 runs (1987), 2 (seed 2), 72 ticks each (18 steps), highest file step 26 | Never the file's whole 45 steps (A9.13's cut of steps 14 to 22). STATED from 1:11 AM: at the lay his hold was 193 mm from the nearest card |
| sal.action.swap-cards | 0 runs in both nights | Not played on this commit. In work on scratch/whole-game-salswap 7660e3813 (local): one probe, three cards ride his right hold from the pick to the lay. Open there: the switch to the draw's stroke has no ease (hold 212 mm in one step), the card's 60 mm a tick, tests |
| sal.act.A9.13 | Rides "show his cards" above; no action of its own (PLAYED.md: NONE) | The line's tick against the lay not read here |
| sal.act.B5.01 | tests/men.salslideback 5 pass on cc0486fc7 (69 s) | STATED by Donnie's head builder (5:59 AM, on D): the words begin 128 ticks after the slide ended, B1.06 said first |
| sal.act.G5.13 | use.tonic.grow.sal done 383; answer 624 to 752, the file's 0 to 31 of 31; line G5.13 at 736 | The answer begins 241 ticks after the use (he serves and takes the payment 148 to 624); the line 112 ticks into it. No act of its own (PLAYED.md: NONE; the answer is "the same move") |
| sal.act.H1.15 | hands.hair.sal done 774; answer 776 to 900, the file's 0 to 30 of 30 | The line H1.15 begins at 1419: 645 ticks after the hair, 519 after the answer ended |
| sal.act.H1.16 | hands.grab.cigar.sal done 62; answer 64 to 160 | Cut: drawn 64 to 123 only, steps 0 to 14 of 23; "call the ante" begins at 124. The line H1.16 at 220, 158 ticks after the grab |
| sal.act.H2.02 | temper.sal.3 night: "take the money" 676 to 976; line H2.02 at 833 | No act of its own (PLAYED.md: NONE). The taking's contact: tests/men.salfine 3, table.fine 2, men.salballtake 2 pass on cc0486fc7 |
| sal.act.H2.03 | Not reached: no gag night of these 59 takes a second fine | UNKNOWN on the game path |
| sal.answer.use.lighter.flame.sal | done 352; answer 624 to 744, the file's 0 to 29 of 29; line C9.03 at 736 | The answer begins 272 ticks after the flame: he is serving and taking the payment (324 to 624) |
| sal.answer.hands.fist.sal | done 62; answer 64 to 172 | Cut: drawn 64 to 123 only, steps 0 to 14 of 26; "call the ante" begins at 124, 62 ticks after the fist. Line H1.04 at 220 |
| sal.answer.hands.cash.sal | done 62; line C10.01 at 220 | No action of his begins for it in the gag's night (no "take the money" start to 2,400). PLAYED.md: NONE |
| sal.answer.temper.sal.3 | temper.sal.3 raised at 798, inside "take the money" 676 to 976 | PLAYED.md: NONE (the fine drawn in his hand is the row's stand-in by B108) |

What I still need: a ruling on the two cut answers (fist, cigar grab: both cut by the first ante call at tick 124, in the gags' own nights that begin 62 ticks before it); who owns the wait of H1.15's line; a night that takes a second fine for H2.03; the men's word on an ease at a switch of performance inside one action (the swap).
