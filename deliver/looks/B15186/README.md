# B15186 · Off-table ten versus oversized ante

One isolated attempt, **fixture failure, no gameplay result**. Quarantine this branch; do not merge the test. No product edit or existing test change. Candidate 78b2c2318836505ce9ea617278c4a2257b26ae4f plus test only at 77bd41db6bbd2d75714f5b73456eb4867b469b18. The branch adds an observation but does not prove a reachable floor payment.

## Attempt 1 of 1

Dec 20, 2026 19:13:11–25 MT, job 54376, 14579720192 bytes free, Node 20.20.2, dependencies from adjacent L with matching lock. Estimated 35 s; external stop 70 s; unit defaults unmodified. No renders. Command: `timeout --signal=KILL 70s ./node_modules/.bin/vitest run --project unit tests/B15186/physical.test.ts`. Vitest 4.1.12 exit 1, one failure, duration 12.16 s (case 8202 ms). No rerun.

Relevant output transcribed, numeric values unrounded:

~~~text
THE LIST READ (772 items, from public/audio/manifest.json on disk): 635 of 657 lines last their voice files' lengths, as on the page in a capture; word times of 635 lines handed to the captions, 597 kept.
ready 4806 { actor: 'You', what: 'ante' } [ 60, 60, 30, 30 ] [
  [ 'stack.You.1', [ -0.2693659281763248, 0.743, 0.34620203520031645 ] ],
  [ 'roll.You.0', [ -0.165, 0.767, 0.292 ] ]
] []
AssertionError: {"tick":4807,"arm":0.5168372158544304,"headTravel":0.0022959839801495537,"speed":0,"floor":-1,"held":-1,"across":-1,"pulled":-1,"landed":-1,"home":-1,"paid":0,"pushes":0,"breaks":0,"maxJump":0,"cash":[60,60,30,30],"pending":{"actor":"You","what":"ante"},"skipped":[],"lost":["table",[-0.2693659281763248,0.743,0.34620203520031645],"You","pile"],"roll":["air",[-0.165,0.7693894481186192,0.292],"You",null]}
null !== 'left'
tests/B15186/physical.test.ts:138:10
~~~

The house-card fingertip sequence in night.first seed 1987 delivered two boomboxes and a camera. Game and table agreed on the $60 player and $30 pot. The newly constructed controller motion script began with clock -1 (src/hands/sources/scripted.ts:142). Its first call was absolute 4806, so the catch-up loop at 1092–97 consumed the take before delivering the first pose. The engine only saw one tick, not an attempted physical grip sequence. A controller source starting mid-night needs its own elapsed motion clock. The roll also wasn't verified at rest. The assertion remains unchanged. No evidence about floor release, roll crossing, choice of payment, handback, physical headset or desktop from this run.

## Why the question is distinct

- B12083 comment in src/hands/table-port.ts:617–625 records the historical off-floor call **key**. Original men.keyfloor.rollnight advances a larger keyboard payment with constructed placement. Neither is a one-stack physical ante. No keyboard payment here.
- B15121/draw physically loses a ten at draw, no oversized ante. Original table.far-wager:151,229,299 expects an oversized roll back whole, smaller loose stacks taken. It does not establish a rear-floor source for the last ten. held-bankroll/purchase's ante starts with no loose stack; that requires breaking a roll, a distinct condition.
- Kit 02:78–79,114,117 and 13:110: a paid ante and surplus return are intended; thrown money that doesn't go to a man comes back to the player's pile. Not evidence that a physical bet should be silently discarded.
- Conditional source concern: hands/table-port.ts:137–141 treats a free floor piece without a path as not busy; hands/moves.ts:120–140 can commit a different settled piece without :330's key-only check. With one $10 and one $50, game/game.ts:1060–76,1256 counts a loose ten and charges only $10. scenes/table/index.ts:182–189 and money.ts:1013–43 skip an oversized roll, pushToPot:445–557 can still select the one owned ten, and toPot:992 starts a path. The return guard in queries.ts:1592 calls hidden-cash.ts:136–169, which can defer while the pile stays visible. If the combination lasts, the concern is an unassisted floor-to-pot trip, **not** an extra charge, an unrequested bet, a stuck game or a reason to reject every oversized roll. Unconfirmed.

## Independent historical game receipt (no replay)

7ed9ac2ddec8ebf86b54bc75508d98ba7734cd9f:deliver/looks/B14870/files.tsv (blob c9da747b81ce12dda66061f94e219993ef4b2e1c); same directory rest.log 6197bde59d4263f431493f0df12592ee2dfbecd7, rest.json 6ea6fdc405844064cea6156be353df06f029a01b. Tested revision 2e4a0c8cf539cc4177abd76f31b5770db9599a67. Literal tests/game.* rows only: 14 files, 246 pass, 10 fail, no missing. The two failed files and swap-exit-controllers helper match candidate. No current replay credited.

- game.controller-swap-exit:42:16, both cases. Paid [2837,10], expected [2802,10], after prefix and swap checks. No later assertion credit. Same stay path cannot satisfy controller-exit-windows/windows:12,63,127–128 and this file:42,45 simultaneously.
- game.controller-late-exit:27:50, eight exits 3138,3149,3150,3151,3166,3175,3181,3191. At 3137 card.33 still on deck, not pathT0 3148/fly 24/slide 17. All eight fail before Leave; 3137 passes without that prerequisite. Windows uses 3141.
- All ten historical failures are timing-contract conflicts, not test timeouts or proof of lost refunds. Do not repin or replay. The separate new 4807 failure above is an isolated input adapter mistake, not an eleventh historical red.
