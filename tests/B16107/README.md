# B16107 — the active bottle owns the pour loop

Base W: 6a079079debe33207f3134b72289507f734b856f, tree 2d4bb3e34c6bce698a0431d9cd415c7077f5a8b3.
The only product change is src/sound/things.ts. Before and after use the same new test, SHA-256
4f589ce504b2f9edcc4c7cc14fcd419538bd9ba1efbe72e495b3ecf16887b481.

## Result

On W the player panner stayed at x = −0.22 m instead of moving to +0.22 m when the other bottle began flowing. Both handoff directions lacked a set row. In the overlap case the remaining bottle did not take over. In the delayed short case the first bottle stopped the second at tick 21 and suppressed its tick 22 end. See before.log (5 failed, 3 passed).

After the change the owner keeps the one key while still flowing. On a change of owner, resound sets the new moving source and its position without starting a second voice or drawing another level. The same panner follows the new bottle on the next frame with no extra event. Only the owner's short cue can replace its end. A distinct previous short remains audible as an activity at its own glass. Existing play/end writer positions remain 444 and 455. No new sound-log search or timer.

See after.log: 8/8 new and 15/15 existing cases passed. The controls include the ordinary single-bottle hold, miss, glug, sip and short cases. Test inputs are table holds and imposed poses. Production stepLiquids, stepPours, stepPour and stepActivities produce the observations. Live player sync uses the repository's FakeAudio and text-only fake site. This does not measure physical controllers, a browser, audible output or a mix. No typecheck, render or full suite requested or run.

## Starts and receipts

No earlier two-vessel loop attribution attempt found in the inspected path history, journal, tests or related branch records. Prior episode work (B14834/36/37 and B15674) concerned a different question. No retries. W sparse setup took 2.206 s (45 s estimate / 90 s cap), 15,732,797,440 bytes free. The external reference copy passed its manifest check. The stock Vite setup verified the copy on both starts. Existing dependencies, unchanged lockfile. Including setup, three supervised starts.

Both commands ran from the sparse W worktree with VRPOKER_REFERENCE_COPY pointing to the external out/ copy. GNU timeout supervised each process group with a KILL cap. Raw logs include free bytes, product/test hashes, Vitest output and wall times. HEAD in both logs is W because the product change was still unstaged.

1. Before, 20 s estimate / 40 s cap, 4.910 s wall, exit 1, 15,648,980,992 bytes free:
   `node_modules/.bin/vitest run --project unit --maxWorkers=1 tests/sound.pour-space-b16107.test.ts`
2. After, 45 s estimate / 90 s cap, 17.935 s wall, exit 0, 15,648,964,608 bytes free:
   `node_modules/.bin/vitest run --project unit --maxWorkers=1 tests/sound.pour-space-b16107.test.ts tests/sound.pour.test.ts tests/sound.pourmiss.test.ts tests/table.pour.test.ts`
