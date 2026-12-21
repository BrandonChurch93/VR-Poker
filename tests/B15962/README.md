# B15962 · Start 2 — free five-card return with the other hand occupied

PASS, one focused live-mode Node case on product 74d34482210856925aa1c2b765052797d6907bbd, tree c0b06ed35d099ecf08a4900667892e7d1416d657. The only changes from that revision were tests/B15962. No existing tests, typecheck, build, render, product changes or third start. [Start 1](start1.md) remains a failed guide setup, not a card-return trial.

[Exact test](guide-fan.test.ts) SHA-256 24c2e22ba6610fb8d85f7e8d7e12380477456bb5a49ac4b9eee7ccd811bd08c8. Before launch, compared against [start 1 fixture](https://github.com/BrandonChurch93/VR-Poker/blob/8977856be3166c21d474e7f8722cd576c1f10671/tests/B15962/guide-fan.test.ts): no assertion changes (assert lines SHA-256 d0605a7043f3ccf5d8dafebb8c6924af0bd49ea8d919d824eb3e7c523901287c). Only the right controller's approach and pinch, diagnostics and corresponding imports changed. The left sweep, original plan, seed, draw rules and clock remain unchanged. Only head pose, controller grips and axes enter the game, not IDs or forced holds.

December 21 2026, 01:27:02.352–01:27:14.602 MT, 6,946,660,352 bytes free before. Same externally verified reference copy and lockfile as start 1. One supervised process group, 35 s estimate / 70 s hard stop, exit 0 in 12.244 s wall (Vitest 9.98 s). [Combined output](start2.txt), with absolute directory, padding and ANSI codes removed; original SHA-256 a2ada70b0a024426cbfd036593d6be9f6e42b45aa3771e668823caf53f87f50a. Runner time is UTC.

    timeout --signal=KILL 70s node_modules/.bin/vitest run --project unit tests/B15962/guide-fan.test.ts --maxWorkers=1 --retry=0 --no-color

## Every-tick evidence

At the draw in night.later, seed 1987, tick 2061, the left hand held the complete fan. Right trigger 0.6 at 2122, nothing selected; at 2123 trigger 0.8, actual pinch centered laterally on the guide, 16.598 mm above the original center, 125 mm from the house card center along z. The original ranking_card stayed held for all 274 ticks from 2123 through 2396. All five cards left the left hand at 2190 outside the rail. Times below are pre-step ticks.

| Slot | Card | Face | First outside reach | Return path | Home | From launch | Error mm |
|---:|---|---|---:|---:|---:|---:|---:|
| 0 | card.22 | 7 hearts | 2201 | 2212 | 2246 | 56 | 0 |
| 1 | card.10 | 4 hearts | 2202 | 2211 | 2244 | 54 | 0 |
| 2 | card.3 | 2 spades | 2201 | 2211 | 2249 | 59 | 0 |
| 3 | card.6 | 3 hearts | 2204 | 2211 | 2247 | 57 | 0 |
| 4 | card.14 | 5 hearts | 2202 | 2210 | 2251 | 61 | 0 |

Each returned face down, asleep, free in its own slot within 180 ticks. At 2212 card.22 hit the wall, not a man. No floor landing, man hit, shop throw response, came_back or passMan; the [optional guided path](https://github.com/BrandonChurch93/VR-Poker/blob/74d34482210856925aa1c2b765052797d6907bbd/src/scenes/table/queries.ts#L975-L1012) would not itself be a hit. The left hand gathered the same five at 2310 and held them through the final look and 30 extra ticks. Across the draw window the original five objects, slots and faces matched; 52 distinct card IDs and faces. The prompt and step stayed fixed. You, Vince, Sal and Donnie each retained $190 (19 stacks); pot $40 (4 stacks), total $800. No move, refusal, discard, stake or spend.

The six monitored sound IDs produced two plays: card.ranking at 2123 from thing:ranking_card and cards.pickup at 2310 from hand:left, both non-silent log rows. Zero hit.body, cards.floor, cards.slide or cards.toss. No automatic return pickup. [Sound logic](https://github.com/BrandonChurch93/VR-Poker/blob/74d34482210856925aa1c2b765052797d6907bbd/src/sound/things.ts#L675-L796) distinguishes the two grip edges. [Fold, nonempty exchange and stand-pat cues](https://github.com/BrandonChurch93/VR-Poker/blob/74d34482210856925aa1c2b765052797d6907bbd/src/sound/system.ts#L238-L249) remain distinct. This is not an audibility, physical headset, full-night or deployment check.

## Scope

[Free-return rule](https://github.com/BrandonChurch93/VR-Poker/blob/74d34482210856925aa1c2b765052797d6907bbd/kit/13-SHOP.md#L109-L116): a card is not merchandise. The [catalog](https://github.com/BrandonChurch93/VR-Poker/blob/74d34482210856925aa1c2b765052797d6907bbd/config/showcase.json) has no paid card, money or car-key item. This fixture did not throw cash at a man (a gift), stake keys, fold or deliberately trade. It does not repeat the [four-plus-one split](https://github.com/BrandonChurch93/VR-Poker/blob/74d34482210856925aa1c2b765052797d6907bbd/tests/B15076/physical.test.ts), [post-return guide pickup](https://github.com/BrandonChurch93/VR-Poker/blob/74d34482210856925aa1c2b765052797d6907bbd/tests/hands.mouse-cardtoss.test.ts#L421-L439), [floor return](https://github.com/BrandonChurch93/VR-Poker/blob/74d34482210856925aa1c2b765052797d6907bbd/tests/stray-card-deadline/deadline.test.ts) or [tracking-loss case](https://github.com/BrandonChurch93/VR-Poker/blob/54fd4b8da1bb5b61e2e23334c1ddb95f254a9a20/tests/B15871/FINAL.md).
