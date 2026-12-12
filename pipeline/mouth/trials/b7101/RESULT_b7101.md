# RESULT_b7101.md: B7101 (1) C13, the ONE start, done; (2) six lines on faces 8765, 11358, 8772

Written 11:01 AM MT, Dec 12. Root 1970 MB free. ONE start (10:55 to 11:00 AM), exit 0, 264 s against a forecast of 270 s
and a bound of 360 s. No second start. No src line, head, page or check file changed; nothing placed, offered or laid.
Stills and arrays stay under /dev/shm/mi/b7101/draw, unpushed.

## Fallen forecast first

(Y3) FELL. I forecast that s3 of px (497, 527) would move too. It did not: s3 stood at 1.122026 m. ONE sample of 144
moved, s2 of px (497, 527). The other half of (Y3) came as forecast: no other sample's stored number differs from C8's.

## My faults, said, not mended

1. The maker's first run ended at its own last assert, exit 1 (out/mk_1.out): the drawer written, no chain. The assert
   was mine and wrong (it asked that the chain not name "gdraw_b7058" at all; the chain's head words name the old
   maker). One word of that assert changed, pushed (5337988dc), second run exit 0. The drawer's sha256 was the same
   after both runs (f3af87a287f3357c).
2. C12's colours (Report 470) were in a pushed paper of mine already: b6832/RESULT_P_b6837.md, lines 37 to 39, the
   same numbers. C12 measured them a second time; I had not read that paper again.
3. The chain's stage words still say "B7058 (2), C8" and "7 stills". 8 stills came (the colour still with the face
   left out is the one more). Stage ps was skipped.

## C13 (MEASURED)

Tools: hdraw_b7101.mjs (sha256 f3af87a287f3357c; gdraw_b7058.mjs with old lines 266, 396, 688, 704 changed and 3 head
lines), chain_b7101.sh (5012c32b6608dc1d), pushed 1c849e3d9 before any stage. Prints as they came d5f85e865
(out/print.json 1729132225d2ad9e). Reader c13read_b7101.py (ab14242914d8d6cd), its print out/c13read.out
(39ea528cfafc22b9), af5a918a2.

| row | forecast | came |
|---|---|---|
| (Y0) | exit 0 in 240 to 330 s; 0 GL errors; state, hook and list back; root the same | HELD: exit 0, 264 s; 0 GL errors at 6 of 6 places; state 27 of 27 the same; hook back; list back at the colour still and at the read; root 1,970 MB before and after |
| (Y1) | plain f36f01080fceefe5; face-out still a1b3b1f489d6757c; the read still's bytes are that still's; 1 triangle left out; back = plain | HELD: all as forecast; left out 1, kept 12,645 of 12,646, at both; the 5 stills after hold the plain's bytes |
| (Y2) | s2 of px (497, 527) MOVES from 1.107732 m | HELD: 1.107732 m with the face in (C8), 1.123528 m with face 8765 left out: +15.796 mm |
| (Y3) | s3 of that px moves too; the other 142 stand | FELL: s3 does not move (1.122026 m both); the other 142 stand, 142 of 142 |

Px (497, 527) with face 8765 left out: s1 1.122988, s2 1.123528, s3 1.122026, s4 1.122702 m. Px (528, 556): all 4 as
C8 stored them (s2 1.084702 m).

What (Y2) names, by the words written before the run: face 8765's own triangle wrote the stored depth of s2 of px
(497, 527). From which place of its plane: NOT READ (C9 and C10 stand: its plane gives 1.107732 m at no listed place of
s2). Which face stands at s2 with it out, at 1.123528 m: NOT READ. Px (528, 556) s2 and face 11358: NOT READ by name.
No cause named past this. The trace ends here by B7101 (1).

## B7101 (2), by file, six lines (MEASURED where a print is named; b6832/out/p/print.json's corners, b6837's stills)

1. Face 8765: part 5. Corners are rows 2634, 2765, 2766. At rest its centre is (-52.6, -94.7, -16.9) mm in the head's
   own frame; edges 22.1, 21.4, 11.1 mm; 116.7 mm2. At frame 46: edges 18.9, 20.6, 6.6 mm; 61.6 mm2. On c3's still
   it is 0.87 px2, about 9 px long and under 1 px across.
2. Face 8772: part 5. Rows 2783, 2784, 2706. Centre at rest (-33.7, -142.1, -37.1) mm; edges 18.9, 20.1, 18.9 mm;
   161.3 mm2 (142.1 at frame 46). On c3's still 0.85 px2, about 14 px long
   (put right after the first push: I had written 13; the corners give 14.1).
3. Face 11358: part 2. Rows 5476, 5477, 5482. Centre at rest (-22.7, -121.3, +24.6) mm; edges 11.9, 35.4, 25.2 mm;
   90.1 mm2 (88.8 at frame 46). On c3's still 1.50 px2, about 20 px long. Beside these: skin face 1535's first
   corner at rest is (-45.4, -107.3, +31.4) mm. Which way each axis points: NOT READ here.
4. Limits: px (497, 527), (502, 562) and (528, 556) each count against (D6) in c3, 3 of c3's 12 (the 3 that stay
   under the words proposed in RESULT_b7035.md). None counts against (D7): their plain colours are 70, 41, 33;
   113, 80, 67; 177, 135, 104, not 0, 0, 0. None is in c1, c2 or c4.
5. The ONE smallest change for each, the same for all three: that face left out of the rough head's index, 1 of
   12,646 triangles each. The file is another builder's, not mine; every gate on that head is read again after. What
   is shown for it, at frame 46, c3 alone: with the face out its px takes the colour it has with the whole part out,
   and no other px of 1,166,400 changes (b6837, C12); for 8765, s2's depth goes back by 15.796 mm (C13).
6. What it risks: each face is 90 to 161 mm2 at rest, large for one triangle, so at another frame, jaw or eye it may
   be what rightly shows part 5 or part 2, and leaving it out would show a hole there: NOT READ at any frame but 46
   or cell but c3. The risk is greatest for 11358 (part 2, edges to 35 mm). By sum, not a read: (D6) in c3 would
   stand at 9 against 0 still, c2 at 9 and c4 at 3 untouched, so (D6) stays NOT MET in c2, c3, c4; (D7) not touched.

## Standing

(H4) of C8 FELL, counted. (D6) NOT MET c2, c3, c4; (D7) NOT MET c1 to c4; no limit moves. Frame 20, c1 (472, 535)
UNKNOWN. C11 withdrawn unused. N2, N3, C6 NOT READ. Owed, mine: c1 144 against 155 px. Nothing started beyond C13.

## Guard

No hash, count or name in B7101 differs from my papers.
