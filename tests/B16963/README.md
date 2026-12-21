# B16963 — 16 repaired, two outstanding

Single branch agent/nomoney-b16957 from exact 0e86e8c17a4c5ebd8f35701ef03ed5b5e4a8e523 (B16887). Code 10aec30de344aab60381d8eac6a45c8d687a084e includes the four B16935 cases, using the common read-only callback instead of a second observer. Do not also apply 90fdbece. The B16941 live first-gap tests remain separate. No production, control, seed, list or historical pins file edits.

## Validation

Setup/typecheck then targeted validation. Dec 21 2026 12:36:10–12:39:45 MT, 215s wall against 480/960. Commands from the repo root:

~~~sh
npm run typecheck
NO_COLOR=1 node_modules/.bin/vitest run --no-file-parallelism tests/shop.nomoney.test.ts -t 'seed (7|18|30|35|41|51|52|93|122|166|198)\b'
node tests/B16963/compare.mjs tests/B16963/results.log
~~~

All three exited 0. type2.log, results.log and comparison.log are the outputs on the committed code. Typecheck also passed during setup (type.log). Vitest 212.23s: 20 passed, 18 outside the name filter. No tests disabled in source. Not an all-file or whole-suite result.

The offline comparison is additional to the assertions, not a test reading its own answers from a trace. For eight observer-off rotations, every departure record including speech and plate, delivered order and price, cash debit, ante, player move, G1.02 response and ending matched B16957/dec21.log within the same horizon. For 51 use the original 18549 window (the diagnostic was extended to 23000). For 18 the original cutoff catches a charged camera before delivery; the one pending $40 is separately required.

## What changed

- 41 twice, 52 and 122: B16935/clock.ts checks the preceding deliveries and/or guard clock instead of cutting off a correct plate. Check T−1 unpaid and ORDERED, T and T+179 showing the right refusal, BUY at T+180. Preserve simultaneous shorts and the distinct voice-free guard.
- 198 twice and 93: same orders/dollars. Camera delivered 8568 before hairspray 8781. Peanuts delivered 2841 before darts 3480. Kept keys 19445 before game over 19685.
- 35 and 7 twice each: keep every original short and check each additional one, not a filtered subset. Verify $40 raise 7896 before ball 7900 and both pending orders 8352. Verify $20 call 6071 before firecrackers and lighter 6941. Check charge history, simultaneous event counts, plate and lockout.
- 18 twice, 51, 30 and 166: four additional unmodified rotations, plus the genuine cue-relative cases from B16962/inputs.ts. For all four cue runs every slide begins paid under its own Sal UID, is unique and precedes delivery by exactly 79 ticks. T−1 ownership and all four plate edges are checked independently. Seed 51 guard age is 1799 on T−1. Seed 30 keeps exactly five standing and $10 free from $50, a single darts refusal, no darts delivery or debit, no guard, two earlier shorts, 13 sales/$250. Seed 166 keeps both standing, 59 prior refusals, clippers $20/$30, the reply raised by the tap 25 ticks before departure, begun one tick before departure and observed on it, the 1200-tick ear, all three complete farewells, 17 sales/$390 and no sale on either disputed press.

## Two failures left visible

The original seed 22 plate and by-ear rows at :309 and :767 (now :322 and :791) still require extinguisher, quarters and repeat extinguisher with G1.02 at 21342. Their schedule and normal player path are unchanged. No further 22 run during validation per lead direction. B16957 showed only clippers at 28816 in the rotating night, with an intact plate after the old window. B16962 recorded all six alternatives. B16975/turn.log shows that paired taps at 23177 and 23178 recover the first two legal shorts (23176 and 23919) but the ante occurs 24881, before the $20/$30 leads. The repeat at 25089 has $30 free against $40 so is rejected at the press, not queued. That is not a substitute for the third required unpaid departure.

No evidence here of a missing charge, lost queue entry, unowned slide, premature guard or shortened plate in these observed cases. The tested issue is that different legal timings can change a purchase or wager before the old witness occurs. This does not establish the absence of unrelated gameplay faults.
