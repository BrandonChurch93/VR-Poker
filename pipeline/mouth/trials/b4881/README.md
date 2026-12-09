# B4881 (2): Sal, the jaw's reading held in the recipe; run as the ONE fit over the head's new pair 12462df04

The lead's B4881 (2), "ONE trial more, the last on this row". The fit is on agent/mouth-inside-fit-b3852, commit 7076a4db794f7c7a9d6d10d3a3a6c3a7b5058c73
(a merge of c48b27190 with the head's 12462df04; not named to the joiner). Its message says the key's name (`jawHeld`, film alone) and the numbers at full
length; `jaw.7396dda57.film.json` here holds the same numbers as the tool dumped them (read from 7396dda57's unfitted film, as 1b57c7d04's fit read it:
634 points riding, 2.32 degrees at jawOpen 1, chin step (-0.01, -16.31, -7.05) mm). All below MEASURED.

| bar (Report 216, none moved) | read | |
|---|---|---|
| (j1) the strip's four film numbers within 0.50 to 0.70 and 0.25 to 0.40 | level 0.507 and 0.263, seat 0.543 and 0.286 (`laughstrip.pair.txt`); the same pair without the hold 0.343 / 0.231 and 0.471 / 0.253 (`laughstrip.nohold.txt`) | MET |
| (j2) the lip-rim: 0 parts over 3.0 mm; against the hold without the turn 1 accessor; scene.sal.lip-rim 6 of 6 | greatest part 2.76 mm, 0 over (`liprim.txt`); the hold without the turn 3.19 mm, 1 over; 1 accessor of 177 differs, the head's index list (`glbsame.noturn_hold.film.txt`); 6 of 6 | MET |
| (j3) rough byte for byte the rough of the same pair without the hold | both sha256 d08309c413c3e397..., 3,354,108 B (`hold.out`). The hold does not reach rough. | MET |
| (j4) the 80 file-read rows, no row red that is green on c48b27190 | 75 passed, 5 failed (`rows.summary.txt`). Red on both: b2814 film R archPx -1.669 (the head's), the strip's rough level 0.207 and rough seat 0.226. Green here, red there: the strip's film level and film seat. RED HERE, GREEN THERE: scene.sal.rough-lid-dots-and-crease B2474 (3)(a) (dark dot px 1 against 0) and (3)(b) (rim p10 lum 129.6586 against 98) | NOT MET by its letter: 2 rows |

The two rows of (j4): the same two fail with the same numbers on the head's UNFITTED rough of 12462df04 laid alone (foot of `rows.summary.txt`), and the
rough fit is byte for byte the same with and without the hold. They are of the head's new rough; the fit and the hold do not touch them.

The hold against no hold, film (`glbsame.nohold_hold.film.txt`): 20 accessors differ, all of them shapes of the mouth's piece (mesh 3): the lower row
(804 points), the tongue (122), the lower gum (162), the floor (127 to 131), and 15 points of the tongue in mouthSmileLeft; no point of the skin, none of
the upper row. One sparse accessor holds 4,392 rows for 4,393 (16 B of buffer). The head as read on this pair: 547 points riding, 1.46 degrees
(`jawAsReadFromThisHead` in built/sal.film.json on the fit branch).

Rough's strip stays 0.207 (level) and 0.226 (seat) against 0.25: NOT MET by name, standing.

Files: `hold.sh` (the scratch fits: hold, no hold, hold without the turn), `lay.sh` (the merge, build.sh, laugh_strip.py, bytes_record.py, the rows),
`draw.sh` (the sheet's stills), `holdsheet.py` (the sheet by lot; its key is not in the tree).
