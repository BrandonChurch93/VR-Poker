# B7223 (2): the forecast for the mend of the rough collar on scratch, by number (written 2:47 PM MT, Dec 12; root 2134 MB, memory available 6736 MB)

Pushed before the scratch branch is made. The one mail at the end: by 4:20 PM MT if the whole order runs; if (4) stops me, at the stop.

## The read of the 18, against its forecast (MEASURED: python3 /dev/shm/b7223/g.py, then g2.py; exit 0, 1 s each; root 2,134 before and after; prints f/g.txt, f/g2.txt)
- The gate sends 60 pieces of the wings' colour (0.700, 0.452, 0.310) that hold a triangle with the knot: 135 triangles, 256 points. By the wing points (45 mm): 42 pieces, 103 triangles, 188 points. Farther: 18 pieces, 32 triangles, 68 points (forecast 32: hit).
- The vote would give all 18 to a wing: 34 points to 0 for the left, 34 to 0 for the right (forecast 12 to 18 of 18: hit, 18).
- Where the 18 lie: |x| 3.0 to 52.6 mm, y 981.2 to 1,057.0 mm (forecast "over 985 mm or nearer the middle": MISS by two pieces that start at 981.2 mm).
- 11 of the 18 share a rest place (0.1 mm) with a point of the 42; all 68 points lie within 5.20 mm of a drawn point the vote already gave a wing (37 of them on one).
- Today the 18 move 32.71 to 69.20 mm with the knot; with the wing's turn they would move 8.68 to 46.24 mm; the two ways part them 27.37 to 58.61 mm at weight 1.
- The wing's own pieces (3534, 4373) are of the same colour as the 60. 1,348 single points of that colour (in no triangle; they draw nothing) go with the knot too.
- SLIP, mine: the read was made in two runs (g.py, then g2.py for the shared places); the word pushed before it named one.

## What changes in the script: scripts/add-sal-collar-yield.mts, the gate's function alone (lines 428 to 441 of 0743e0b4's)
- line 429, "let tieCount = 0;" becomes "let tieCount = 0, wingCount = 0;"
- after line 438 (the tie's test) one line: "if (r >= 0.65 && r - g > 0.2) wingCount++;"
- before line 440 (the return) a comment and one line: "if (c.verts.length >= 3 && wingCount >= c.verts.length * 0.5) return false;"
- No other line: the tie's test, the box, the vote, the turns and the numbers stay. 3 lines of code in, 1 out, and the comment.
In words: a piece of the wings' colour that holds a triangle is not the knot's; it goes on to the vote. Single points of that colour stay with the knot as they are.

## Which pieces change class
- All 60: the 42 by the two points AND the 18 farther off. To the left wing 126 points (92 and 34), to the right wing 130 (96 and 34).
- WHY NOT LEAVE THE 18 (B7223 (2) asks me to say): they are one row with the 42 (11 of them share a rest place with one of the 42), the vote gives every one to a wing, and left with the knot they part from the 42 beside them by 27 to 59 mm at weight 1. A rule that cuts at 45 mm from a point is my read's, not the mesh's. RECKONED, not read: the short mark higher on each wing that I read by eye on the throwaway copy may be that break; the page of (5) is to say.
- The 1,348 single points: stay with the knot (no change of theirs).
- The 22 cap points (section 82): today's script leaves them still, as it has since Dec 9; they draw nothing. Not the gate's doing; it comes with any bake made by the script.

## The baked rough file, against the committed one (4,391,100 bytes, sha256 0b7ed72f...)
- length 4,445,060 to 4,445,140 bytes: the binary part's first 3,015,336 bytes the same and 53,564 more at its end (indices 7,652, values 45,912); the JSON part one accessor and two views longer, the target's accessor 6282 becoming 6283, the buffer's length. The old target's bytes stay in the file unnamed (the script's way: section 81).
- by point of sal_body: rest places, corners, colours, uv, skin: 0 differ. Travel: 3,826 points move (3,848 less the 22); 256 carry a new travel, the wing's turn of 26 deg to 0.01 mm; the other 3,570 the same to 0.001 mm; the 22 go to none. By class: left wing 947, right wing 972, chest 317, knot and knot blended 1,590.
- sal_jacket: 0 differ.
- The film body file: the script writes it too (0 points differ, its bytes grow: section 81). It is put back from git and is not in the commit: byte-same, sha256 e173dd0d...
- rough.cloth.json and rough.cap.json: not touched (B7223's limit: no record changed; B7167 (2)).

## (4) The rows: hold or fall
SLIP, mine, in the 2:28 PM mail: I called two rows "the rows that pin rough's travel". By file they pin the whole rough body file by its sha256, through two made files:
- tests/scene.sal.collar.test.ts, row "rough.cloth.json is made from the rough sal-body file on the disk (B2026 (2))": FALLS (the file's sha256 against rough.cloth.json's).
- tests/scene.sal.collar-cap.test.ts, row "rough: the cap lies at the depth made for the rough head and the rough body of the tree (rough.cap.json)": FALLS at its line 79 (the body's sha256 with the cap where it stood against rough.cap.json's); its later expects are then not reached.
Both fall on ANY change of the rough body file, by their letter; they would hold again only with the two made files made again by their own tools (npm run sal:roughcloth; npm run sal:capdepth), which this ruling does not grant and I do not do.
- The other rows of those two files: hold (the collar's gap and wing points at rest; the cap's rays on both tiers; the least depth).
- tests/scene.sal.collar-yield-edges.test.ts: holds (each piece turns whole; rough 1.070x today).
- tests/scene.sal.pitch30-clearance.test.ts: holds, likelier than not (7 in 10): rough's jaw to collar is 10.62 and 8.62 mm today; the 60 pieces now rise with the wing in place of sinking with the knot and lie up to 9.13 mm from the wing's drawn points, so the least may come down to near 0. Under 0: red.
- the other unit files that name the collar (by rg on the scratch tree; on ff16c96a they are blender.sal, men.collarband, men.collargap, men.neckseen, men.rowact, scene.sal.head-seat, world.body.skin): hold.
- npx tsc --noEmit: exit 0.
DEFAULT, named: order of (4): the type check (bound 300 s); the unit files forecast to hold, one at a time (bound 120 s each, pitch30 150 s); the two sha rows' files last. At the first red I stop and mail as (4) orders, the forecast ones too: so by this forecast (5) and (6) are not reached on this word, and the mail will say what a second word would have to grant. Each file's count is written.

## (5) and (6), if reached (bounds named now)
- ONE page start, bound 420 s, 230 to 330 s forecast, root's low within 12 MB: on the tree at rest (ff16c96a, as the standing halves were drawn), the mended file served from the scratch commit's blob in the committed file's place; rough ticks 1010 and 1090; then film tick 1090 lit, then the same pose with every opaque mesh in one flat colour by part (head, eyes, cigar, sal_shirt, sal_tie, sal_waistcoat, sal_jacket, sal_body, all else).
- weight 0.7724 and 0.7399 on both tiers, as before.
- mark px on the vest (today's rule): mended 0 and 0 (standing 27 and 36).
- px differing, standing against mended: 220 to 450 at each tick, all inside the cut (x 574 to 706, y 434 to 557); outside the cut 0.
- px differing, the throwaway copy against mended: 15 to 250 at each tick, all inside the cut, on the px where the 18 draw.
- film lit at 1090 against B7190's still: 0 to 50 px differ.
- flat: of the pale px joined to each wing on film at 1090 (714 and 816), 80 in 100 or more are sal_shirt; the chin's highlight (pale px of the head) 150 to 400 px, taken out of the pale count by part. Rule for the patches, said now: px pale at 1090 and not pale at 1010 (B7190's still), by part and by side.
- the sheet: one PNG, rough, by lot (python's own lot, seeded from the clock, the key in no commit).
