# B14917 · Turning to watch the paid glass

**The glass and Vince are in frame, but the jet is not clearly legible.** The guest can see the raised glass tip against Vince's brow in 07-tip.jpg. Its dark base and the hand overlap the projected path of the liquid. The sleeve fills part of the left side and is visibly stippled at its lower edge. There is no clearly separable stream all the way from lip to face in this full frame. A positive delivery event does not establish otherwise.

## One signed-out visit

Local Chromium, 1280×720, seed 1987, game 07fddeca7cceacc0bdf84c825ecbef0f880dc967, tree 6558cc81396c505f5fa04a864d5effa230dda070, no changes. All six JPEGs are uncropped browser screenshots. The same 16:9 scene as B14901 was viewed at a larger resolution. The new input was the guide's hand switch and drag on empty space. No camera setter, scene writes or modified controls were used.

- Ante, open house card, press Glass and Buy, one $10 debit at 5235. Sal serves bought.1. Close the menu. A blocked fist gesture raises Vince's temper to 2. Use E to reach the paid glass. Left grip from 6564. Image 05-grip at 6664 shows the original table view.
- In the 70 ticks previously spent waiting, Tab at 6664 and mouse up 6674 keep the left hand gripping bought.1. With free right, move to normalized (0.34,0.16), press at 6689 and drag at 6691 to (−0.45,0.95), release 6704. The seated eye stays at (0,1.2,0.9) m but turns 47.4 degrees toward Vince. At 6714, 05-look centers him with the parked glass below the picture. Tab back, point at Vince and press at 6726 to resume carrying. No second glass pickup.
- Aim at his current head at 6734. Hold E at 6809. Re-aim 6909. Image 06-aim at 6999 shows the raised glass, then T down. Image 07-tip at 7035 shows the turn on the single flow tick. Release T at 7035 and E at 7070. Only after the take, release the mouse at 7841.

## What the frame can and cannot show

The recorded hit matches B14901 aimed receipt blob 01d803bcc59f3bc3c8fa2302104e653f687cf946 at commit 0a3771f311db96ded472ec6cca4c052b7ac55052: same tick, head center, paid glass center, endpoint and 5 mL. The checker compares these coordinates and recomputes the lip and jet independently from the bottle-free glass pose. At the hit, the projected points below are inside the frame, measured from its top left. Projection alone cannot determine what is hidden behind an object.

| Point | World XYZ in metres | Pixel XY |
|---|---|---|
| Drawn head | −0.815283, 1.321094, 0.030858 | 637.77, 273.52 |
| Glass center | −0.675301, 1.380935, 0.228555 | 586.98, 177.86 |
| Low lip | −0.706332, 1.384209, 0.184719 | 601.84, 191.08 |
| Liquid endpoint | −0.729011, 1.376175, 0.152680 | 611.10, 208.05 |

The projected lip-to-endpoint chord measures 19.334 px. The recorded endpoint has normalized head radius 1.000194; the independently continued jet would enter the head ellipsoid. One liquid.poured cue at 7035, wetUntil 7514, one hands.drink.vince at 7036 referencing internal 7034, temper 3. H1.11 at 7155, 08-response at TAKE 7241, away 7242, grip clear 7243; H2.05 at 7375. No duplicate reaction or confiscation. The original glass.You stayed on the table.

Space checked, 1 and D swapped one card, A called $20, S showed. The shop returned bought.1 at 12364, on table 12365 and asleep 12380. Another $10 ante led to five new cards with $150 and a $50 pot (10-next at 13987). The view still faced Vince; these are game-state observations, not a claim that all five cards were visible in that picture. Watch, help, leave restored Sit down. No page error, refused game move or retry. No claim about Donnie, real-time playback, headset or sound quality.

## Audit

Run from proof root: `sha256sum -c tests/watched-b14917/SHA256SUMS`, then `node tests/watched-b14917/check.mjs`. BLOBS records original JPEG and receipt Git IDs. The compressed JSON holds input commands, 97 trusted DOM events, flow and wrist samples, projections, marks, dialogue and state changes. Diagnostic steps cover 15,131 ticks; the receipt's world tick labels, not a count from zero, identify events.

Reproduction for an authorized run: exact clean game SHA above, sparse checkout, external VRPOKER_REFERENCE_COPY verified 15 manifest hashes and 14 keys, over 5 GiB free before each job, npm ci then npm run build:play (measured 21.3 s). From that source use `node --import tsx /proof/tests/watched-b14917/visit.mjs /fresh/output`. This external B14901-derived recorder uses the repo's browser client to retain trusted input edges and single-tick measurements. No separate game-testing skill client was available. The visit was capped at 595 s.
