# Sal on D2.10 as the night plays it (the lead's B4323 (1) and B4667 (5), a print, no change)

Written Tue Dec  8 22:54:49 MST 2026. No file of the game or of a test is changed; nothing of Sal's scene is written. The probe
(probe.test.ts.txt) is not committed as code.

HOW READ (MEASURED 10:47 PM MT Dec 8, 2026, 1 passed): Node, rough, the list read (readTheList), tree cf314303,
the night night.first at seed 3 as it plays (capture, autoplay). The row was found by a scan of four seeds to
tick 120,000 (1987, 2, 3, 5): Sal says D2.10 at seed 3 from tick 57,254 until 57,466. Sal joined from disk
(joinFromDisk "rough") and seated, drawn on every tick from 12 before the row to 24 after its end. Read per tick:
the game's action, the pose drawn (clip and step), how far the head bone and the chest bone went since the tick
before (mm), and the face's shapes drawAt returns. All 249 ticks: sal.D2.10.seed3.tsv; the 63 ticks on which
something went: steps.txt.

The row (src/scenes/men/laughbeats.json): beats at +18, +51, +58, +70, +105 ticks; end +212. Two gaps over 24
ticks: +18 to +51 (33 ticks) and +70 to +105 (35 ticks).

MEASURED:
- The game's laugh runs from +14 to +110 (96 ticks) and draws steps 0 to 23 of sal.act.D2.10.1, one step of the
  clip a puppet step (4 ticks); idle-at-the-table.1 step 0 before and after.
- Inside the gap +18 to +51 the body goes on, head / chest mm a step: +22 13.90/4.61, +26 21.18/7.68,
  +30 12.05/4.09, +34 14.97/5.12, +38 1.44/0.55, +42 9.64/3.29, +46 5.41/1.83, +50 16.61/6.40.
- Inside the gap +70 to +105: the row's largest step is 4 ticks after the beat at +70 (+74: head 62.39, chest
  21.83), then +78 31.54/7.06; from +82 to +102 the chest goes 0.83 to 1.12 mm a step while the head goes 14.48,
  5.61, 0.99, 12.75, 2.14, 2.58; +106 33.79/2.57.
- After the laugh's last step the head still goes 18.65 mm (+110), 6.43 (+114), 2.08 (+118), 27.04 (+122).
- The face: jawOpen 0.396, 0.229, 0.231, 0.377, 0.350 on the five beats; between them 0.129 to 0.224, never 0
  from +14 to +106; cheekSquint 1.000 from +18 to +106; the smile 0.36 to 0.64; sal_laughUpperLip 0.000.
- Face against body: of the 42 ticks on which jawOpen changes by more than 0.001, 41 are ticks +0 mod 4 from the
  row's first tick; all 25 changes of the pose and all 62 ticks on which the head goes are +2 mod 4. The row
  begins on tick 57,254, which is 2 mod 4: the body steps on the world's ticks 0 mod 4, the face 2 ticks from them.

UNKNOWN: what the film tier draws (rough read only); whether the face's step two ticks off the body's is meant
(the faces' and Sal's second's to say); the same read on D2.38 and D2.78 (not run).
