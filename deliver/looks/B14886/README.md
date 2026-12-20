# B14886 — Vince takes the purchased glass and returns it

One signed-out desktop visit on the clean play build of fb08a312a129f62582215b04d46df89723c2fa95, tree be1eb8c547f088e14ba5b55b80b507572fba4526, parent 478354a5b860175f1e2cdcd91d4d7bb4d22059d6. The game credited a held drink to Vince, took only the purchased glass, and returned it after payout. This does not demonstrate a liquid stream hitting his face.

## First mismatch: what the liquid hit

At world tick 7035, 07-tip shows an amber stream falling toward the rail by Vince's fingers. The table recorded bought.1 spilling on the felt. In the same step the game recorded liquid.poured with source Vince and raised his temper from 2 to 3. His drawn head center was 0.293511 m from the held glass center. The shop checks proximity to the held vessel within 0.4 m (src/shop/hears.ts, poursHeard and HEAD_REACH_M), not a stream collision with his face.

The camera crops almost all of Vince's head when leaning, and the blue sleeve appears to intersect his hand in 06 and 07. A proximity-based response is proven, not physical facial contact. No headset, hosted page, real-time performance, listening test or quality grade is claimed.

## Recorded visit

The 11 JPEGs are original 960×540 browser screenshots. Times below are post-step world ticks. The game's internal event tick is one lower than the corresponding post-step tick.

- A paid the normal $10 ante at 3690. At 4654 there were 7h 4h 2s 3h 5h, $190 left and a $40 pot. Right-button-hand grip on the house card with the primary mouse button, F, Tab, mouse up, then left taps on Glass and Buy caused one $10 debit at 5235. Sal served bought.1; the distinct glass.You stayed on the table at half fill throughout. Tab and another press/release closed the card. See 01–04.
- With empty hands, Tab selected left. Point at Vince, hold E, press Shift+G and release E. The game recorded hands.fist.vince at 6179 and temper 2. Aim at the served glass, lean with E, re-aim, hold the primary mouse button and release E. The left grip began at 6564 (grabbedAt 6563) and did not change before the take. See 05.
- Wheel up nine notches, aim by Vince's rail at [−0.56, 0.74, 0] m, hold E and re-aim at that spot. Hold T until the first spill, then release T and E, not the mouse button. See 06–07. At 7036 hands.drink.vince named internal tick 7034. At 7155 H1.11 began: “You missed the glass.”
- At 7241 the only take request was bought.1, still held in the left hand in 08-response. At 7242 the table marked the glass away and at 7243 the grip cleared. At 7290 temper.vince.3 answered hands.drink.vince tick 7034. At 7375 H2.05 began: “You get it back after the hand.” No dodge. The first mouse release after pickup was at 7841, after confiscation. The same five, $180 cash and $40 pot were still waiting.
- Space checked. At 8775 the player swapped one card, 7h for 10d, with 1 and D. A called $20; S showed. Sal took $100 at 12248. The glass stayed away through showdown. Hand one ended with $160 at 12368, when the shop returned only bought.1. The table showed it at 12369, at rest by 12384, still holding 0.479167 fill. See 09–10. Hand two's ante left $150, five new cards and a $50 pot. W, H and holding L ended the visit at 15147 with one hand complete. The enabled Sit down button returned in 11.

## Scope and checks

The B14881 controlled wrist and source tests were reviewed, not rerun. This distinct browser visit used the B14878 recorder pattern, the production interactive page with seed 1987, 53 trusted key/button/wheel events and 15,147 steps. The public diagnostic clock paced the page; state and projection supplied observations and pointer coordinates only. No pose, contact, purchase, response, move or timing rule was written. No autoplay, second visit, gameplay exception or refused move.

The receipt retains inputs, state changes, sparse geometric samples and flow ticks, sound cues, talk IDs, table rows, event chronology, clean checks and package stamp. The probe's completion flag covers the recorded game events and return only. It is not a visual pass.

To reproduce, start from the exact clean game commit with approved references verified on a separate copy (15 manifest entries, 14 configured keys). Keep over 5 GiB free before each job. The locked dependencies were unchanged from B14878. Run npm ci if necessary, npm run build:play and then node --import tsx /external/path/visit.mjs /fresh/external/output from that game root. Build estimate/limit 90/180 s, visit 270/540 s; free KiB 6513252 and 6513256, respectively. The proof checkout is not the game checkout.

Offline: from the proof root run node tests/paid-glass-visit-b14886/check.mjs. From this evidence folder run sha256sum -c SHA256SUMS.
