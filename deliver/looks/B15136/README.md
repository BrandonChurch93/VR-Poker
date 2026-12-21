# B15136 · Section 7 on K

Base 12ae87145f6eddabe405728a8561f56d80172ce5, tree 5c39898ec8db97ecf1abb2a0f23d6d1fd754d7cf. This audit compares kit/13-SHOP.md:114–118 with K and retained evidence. Older numbers are historical, not tests of this build. Git references below name receipts in deliver/looks/B<number> unless a different path is given.

## Return and visibility

The clock is three seconds (180 ticks) from leaving the table **or** reach, not from a man's pickup. config/showcase.json:1285–1302 protects five classes. The synthetic displaced list in src/shop/comeback.ts:276 is not the physical table. See src/scenes/table/queries.ts:1371–1590 for home, paths and exceptions. The physical evidence below does not universally establish a returner's look.

| Class | Retained observation | Limit |
| --- | --- | --- |
| Cards | B15100 b86dc3b8 via B15118 79c6eb6f:tests/B15118/receipt.md: card.22 edge 2201, released 2234, floor 2263, home 2344 in its original slot. K B15125 daab0c90 stock.log: retake and fan return both hands; separate Tab trade of each of five slots both sides. | The rear-card rescue takes an active matching player slot, not a general out-of-view deck restoration. A replacement's destination is not its in-flight pose. No every-seat or deck proof. |
| Money | B15029 3cdf724f acts.log: own stack 116 ticks from release; pot stack 214 from release, 180 from Vince's pickup. B15037 a54e020e: firecracker displaced pieces never crossed the boundary; two placements had red layer ordering. | Release or blast is not proof of first exit. K lacks the later hidden-cash candidate. No universal no-man proof for pot, roll or bill. |
| Ranking card | B15029 ordinary return 51 ticks after release. | No named man in that row. B15043 J2 picked up the other guide. Not proof of unreachable ranking return. |
| Car keys | B15029 ordinary return 39 ticks; shop.comeback switches home visibility synthetically. K B15125 returned-keys checks shortcuts at supplied positions. | No real lost-key first-hidden placement shown. |
| House card | B15029 pushed out of reach 235 → home 296 via Donnie. B15043 2d59470c: near 326 → 456, far watched on floor 394 → home 809 after clearance, obstructed until 1032. | Specific house guide, not a general guarantee. K farGuide checks both endpoints against both sampled views and guards occupancy. Not binocular hardware or a measured look. |

## Tidying between hands, out of view

src/shop/engine.ts:1286 and comeback.ts:316 clear four flags, not the physical scene. src/scenes/table/acts.ts:160–218 handles the world separately.

- Broken glass and spills: B15034 46228fe4 paid-shards.md checks watched versus unseen paid beer shards and a live intact control. K gates debris, separate wet footprints and intact pours on hand gap and sampled views. One paid case does not cover all vessels or independently visible puddles.
- Scorch and soot: B14923 9faafa5b records lighter + spray followed by extinguisher and Donnie soot expiry at 5793 with payout and redeal. A timer, mark hold or scorch flag reset is not proof of an unseen physical sweep. Kit §5 separately requires fading.
- Fallen objects: K has specific floor paths for dart, companion die, ball and lighter. B14935 044cbd6d:tests/ball-tidy-b14935/receipt.md isolates a used ball; B14946 8f1bfcb:tests/dice-tidy-b14946/proof/README.md preserves the primary order and removes a fallen companion. A floor delivery, reachable purchase or active grip is not evidence of abandonment.

## Playability after use

B15029 3cdf724f joined.log, matrix.log and coverage.tsv: 129 paid scenarios to hand end and next deal on C. The seven in-hand stages are ante, deal, before_draw, draw, after_draw, showdown, pot. 315 targeted cells (15 × 3 × 7), plus 21 room cells (boombox, flare, rocket × 7). Of the 315, 306 use named actions and 9 are physical foam contacts. Not 336 independent physical trials. The standalone shop.comeback gauntlet uses a separate game and shop and does not assert hand end.

B15075 4bae9dab matrix.tsv records an F snapshot of 252/315 paid measured aimed cells with settlement; 247 passed the strict checks, 110 had matched actor starts. This is not a current K coverage count. B14867 b59a5903 covers the keys offer separately: 18 semantic paid nights settled, 71/72 checks, missing first line for boombox Play. Neither none nor over is an active poker hand. No exhaustive physical cross-product, acting, visual or headset conclusion. No spent paths replayed.

## New paired observation: an intact fallen can

P1 bd7429fe5fb74ce0b8ddab7e9e01f48d2ab6e830 (K plus tests/B15136/fallen.test.ts only; blob dfcfd415424722192c75440abb568bc79a570ff9). Job 48518, 90/180 s estimate/cap: **red**, exit 1, 62.71 s in Vitest, 67.782 s wall. No retry. Targeted strict TS 43228, 35/70 s, exit 0 in 5.721 s. See p1.log and t1.log for arguments, preflight and results, with terminal formatting, local root and blank lines removed.

Unlike the B15061 spray matrix this tests abandonment, not activation. Two independent night.later 1060 starts. Emulated controller poses, no autoplay. Right finger touches the menu and pays $20 for a can, takes it on the felt and releases it over the side table. No shop action presses, named hold, synthetic impact, trigger, ignition or pose writes to the world. Poker shortcuts ante, fold and ante again. Only head orientation after settling differs.

| Measurement | Watched | Turned away |
| --- | ---: | ---: |
| Release → floor rest | 1071 → 1144 | 1071 → 1144 |
| Hand end → first gap | 5672 → 5673 | 5672 → 5673 |
| Gap ticks hidden from both samples | 0/120 | 120/120 |
| Shop inView at next turn | true | false |
| Floor object and loose order remain | yes | yes |
| Second ante → next turn | 6047 → 6903 | 6047 → 6903 |
| Physical / ledger stacks at next turn | 16 / 16 | 16 / 16 |

The watched control stays within 0.001 mm of the gaze axis. Both land at [2.286507, 0.0875, 1.304365] m. Center and all footprint vertices are outside the seated reach polygon. Nearest neutral shoulder to the bounding sphere is 2.233 m, greater than even 0.71 reach + 0.08 shoulder + 0.35 body allowance + 0.20 hand margin. The actual right wrist stayed within 0.471 m of the translated shoulder, lean ≤0.26 m. These are seated bounds, not a room-scale or walking test.

The red assertion at line 182 requires away after the unseen interval. The loose-row assertion after it did not execute; the logged row still exists. §7 calls for fallen things to be tidied out of view, and this is a paid object carried from the felt, lost on the floor, unclaimed and out of seated reach for a whole hand. It is not a floor delivery or a protected property to return automatically. **Removal is the tested interpretation, not the only possible reading of tidy.** The can is not spent: both runs show no use event, intact loose flags and a valid tablePort.all candidate. The physical reader requires a grip and a worked squeeze; src/shop/hears.ts:1156 and items.ts:533 do not deplete the can. The observation does not justify deleting a still-usable purchase, nor establish a softlock. No product change.
