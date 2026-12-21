# B16934 — full mouse-source retreat through the first deal

PASS on [36d0cbae36edd8fb28d4f4864fea8d74443884a8](https://github.com/BrandonChurch93/VR-Poker/commit/36d0cbae36edd8fb28d4f4864fea8d74443884a8), tree 5f8d83b8bfca0389e0866a49f08fe4902bc34e2f. Setup under 40 s, then one 17.056 s run at 12:10:36–53 MT, Dec 21, 2026; both estimates 40 s, caps 80 s. Command from repository root: `timeout -s KILL 80 node_modules/.bin/tsx tests/B16934/regression.ts`. The trace includes the script digest, measured poses, sound rows and exit status.

Seed 877, night.first in live mode using the real engine stepped at 60 ticks/s, normal mouse source and poker shortcut reader. Autoplay off. The test projects card controls and tracks the moving head; it does not seed a bottle, force a pose, inject a purchase or set hair. The purchase approach derives from [B16870](https://github.com/BrandonChurch93/VR-Poker/blob/d1c74514dab74c8b997c3959b30cfef646725696/tests/B16870/trace.ts). The two-leg carry, dwell, every-tick grip checks, landing and subsequent handoff to poker are the new question. No rendering or browser dispatch; event gain is not a playback measurement.

| Game tick | Observed |
|---:|---|
| 4480 / 5035 / 5276 | $30 tonic purchase, delivery, sole acquisition of bought.1 in right hand |
| 5494 / 5959 / 6030 | Cap opened, separate $20 hairspray order to bring Sal close, trigger held |
| 6433 / 6445 | One splash and growth at Sal’s head, then G5.13 from Sal.mouth, gain 1, not flagged silent. Sal’s head moved 159.08 mm from the start of tracking. |
| 6521 / 6598 | Withdrew toward (.74, −.37), then carried toward (.48, −.74). Same bottle in hand. Peak held centre step after contact 73.3324 mm. |
| 6599 / 6626 / 6632 | Mouse up, sole release into air 27 ticks later, then asleep on table at (0.3655467, 0.82, 0.3168181) m. |
| 6734 / 6825 / 6991 | G5.r02, G5.14, G5.15 at gain 1 without silent flags |
| 6821 / 7312 / 7793 | Player paid $10 ante, first of 20 deal cues, player’s first betting turn. Both hands empty, bottle settled, hair still grown. |

The test counted 193 ticks held from contact and 1,168 empty ticks from release, with one open, one splash and one growth. The release delay is measured for this exact path, not the 15-tick delay in the separate fixed-head bench. This establishes no guarantee about a live browser, device audio, or other seeds.
