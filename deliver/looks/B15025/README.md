# B15025 · Donnie’s in-hand stare

STATED: kit/02-SUBJECT.md (How the men play; C11), kit/11-TALK.md (triggers and rule 12), script/moments.json C11.m03–04 and the unchanged C11.10, .13–15 rows distinguish a first ordinary reply from a ten-second look during a hand. The adapter opens the hand on ante_called, or hand_started for keys. Count from the later of that edge and stare.start; test stillIn on expiry, not before the men have anted. The result at pot.end closes this tell even though the wider showdown runs to pot.pushed. A fold by Donnie also closes it. Drop a tell that has not begun, not a reply in progress. Only a continuing look can re-arm in a new hand.

MEASURED: base 0400f69da12acf40f970f99134dcc52422129481. Before (test commit a556eb45d3434a62aba4d4bfe4cd2f9709d33285), 4 failures and 4 passes. After (709dc7a763cf26234843d57d33b30cad6f703ef6), 61 passes in seven files, including the eight unchanged checks and a queued-tell fold test. Clean commits; raw output in before.log and after.log.

Seed 42, createNight with the talk adapter, scripted look and delayed second ante. At 60 Hz the look from tick 121 passed the first push at 5968 and the second call at 6208. Before: no fresh check. After: one at 6808. In a separate night a look during payout at 5713 crossed push 5932 and call 6172. Before: none after push. After: one at 6772. These checks are notes, not speech: Donnie has anted but has no cards yet. Both ordinary replies kept their original deadlines. No B15009 probe replayed.

Bench only: the keys hand previously raised C11.14 at 817 instead of 937. The old engine also raised .14 and .15 after a pot ended one tick before expiry. The repaired cases cover these, interruption, bluff, fold, night end and a queued tell behind a long ordinary reply. UNKNOWN: whether the hand edge changes audible output in live play; these tests do not establish headset, sound or picture behavior.

Commands with the verified external VRPOKER_REFERENCE_COPY set:

```sh
node_modules/.bin/vitest run --project unit tests/B15025 --reporter=verbose --no-color
node_modules/.bin/vitest run --project unit tests/B15025 tests/B15015 tests/talk.next.test.ts tests/talk-rules.test.ts tests/talk.needs.test.ts tests/talk.kept-keys.test.ts tests/talk.outofturn.test.ts --maxWorkers=2 --reporter=verbose --no-color
node_modules/.bin/tsc --ignoreConfig --noEmit --strict --skipLibCheck --module ESNext --moduleResolution Bundler --target ES2022 --types node,vite/client --resolveJsonModule tests/B15025/hand-stare.test.ts src/talk/engine.ts
```

Scoped type check exited 0 with no output. The first invocation omitted --ignoreConfig and stopped at TS5112 before checking files (types.log).
