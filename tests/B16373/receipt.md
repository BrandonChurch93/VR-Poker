# B16373 — seat and pack lifetime

The first draw after a 90-second desktop hide used to start a speculative read immediately. It now starts the one-second observation instead. This is a branch-only change on ec1ae6db99ab41a1a05ff7e6ecb04c64c1e4c37b, not a release decision.

## What happened

- The original tests at 4a3d86b3896e421a336467731a03005d45a55273 (tree 7226118b6da071fccb49f37f5f9e1427d7cef56c) had 3 passes and 2 failures. [Original output](red.log.txt) retained at d6de7bf7256b86ec5011c9aafa4292852b7888b8.
- The visibility failure was real. One live draw, hide, no draws, then show gave cumulative line decoder calls [1, 1, 1] at return, +0.999 and +1 second. No game ticks were synthesized for the time away.
- The split test had already passed the missing-head and head-first assertions. I incorrectly expected A2.02 second. It does not exist in script/lines.json; an invented manifest row gets ordinary rank 5, not rank 1. The fixture still lists A2.01, A2.02, D1.01 in that order. The corrected check requires D1.01 second and A2.02 still waiting, then loaded only after ordinary capacity returns. No production queue edits.
- [Candidate output](candidate.log.txt), f8d8d9544ea393142b6469bc4e905bd04150615c (tree efe5723332b7e083557dd33d34c2c328cb6fbfb9): 6/6. The same 90-second gap gave [0, 0, 1]. Additional hidden draws neither started work nor armed the wait.

## Scope and limits

The existing watchSeatVisibility → soundVisibility path now synchronously ends the observation on hide. Only the last opportunistic draw call checks the seat's hidden flag. There is no new listener, timer, queue, cancellation, player change or alteration to talk, start policy, game timing or the 384 cap. This uses the seat signal (including graphics loss), not document.hidden on an immersive seat. It restarts a full wait, not a credit for earlier visible fractions. A long visible gap without a hide signal still uses the loader clock.

- A decode already dispatched **can finish while hidden**. Visibility does not invalidate the loader. src/sound/loader.ts:505–535 checks letGo after decode, not visibility, before caching. The completion itself neither starts a source nor schedules another prefix slice (1154–1162). This is a code finding; the held-decoder case crossed hide/show and released after a new Sit, not inside the hide.
- Stand cleared the old player's waiting cue; it did not revoke the cache. A held A2.01 joined an actual waiting player row, crossed hide/show, stand and a new Sit with a new log, then finished once. Zero stale starts; a newly emitted cue started exactly once at offset zero. No assertion about intentionally resuming the same log.
- resetPackCaches advanced the generation with a waiting cue and a decode in flight. The late old decoder did not populate a loaded line. Explicit old want, demand, draws and drain made no packed read in the new generation; the new page read once and loaded its own head. No duplicate fetch URL within a fixture generation or extra URLs beyond preparation and warm-up.
- With four ordinary effects jobs waiting on one response, a complete tail never passed an incomplete eligible head. One new draw after completion took the head, then the next free draw took D1.01. This does not guarantee atomic readiness for choices in the rest of a pack.
- The cap fixture alone assigned 400 synthetic IDs the A2 lookup rank using a scoped spy to exceed shipped cardinality. Real queue, 402 jobs total: 200 by first stand, 384 by second, still 384 after the third Sit, all 402 only after ordinary capacity returned. Peak concurrent fixture voice decodes one. This is not a general bound on independent direct demand.

## Three starts, December 21, 2026

Times MST; raw logs UTC. Same installed dependencies, sparse checkout with audio/FORMAT.json and lock, approved files excluded. [Setup](setup.log.txt) checked existing copies under out only, manifest blob 2711c8ef8df9cac46f3d4573daa3ab9b33e768d0, all 15 matched.

| Start | Estimate / cutoff | Time | Free bytes before | Result |
|---|---|---|---:|---|
| Setup | 30 / 60 s | 05:41:25–27 | 17,658,593,280 | exit 0 |
| Pre-fix | 60 / 120 s | 05:42:10–15 | 17,580,371,968 | exit 1 |
| Candidate | 60 / 120 s | 05:42:38–43 | 17,580,171,264 | exit 0 |

Only command tested: `node_modules/.bin/vitest run tests/B16373/lifetime.test.ts --reporter=verbose`. Real production sound page, player, loader, checked pack reader and watcher with simulated EventTargets, clock, fetch responses and FakeAudio. No native browser, headset, full game, stock suite, build, typecheck, prior trial, rendering, fees or deployment. All starts used.
