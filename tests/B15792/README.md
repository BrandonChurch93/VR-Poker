# B15792 | A siren written while return is pending

RED, 10/16 passed on BJ. When the visible game had advanced one second before the fresh gesture, the audio clock resumed but the player rejected the one scheduled siren as a late transient. Its later pan updates had no source to move. No runtime change in this evidence.

## Scope and provenance

Seed 1987. [Fixture](pass.ts) supplies a calm acceptance through streetDoor on the first scheduled hand (6), placed at fixture tick 1000. The production street writer creates the keyed play and all six-tick position updates. This is not a simulated full poker night. The initial Sit succeeds. On delayed arms a hide suspends the clock, then show leaves resume pending before the play is written. A modeled trusted press releases it. The production watcher, loader and player run against FakeAudio. Shipped files are identified by digest, durations modeled from selected manifest rows. MP3 selection rejects the Opus probe. This checks scheduling, identity and control values, not native decoding, actual browser policy, speech, audible output, headset or PCM.

No prior matching start found in local history. B15737 concerns quiet timing; B15750 and B15753 had a siren already running. B15786 had the bed and voice before hiding. B15762 covered loose taps. None of those tests ran.

## Observed results

Both paths returned the same outcomes. Elapsed ticks exclude the one tick between writing and normal first read. The keyed street path updates every six ticks at 60 Hz.

| Elapsed ticks | Expected | Both routes |
|---:|---|---|
| 0 | Offset 0, take 0 | Passed, gain 0.03935500754557775, X −7.3 → −7.16833 |
| 15 | Existing 250 ms grace, offset 0 | Passed |
| 16 | Seek 0.266667 s | Failed: no start |
| 60 | Seek 1 s | Failed: no start |
| 719 | Seek 11.983333 s | Failed: no start |
| 720, 721 | No start at or after the 12 s file end | Passed for absence; classified as too late, not an observed file-length check |
| 60, unrelated | Drop ordinary passing car and watch tap | Passed |

At +60 the player's late log says “came too late”, intoSeconds 1, fileSeconds null. X should have moved from −5.98333 to −5.85167. No gain or pan was measured for a missing source. The +719 arm checks file timing only: the catalogued audible interval ends before that. No extra starts or room/master faults.

[First receipt](first.json), SHA-256 515a2ea38fb4dda8e5242163dbf0fd9ab82c735024c2a8a4b77110b93c9a1548. Run head a34a6113cf14dcdad7aa33d5dd6898e514d09ea8, sole parent 4a10bf02ab98a2ebabcd87501f71d7cbc8ed8487. [Runner](run.mjs) SHA-256 6f5a003213751373687e233b41080a3e2e5cf0dd76f12942d1f4a2911de62e4d; fixture 2fd036a97be23649198addf7a0800eb8c85742f62dafb84b198559b92aebd445.

One worker, 30 s estimate / 60 s hard cap. No installs. Preflight 18,120,155,136 free bytes, minimum per arm 18,120,101,888. Command: `time timeout -k 1 60 node tests/B15792/run.mjs /tmp/B15792-first.json`. Exit 1, real/user/sys 1.605/1.323/0.324 s. No warnings.
