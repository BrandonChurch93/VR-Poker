# B16922 — reserve the first face step for imminent speech

Base 36d0cbae. This is a veto on new private reaction starts only. It
does not authorize a file, change facial behavior, change the log, reserve
the talk floor or assign a tick. The production acceptance list stays empty.

## Boundary

At draw T, a specific first spoken line of the same speaker, already
pending and due on D, vetoes when D+1 <= T+ceil(tickHz/faces.stepHz).
The engine publishes starts one tick after their simulation tick. This
protects the first face step (four ticks here), not a complete utterance.
An overdue pending line can still be waiting for the floor. An uncut
dated talk.coming line uses the same boundary and must not be stale.

The projection reads the same queue as linesSetOff and uses its actual
entry's dueOf. It excludes held plays, acts, later speakers, non-lines,
timers and undecided triggers. It never evaluates a condition or makes a
choice. A due line may ultimately be dropped: conservatively missing that
one private start is preferable to predicting that it will be dropped.
No retry. A reservation alone never interrupts a started reaction. The
normal interruption and one-shot handoff rules remain in force.

## Capture

Pass recordSpeechReservations: true to makeWorldTake for private evidence.
speechReservations records [first local state, last local state, rows] runs,
inclusive with absolute due ticks. Empty runs establish coverage too. The
stock take has no extra property. The mixer's private walker uses the same
veto; recorded evidence can only subtract a start. Invalid ranges, gaps
or malformed entries invalidate the private plan, not ordinary speech.

recordedVetoes reports legacy: true for historical takes without this field.
Only then, actual same-speaker starts published in the initial interval
can also veto. This conservative fallback cannot recover a dropped queue
entry or distinguish a truly unannounced line. It is not parity evidence.
Nothing here predicts unannounced future interruptions in live play.

## Checks

- Stock live autoplay night.first, seed 1987 through 17235: at 17232
  F1.11 was eligible, coming empty, B1.09 already set off and due 17234.
  No readiness query or offer. Detached control without the queue offered
  F1.11. B1.09 published at 17235 as before.
- Seed 3 night.later, 1330 ticks: opt-in take minus the single evidence
  field serialized identically to the stock take. B1.11, Sal, due 1324
  was present over local states 1313–1324 and gone at 1325.
- Separate test-only, digest-pinned B16881 stage in out/work, real F1.43
  and B1.11. At onset 1313, compare a reader using the captured queue
  with the stock shipped offline mixer. Controlled evidence variants:
  Donnie due 1316 vetoes (both dry output channels byte-identical to
  no private grant); 1317 permits. Sal due 1314 or the actual 1324 permits
  Donnie. B1.11 playback row unchanged. No invented voice or samples.
- Existing B16864 compatibility tests run without modification. No decoder,
  audio or headset claim for the F1.11 metadata regression.

    B16922_ROOT=out/work/B16881 node_modules/.bin/vitest run tests/B16922 tests/B16864/compat.test.ts
    node_modules/.bin/tsc --ignoreConfig --noEmit --skipLibCheck --module ESNext --target ES2022 --moduleResolution Bundler --strict --resolveJsonModule --types node,vite/client src/scenes/sal/puppet/system.ts tests/B16922/*.ts

Without the private stage variable only the staged mixer test skips.
