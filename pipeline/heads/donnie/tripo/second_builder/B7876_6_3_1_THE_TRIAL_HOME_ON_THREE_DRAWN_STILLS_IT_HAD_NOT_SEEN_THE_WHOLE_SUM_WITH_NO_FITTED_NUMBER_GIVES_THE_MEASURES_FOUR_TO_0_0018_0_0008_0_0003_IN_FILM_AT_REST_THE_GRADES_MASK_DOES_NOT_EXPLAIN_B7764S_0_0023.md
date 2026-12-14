# B7876 6 (my own list): the trial home. On three drawn stills it
# had NOT seen (C, X8, X67) the whole sum, no number fitted, gives
# the measure's four to 0.0018, 0.0008, 0.0003: film, at rest.
# The grade's mask does NOT explain B7764's 0.0023

Written 2:30 PM MT, Dec 14, by Donnie's head's second builder. Rule,
tool b7876.trial.py and F305 to F309 pushed first at 27b122025.
Six runs, 84 s together (run script /dev/shm/s1/b7876_trial.sh),
each its own json b7876_trial.<run>.reads.json: MF d867ac18, KF
e1693830, C ebac7b58, X8 a22db6ef, X67 2d721c1c, K 77f6b554. No
start, no test, no line typed, nothing painted, no setting
chosen.

## MISSES, first

1. F305 FELL. The grade's mask is 1.0 before and after the paint
   on every box of every run, KF's too. So the guess I typed in
   B7876_6_2_1 (miss 3) is WRONG: the mask is not B7764's
   part-one miss. It stays 0.0023, NOT explained. (And leaving
   the mask out of the sums since b7827.gaps.py changed nothing.)
2. Not wholly blind, as the rule paper says (C and K read on Dec
   12 by other measures). The forecasts were pushed before any
   px of C, K or X was read by this tool.
3. B7876_6_1_1's miss 4 (the drawn's four differing by the px
   set) was my guess: now READ. On the 355 px unburnt in these
   five stills MF's four are 1.1127, 1.0014, 0.9688, 0.9919, as
   in B7869_4_2_1. The 352 px there had lost three to B2, T, F.

## The boxes: over the twin's, lightness in levels

| run | box | plain | whole sum | as DRAWN | sum less drawn |
|---|---|---|---|---|---|
| MF | cheek | 1.2287 | 1.2193 | 1.2190 | 0.0003 |
| MF | jaw | 0.9820 | 0.9940 | 0.9940 | 0.0000 |
| KF | cheek | 1.0221 | 1.0221 | 1.0215 | 0.0006 |
| C | cheek | 1.0618 | 1.0593 | 1.0586 | 0.0007 |
| X8 | cheek | 0.9632 | 0.9661 | 0.9658 | 0.0003 |
| X8 | jaw | 0.9745 | 0.9898 | 0.9892 | 0.0006 |
| X67 | cheek | 0.9355 | 0.9406 | 0.9400 | 0.0006 |
| X67 | jaw | 0.9548 | 0.9768 | 0.9759 | 0.0009 |
| K | cheek | 0.5954 | 0.6127 | 0.6107 | 0.0020 |
| K | jaw | 0.6410 | 0.7087 | 0.7144 | -0.0057 |

Red over green, the sum less the drawn, cheek then jaw: MF
-0.0007, -0.0007; KF -0.0018, 0.0000; C -0.0014, 0.0000; X8
-0.0004, -0.0004; X67 -0.0006, -0.0007; K -0.0019, 0.0167. (KF's
and C's jaw paint is not changed: 1.0000 both ways.)

## The measure's four, each row LESS as drawn; the largest

| run | row | one | two | three L | three r/g | largest |
|---|---|---|---|---|---|---|
| MF | plain | -0.0124 | 0.0203 | -0.0118 | 0.0046 | 0.0203 |
| MF | whole sum | -0.0002 | 0.0003 | 0.0000 | -0.0007 | 0.0007 |
| KF | plain | -0.0023 | 0.0005 | 0.0000 | 0.0000 | 0.0023 |
| KF | whole sum | -0.0023 | 0.0005 | 0.0000 | 0.0000 | 0.0023 |
| C | plain | -0.0038 | 0.0026 | 0.0000 | 0.0000 | 0.0038 |
| C | whole sum | -0.0018 | 0.0006 | 0.0000 | 0.0000 | 0.0018 |
| X8 | plain | -0.0052 | 0.0099 | 0.0078 | -0.0032 | 0.0099 |
| X8 | knee only | -0.0017 | 0.0046 | -0.0024 | 0.0017 | 0.0046 |
| X8 | whole sum | 0.0000 | -0.0001 | 0.0008 | 0.0000 | 0.0008 |
| X67 | plain | -0.0041 | 0.0136 | 0.0136 | -0.0037 | 0.0136 |
| X67 | knee only | -0.0013 | 0.0077 | -0.0042 | 0.0024 | 0.0077 |
| X67 | whole sum | 0.0001 | -0.0002 | 0.0003 | 0.0003 | 0.0003 |
| K | plain | -0.0509 | 0.0605 | 0.0367 | -0.0214 | 0.0605 |
| K | whole sum | -0.0204 | 0.0080 | -0.0065 | 0.0045 | 0.0204 |

As drawn: C 1.1643, 0.8654, 0.9746, 1.0373; X8 1.2747, 0.7981,
0.9644, 1.0396; X67 1.2664, 0.7873, 0.9571, 1.0386; K 1.4406,
0.6988, 0.9112, 1.0824. The gate's mean on the jaw box, before
and after: X8 0.3874, 0.4526; X67 0.3874, 0.4970; K 0.3874,
0.8556.

## The forecasts

- F305 FELL (KF's part one stays 0.0023 off; the mask is 1.0).
- F306 STOOD: C's drawn cheek 1.0586 over the twin's (in 1.03
  to 1.08); the sum 0.0007 off it; the four within 0.0018.
- F307 STOOD: X8 and X67 within 0.0009 on both boxes, lightness
  and red over green; the four within 0.0008 and 0.0003.
- F308 STOOD: K off by 0.0204 at most (over 0.0040, under
  0.0300); the jaw's red over green 0.0167 off.
- F309 STOOD: MF 0.0007.

## FOUND, in film, at rest

1. THE SUM IS TRIED AND STANDS. On three settings it had not
   seen, drawn on Dec 12, with no number fitted and its
   forecasts pushed first, it gives the measure's four to
   0.0018 (C, paint), 0.0008 and 0.0003 (the grade's red). The
   plain sum misses those by 0.0038, 0.0099, 0.0136.
2. The gate does the work where the lightness moves: on X67 it
   takes the miss from 0.0077 (knee only) to 0.0003.
3. ONE small thing stays, the same way every time: on the cheek
   the drawn is REDDER than summed by 0.0004 to 0.0019 of red
   over green, most where the paint's green and blue are raised
   (KF 0.0018, C 0.0014). It is KF's 0.0023 and C's 0.0018 on
   part one. A light that the paint does not colour (the sheen)
   would lean this way; that is a guess, NOT read, not sized.
4. K (grade off) is off by 0.0204: as forecast, since that
   switch drops the roughness floor too. Even so the sum takes
   the plain miss from 0.0605 to 0.0204.
5. What the sum is good for: it forecasts the measure's four of
   a painted head, in film at rest, with NO start, to about
   0.002. Whether it is used so is the lead's to rule. I propose
   no setting and paint nothing toward one (B7809).

## What it leaves open

- Film at rest only. Rough: the floor is a fit there. Laughing:
  no still with a light at 0; the laugh boxes are laid by my
  look.
- The cheek's 0.002 of red over green (FOUND 3).
- A head by paint that darkens the jaw alone is not among the
  three; MF's jaw (seen) is the only such.
- The eye has not judged; the headset UNKNOWN.

It touches the lead's measure's sums: in the roll-up, and I go
on.

No bar MET. Nothing named, offered or laid.
