# B6469 (9): the hand's push as the table reads it; the table's found faults in the order I would take them; the smallest change for the first

Dec 11, 2026. On paper, by file; nothing run, nothing built. It rules nothing. Numbers are from my earlier
MEASURED reads, each on the commit named. Headset: UNKNOWN.

## 1. Is the hands' builder's reading of my lines right? One line each

His line numbers are those of agent/blender-table 9b6eac12 (the same text stands on the joined line 0743e0b4 at
index.ts 402, queries.ts 26, 75 to 78, 829 to 854, things.ts 1990; pushWith's 37 lines are the same to the letter).
- index.ts 261: RIGHT. The table's point of a hand is `gripPointOf(world.hands[side].wrist)`, one point a hand.
- index.ts 402: RIGHT. `pushWith` is called with that point for a hand that holds nothing on this tick and held
  nothing on the tick before; the table reads no finger, forearm or sleeve there.
- queries.ts 26: RIGHT, and one thing more: the point is 80 mm ahead of the wrist AND 20 mm under it, in the
  hand's own frame (`gripOffset: [0, -0.02, -0.08]`).
- queries.ts 75 to 78: RIGHT. The point turns with the wrist (`qTurn(wrist.q, HAND.gripOffset)`).
- queries.ts 787 to 812: RIGHT. One circle of 45 mm; a thing is passed over if its top is more than 25 mm under
  the point or its bottom more than 25 mm over it; it is pushed if its middle is within 45 mm and its own radius
  of the point, flat over the felt, and the point moves toward it. More that the lines say: for a flat thing
  "its own radius" is half its shorter side; a hand that did not move on the tick pushes nothing, so a thing can
  lie inside a still hand's circle; a thing in the air, a thing not free and the bowl in its seat take no push.
- things.ts 1954: RIGHT. `HAND_FLAT = { radiusM: 0.045, belowM: 0.025 }`, the one place of both numbers.
So for the table a hand is one point with a circle; an arm's line through glass.You moves nothing by these lines.

## 2. The table's found faults that stand with a red row or a picture and no mend, in my order

1. THREE CARDS OF SAL'S DEAL LEAVE WITH NO HAND AT THEM. hand.whole seed 21, card.6, card.17, card.47, first tick
   7,353, leaving on 7,385, 7,391, 7,397; 316.8 mm at the touch; red row: seed 21 of
   tests/table.handsteps.moreseeds (a row of my scratch, not on 0743e0b4; the same three read on 0743e0b4's code).
   Cause in words: the stamp takes an action that began on the tick before the move's first tick (61 things over
   four reads: 3, 0, 46, 12). Last state: scratch trial 3370f4c6, bars 1 to 8 MET on scratch, bar 9 NOT MET by its
   letter (2 names against 1); not called turned; not offered, not laid.
2. STEPS OVER 60 MM BY THE TABLE ON WHOLE NIGHTS. On 94f55891: 35 on 9 of 24 nights, tests/table.fandown red by name.
   On 0743e0b4: 61.7 mm on seed 17 in Sal's "gather the cards", 60.5 mm on seed 22. On the joined code of Dec 9:
   tests/table.fansteps and tests/table.loosesteps red (two cards, 60.52 and 60.14 mm, seed 2, tick 31,056; the
   second table's read, NOT CAST by me). Last state: the fourth build 94f55891 mends seed 17 on scratch only; the
   fan trial a159ce21 reads 0 on whole nights with tests/table.carryfan 2 red by its old words; it rests on scratch
   (B6219 (3)). The 60 mm stands.
3. THE KEYS AFTER A LOST HAND. Drawn apart from the world on 36 of 36 lost nights of seeds 1 to 96 (92.1 mm riding
   on 29; 287.9 mm standing on 7); row 8 / P8 red on scratch, 8.57 mm against 60; the keys' place on the lay 8.1
   and 8.4 mm against 60; tests/table.keysend WON seed 5 K2 red (53,613 against 53,609) on the lay and on e6404835.
   Last state: the one-ask build e6404835 on scratch; way C on paper, no build before your word; line 299 stays;
   way (iii) closed.
4. THE KEYS END ON WHAT LIES AT THE KEPT PLACE. On a made-up pile 6.00 mm (e6404835 and d1710d18); on a single
   card 0.30 mm (e6404835 and 1e869541). Last state: M1 1e869541 ends them on the felt for the pile only; scratch,
   not offered, not laid, no bar called MET off it.
5. THE CAMERA BY THE FLOOR. 1 of 60 kept tables, seed 4 at tick 3,600: rows 1 and 4 are 8.7 mm from the table's
   die dice.1 where the night left it; the maker's words say "with D, on none". No red row: a count. Found today.
6. SEED 14, TICK 6,000. 36.8 mm on 7ed25e2f (as-if); 61.4 mm on scratch d1710d18 and e6404835 only.
7. SINGLE STEPS READ WITH A MADE-UP GIVER (they rule nothing, B6012): 62.2, 62.2, 64.1, 61.4 mm on seeds 10, 11,
   15; 62.2 mm on seed 21; a5830b37's 65.2 mm on seed 10; the third build's 66.2 mm on seed 18.
Not in the order, because ruled or not mine: the look's read-back (ruled no mend); Sal's builder's row (c);
tests/men.reach; T's three rolls; the let-go tick; the list's order (closed by B6469).

Why this order: 1 has its cause in words, a trial of two lines and every bar read but one letter. 2 is what
a player sees most often on a whole night and has two trials resting. 3 and 4 wait on your word on way C. 5 is
new and small. 6 and 7 have no read with a man's own giver.

## 3. By file: the smallest change in my own files for the first, and its cost in rows

The change: src/scenes/table/handsteps.ts, 2 lines in and 2 out, one of them words.
- line 432: `if (man.actionSince < first - 1 && tick - first < waitTicks) continue;` becomes
  `if (man.actionSince < first && tick - first < waitTicks) continue;`
- line 400, the comment above it: "began on `first - 1` or later" becomes "began on `first` or later".
The file is one blob (11d39dd0) on 0743e0b4, on agent/blender-table 9b6eac12 and on the trial's base 8350a293, so
the two lines go on as they are. I see no smaller change: it is one comparison.

Cost in rows, as MEASURED on scratch 3370f4c6 against its base 8350a293 (not run again today):
- the table's group, 87 files, 1,055 rows: 1 red before (the seed 21 row), 0 red after; no green row turned red;
- 61 stamps change the action they carry (3, 0, 46, 12 over the four reads), each to one begun on first plus 3;
  of them 1 ante on seed 15 goes to "top up", which I listed as the kind's own with a doubt beside it;
- every other stamp the same: 0 of 1,478, 1,342, 42,028 and 42,062 differ;
- whole nights of seeds 4, 10, 16: steps over 60 mm 2, 3, 7 before and after. It does not touch fault 2.
What that read does not cover, so the cost there is UNKNOWN:
- the base 8350a293 is 0743e0b4 with three more files of src changed (cards.ts, draw.ts, onmove.ts, the fourth
  build) and two test files added; the two lines on 0743e0b4's own code were not run;
- e6404835 holds another blob of handsteps.ts (0a18c492) with the same line; not run there;
- the browser files; a played take; the headset;
- the three cards still leave as drawn on 7,385, nine ticks after the giver's touch and before his let-go, which
  is why the fault is not called turned.
