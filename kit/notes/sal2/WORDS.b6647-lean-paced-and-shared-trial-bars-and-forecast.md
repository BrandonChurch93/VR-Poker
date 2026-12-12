# B6647 / B6656: the keys' lean paced and shared, a trial on scratch: its bars in words and the forecast, before the build and before any run

Written 6:53 PM MT, Dec 11. Root 1730M free (df -BM --output=avail /) after 15 stale vite temp folders of my own ended runs were taken off /tmp
(it stood at 1,556 MB; the lead's floor: no run under 1,640 MB, stop at 1,600 MB; a draw stops at 900 s). Trial not offered, not joined, not laid.

## Where B6647 differs from paper 59 (58fe4769), one line each (B6656)

1. The head's 30 deg: no difference. Paper 59.3: the faces' cap is 30.0 deg (src/faces/live.ts MAX_DOWN_HEAD_PITCH_DEG; face.ts 257 to 262). I use 30.0.
2. "Pace alone leaves the head past its limit": no difference (paper 59.3, way W3).
3. The pale net: no difference in what it is (papers 58, 59.2: it goes with the spot; not mine; not mended).
4. A difference B6656 does not list: my 2.0 deg bound was for the HEAD's fall a whole step; B6647 and B6656 lay 2.0 deg a whole step on the TRUNK's
   lean. DEFAULT TAKEN: I build it as ruled, on the lean. RECKONED before the build: the part is 84 ticks (21 whole steps) and the lean's need is
   25.00 deg, so at 2.0 deg a step in and out the lean is 14.0 deg at the touch (+28) where 25.00 stands now, 20.0 deg at its most (+40, +44),
   14.0 deg at the let-go (+56). The place lies past his reach, so by sum the hold falls short of the keys at the touch.

## The trial: a scratch branch of my own from d13ae142, agent/sal2-lean-paced-shared-trial; two files of src/scenes/sal/built

- keys.ts (the pace, about 15 lines): the plan's lean is the least, over every tick of the part, of that tick's own lean (need times arm weight,
  as now) plus 0.5 deg for each tick between; 0 at the part's two ends. So it changes by no more than 2.0 deg in a whole step, in and out,
  whatever the need does, and a tick drawn alone equals the tick in a run.
- man.ts (the share, about 10 lines, before applyBody): in the keys' part alone, what the head's fall (the body's own down pitch as the face's
  cap reads it, plus the face's pitch) would pass 30.0 deg by is taken off the face's head pitch, so applyBody lays it back on the neck (0.4) and
  the head. The lift is held at faces.live.headMaxDegrees.up (20 deg, "the most the head turns from the trunk"), my reading of "the neck's own
  limits". The 9.0 deg cap is NOT built unless the read shows something left over.
- Nothing in src/faces, the men's files, the puppet, the table, serve.ts; KEYS_HOLD_OVER_M as it is.

## BARS IN WORDS (read by the unit read on nights 14 and 27, rough, every whole step of the part, ages 0 to +88)

a. The plan's lean changes by no more than 2.00 deg from one whole step to the next.
b. The head's fall is at or under 30.05 deg on every whole step.
c. The head's fall changes by no more than 2.0 deg from one whole step to the next.
d. The lift on the neck and head is under 20 deg on every step; left over 0.00 deg.
e. At the touch (+28) and the let-go (+56) the hold stands no further from the plan's place than on d13ae142 plus 5 mm.

## FORECAST (guesses; a guess struck by the print is said as a miss)

1. Bars a, b, c, d MET on both nights. The largest change of the head's fall in a step: under 0.5 deg (11.94 / 11.80 now). The largest lift: 8 to 13 deg.
2. Bar e NOT MET: at the touch the hold stands 60 to 150 mm from the plan's place (on d13ae142: UNKNOWN before the read, my guess under 40 mm);
   at the let-go 80 to 200 mm (d13ae142: my guess under 40 mm).
3. The hold's step at +4: 55 to 75 mm (74.5 / 82.4 now); at +8: 60 to 110 mm (57.5 / 47.7 now). At age 0: 32.3 / 32.8 as now (no plan yet).
4. The trunk under the neck pitches by no more than 3.0 deg on any whole step (12.22 / 12.27 now at +8).
5. The shoulders' turn a step (the chest, the bone the neck stands on, its whole turn): within 0.5 deg of d13ae142's at ages 0, +4, +8
   (2.14, 1.03, 2.95 deg on night 14).
6. On d13ae142 on the way home (ages +72 to +84, not read before): the plan's lean steps down by more than 5 deg on a whole step, and the head's fall with it.
7. The unit read: about 20 s a night a build; root's low 1,640 MB or more. Two rough pages (nights 14 and 27, the five steps -8 to +8): under
   60 s each. The pale top in the trial's last cell (+8): by eye from the cell and by the count of points over 200 in the brow band's place;
   my guess: it stands less (the head's fall 30.0, not 42.0), not gone.
