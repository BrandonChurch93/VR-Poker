# B14805 — right holds the house card; left selects and cancels

**RED on both trees: right-arm reach.** The card interaction, return and later ante complete, but the every-tick arm guard fails. This is a new scripted fingers-only diagnostic, not a mouse result or product change.

## Reproduction

- Public gameplay base 802f114e207b3ee382032ad9355de4de2dd112cf; agent/house-cancel-b14805 tip fc32c19c4757e38b2027e8355d2eef805a791f63. Only tests/house-cancel/night.test.ts differs. Use the tip, not the earlier draft that treated the game's card-open event as a wager.
- Private B14794 94cf328739c0421fe0f631a038c46d816e3c13c6 (tree 40497a46f51cad9e91f3017bcf20cf0af6dc8ccd) plus the identical test, measured detached locally. No private history pushed. Test blob 77a9e6af8b0ac656064470f6de57511e35f60e57 on both trees. Verified external reference copy; both worktrees clean at measurement.
- Run the following with the repository's configured external copy. public.log and private.log retain the expected nonzero test exits. The complete HOUSE_CANCEL lines including newline have identical SHA-256 fee377588d876256760cc61ed72ebc7f2fa7f1f5d016cc4f8b6397cf76d52c74. The public typecheck and two original controls passed (public-tsc.log and controls.log).

    NO_COLOR=1 node_modules/.bin/vitest run tests/house-cancel --maxWorkers=1
    npm run typecheck
    NO_COLOR=1 node_modules/.bin/vitest run tests/hands.scripted-card.test.ts --maxWorkers=1

## Live sequence, seed 1987

night.later, byHands, autoplay off, scriptedHands fingersOnly. No input press, named hold, purchase, skipped step, order or money_spent event. The unchanged control file has its own separate purchase case.

- t250: pending You ante, $200 player / $30 pot. Actual house_card asleep at [0.005, 0.7405, 0.286].
- t280: right physically touches the lying card (2.674 mm finger gap), generating shop.card.pick. Grip begins t281; the native thing move buy.card records opening, not buying.
- t405 and t507: right still holds house_card, left index physically emits shop.tile:lighter then shop.back, gaps 3.383 mm each. Detail lighter then grid. 24 touching samples over the held interaction.
- t594: shop.card.put, released at home XZ. First sleep t604; t809 after rest still at the initial position and identity rotation, 0 mm lag, $200 / $30. No drift from first sleep to the end.
- t987: separate regular one-stack ante paid $10; t1861 first player turn, $190 / $40, card still asleep at home.

## Measurements

From first take through rest plus 180 steps, observed both wrists from their head-relative shoulders, hand-to-hand and hand-to-head sphere gaps, felt, tracking and ownership. While held, checked core grip, skin and blend on every tick and thumb seat whenever fully blended. Broad-phase wrist/knuckle/tip checks against reachOf on other table items reported no negative gap; that is not a mesh-clearance claim. Cash, native moves, input shortcuts, card state and return drift are observed separately through the subsequent poker sequence.

Right arm first exceeds 560 mm at t270. Peak 579.756 mm t302 with head [0, 1.2, 0.9] and wrist [0.0466697, 0.7660931, 0.4125764]. The 78 over-limit ticks comprise 42 take, 1 idle, 11 look, 24 put; put peak 578.708 mm t594. No over-limit tap ticks. The stock held-card control checks arm length only during tap or squeeze.

313 held ticks, 6 blending, 307 seated. Max skin 1.767 mm, thumb seat error 0 mm. Minimum hands gap 5.969 mm, head gap 204.455 mm, felt penetration 0 mm. These are observations, not a pass of the combined test.
