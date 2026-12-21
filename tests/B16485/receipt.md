# B16485 — Who started the cut?

At base 0f907aa6ccf50eb5242916349b1d7dbe2f821312 a scripted cut could acquire a hand owner only because a hand successfully cut the same man in the same tick. Regression eb61ec7396b143acc5bea68a3ba86dbdaceeebe8 reproduced two failures out of five. Correction 7ffccaf3506d03df5f585ab493321ac4d345b7cc changes only src/shop/system.ts. A local index and order ID identify the exact loop newly emitted inside physical giveUse. A join adds contact, not provenance. No extra world fields or event edits.

## Witness

Two bought pairs, staged held positions and drawn heads; production hands, press reader, shop, sound player and a fake Web Audio graph. At tick 1201 a script cuts Donnie's whole mustache and a hand cuts the middle third of his mullet. Both effects land: donnieMustacheWhole false, donnieMulletCut true and donnieMulletMask 1. The sole Donnie play precedes the hand's clip.on. Vince joins at 1203, Donnie's hand switches off at 1205 and Vince's at 1207. The same original play remains connected through handoff. Both keyed loops play and stop exactly once.

| Origin and hand join | Panner x after handoff, before → after (m) |
| --- | --- |
| Script cut only; simultaneous | −0.4 → +0.4 |
| Script motor and cut; simultaneous | −0.4 → +0.4 |
| Script motor and cut; join one tick later | +0.4 → +0.4 |
| Script motor only; physical cut | −0.4 → −0.4 |
| Both physical | −0.4 → −0.4 |

Donnie is +0.4, Vince −0.4. The delayed case starts the scripted motor to sustain the cut, with hand steps and final stop one tick later. Scripted motors retain no physical owner. Hand-started cuts retain their original generation through bought.1 → bought.2 even with a scripted motor. Scripted cuts now have no owner before or after the handoff.

## Evidence

Matched all five logged cases by label: start, end, initial patch state and complete logged clip.* hook arrays compare identically before and after by JSON serialization. This does not claim whole-night log equality. The fixture checks connected node positions, not listening, rendered sound, reach or headset operation.

Three starts with existing dependencies and lazy fetch disabled. See before.log (2 red, 3 green), after.log (35/35 including unchanged B16476, B16483 and B16298) and typecheck.log (stock npm run typecheck, sparse checkout, exit 0). Logs show preflight, timing, exit and hashes; after and typecheck ran at test HEAD with the candidate system.ts in the working tree. No install, build or render.
