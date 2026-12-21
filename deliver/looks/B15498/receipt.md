# B15498 · Draw choice on the lift tick

B15493 unit start 1 of 3 passed both cases. The stale Space gesture still struck and lifted, but only the fresh marked exchange counted. Space begun on the player's draw still kept all five on lift. Both traces observed a further 30 ticks without a second exchange or a refusal.

| Input | Right contact → lift | Only reader move | Only player exchange |
| --- | --- | --- | --- |
| Space before turn; mark card two and press D on lift | 1771 → 1773 | cards_past_line, cards [1], tick 1773 | one card at 1773 |
| Fresh Space after turn begins | 1773 → 1775 | knock, tick 1775 | zero cards at 1775 |

## Independent input and timing

[Frozen file](https://github.com/BrandonChurch93/VR-Poker/blob/c495de762fdb48f45dee100ea7e75cb3a0f6b0a6/tests/B15493/fresh-input.test.ts) was the sole addition to ef4a52abe056a6f9cf28ca7075f4608a816ebd39. Detached input c495de762fdb48f45dee100ea7e75cb3a0f6b0a6, tree 6adf56cef45dea2cde23c99d481644c4027f8e0d. Test blob 99cf6107ac4da26d2e8f465b5e30d1c3b69e3883, SHA-256 f3cf31feb23092fe0a1ec35b106c8073397a34b3bdf1ccf10661b3348859ba93.

- 2026-12-21 UTC, [first preflight](preflight.log), 04:26:39.955–04:26:40.331 by transcript creation and last write. Stopped with exit 1 before invoking Vitest. My version print requested super-three by package name instead of its installed alias three. The package lock had already matched all 123 entries. No install or dependency change. The separate gate correction was authorized before proceeding.
- [Corrected preflight and raw unit output](raw.log), job 87765. Repeated the checks at 04:27:00 UTC with only the lookup corrected. Clean, 15/15 external whole-copy reference hashes, 123 installed lock entries matched by version and integrity, 12,393,897,984 free bytes and no other active Node or TS jobs. One Vitest invocation at 04:27:01–06 UTC, wall 5.709 s against 30 s estimate / 60 s cap, runner 3.65 s, exit 0. Clean afterward.

Existing locked dependencies copied into a fresh separate worktree. GIT_NO_LAZY_FETCH=1, NO_COLOR=1, VRPOKER_REFERENCE_COPY set to the new external copy. Only unit command:

    timeout 60s node_modules/.bin/vitest run --project unit tests/B15493/fresh-input.test.ts --maxWorkers=1 --no-color --reporter=verbose

Transcript SHA-256: preflight.log (2,034 bytes) 2fad1e9be7aee79b08998825b83c6a03c663d01466d0c2ef3421de99ae98fd51; raw.log (2,771 bytes) 34e77c4786db3874f12ad10a77e6e4a8ebc784a8066edeca3d832731bf41282a. No B15483 run, other test, typecheck, product edit, browser or headset trial. These are live-mode desktop input simulations, not a full-night result.
