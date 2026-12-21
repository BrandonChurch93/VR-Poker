# B15714 — desktop seat sound recovery

Vitest 4.1.12 reported five passing checks on the combined sound and seat-watcher code. The isolated sound commit alone does not contain the trusted-press binding.

## Inputs and method

- AY base: `c3ed0c5b0e539faa63c50837d9c5687d6b2f0c4a`.
- First test revision: `5978cc6f455dc9d5d3b743e32a467f7cd554ca59`. The only fixture change, `87df4ae308f68d9cc9e0e45b7432706c5e0c5626`, moved the native fake resume binding ahead of the spy. No assertions changed.
- Final test copy: `71aa013e322f833110deefc89d99746b6f5e9498` with only `src/ui/page/seat-visibility.ts` taken from `60e5cb6ef5157f06ad9b74ff0a9b505cdbdfe399` (verified Git blob `444f044286fdb564be78bd0e5c748d470c2619e8`). The test does not import the main page.
- Command for each start: `timeout -s KILL 60s node_modules/.bin/vitest run --project unit tests/B15714/seat-retry.test.ts`. Only this test file was selected.

## Three starts

1. Collection stopped on a missing tracked audio format JSON in the sparse checkout. No tests ran. The absent JSON dependencies were restored from the pinned objects before the next start.
2. On the first test revision, four failed and one passed. Both denied-start timings (before and after attaching the watcher) produced one resume call, zero positive master ramps, gain zero and a suspended clock after a modeled trusted press. The external suspension check passed. Both delayed controls stopped on a fixture double count: the deferred fake called the spy a second time. Those two failures do not establish prior product behavior.
3. On the combined copy, Vitest reported one passing file, five passing tests, 167 ms of checks and 2.89 s total Vitest duration. The saved file result also recorded `failed: false` (166.889381 ms). The enclosing command reported a nonzero status with no failure diagnostic; the cause was not established. This is a passing assertion summary, not a clean process-exit claim. No fourth start.

## Scope

Both refusal timings now met the same checks: an untrusted event did not retry, a modeled trusted press made the second call synchronously, and repeated presses did not add calls. The original player reached the output with a running clock and one positive ramp to the configured master level. The remaining checks covered external suspension, a delayed success after leaving, and a delayed success while hidden followed by a visible return.

The seat watcher, sound system and player are real code; the event trust flag, clock, decoded content and audio graph are test doubles. This is not evidence of browser permission behavior, physical audibility, headset operation, WebGL recovery, overlapping reseats, or a native request that never settles. If a previous visit's delayed pause requires an automatic wake in a new visible seat and that wake is refused, a later visibility event may be needed to notify the watcher.
