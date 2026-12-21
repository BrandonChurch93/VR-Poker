# B16347 — red candidate, not a passing check

Branch agent/b16347-jacket is based directly on lead/join-b16344
bd0e3a57c570cd43c85cbe808516df32c30cc2d4 (tree 84cbde26628c55fae7a947b88d7895530619db32,
parent 1330216283c50b7c6efd57b80ef3bdbb9f83e79b). No stock writer or existing test changed.
Three starts used; no retry. Both probes were run as tests/B16347/palm.test.ts.
The two byte-identical-to-run copies below are intentionally outside test discovery.

## What failed

The probe expected a palm on every unmodified fixture. Sal at 176 started his top-up
over an unfinished action. The candidate intentionally rejects such starts at
src/sound/jacket.ts:37. It returns null, meaning retain the ordinary seat, NOT emit a
null position. The test's own fallback predicate at palm.probe.ts:207 only anticipated
the imposed Sal side aims. See lines 89, 209, 221–224 and 16347-final.log:145–250:
direct null vs seat, public seat vs null, missing cue error, null vs row.at, and
287.255288 mm vs the 5 mm limit. No expectation was corrected after the run.

- Fixture: palm.probe.ts:43–84,230, seed 17, engine capture mode, game step replaced
  by one man_tops_up at 134, two previous stacks, no roll. No full gameplay prefix.
  The men, table, stamp writer, sound and lists are real. State details in
  16347-final.log:24–25: first stamp 135, top up variant 0 since 136 until 296,
  args [], mvKnown 136, mvCut null on the recorded first stack, 20/20 indices,
  table look since 136, zero carried items, **actor cut true**. The two cut flags
  answer different questions: starting over another action vs interruption of the
  marked move itself (puppet/system.ts:700–715,745–748; table/handsteps.ts:1007–1014).
  Prior action name, variant, since and line (cutOf/before) were not serialized;
  there is no saved pre-action world. They cannot be recovered from the state hash.
- Draw, not policy: 16347-final.log:58–65,105–112. Both rigs really show the
  top-up clip's step 10, chain length zero, 20 hidden stacks. The right palm
  midpoint is [-0.106999914,0.979198225,-0.517689542] metres, within 0.024829 mm
  of the independently transformed jacket-grab pose; it is not held at the felt or
  another prior pose. This is bone placement, not proof of cloth mesh contact.
  Direct vs sequential difference zero. The guard leaves [0,0.74,-0.4] on the row,
  live panner and offline source (line 137). Loosening the guard was not tested.

## Other observations, not a green suite

The unmodified Donnie 41/157, Vince 46/162 and Sal 60 cues are within 0.025 mm of
the palm on both tiers. All 12 direct vs forward comparisons report 0 mm. Both
Donnie and Vince stay within 0.006 mm including imposed looks. Both Sal side aims
at 60 miss in the calibration by 11.166 / 11.137 mm, reproduced on each rig. The
candidate requires Sal's actual authored table look rather than a fitted yaw limit;
both imposed targets retain seat on both rigs, including the cut case at 176.
Tests read the bare GLBs and reach easing separately; production uses only local
offsets, pure pose readers and the existing mark. The gate is specific to shipped
timing, complete fresh stamps, uncut starts and supported poses, not every top-up.

Each of the six nonPosition SHA-256 values matches across #2 and #3 (world JSON
with the sound slice represented by all event rows, only jacket at nulled).
No difference in these rows except at; not an independent trace of RNG calls.
For all six, FakeAudio through createPlayer and a 36-tick single-row fixed-listener
shipped dry mix agree with the logged place, not necessarily with the palm. Max
normalized stereo split error <8.70e-8. No headset, full night, stock regeneration
or live device claim. The probe's cueMm uses the unmodified row even on imposed
looks; cueError is the direct variant's error, null for a rejected anchor.

## Receipts

- 16347-prep.log: pin and setup 120/240 s, 2.106 s exit 0, 15 copied references
  verified, asset hashes. No approved file in this change.
- 16347-cal.log: #2 baseline 100/200 s, 20.360 s exit 1, typecheck 0.
  red.ts.txt SHA-256 a7720134141d8e1ea6acd26c51e20c1e3485cf8106b8284e9ee369a7906444a8.
- 16347-final.log: #3 120/240 s, 20.828 s exit 1 (one focused Vitest test,
  --maxWorkers=1 --no-file-parallelism, 12.399 s; npm run typecheck exit 0, 8.376 s).
  palm.probe.ts SHA-256 60d5806a9607ab316240edff9fd922a1c502b48dd0ded1285615bd30be4d2d31.
  Candidate hashes in lines 3–4; exact logs, timings and free-byte checks retained.
