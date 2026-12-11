# B6315 (2): the one read, print only. Words, bars and forecast before the tool and before the run (9:33 AM Mountain Time, Dec 11)

Root 766 MB (floor 500 for the run; stop 350); shared memory 2593 MB.

## Read by file first (prints f1.out to f6.out beside this file; no run of the game)

- The take's road is proof.mjs's own (lines 148 to 153): makeTake({ preset, line }), loadTake, frame(n). At the tip
  (api.ts blob 46b5cf55) frame(n) DRAWS the frame on the page's canvas and gives back { index, tick }; the head's
  weights are set by that drawing. So the read draws inside the page; I read no picture out of it and write none.
- state() after frame(n) is the take's world at that tick (worldAt): the men's action, actionSince, lineId.
- night.first is a preset of the game at the tip (presets.ts line 70: 20 s, so 1,200 ticks, 601 frames).
- FOUND by file, and it changes the way: the scratch clone's sparse checkout leaves out public/audio/mp3 and
  public/audio/opus, and of the tip's 1,270 voice json blobs it holds 144; F1.03.json is not among them. So the
  tip's page in the scratch clone cannot hand Sal F1.03's own sound. The tip's blob for F1.03.json is a57cbff9 (mp3
  and opus the same); the root clone has that same blob on disk (9,388 B, a57cbff9 by git hash-object).
- F1.03's own sound by that file: 8.89 s, 10 bursts; tick 248 (4.13 s) lies in the burst 3.95 to 5.42 s, level30
  there -14.6 dB; tick 124 (2.07 s) at the start of the burst 2.06 to 3.46 s; tick 60 (1.0 s) in the first burst.

## The way (takeread_b6315.mjs, chain_b6315.sh; pushed before the run)

- ONE process, in the scratch clone on the tip (chain_b6232.sh tip before, back after), every write under /dev/shm.
- The page: tier rough, seed 1987, 1080 x 1080, the address's preset night.first. No world's tick set, no man's
  action set, no look set, no camera set, no weight held, no paint: nothing of the drawer's own hand.
- Sound: each ask for a voice json is answered with the root clone's file of that name ONLY where its git blob
  name is the tip's own for that path (so the bytes are the tip's); else the ask goes on to the page's own server.
  Every ask is printed with which of the two it got. No constant sound.
- Head: the scratch make 11352250 by route, as in every draw of today, so the shapes' names are the same as at
  8:43 AM and sal_laughLowerRow is a name the page could write. No head is made. My choice, cheapest to undo; the
  tip's own rough head b59581fc is not read in this run.
- Then makeTake({ preset: night.first, line: F1.03 }), loadTake, frame(124). Printed: the preset the page and the
  take give; the take's sha256, ticks, frames, startTick, line; the page's notes; frame's index and tick; Sal's
  action, actionSince, actionUntil, lineId, lineSince, lineUntil; the talk's speaking rows; the head's weights not
  0. Also, from the take's own text and with no further drawing: Sal's action, actionSince and lineId at every
  frame's tick from 0 to 300, so the laugh's first and last tick are read.
- No still, no make, no bar of any row, no row's file.

## Bars of this read (its own)

- (T1) the preset given is night.first by the page's info and by the take; the page says nothing of a preset not usable.
- (T2) frame 124 asked, index 124 and tick 248 given.
- (T3) F1.03's sound asked for and answered with the tip's bytes (blob a57cbff9).
- (T4) root 500 MB or more before; the clone unchanged after; no png written.

## Forecast (NOT SURE unless said; I missed 11 numbers at the last draw)

- (T1) MET, 8 in 10. (T2) MET, sure by file. (T3) MET, 7 in 10 (the page may ask by a path I have not read).
  (T4) MET.
- The take: ticks 1,200, frames 601, line F1.03. Its sha256 is NOT 67d4f57e (the record's take was made on another
  tree): 9 in 10. startTick 0, so the world's tick at frame 124 is 248: 7 in 10.
- Sal at frame 124: lineId F1.03, action laugh: 7 in 10. actionSince: the start tick + 0 to 30, so tick 248 of the
  take is tick 218 to 248 of the laugh. actionUntil: start + 500 to 560 (the sound is 8.89 s, 533 ticks).
- The head's weights at frame 124: 20 to 27 not 0. sal_laughLowerRow 0 (not in the list): 9.5 in 10.
  sal_laughUpperLip 0.6 to 1.0. sal_cigarClench 1. jawOpen 0.15 to 0.35. mouthSmileLeft and Right 0.6 to 0.8.
  mouthUpperUpLeft and Right 0.3 to 0.6 (the record's pose has 0.12; the page at 8:43 AM gave 0.5).
  mouthLowerDownLeft and Right 0.08 to 0.30. mouthFrown 0.3 to 0.45, mouthShrugLower 0.5 to 0.65, cheekSquint 0.5
  to 0.65.
- Against the record's pose (jawOpen 0.3, mouthUpperUp 0.12, mouthLowerDown 0.08, no sal_laughUpperLip): I forecast
  that today's page does NOT give the record's weights: jawOpen within 0.05 of 0.3 is 4 in 10; mouthUpperUp
  within 0.05 of 0.12 is 2 in 10.
- Time: 15 to 40 s.
- What I do not forecast, and mail at once on: (T1) to (T4) red; Sal not laughing at frame 124 and no lineId
  F1.03 anywhere in ticks 0 to 300; sal_laughLowerRow not 0.

## Held

One process. The make stays scratch. No still, no make, no bar moved, no row's file; nothing placed, named, carried,
offered, laid or mended; no line of src changed; no word to a reader, the faces' owner or another builder.
