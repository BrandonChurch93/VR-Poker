PAPER.B7826.25: B7826 4 (xii), the third and fourth of my own list: SAL'S HAND AT THE FAN'S PLACE BEFORE HIS CARDS, and THE TWO CUT WALK ROWS' TITLES
The men's builder. 12:21 PM MT, Dec 14 (TZ=America/Boise date). Root read 1674M free on /. On paper, BY FILE on de06a74e (scratch, CLOSED), SUMS on my own papers and my own print of today (rough, a test process: no browser, no emulator, no headset). No start. NOT TYPED. Nothing is called MET. src/scenes/table read in my earlier paper, not touched.
Forecasts first: FORECAST.B7826.23 (4589c749, my own papers), .24 (46a51ff2, the repo's file and git).

MISSES FIRST
1. S1 of .23 FELL twice. (i) I wrote the cause was the look's held-back cards (WAY T's matter). My own PAPER.B7818.12 15-17 says otherwise: Sal's cards are ruled by his ACTION at the table's syncSalFan (src/scenes/table/index.ts 244-259). (ii) I wrote today's print has no line of Sal's look. It has: CL Sal 172 lines, CE Sal 12 (SUM). The summary I wrote of my own print was wrong.
2. S4 of .24 FELL: I forecast the hand up at the fan's place "within the look's first tenth or two" on variants 0 and 2. The keys say half way (count 40 of 80).
3. The git log of .24 was cut at its 40 lines on Dec 8, 2:25 PM and did not reach f65e6ca4 (Dec 6): the list of commits on those paths is NOT WHOLE. Its --grep 338 printed 10 lines of other things (file sizes, a 3,650, a B4338), none of the cut walk.
4. NOT READ by name: the steps of Sal's BUILT clips sal.action.look-at-his-cards.1 to .3 (they are not in a file I read; PLAYED.md 59-61 names them, 53, 40, 53 steps, each cut at 1.35 s); which of the puppet's keys or the built clip is drawn on which tier on those counts; any drawn frame of Sal's look; where his idle has the left hand.

SAL'S LOOK, BY FILE AND BY SUM
- The puppet's keys, src/scenes/sal/puppet/actions.ts 405-431 ("look at his cards", 3 variants; the look is 80 counts by my PAPER.B7818.12 17, so a share s is count 80 s):
  - variant 0 (426-430): both hands at his cards at 0.2 (count 16, mark grab); the LEFT at fanUp with holdL "cards" at 0.5 (count 40); fanUp a little lower at 0.85 (68).
  - variant 2 (419-425): the RIGHT at his cards with holdR "cards" at 0.2 (16); both at fanUp, holdL "cards", at 0.5 (40); the left at fan at 0.85 (68).
  - variant 1 (412-418, "a peek at the corners first, then up"): both at his cards at 0.25 (20); the left 5 cm over them with holdL "cards" at 0.55 (44); the left at FAN at 0.85 (68).
- The table (my PAPER.B7818.12 15-17): his cards lie while salLaysCardsDown is true, and are taken up on count 37 of a look of variant 0 or 2, on count 117 of a look of variant 1 (flat through the look, then 9 steps of 4 ticks of the blend out).
- SUM on today's print, Sal's 12 looks (seed 1987): variants 0 on 5 looks, 2 on 4, 1 on 3. s.cards reads "held" from count 0 on 12 of 12. His cards' places first move on count 37 on the 9 looks of variants 0 and 2, on count 117 on the 3 of variant 1 (looks 3, 6, 10). MEASURED in a test process, rough.
- So, variants 0 and 2: the cards leave the row at count 37, the left hand is keyed to fanUp at count 40. They meet within 3 counts. BY FILE the hand is not at the fan's place empty. This part of my line of PAPER.B7818.12 24 ("lifts the fan from count 0 while the cards lie until 37") is WITHDRAWN as a find: the lift is keyed for count 40, not 0.
- Variant 1, by the puppet's keys: the left hand is over the cards "holding" from count 44 and at the fan's place from count 68; the cards lie until 117. That is 49 counts (0.82 s) with the hand keyed at the fan's place and the cards flat on the felt, IF the puppet's keys are what is drawn there. The built body PLAYS sal.action.look-at-his-cards.2 for this variant, "cards flat on the table: cups them and lifts their edge", cut 1.32 s before its end (PLAYED.md 60, 491): by those words its drawn part keeps the cards flat, which is what the table does. Whether the built clip's first 1.35 s lifts the hand to the fan: NOT READ.
- s.cards says "held" for the 37 or 117 counts on which the cards lie. That is the state's word, not a drawing; the table does not go by it alone (index.ts 253-256 waits on salLaysCardsDown). No miss by file.

THE CUT WALK ROWS' TITLES (RUN.B7320.2 8), BY GIT
- S3 STOOD as worded: on this line tests/men.wriststeps.test.ts is as of Dec 6 (f65e6ca4, an ancestor of de06a74e: MEASURED by git); its two cut walk rows' titles and line 127 say the bar of 0 pairs is NOT MET; its print of Dec 12 on de06a74e says 0 of 338, MET.
- X1 STOOD: more than 40 commits touch tests/men.wriststeps.test.ts, src/scenes/men or src/scenes/vince between the two; no message in that range names the 338. A file cannot say which brought the count to 0. UNKNOWN stays; only starts on the commits between could say, and none is granted.
- No title is re-worded (B6295).

FOUND, NOT MENDED, re-worded, no new line
- The line of PAPER.B7818.12 24 is now: "Sal's look of variant 1 (3 of 12 looks in seed 1987): by the puppet's keys his left hand is at the fan's place from count 68 while his cards lie flat until count 117 (49 counts). Whether that is drawn (the built body plays its own clip, steps NOT READ): UNKNOWN. Variants 0 and 2: hand and cards meet within 3 counts by file; withdrawn."
- The line of RUN.B7320.2 8 stands as worded.

STANDING: nothing named, offered, laid, joined or mended; no bar MET; nothing typed; T5, T7 and the rail on the held payments NOT MET by name; 47016648 the named hash; de06a74e closed, scratch. Headset: UNKNOWN by name.
