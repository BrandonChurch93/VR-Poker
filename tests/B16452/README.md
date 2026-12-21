# B16452 · a retry seen waiting during a pour

Base 73c70c6ebcc2dae692231c3ae5e8ab1a2860ba16, tree
c177262e2a70b61dc7cad5ee591c83c9630f6e3e. The only production edit is in
src/sound/player.ts. This is the intervening-draw case: the player actually
sees the loader waiting after pageshow, then sees the decoded file while
the writer still holds the key for 15 ticks. No new direct-load experiment.

The player marks its own copy of the waiting retry, not the log. An owner
SET spreads that mark onto the updated row. When loaded, the row goes back
through the same live-action gate as other recovered pours. Dry time does
not start a new voice. A new play, stop or cleared visit cannot inherit the
mark. Already sounding voices and the original hold/fade remain untouched.

## Measured

Production liquid and pour steps, sound writer, player and loader. Imposed
grips and simulated transport, page events and FakeAudio. No browser or
listening claim. A set-down calls releaseTo; the released bottle is in air
on its way to the felt, not yet at rest. A sip uses the actual mouth location.

- Red: node_modules/.bin/vitest run tests/B16452/hold.test.ts --reporter=verbose.
  Six scenarios wrongly started once: dry pause, set-down, sip, hidden then
  awake, SET before dry draw, and dry until stop. The live control passed.
  The seventh red was an incorrect phase expectation in the new ordinary
  control: stock play within the first-frame grace passes zero late ticks to
  begin. Corrected the control to require exactly 1 s, not 1 + 1/60 s.
  No stock tests changed. The initial log remains in log/red.log.
- Green: 152/152 in 13 files, including 8 new cases and the existing B16448
  suite. Exact command in log/unit.log. Stock npm run typecheck exit 0.
- All six dry cases now had zero first starts. After renewed flow the draw
  at 663 started once at 1.033333 s (play 660). After SET 661 the dry draw
  at 663 stayed silent and the active draw at 664 started once at 1.05 s,
  on the beer at [0.22,1.15,0.35]. A continuously flowing retry at 662
  started at 1.016667 s. Ordinary buffered playback at 662 started at 1 s.
  The panner followed further movement, the voice survived the hold, then
  the writer stopped it with the 50 ms fade. No extra demand, want, fetch
  or decode after completion. A dry run through stop never started.

## Scope

Setup verified 2124 existing TS tests, tracked face G5.15.json, audio
fixtures, detached manifest and 15 copies. Matching lockfile, no install.
Free gates 7516192768 bytes single, 9663676416 concurrent. Logs retain
times and counts, local checkout path masked. No render, deployment, paid
usage (0/0), or fourth run.
