# B16336 — Sal takes the staked ring

Base lead/join-b16334 at 1330216283c50b7c6efd57b80ef3bdbb9f83e79b, tree 640e13cbab3838948b95487c05840b09d01fc572. B9509's visual test fixes the timing, not the position of the sound. No evidence found of a closed position repair. The older 13170 result in kit/PROGRESS.md:5893 is not the tick used here.

## Observation

The shipped manifest, live seed 7, shortBrokeConfig, LOSE_H1, autoplay with a scripted stake: loss 13698, action 13744, touch 13753, first movement and one keys.handle at 13754, stopped 13762. Neither run logged sound with a renderer registered. Each tier then independently drew the two adjacent saved engine states with its own built Sal and registered hand giver.

| Both rough and film | Touch | Grab |
|---|---:|---:|
| Grip center to drawn ring (mm), 30 mm limit | 20.386 | 17.671 |
| Drawn motion from stake (mm) | 0 | 7.194 |
| Raw world vs drawn (mm) | 0 | 13.850 |
| Stock cue error (mm) | No cue | 437.672 |
| Corrected cue error (mm) | No cue | 0 |

Only the existing mark's at changed, from [0, 0.74, −0.40] to [−0.104040278, 0.745744775, 0.0250875] metres. Same seat:Sal, gain 0.379704, take 1, speed 1. Use the same path landing, keysStepsOf and placeOnMove as the drawing including the grip offset. Never reschedule the mark. The player only follows hand: and thing: for generic effects; the mixer uses row.at for this static sound. This is a log/geometry check, not a listening test or tracking throughout the file.

A required nod at 13748 cuts the action before contact: unstamped motion 13750, no cue. Six damaged copies of the payable mark (cut, older action, alone, missing seat, unowned, nonfinite origin) keep stock seat placement. SHA-256 of serialized final world with just that cue's at nulled matched across builds: 1ef34c74d058d35462add547cfb548a9dd7290770f741f477815638988478fd9, cut d24a230300758b41c808942eaa3aad86502ed0b42e7fdee8a588a99627d4a263. No other gameplay, authored sound, asset or stock test changes.

## Execution

Dec 21 UTC; 15 ignored copies checked against manifest blob 2711c8ef8df9cac46f3d4573daa3ab9b33e768d0. Three serial starts, hard group limits include 3 s kill grace; disk samples, hashes and unmodified outputs alongside.

1. Prep 60/120 s, 1.714 s exit 0: fetch pin, sparse branch, verify inputs.
2. Stock 150/300 s, 33.346 s exit 1: vitest run tests/B16336/contact.test.ts --maxWorkers=1 --no-file-parallelism --reporter=verbose. Seven controls passed, placement alone failed on both tiers.
3. Candidate 100/200 s, 42.392 s exit 0: identical test file and command 8/8 (32.961 s), npm run typecheck clean (9.323 s).
