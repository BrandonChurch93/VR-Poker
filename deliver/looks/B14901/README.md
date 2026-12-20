# B14901 · A near glass is not a wet face

Two fresh signed-out Chromium contexts on one local 960×540 play build of 07fddeca7cceacc0bdf84c825ecbef0f880dc967, tree 6558cc81396c505f5fa04a864d5effa230dda070. The original B14886 rail pour no longer provokes Vince. A deliberate pour toward his head delivers 5 mL and causes exactly one reaction, one confiscation and one return. Both paths continue through showdown, a second ante and voluntary exit to Sit down. No retries or gameplay errors.

## Inputs and controls

Seed 1987. All ticks below are post-step world ticks unless noted. Both visits paid the $10 ante at 3690. Right took the house card; F, Tab and mouse release freed left to press Glass and Buy on the printed card. One $10 debit at 5235, one order (orderN 0, orderOf 1), one purchased glass bought.1 at 5765. Close the card, Tab left, aim at Vince, E + Shift+G, release E. One hands.fist.vince at 6179 raised temper to 2. H1.05 “Slow.” began at 6190. Reach with E, re-aim, hold the purchased glass with left from 6564 and release E. The original glass.You stayed untouched at half fill.

- Rail: wheel −900 at 6664. Aim at (−0.56,0.74,0) m at 6734 and 6909. The JSON inputs through E release (`jq -c '.inputs|map(select(.[0]<=7070))'` including trailing newline) hash to f9dc48c5086540dda0b8157cf3f27536381a346a9a38b0b107a98f0573d11993 on both this receipt and B14886 raw blob f3a362d33ab9c6e45cb09c200f9d03e29ec620d3 at 2bc15446467c3ee37ca570ff30822afb7ed16189. The earlier false credit remains a failure on that older game.
- Aim: no wheel. At the same ticks point at the current drawn head center, first (143.719,154.823) px then (31.687,98.256) px. No world edits, camera relocation or fabricated contact. The hand stayed within 560 mm of its moving shoulder throughout the recorded grip, aim, pour and response samples.
- Both: trusted E down 6809, T down 6999, T up 7035, E up 7070. T was held for 36 ticks entirely inside the lean. Only one flow tick (internal 7034, observed 7035). No alternate T-before-E sequence was attempted. Rail mouse release 7720; aimed mouse release 7841 after confiscation.

## Where the liquid landed

| Measured on tick 7035 | Rail | Deliberate |
|---|---|---|
| Center-to-head distance | 293.511 mm | 249.519 mm |
| Lower lip XYZ, m | −0.550913, 1.209199, 0.017145 | −0.706332, 1.384209, 0.184719 |
| Endpoint XYZ, m | −0.550913, 0.752000, 0.017145 | −0.729011, 1.376175, 0.152680 |
| Minimum normalized head radius along projected jet | 1.778586 | 0.377175 |
| Destination | wetOn rail, wetL 0.005 | deliveryMan Vince, deliveryL 0.005 |
| Vince wetUntil / temper | null / 2 | 7514 / 3 |

The table's generic spill row says “felt” on both paths: it describes the vessel's support, not the liquid endpoint. The checker independently samples the ballistic continuation at 0.1 ms intervals up to 150 ms or 220 mm horizontal span. Radius below 1 means entry into the turned head ellipsoid; the actual hit terminates near its surface (radius 1.000194 on the post-step pose). This does not establish that every pixel is correct. In 07-tip the rail stream is visible, but the deliberate lean places the glass and stream outside the first-person frame with only part of Vince in view. The hit finding is based on pose and delivery data, not an inference from an image.

## Response and recovery

Rail produced the ordinary raised-glass toast (glass.up 6851, C3.06 “To your health. You'll need it.” 6896), not a wet reaction. There was no drink event, liquid.poured cue for Vince, wet mark, additional temper, confiscation or return. The glass stayed available.

Aim produced one liquid.poured cue at 7035, one hands.drink.vince at 7036 referencing 7034, H1.11 “You missed the glass.” at 7155, TAKE bought.1 at 7241, away 7242, left grip clear 7243. One temper.vince.3 at 7290 answered that same event. H2.05 “You get it back after the hand.” began at 7375. No dodge, duplicate bump or duplicate answer. These are recorded dialogue starts, not a listening test.

Space checked, 1 and D exchanged one card, A called $20, S showed. On rail/aim respectively: checks 7954/8073, swaps 8654/8773, calls 9755/9874, hand end 12244/12364 with $160, second $10 ante 12507/12627. On aim only, the shop returned bought.1 at 12364, physically on table 12365, asleep 12380. Both reached five new cards, $150 seat, $50 pot and bought.1 on the table at 0.479167 fill. W, H and holding L exited. Both lobbies restored the enabled Sit down button.

## Files

Original stills and compressed JSON receipts were pushed in 0a3771f311db96ded472ec6cca4c052b7ac55052. Each receipt contains stamp, inputs, trusted DOM timeline, changes, every grip-to-response sample, events, marks and shot ticks. Rail recorded 81 trusted events, aim 80. The diagnostic clock advances game ticks only; only ordinary DOM inputs act on the game. The external B14886-derived recorder uses the repository launcher because a game-testing client was unavailable and matching the exact tick and trusted edge sequence was essential.

From the proof root run `sha256sum -c tests/glass-visitor-b14901/SHA256SUMS` and `node tests/glass-visitor-b14901/check.mjs`. For an authorized reproduction use the exact clean source above, verified external VRPOKER_REFERENCE_COPY (15 hashes and 14 keys), over 5 GiB free before each job, npm ci and npm run build:play (22 s, clean stamp). From there run `node --import tsx /proof/tests/glass-visitor-b14901/visit.mjs /fresh/output rail`, then use a different fresh folder and aim. These runs were bounded to 475 seconds each. No production, pinned test, rule or deployment changes.
