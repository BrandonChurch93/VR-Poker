# B7718 7: the two tests under X1, each number beside its limit

Written 10:02 AM MT Dec 13 by Donnie's head's second builder, after the
ONE start of B7718 6 (9:58:35 AM to 10:00:56 AM). Paper 5, the preload
and the runner are at ac9192d7c, pushed before the start.

## Misses first

1. UNDER X1 THE MOUTH-TONE TEST FAILS. One of its four rows: rough,
   upper teeth over chin skin 0.945 against its limit 0.96. Paper 5
   did not forecast PASS or FAIL for it, and no paper of mine that
   laid X1's grade out (B7704's, B7709's) said the grade could fail a
   row. That is mine.
2. Each number AS IT STANDS is still UNKNOWN: no run of either test
   with the file as it is, is kept, and this start gave none. So I
   CANNOT SAY that X1 makes the row fail; it may fail as it stands.
   What would tell: the mouth-tone test alone, once, no preload (it
   draws nothing and starts no browser; 4.7 s of this run). NOT
   granted, not run.
3. The test prints no point counts. F18's "counts" is judged by the
   test's own asserts only.
4. Least memory was 1,960 MB at 62 s: 360 MB above the stop, and under
   every launch of B7709 (least 2,176 MB). The stop did not fire.
5. The runner's memory watch was still alive when the command gave
   back; the shell stopped it. By pgrep nothing of mine ran after.
6. Paper 5 miss (3) stands answered only by this run's log: the
   preload was not trialled on vite before the start.

## The start's facts

- Gates before: pgrep 0; memory 4,988 MB; root 2,066 MB.
- The two texts found in the file: 1, 1.
- 140 s by the runner (bound 300 s; the tests' own clock 137.78 s).
  Exit 1: the tests' own exit for a failed row, not the bound's.
- Stop rule lines 0. No retry. One start.
- src/world/lights.ts sha256 before c88f4c34d0bfc055, after the same.
  Home tree's status 0 lines. No file under src or tests changed.
- Reads of lights.ts handed X1: 2. Reads NOT replaced: 0.
  pid 22700, vitest run (the mouth-tone test imports lights.ts and
  hands its grade to paint_tone.py); pid 22814, vite --host (the page
  of the forehead test; the test's route fetches from that vite).
  Both: both texts found once, 99,584 -> 99,586 bytes.
- After: pgrep 0; memory 4,991 MB.

## Forehead test, under X1 (tests/world.donnie.forehead-r240...)

                 rough     film     limit      as it stands
  R>=240 share   0.00%     0.00%    <= 2.0%    UNKNOWN
  mf/fh          0.977     0.967    >= 0.80    UNKNOWN
  ck/fh          0.951     0.944    >= 0.65    UNKNOWN
  fhLum          175.2     176.2    none
  rMax           227       227      none
  the test says  PASS      PASS

  Rough 21.4 s, film 105.0 s by the test.

## Mouth-tone test, under X1 (tests/scene.donnie.mouth-tone.test.ts)

  teeth over chin skin, limit >= 0.96; chin's grade share limit > 0.9

                 ratio    teeth lum   chin lum   share   the test says
  rough upper    0.945    225.6       238.7      1       FAIL (l.48)
  rough lower    0.993    237.0       238.7      1       PASS
  film upper     0.973    232.2       238.7      1       PASS
  film lower     1.023    244.3       238.7      1       PASS

  As it stands: UNKNOWN, all four.
  Chin skin paint -> drawn: rough 0.3966 -> 0.9131; film 0.396 ->
  0.9117. Teeth's grade share 0 in all four: the grade does not touch
  them, so X1 moves the chin's side of the ratio only.
  Hand sum, not a run: rough upper passes only where the chin's
  picture lum is 235.0 or less (225.6 / 0.96); under X1 it is 238.7.
  The failing row failed at l.48 (the ratio), so its asserts at
  l.45-47 (points, share) held.

## Each forecast of paper 5

  F15 R>=240 0.0-0.5%, PASS            0.00%, 0.00%, PASS      STOOD
  F16 mf/fh 0.85-1.05, PASS            0.977, 0.967, PASS      STOOD
  F17 ck/fh 0.75-1.05, PASS            0.951, 0.944, PASS      STOOD
  F18 share and counts hold, PASS      share 1; asserts held   STOOD
      (counts not printed; "as they stand" not comparable)
  F19 teeth/chin 0.90-1.12             0.945 to 1.023          STOOD
      (its "falls 0-5%" part CANNOT BE JUDGED: as it stands unknown;
      PASS or FAIL was not forecast; the test says FAIL)
  F20 both readers handed X1           2 handed, 0 not         STOOD
  F21 60-240 s; memory >= 1,800 MB     140 s; 1,960 MB         STOOD

## What of 5 (ii) X1 would move

- l.158 (grade), Donnie's alone: moves the mouth-tone test's input,
  and under it that test FAILS on rough upper (0.945). It moves no
  other man's grade and no hand or body.
- The three tests that name MEN_SKIN_GRADE (read after the start, in
  the home tree, nothing run): world.skin.grade.test.ts weighs typed
  boxes against typed boxes (l.114-127) and asks only that donnie's
  crownSoftCap is 0 (l.108): X1 does not move its PASS, but its typed
  "measured" boxes for donnie_fh and donnie_chk (l.30-31, 38-39,
  50-51, 58-59) would no longer be the page's. vince.sockets reads
  vince's entry only (l.14). sal.under-eye-color names it in a
  comment only (l.7). None of the three was run.
- l.890 (reach), Donnie's alone: moves his face's draw on both tiers.
  The forehead test is moved and PASSES (ck/fh 0.951, 0.944; the
  copy's 0.760 by the test's header). The other browser rows that
  name donnie (table.far, ui.words.pass5, livesound, sal.eye-glint)
  were NOT READ and NOT RUN: UNKNOWN.
- No test checks 1.92, 2.48, 2.28 as a value (rg over tests/*.ts, 13
  lines: the mouth-tone test's own comment l.7-8 names them; the rest
  are seconds, dB and mm of other things). That comment would be
  stale under X1. No test names the reach; faces.strand-tile.test.ts
  l.51 names the material donnie_clay_face only.
- CORRECTED in this paper at its second push: its first push
  (19bb90cf2) said "no test types" the three numbers from an rg
  output I had cut at 20 lines, and called the three tests UNKNOWN.
  Both are mended above from the full output. That is mine.

## What stands

Road 1 stays the lead's base on paper. X1 is not typed, landed or
placed by me. Nothing chosen. Nothing named, offered or laid.
No bar MET.
