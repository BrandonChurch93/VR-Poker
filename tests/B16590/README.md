# Ball impacts: B16590

Base: 3b257458e3fafa1b0c8d85255aaf470ec4b51d70. Red commit: fa239426d6bf68a463aca1c77ab73bbb5906e4dc. The final check used that red commit plus the three shop changes. Dependencies were already installed. No recordings or renders were made.

| Start | Estimate / timeout | Growth allowance | Free before (bytes) | Result |
| --- | --- | --- | ---: | --- |
| 1 local git switch -c from the base | 30 / 60 s | 100 MiB | 18125074432 | 0.103 s, exit 0 |
| 2 red | 45 / 90 s | 150 MiB | 18125103104 | 13.72 s Vitest, 3 position failures, 3 passing controls, exit 1 |
| 3 final | 150 / 300 s | 500 MiB | 18125008896 | 39.32 s combined, Vitest 54/55, exit 1; npm run typecheck exit 1 |

The three physical position cases and three controls passed on the last run. For real wrist throws the shop received the original table hit. The forced head and invalid-point cases changed only the point read by the shop during a Sal throw. The press control asked for a scripted head hit one tick after a forced physical head hit. The test checks the JSON round-trip of the event and the live player's panner with a fake decoder, not a listening result or rendered audio.

The sole Vitest failure was the PLAYED.md comparison: the shop helper now mentions hit.body at src/shop/impact-at.ts:31. The typecheck ran on a sparse checkout; 91 missing-module diagnostics and 13 type diagnostics in existing tests, none in the changed files. See red.log and green.log for commands, raw output and exit codes. No subsequent runs.
