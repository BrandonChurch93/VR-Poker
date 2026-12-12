PAPER.B6886: the cause of line 118, by file, no run; and what my side needs of his field
The men's builder. Clock read 1:45 AM MT, Dec 12 (TZ=America/Boise date). Root read 1,797 MB free on /. No run, no fetch, no line of code written.

MISSES FIRST
1. The cause below is BY FILE and it is not closed: 7 in 10. The files say where the 12 and 24 drawings can come from and what on the trial keeps them out of the count; they do not say how low a pad is on any tick. Only a print says that.
2. A count I cannot make by file: how many steps later than the giver the reach touches on five of the six held payments (seed 2's is MEASURED: 3 steps, 12 ticks). So I cannot yet say that 12 and 24 are those ticks and no others. One sum speaks against the simplest reading: Vince's three stacks off their step are one step off each by the print ("call.3@3" twice against 4, "push-a-bet.2@2" against 3), which is 8 ticks on two payments if the hand is as many steps late as the body, and 12 were counted. The body is spread evenly over the way's steps and need not be as many steps off as the hand: NOT READ.
3. Whether the first table's WAY S and my way one are one way: UNKNOWN until his field's name and shape are in my hands. What my side needs is said at the end; I write no line before it.

WHAT LINE 118 COUNTS, BY FILE (tests/men.reach.helpers.ts on 058b0574)
- Line 335 to 338: a drawing is counted when the hand "has a stack" and any pad's point is under the felt's height (TABLE.feltY) and nearer the table's middle than the rail (railR, line 218: 517 + 12 = 529 mm).
- Line 290 to 293: "has a stack" is said by the GIVER'S steps alone: a live stack of his whose record has the hand's steps, on a tick from its touch to its let go, both as line 375 and 376 took them from stepsOnMove. The tick the namer names is not read.
- The same count is taken on no other tick: a pad under the felt on the way in, before the giver's touch, is counted nowhere (line 330 to 333 read the elbow and the wrist only).

WHAT THE REACH KEEPS OVER THE FELT, BY FILE (src/scenes/men/reach.ts on 058b0574)
- On the way in, from where the hand was to the first touch (lines 1193 to 1216): the wrist goes along the way by even shares, the hand's turn is turned from the turn he came with to the grab's by the same share (line 1212), and ONE thing is kept up: the wrist's joint, 15 mm over the felt inside the rail (line 1214, REACH.wristOverM). Nothing there reads where the pads are.
- From the first touch on: the wrist's least height is taken from the clip's own hand on that step, so that the lowest point of the hand clears the felt (line 515, `leastOf`: feltY + the most of 15 mm and clearM less the hand's low on that step; used at 511 and 646).
- These lines are the trial's too (993a2475 lines 1018 to 1030 with the same rule at line 1030, as PAPER.B6823 line 24 named it). So on the trial the hand may come in with a pad under the felt just the same; it is not counted there, because there the giver's touch is the reach's touch, where the hand is whole at the stack and `leastOf` holds. MEASURED in (a): 0 and 0 on the trial.

THE CAUSE AS I READ IT (7 in 10)
With R2 the giver's window opens before the hand is there: on a held payment he came into from a top-up the giver says "touch" as many steps before the drawn touch as the top-up's way adds (seed 2: 47,432 against 47,444, MEASURED). On those ticks the hand is on the last steps of its way in, inside the rail, its turn still part the top-up's, with only the wrist's joint kept 15 mm up. A pad under the felt there is now counted. So line 118 is the same one cause as lines 108, 111 and 114: the giver and the drawing do not count alike. It is not a new low pose of R2's at the stack.
What speaks for it, BY FILE and by the prints I hold: the counts are the same on rough and film (12 and 24 both), as ticks of a way are and a chance graze is not; "pierces while the hand has a stack" is 0 of 9,619 with R2, so the wrist and elbow are never under, only pads, which is what line 1214 leaves open; after the drawn touch the lines are the trial's lines.
What could still be otherwise (3 in 10 together): a pad low AFTER the drawn touch, from the body being drawn on step less late while the stack's place is the top-up's stack (2 in 10); the ticks after the giver's let go do not count, so the tail is out (0 in 10 for the tail); something I have not thought of (1 in 10).

THE PRINT THAT WOULD SHOW IT (not run; yours to grant)
In my scratch row tests/men.heldpush.test.ts (seed 2, rough, every tick drawn, ticks 47,380 to 47,640, 67 s MEASURED), one line a tick from 47,408 to 47,470 for Donnie:
   tick; the clip's step drawn; the way's share; the wrist's height over the felt, mm; the LOWEST pad point's height over the felt, mm (under is minus), and its distance from the table's middle against 529 mm; G (the tick is inside the giver's touch to let go, 47,432 to 47,456); N (inside the namer's, 47,444 to 47,468).
The pads' points taken as the helper takes them (its lines 200 to 215 and 282 to 288). No test of record is touched; the row's two bars stay as they are.
It shows the cause if: a pad is under the felt inside 529 mm on ticks that are G and not N (47,432 to 47,443), and on no tick that is both G and N (47,444 to 47,456). My forecast of that: 7 in 10. It shows the other reading if a pad is under on a tick that is both.
The same three lines over the windows of the other five payments (seed 3 to tick 86,000 and seed 1987 to tick 93,800: about 125 s and 135 s more, each night played from its first tick) would count all 36 drawings by name. And way one itself is the larger print: if the cause is this, line 118 reads 0 and 0 with the giver counting as the reach does; my odds for that were 5 in 10 at 1:12 AM and are 6 in 10 with this read.

WHAT MY SIDE NEEDS OF HIS FIELD (to say before a line is written whether WAY S is way one)
- On the move the giver is handed (HandMove): the top-up he came into this action from. Enough for my side: the tick that top-up began. I asked more in PAPER.B6874 (name, variant, start); BY FILE each man has one top-up clip (vince.action.top-up-his-money.1 and donnie.action.top-up-his-money.1 are the only names in the built files, 11 mentions each), so the tick alone will do, and the name and variant may ride with it.
- Absent where he did not come from a top-up, and on a move made by hand.
- The same on every asking of the same move (it is in his key, or it never changes once the stamp has its action).
- If his field is the tick the PAYMENT WAS HELD and not the tick the top-up began: on seed 2 they are the same tick (47,384, his hold and my row's "top up since 47384", MEASURED); whether on all six is his to say. With that said it is one way.
My sum from it: the top-up's step he came from = floor((this action's start - 4 - the top-up's start) / 4), no more than the top-up clip's last step; the step of this action's clock drawn first = 0. The same sum the namer has at lines 1287 to 1294.
If WAY S is something else (the giver's touch moved by the table itself, or the helper reading the named tick), it is not way one and I say so when his mail comes.

GUARD: B6886 against my papers: nothing differs in a hash, count or name of mine (324 s; 73.5 and 72.8; 73.2 and 72.1; 28.0, 27.7, 36.5, 34.1; 18.9, 19.0, 196.5, 195.9; 5 of 615, 116.4, 0 of 619; 10 of 1,062, 195.2, 0 of 1,070; 144 s, 172 s, 59.2). His 0.0, 48.1, 0.0, 0.0, 0.0, 47.8 and 57.8 mm on 058b0574 are his, in no paper of mine. His "about 11" lines in handsteps.ts against my "about 14 added, 2 changed": two estimates of two owners, his file, his stands.

NOT DONE, by name: the print above; how many steps the hand is late against the giver on five of the six; the body's step against the hand's on Vince's two; way one's build (it waits for his commit, as ruled); his WAY S read; and all that PAPER.B6874 names NOT DONE.

THE FIVE COUNTS, carried, not read again (not read on any trial hash of mine nor on 993a2475): feff06f0 and 4c45e1e9: 24, 24, 40, 41, 40; fc51f11b: 27, 27, 40, 41, 40; c6abe358 and f0ce806f: 27, 27, 68, 65, 68.

STANDING LINES: as at the end of PAPER.B6874.md (holds 9ff724f2), with B6886 (1): way one is a scratch trial on both sides; R2 stays on scratch; nothing is offered, joined or laid; no bar is called MET by it; way two stays on paper. No bar, pin, limit or test of record changed. T5 and T7 stay NOT MET by name. I call nothing MET. Headset: UNKNOWN by name. The browser files beyond tests/table.wholehand.browser and tests/scene.sal.collar.browser stay UNKNOWN by name until the third reader's next whole read after a laying; the tree is not read. Vince's lean back after his raise, the drawn look of the ride, and the landing's sound stay NOT READ by name. Nothing sent to the first table's builder; nothing written to his branch. The tree stands on 058b0574, git status 0 lines.
