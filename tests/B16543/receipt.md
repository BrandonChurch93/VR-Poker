# B16543 — Joined returns and the next deal

**6/6 stock cases passed. Four play through payout and the following deal; two are isolated felt checks.** This is not proof of the full [§7 contract](../../kit/13-SHOP.md#7-coming-back). The largest timing question is a pot stack that took 214 ticks after release, but met the test's 180-tick limit from pickup.

## What the four nights establish

[Stock suite](../shop.section7-joined.test.ts), night.later seed 1987, autoplay and scripted hand inputs, direct buy/use presses where applicable. No readTheList call: default silent lengths, not page audio timing. [Raw results](vitest.log):

| Scenario | Hand 1 ended | Hand 2 laid out | Four seats at hand end |
|---|---:|---:|---:|
| Firecrackers beside cards and money | 5299 | 6491 | $780 |
| Ball caught by Donnie, five throws | 5533 | 6891 | $790 |
| Ball and three quick throws | 5345 | 6703 | $790 |
| Open-hand shove, separate ranking card throw, no charge | 4977 | 6335 | $800 |

Times are simulation ticks. The second time is the logged world tick after waiting for the new row to settle, not necessarily the deal_done event tick. The shove was before the first deal. All four scenarios require the ordered subsequence pot_ended → pot_pushed → hand_ended → deal_started → deal_done, hand number +1, total money less house spend, five cards per seat with 20 distinct rank/suit pairs, the player's five face down at rest within 1 mm of their homes, pile/pot/card agreement, keys and guides at home and no injured men (lines 120–180).

## Return clocks and exceptions

At 60 Hz the configured three seconds are 180 ticks. §7 refers to leaving the table or reach. The stock file does not always time that interval.

- Firecrackers displaced four player cards, twelve stacks and one roll over 50 mm. All 17 came home, the last 224 ticks after the bang. Lines 255–279 time from each came_back event, not from blast or first exit. A subsequently bet stack belongs in the pot, not back in the pile.
- The player's stack took 116 ticks from release, 80 from Donnie's pickup. Pot stack stack.Donnie.12 was released at 3876, taken by Vince at 3910 (inferred from 4090 minus 180), and home at 4090. It met the pickup clock exactly. The reported 142.5 mm is from its former location, not from its pot home; the check uses the latter within 5 mm. Neither the release nor the bang timestamps identify first exit. The log alone does not establish a first-exit deadline violation. [Return code](../../src/scenes/table/queries.ts#L1486-L1494) uses the earlier stackExit specifically for player-pile floor stacks, not this unowned pot stack. A distinct check would record first table/reach exit through settlement on this throw.
- Keys, ranking card and house card returned in 39, 51 and 49 ticks from release in both throw sequences. Their printed table event lists were empty: no proof of a man's hand, gaze or unseen restoration. The open-hand shove did measure outside reach at tick 235 through home at 296, 61 ticks, with one Donnie return and no hold or charge.
- The two isolated cases (lines 513 onward) exercise only house and ranking cards in a constructed scene. The felt sweep rejects in-reach, held, on-path and moving targets and returns a settled free target once. It leaves the other pieces, including keys, a player stack and dealt card, unchanged. The title mentions wagers but no separate wager is placed far in these fixtures. This is not permission to lose protected objects.

The six cases do not measure rendered looks, visibility at restoration, between-hand cleanup or every item × man × hand state.

## Reproduction

Clean 99852cea494cc8643517859340c9c6b13539765f, tree 5e587566ebe07ce235f1ef54f54cffc85e758380, test blob 87ef027e6213d7711a1e6475d771f7ee6dcb4d61. [Setup](setup.log) Dec 21 2026 MT 08:07:25.907–27.028 exit 0, estimated 60 s capped at 120 s, 17,960,407,040 bytes free vs 5 GiB plus 512 MiB. Existing locked modules, Node 20.20.2/npm 10.8.2, Vitest 4.1.12. Detached VRPOKER_REFERENCE_COPY, raw blob IDs and 15/15 SHA-256 verified, manifest 2711c8ef8df9cac46f3d4573daa3ab9b33e768d0. No approved checkout.

One [launch](launch.log) of `npm test -- tests/shop.section7-joined.test.ts`, 08:07:27.041–08:08:06.820 MT exit 0. Estimate 120 s, external cap 240 s, 17,960,402,944 bytes free vs 5 GiB plus 1 GiB. Wall 39.779 s, Vitest 37.25 s. No lazy fetch, changed assertions, timeout overrides inside the suite, or retries. Raw log SHA-256 5c740347e045da7a8b0dc683ee5aaeadc94c1ea7f65b993807317d6a0661b160.
