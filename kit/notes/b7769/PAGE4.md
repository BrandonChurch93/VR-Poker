# B7769 4: the drawn heights beside a heap, by file; and whether a test of record reads a heap's height. No start; no line typed

Reads: named at 45.241 (a to d) and 45.242 (e to k) before they were made. The models' sizes are MEASURED from the two files' own bounds (kit/notes/b7769/glbsize.py.txt, glbsize.out.txt: the JSON chunk alone, python, nothing written); the props are drawn at scale 1 (draw.ts l.1073, and l.1019, l.1020 for the files).

## THE DRAWN HEIGHTS, mm (rough and film files agree to 0.1 mm for these)
  thing                | drawn, the model's bounds | kinds.ts size (the rule's) | 66 mm against it | 210 mm against it
  whiskey bottle       | 280.0                     | 280 (l.45)                 | 24 %             | 75 %
  beer bottle          | 230.0                     | 230 (l.46)                 | 29 %             | 91 %
  whiskey glass        | 85.0                      | 85 (l.44)                  | 78 %             | 2.47 glasses
  lighter, standing    | 70.4                      | 69.4 (l.49)                | 94 %             | 2.98
  ashtray              | 30.0                      | 30 (l.47)                  | 2.2 ashtrays     | 7.0
  one banded stack     | 6.3 (y -3.0 to 3.3)       | 6 (l.39), one level        | 11 levels        | 35 levels
  the car keys         | 5.2 rough, 5.4 film       | 8 (l.51)                   |                  |
  A MAN'S RESTING HAND: UNKNOWN. src/scenes/table and config hold no height of a hand: landing.ts l.56 gives the PLAYER's two hands at rest from above alone (x 0.07 to 0.21 either side, z 0.30 to 0.62), read from src/hands/poses.ts (named at l.53), NOT OPENED. The men's hands stand in the men's files, NOT OPENED.
  STATED, a comment, not measured by me: tests/men.resthands.test.ts l.12, l.13: a man's own pile grows "84 mm and more in his nights" (14 levels).
  The other heights of B7769 3 beside them: FORM B's lines 54 mm (the fifteen), 78 mm (the 34), 102 mm (the keys' row): 64 %, 92 % and 1.2 of the glass; 19 %, 28 % and 36 % of the whiskey bottle. Today's rule 36, 66 or 72, 78 mm.
  SEEN, NOT ASKED: the cigar box's model is 195.5 mm tall (y -25.0 to 170.5) where kinds.ts l.54 gives 50 mm. Whether that is its lid standing open: NOT READ.

## DOES A TEST OF RECORD READ A HEAP'S HEIGHT, by grep and by the lines named (weak: a grep, not a reading of every test)
 NO BAR FOUND on how high the pot's heap stands, in tests/*.ts.
 What reads a height in or about a heap:
 1. tests/table.twonights.test.ts l.31 (FOOT_MOST_M 0.002), l.100 to l.107, bar l.181: every drawn stack's foot over the top of what holds its middle; the bar is 0 stack-ticks standing more than 2 mm up. It reads each stack over its support, not the heap's height.
 2. tests/table.slideback.test.ts l.97 to l.106, bar l.118, print l.121: pairs at rest with outlines in one another at one height. The pot's own pairs are counted APART (l.106, potPairs) and printed, with no bar on them.
 3. tests/table.namedplace.test.ts l.195, l.196, l.216, l.220: a thing's underside against the tops of things inside its outline. Whether a higher heap changes a row of it: NOT CAST.
 4. tests/men.reach.helpers.ts l.171, l.319 (highestM: how far over the felt the highest stack on the move stood), printed at tests/men.reach.test.ts l.96. Whether a bar rests on it: NOT READ further (the men's test).
 5. tests/table.potfree.test.ts l.59 sorts the player's stacks by height (which he pushes), no bar on a height. tests/table.potpairs.test.ts l.38, l.76 (SCRATCH, of no record) prints levels.
 6. Not a test, the rule: money.ts on 8f1ae744 l.343 to l.348: the heap is TAKEN from its top down, by height.
 ALSO SAID: money.ts is 352 lines on 8f1ae744 and 316 on 07307998. The diff on paper of B7769 3 (iii) is against the 316; whether it lies the same on the 352: NOT CAST.
Nothing named, offered or laid. No bar MET.
