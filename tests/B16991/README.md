# B16991 — private two-gesture runtime

Engineering comparison only, not listening, perceptual approval or clearance
to ship. Base fec3d08d. This commit has no media. It does not change the
empty production acceptance register. Pair with the two-row B16992 assets,
or remove the asset delta to restore stock behavior. Reverting this commit
removes the private path and its tests.

Only the original B16980 Sal F1.10 and Donnie F1.43 list + receipt pairs
qualify. Their raw cut WAV identities are the two complete stems. Generated
codec, generated timing and baked face digests are separate; a raw source
JSON digest is not a generated timing digest. The default face files stay
silent and still own the act. No F1.41, .09, .07, .37, .38 or other row
is admitted, including when other files are present.

The face store binds the list and both baked aliases, never decode success.
The private visual requires an observed onset on that world; missing onset
does not grant a late mouth. A table reservation at that tick suppresses
the pulse even if the queue clears. Scheduled voice duration is a
conservative upper bound (a cut can hold the gate until original EOF).
Decoder availability, residency, worker timing and player state are not
visual inputs. A missing or corrupt codec or timing can therefore silence
the sound without altering the visually installed pair.

On a live post-sync idle draw after the ordinary queue drains the loader
checks its two resident files, two alternate encodings and four timing
sidecars through normal site I/O. No new demand at onset, retry loop,
voice-queue edit or gesture random stream. Burst guards end at 25,440
and 20,640 frames at 48 kHz. Existing player busy/clock/attachment checks
and up-to-5ms interruption fade still apply. This may miss a cue on a slow
or memory-limited page. It never starts the missed cue late.

## Verification

On the combined branch run the following with the usual detached reference
copy. The tests also accept B16991_ROOT pointing at an unpacked B16980-pack
directory with delta.json and only the two cues' public files. That variable
is test input only, not an activation switch. With neither installed files
nor a fixture the asset-dependent cases are skipped.

```sh
node_modules/.bin/tsc --noEmit --pretty false
node_modules/.bin/vitest run --project unit tests/B16825 tests/B16830 tests/B16857 tests/B16922/reservation.test.ts tests/B16991
```

Baseline: 58 tests. Final run with the isolated fixture: TypeScript clean,
70 passed (58 controls plus 12 here). Both codec choices used actual
FFmpeg-decoded samples in FakeAudio and a two-item loader list. Assertions
cover zero-offset starts, lengths of 36,960 and 30,240 frames, interrupted
source stops, negative identity/asset controls, and silent behavior.
Seed 96 checks natural mouth opportunities without a player at 14,483
and 15,202; seed 2 checks the cross-seat veto at 17,759 and A6.45 starting
on schedule. Later seed 1 checks 160 A9.22 frames remaining at 61,627.
These are not measurements of browser output, full-site transfer, full-list
residency, device playback, or visual or listening quality. No render.
