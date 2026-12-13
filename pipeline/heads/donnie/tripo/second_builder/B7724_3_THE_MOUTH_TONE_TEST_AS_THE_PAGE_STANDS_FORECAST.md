# B7724 3: the mouth-tone test as the page stands: a forecast

Written 10:17 AM MT Dec 13 by Donnie's head's second builder, BEFORE the
ONE start of B7724 4. With it, pushed before the start: the sum
b7724_sum.py and the runner b7724_start.sh.

## Misses first

1. The forecast is a HAND SUM (b7724_sum.py), not a run: from the
   test's own prints under X1 it finds ONE chin paint per tier that
   gives the three printed numbers, then draws it with the page's
   grade. The prints are MEDIANS over the chin's points; one paint
   standing for them is my ASSUMPTION. The bands are set 0.008 or
   0.009 to each side of the sum for it; that width is a judgment.
2. The runner adds "--project unit" to the test's command, so that
   no browser is started. That flag is mine, not the ruling's words;
   it changes no file.
3. GUARD: B7724 5 (ii) names the test "on 07307998". My home tree is
   0743e0b4e, and 07307998 is NOT an ancestor of it. By git diff
   between the two, the test's file, paint_tone.py, lights.ts and
   his two head files do not differ. pipeline/mouth/glbio.py, which
   paint_tone.py reads, was NOT weighed between the two.
4. B7718's runner left its memory watch alive at the end; this
   runner ends its watch and waits for it. Not trialled.

## Which forecast held the 0.945

F19 (paper ac9192d7c): teeth over chin 0.90 to 1.12, all four rows.
Its band CROSSED 0.96: it held a pass and a fail alike, and said
PASS or FAIL was not forecast. It told nothing about the limit.

## The sum (b7724_sum.py, run once, no test run)

  One chin paint, rough 0.7156, 0.3129, 0.2863; film 0.7128, 0.3106,
  0.3093 (miss of the printed picture lum 0.00 each). Under either
  grade red is cut at 1 (X1 1.237, the page 1.374 on rough), so the
  chin's picture lum rides green and blue: X1's green 2.678 and blue
  2.462 lift it; the page's 2.48 and 2.28 leave it lower.
  Chin's picture lum by the sum: under X1 238.7 (as printed); with
  the page's grade 232.5 on both tiers.
  The teeth are a draw of their own with grade share 0: their lum is
  the same under any grade (225.6, 237.0, 232.2, 244.3).

## The forecasts, each with its band

  F22 rough upper, as the page stands   sum 0.970   0.962 to 0.978
      PASS (X1: 0.945 FAIL)
  F23 rough lower                       sum 1.019   1.010 to 1.028
      PASS (X1: 0.993 PASS)
  F24 film upper                        sum 0.999   0.990 to 1.008
      PASS (X1: 0.973 PASS)
  F25 film lower                        sum 1.051   1.042 to 1.060
      PASS (X1: 1.023 PASS)
  F26 the chin's picture lum 231.0 to 234.0 on both tiers; its grade
      share 1; the four teeth lums as under X1 to the printed digit.
  F27 the run: exit 0; 3 to 30 s; least memory not under 4,000 MB;
      no browser started; the three files' sha256 the same after.

  If F22 STANDS, X1's grade is what fails the row, and by file the
  reach has no part: paint_tone.py is handed the grade and the mouth
  box only; l.890 does not enter it.

## The runner

b7724_start.sh: gates (pgrep 0, memory 4,900 MB or more, root 1,640
MB or more, else no start); NODE_OPTIONS unset; in /tmp/w/j3:
timeout -k 5 60 node_modules/.bin/vitest run --project unit
tests/scene.donnie.mouth-tone.test.ts; a watch each second, the stop
under 1,600 MB; prints exit, seconds, the three files' sha256 before
and after, the tree's status, least memory. ONE start. No retry.

Nothing chosen. Nothing typed. Nothing named, offered or laid.
No bar MET.
