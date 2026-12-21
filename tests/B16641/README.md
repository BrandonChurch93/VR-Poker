# Purchased dart catches

Base 93c72d4b7ee899066456d27a9d1af3d373297635. Red 8618c2e5346399ef8890e6450827da4030fb1e9b. The combined run used that same test with only src/shop/engine.ts and src/shop/system.ts changed. Both logs include the commands and raw output.

The night.later game, seed 1987, reads the audio list, buys darts through a press, then takes and tosses a served dart through the scripted hand. Neither test writes the catch or moves a thing. Each man has one table hit, one new held dart and one palm play on the first held tick. The distance from that play to the held dart changed from 309.8 mm to zero for Vince (1127), and from 275.0 mm to zero for Sal (1124). Both retain their man as source, gain 1, rate 1 and take 1. No body hit sound, bounce or player bull. Vince's single board play at 1163 still matches the landed pose. Sal has no board play.

| Start | Estimate / cap (s) | Growth | Free before (bytes) | Wall (s) | Exit |
| --- | --- | --- | ---: | ---: | ---: |
| Branch and expose unchanged B16590 test | 30 / 60 | 256 MiB | 17916923904 | 0.204 | 0 |
| Red | 60 / 120 | 256 MiB | 17916948480 | 9.820 | 1 |
| Scoped strict TypeScript and Vitest | 240 / 480 | 1 GiB | 17916854272 | 126.538 | 0 |

Both red failures were on palm position. The final 87 tests in nine collected files passed, including B16590's unchanged delayed ball seat guard. Ten filters were supplied; B16630/vince.test.ts was outside the sparse checkout and did not run separately. The new Vince case directly checks the landed position. TypeScript covered both changed modules, the regression and their imports, not the entire repository. Simulation evidence only. No further starts.
