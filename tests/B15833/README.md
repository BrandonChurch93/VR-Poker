# B15833 · Offline cassette handoff

Measured on 44b7d5ada6c7a685ef292a861ae37e0e773ae14e, parent 7efaebf1373340255014d140fe6ee6024e8f548a. Clean sparse worktree with Node 20.20.2; only product dependency imported by the mixer is tools/lib/levels.mjs (cb632083155b02e9274a9bd605cb685ffb16b2e8). No application, Vite, sample files or browser required.

One start: `node --test tests/B15833/transition.test.mjs` under a 20 s target / 40 s hard cap (38 s plus 2 s termination grace); disk and available RAM both above 5 GiB. Exit 0, four passed, none skipped, 3.208 s real. [First-run log](first.log) SHA-256 d78f49a8e3d04ad95eb7d5d273f660e89227b777a7bdcf35edb1bdca18e3fc09. No existing suite repeated.

- tools/lib/mixer.mjs blob 2d4792850053d9ebf365bc9a48747d95a96e78a6
- tests/B15833/transition.test.mjs blob 7289348f4c3de1fa93ac41dfc4e19104148ca728

The direct mixer probes use numeric inputs, not recordings. The seed-1987 timing example is translated by −4960 ticks, not replayed. At 48 kHz, Play lands at sample 20000 in the test, with static at 17/18 of plateau. Its remaining 2400-frame fall ends at 22400. Both cassette attacks begin from their original offsets there; on the dry inputs the last positive static sample is 22399, sample 22400 is zero and the first positive cassette sample is 22401. The test also checks filtered output with the speaker bands. The single program gain is divided out for direct comparisons.

Other checks cover a partial rise, an open gap, an earlier scheduled zero, both same-tick orders of Play and the static stop, future cancellation, replacement, replay, unchanged end ticks, offsets and unrelated rows. No game rows were moved. These results do not measure interactive scheduling, room tails, HRTF, listening quality, clicks on real recordings or a full mixed film. The test does not establish that a normalized final program has identical loudness after changing its inputs.
