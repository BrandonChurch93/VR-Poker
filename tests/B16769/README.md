# B16769 — Keep the purchase's existing place during confiscation

At 48 other eligible things, the shop already draws bought.5 instead of made.44 while the player holds the can. The same model now follows the take, catch, rest, hand-back and table acceptance on both tiers. The roster stays at the same 48 IDs. No new model, capacity change, refusal, or deletion of a physical prop.

## Rule and limits

[Shop rule §6](https://github.com/BrandonChurch93/VR-Poker/blob/f36fc40a05832a91e4353d21fe4fe67fd445319c/kit/13-SHOP.md#L102) requires the take. [B16661](https://github.com/BrandonChurch93/VR-Poker/blob/3c0fb6aa66e5da17b3f66644066c52afdb62c3c1/tests/B16661/README.md) found the purchase disappeared while away. [B16653](https://github.com/BrandonChurch93/VR-Poker/blob/f36fc40a05832a91e4353d21fe4fe67fd445319c/tests/B16653/return-draw.test.ts) requires the entire ordinary list to survive if it fills after release. The spare-slot functions still refuse a full list.

- Only a real held purchase winning even at ordinary purchase priority can carry a prior exclusion. Compare the normal list with and without that purchase. Identify the one already omitted, priority-zero, asleep, unheld, stationary made row by physical ID, kind and made ID, not array index. Never set the optional field on an ordinary non-overflow take.
- Recheck ownership, unique source, ledger, current priority choice and excluded identity at each keep step and draw. A failed step clears the claim. It leaves kept memory at release; only a valid reservation travels on the one-tick back row with its release tick. No render cache. With a single valid claim, feed the moving pose through ordinary allocation in table order, before applying the special paths. Never force a slot for a second competing claim.
- If a previously omitted prop becomes active, or new pressure appears without a reservation, the purchase may again lack space. This is intentionally not a guarantee at arbitrary pressure. Balls and the stock cutter have separate handling.

## Evidence

The [unchanged new regression](continuity.test.ts) uses the B16661 purchase and pull setup. Grip, resting poses, spray contacts and hand end are supplied. It runs real shop engine resolution, keep, publication, table acceptance and headless shop drawing, not a browser, pixel check or complete played night.

- [Before](red.log): 47 others pass both tiers. At 48 others both fail on tick 3586, the first away tick: bought.5 missing, made.44 present. TypeScript also lacked four historical helper imports from this sparse checkout; their tracked files were included for the final check.
- [After](combined.log): 89/89 in 14 files in 74.54 s, including 85 existing checks. TypeScript exit 0. At 48 others, grip plus every tick from 3585 through 3747, including catch 3633, rest 3701, return 3745, air 3746 and one isolated physics step. At 47 others the sequence starts one tick earlier. Each of four runs checks 164 samples for model identity, position, rotation and roster. Rough 47/48: 263/221 ms. Film 47/48: 124/123 ms.
- Separate draw inputs cover absent or duplicated purchase, overflow replacement or duplicate ID, print, grip, movement, angular motion, wake, path, changed ownership, new pressure and stale release. A cloned keep memory check confirms wake cancels a claim through release. B16653 full-drawer control passed unchanged.

## Pins and starts

Base f36fc40a05832a91e4353d21fe4fe67fd445319c, tree 23029a520f27f572bf1197df3a23e3105066fa73. Test b41bc3e6bdc8d6e3a54a844422b925a03af16773, tree d74d3285605cf6f1f86f30a3d35b9e783ba092e5. Product a419f3021d0d6a0c4233bd805b7c2fc2ab12d628, tree 28975cad6e655f6680955cc534e024b5cab60f8c. Green ran on the test commit with the four product files whose SHA256s appear in the log.

Dec 21, 2026, America/Boise. Reserve 5 GiB beyond projected growth. Detached reference tree 4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798, manifest blob 2711c8ef8df9cac46f3d4573daa3ab9b33e768d0, 15/15 verified.

1. 09:59:55 setup and review, estimate/cap 240/480 s, projected 1 GiB, 15,820,828,672 bytes free.
2. 10:01:10–10:01:26 regression, estimate/cap 90/180 s, projected 512 MiB.
3. 10:02:11–10:03:38 combined and tsc, estimate/cap 180/360 s, projected 512 MiB.

Logs omit ANSI colors and trailing whitespace. Raw SHA256 red 1cad2cf29055a5796944cc325d7acd275fa2bb15b1369c64d0a1eafb6d3f0ef9; combined 2278b786f824f3566d139baa0aa5a2378d96409b2418c8b2b15d85a05e7eb6fa.
