# B14891 · One desktop visit, long opener carry into showdown

Signed-out local Chromium, 1280×720, seed 1987. Clean adaafe086ec83c30106bc2bd70d88ce3fe885ba3, tree 6a75e9804c07ddf516a4c5d865201de2bf95c5f3. All three Tripo head requests are in the receipt. This is one seated desktop path, not a general clearance or visual-quality finding.

## What the player did

- Sit down, Tab left, drag to look down, E toward the case, take beer_bottle.0 at 3940. Set it upright on the felt. With E take bottle_opener at 4512; release E. Image 01 at 4631.
- From tick 4691 sweep left hand across the table over 60 ticks to the clear (155,275) mm felt point. Hold pointer 60 ticks. Image 02 at 4811 before mouse up. Free at 4827; asleep 4836 at (154.9999,274.9999) mm. No intervening grip or blocked endpoint. Tab right, use E and take that same resting tool at 5083 with beer still sealed. Image 03 at 5202. Bring to bottle and lean: exactly one beer.pop at 5287. Release E, return tool, free at 5527, asleep 5536 at (155,275) mm.
- Look back across table, Tab, carry stack.You.14 through line: $10 ante at 6133. Pick up the fan with right, F and switch hands (04, 7314). Space knock at 7372. At draw, pull card.10 (4h) from slot 1 with left. Carry to (−40,80) mm, release (05, 8211), withdraw. One exchange read 8301; card.33 (10d) replaces only that slot.
- Left pushes stack.You.12 and .13 at 9521 and 9746 while right holds fan. Call $20, seat $170, pot $100. Lay cards down, take all five, F three times, lay face up, shown at 11111 (06, 11196). Sal wins with nines at 11321. Second ante prompt 12844; table total $800.

## Range and observations

Across 9155 consecutive post-lobby ticks the greatest wrist-to-shoulder distance was 559.9991 mm left and 559.9987 mm right (560 mm limit). Shoulder is current head + (±200,−160,0) mm from seat dimensions and sleeve.ts. On the long left sweep through withdrawal, 4692–4931, peak left reach 512.0443 mm, lean 161.6094 mm, left wrist 2.199987 m/s. No blocked target, autoplay, shop event, page error or retry. Grip can visually obscure the small tool; see pose rows for identity.

The initial offline audit failed its no-refusals assumption. There was one move_refused: too_few at 9521 on the first $10 of the $20 call. The stack remained across the line and the turn stayed open. The second stack completed payment without repushing the first. The checker requires this exact event and no other refusal.

One side effect: at 11044–11047 the open upright beer shifted 11.63 mm horizontally to (−226.834,401.488) mm. It stayed full, upright and on the table. This began during empty left-hand withdrawal after fan release, not during opener work. The first displacement (−4.364,−1.395) mm is parallel to that wrist's (−5.337,−1.706) mm step. Consistent with an empty-palm push (table/index.ts, queries.ts pushWith); the contact flag was not recorded, so this is an inference. No further action needed to complete the hand.

## Audit and reproduction

From proof root: `sha256sum -c tests/opener-long-b14891/SHA256SUMS`, then `node tests/opener-long-b14891/check.mjs`. The six original uncropped JPEGs and losslessly compressed receipt are in deliver/looks/B14891. BLOBS lists original Git object IDs. The receipt includes actual inputs, DOM trust flags, game events, state marks, and rows [tick, phase, left/right reach m, left/right holds, head XYZ, left/right wrist XYZ, cards, autoplay]. Poses list tick, beer ID/location/holder/sealed/position/quaternion, opener holder/position, grip blends, asleep, opener quaternion.

No game-testing skill client was available. The external driver uses the repo's Chromium launcher for trusted mouse/keyboard dispatch, plus game-provided screen projection, state reads and single game ticks to measure each step. No game/script edits or world writes. Reproduce on a clean sparse checkout of the source SHA, verified external VRPOKER_REFERENCE_COPY (15 hashes, 14 keys), 5 GB free before each job. Run npm ci, npm run build:play (measured 22.4 seconds, clean stamp), then from that source run `node /proof/tests/opener-long-b14891/visit.mjs /new/output < /proof/tests/opener-long-b14891/commands.txt`. Poker commands were issued interactively in this same order. Setup note: an empty output folder failed a preliminary copy count while a redundant Git archive was pending. Stopped those archive jobs and verified the prior direct Git copies against this unchanged picture tree before install/build.
