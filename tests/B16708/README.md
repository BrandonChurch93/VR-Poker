# B16708 — two darts to Vince, one ante and a deal

In one private desktop visit, both paid darts produced exactly one catch and one board request each. The sound coordinates match their own held and landed coordinates, **0 mm error on all four events**. This measures the game's requests, not audible playback or hand contact. In the [second catch](06-sibling.png) the dart is visibly above Vince's hand on the first displayed held tick.

Clean [source a872da67105c94e81646d74f153c9dcc210d6d44](https://github.com/BrandonChurch93/VR-Poker/commit/a872da67105c94e81646d74f153c9dcc210d6d44), tree 0f8eec131a172d60784144a65aa7901d442289d6. The [standalone stamp](dist.stamp.json) names this source, no changes, index SHA-256 ae61de4edd1983317981882fc8166bf842a8f03d7d06be11d4c9eaeb4535c932. The stock build's lobby still hashes to 2a49ac3b43c06898a90ed1991a9e4e429263ebd7b50d0d196438b59d3a602394. The visitor's screenshot includes the surrounding interface and is a different image.

## Evidence

The [input log](inputs.json) starts after the ordinary Sit down click. The [purchase and contact rows](rows.json) show a two-stack shop spend at 651 and $20 paid to the house at 652. Sal's [served order](served.json) is bought.1 at 1184; three separate darts belonged to You and were at rest by 1238. Neither throw used a script press, replayed inputs, direct move keys or a synthetic hand.

| Dart | Mouse up | Outbound air | Hit Vince | Held / palm | Vince throws | Board / sound |
|---|---:|---:|---:|---:|---:|---:|
| [bought.1](throw1.json) | 1538 | 1563–1578 | 1578 | 1579 | 1603 | 1615 |
| [bought.1.2](throw2.json) | 2060 | 2085–2100 | 2100 | 2101 | 2125 | 2137 |

[Tick samples](trail.json) retain each original dartHeld row during the catch, the table dart, the in-flight and landed stuck data, and the sound events. Each catch.palm.at equals its own dartHeld.from at since, source Vince. Each stuck.from equals that origin, stuck.fromTick equals the throw tick, and darts.board.at equals stuck.p at landing, source dart, by Vince. No darts.bounce request. Both throws were made once, leaving bought.1.3 untouched. The [final snapshot](last.json) retains all four requests.

The player moved stack.You.13 across the line and paid a single $10 ante at 2537. Deal started 2941, done 2942; state 2993 shows hand 1 before_draw, $40 pot and $170 left. The five dealt cards in [08-poker.json](08-poker.json) at state.view.seats.You.cards are Qd, As, Qh, 7h, Qc. No draw, showdown or second hand.

## Original 1280 × 720 browser screenshots

| State tick | Image and limitation |
|---:|---|
| 0 | [Lobby](01-lobby.png) — room, Sit down, How to play, Credits |
| 565 | [Purchase](02-purchase.png) — balance $180 before final payment event |
| 1554 | [After mouse-up](03-release.png) — still winding up, not airborne; flight is recorded in trail.json |
| 1580 | [First reception](04-reception.png) — held state, Sal's caption obscures the dart |
| 1640 | [After Vince's first return](05-answer.png) — board event already occurred, no reply text visible |
| 2102 | [Second reception](06-sibling.png) — red dart visible above the hand, not touching it |
| 2433 | [Ante gesture](07-ante.png) — stack across line before release |
| 2993 | [Return to poker](08-poker.png) — Sal still animating the deal, not five face-up cards |

The shutter reads state before and after each capture. State tick N follows event tick N−1. The code in [lineplay.ts](https://github.com/BrandonChurch93/VR-Poker/blob/a872da67105c94e81646d74f153c9dcc210d6d44/src/scenes/men/lineplay.ts#L120-L124) moves the hand toward the held point over time while [stuck.ts](https://github.com/BrandonChurch93/VR-Poker/blob/a872da67105c94e81646d74f153c9dcc210d6d44/src/shop/stuck.ts#L512-L518) places the dart there immediately. The visible separation is a first-tick observation, not a measurement of the rest of the hold.

## Method and limits

The [QA visitor](visit16708.mjs) used the [earlier mouse sequence](https://github.com/BrandonChurch93/VR-Poker/tree/e6423e6423e42115ada059dd75fa2282e5bfd31f/tests/B16648) with fresh projection, seed 41 and the repository visitor's stepped clock. One local Chromium 159.0.8154.6, SwiftShader, stock muted launcher, scale 1, live night.later, 60 Hz simulation stepped without wall pacing. No game writes, gameplay overrides or page errors. No stock test reruns or deployment. The visit exercised darts and an ante on the joined build, not a separate tape scenario.

21 Dec 2026 MT. Three starts, 5 GiB reserve above projected growth. Detached copies verified 15/15 before and after the visit.

| Record | Start–finish | Estimate / cap | Projected growth |
|---|---|---|---|
| [Setup](prep16708.log) | 09:09:02–09:09:13 | 180 / 360 s | 1.25 GiB |
| [Stock build](build16708.log) | 09:09:17–09:09:41 | 180 / 360 s | 1.25 GiB |
| [Browser](browser16708.log) | 09:10:34–09:15:42 | 600 / 1200 s | 2 GiB |

[Summary](summary.json) and [SHA-256 checksums](SHA256SUMS) cover the capture. The original local files remain in out/work/visit16708.
