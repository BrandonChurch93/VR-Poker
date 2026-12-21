# B15584 · Vince’s initial card reservation without a projectile

Passed 1/1, first start, retries disabled. The only input was the ordinary ante A at 250 in live night.later seed 1987, with sound list and rough men’s reach loaded. No shop charge, throw, supplied hit, catch, playback, pose injection or product change. No earlier start identified for this no-object lifecycle test. Earlier spent flight attempts are separate and untouched.

## Timelines and controls

Input step t publishes T=t+1. The table reads the prior game batch, the game emits this tick’s events, then the men step before the shop. Samples are post-step state, not a new hook inside shop. The test uses a 24-tick duration from CATCH.holdSeconds at 60 Hz, comparing the inclusive end T+24. No activation was attempted.

- Last fully observed neutral window before commitment: T527–551. At t550/T551 deal_started put the game in deal without reserving Vince. The single free sample at that point alone cannot promise 24 more ticks.
- t551/T552: deal_done dealt Vince in. Now before_draw, idle with empty right hand, but mandatory wait since 552 and gesture unavailable. The rolling busyUntil was only 556. This fell on a whole puppet step: neither a pending inbox nor waitingDeal persisted in that sample. The inbox-only and pending-only alternatives are not measured here. The six whole pose samples from T552 to T572 were all unavailable.
- Before paths, an ordinary undelayed dealt card requires at least 13 flight and 17 slide ticks. t552: five own stamped paths appeared, card.42, card.7, card.1, card.32, card.50. All scheduled rests matched their actual landed events: 636, 686, 737, 788 and 838. At t607 one own card was moving, alongside 15 other card paths. Only Vince’s own paths count.
- For t551–812 inclusive, 262 consecutive conservative full-window rows, no free whole gesture sample through T+24. At t812 this endpoint was 837. At t813 it equalled 838: the strict test stopped claiming a full reservation despite one moving Vince card and two unrelated paths. This is a conservative stopping point, not a claim that nothing later is blocked.
- The fifth card landed on input 838. A required look began at T840 with one other seat’s path still present. The first free gesture was T920: Vince kept the cards in L, R was free, and the entire T920–944 interval was observed free. Neither the first expiring wait nor the end of a single moving path establishes that freedom.

The forward bound uses only state available in each row. Its pre-path floor requires a committed five-card wait and current deal_done or a waiting deal, with no physical hand yet. Once present, the latest own dealer-stamped path end and the puppet’s eight-second wait ceiling must both outlast the endpoint. Later landed rows and free windows audit this estimate retrospectively; no look-ahead enters the bound. This is evidence for one uninterrupted ordinary deal, not a proof for cancellation, interference, held cards alone, other actions, staggered puppet alignment, or the correctness of a particular catch.

## Provenance

AP 9f45fade62c2da2ef9c662a40734d16479eeed3a. Test-only child 43dd800db0a33355ef3fae3f1a2a769bf31b2660, tree 011106bb39422dd58f3d5850349545d2ed732033. Node v20.20.2, Vitest 4.1.12; tool versions, lock and input hashes in raw.log. Clean before and after, external reference tree 4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798 verified 15/15 both sides. Free disk 11,721,793,536 bytes before and 11,721,805,824 after.

Shell 66111, Dec 20 2026 22:01:25.525–22:01:34.265 MST (Dec 21 05:01 UTC), estimate 45 s, cap 90 s including kill. Exit 0 in 8.740 s; Vitest 6.47 s; case 2.158 s. raw.log SHA-256 1a360baa4315b3e18ccc83aee8baa854315e6289c6ee7daaa40b0513688d7cf6.

```sh
VRPOKER_REFERENCE_COPY=/tmp/b15524/out/refs timeout -k 2s 88s node node_modules/vitest/vitest.mjs run tests/B15584/reservation.test.ts --reporter=verbose --maxWorkers=1 --retry=0 --no-color
```
