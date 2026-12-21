# B15922 · Solitary wall hit by the later paid ball

**Red on Q at wall.test.ts:98, position only.** Q f009d923403c5fecf2e8682c9078399e224470be, tree 20a221c145874deb7204d7c6f98fdfc0725ac633. The frozen observer [126da142d](https://github.com/BrandonChurch93/VR-Poker/commit/126da142d2c4c8d48c283f835cac985145426ff5) adds only the isolated config and test. SHA-256 test 2f2e8531cdd609a69ed04d1d4a2c8b3d0c7f61afa7c87464b76ee09afe782a05, config 2dc26ae017130d1117ca56fd0b14086dc66fb10d6adb6df2e0c056fb2fd4737b. Git blob check: 685 Q files across src, config, package and lock, shipped timing manifest (48219cb8271a9cbd58860769acc8e16d03320886). Existing Node 20.20.2 and Vitest 4.1.12. No visual assets needed.

## Bounds and journal

No prior dedicated later-paid wall identity run found in available history. Existing tests/shop.bounces checks the reporter, hands.mouse-dartboard one thrown ball, shop.engine-integration an explicit wall hook. B15881 passive drops and shakes exhausted 3/3 (no wall); never repeated. Count [B15915](https://github.com/BrandonChurch93/VR-Poker/blob/356110b7e1ef7dad5ae1235fd7f42770ed33a3c3/tests/B15915/RESULT.md) as wall observation #1: 14.543 s; initialized free bodies rather than delivered purchases. This is #2 overall, first dedicated wall-only observer. No timeout and no retry. At most one further run if explicitly authorized.

2026-12-21 UTC 07:56:04.158–07:56:20.710, command 16.539 s (Vitest 15.92, test 11.366), estimate 25 s, hard 50 s, exit 1; 16,447,967,232 → 16,444,829,696 free bytes. One worker, one test, two matched arms. No installation, media, native playback, browser, listening, headset or paid work.

    NO_COLOR=1 timeout -s KILL 50s npm test -- --config tests/B15922/isolated.config.ts tests/B15922/wall.test.ts --maxWorkers=1 --retry=0 --no-cache --reporter=verbose

## Trace

Both arms used startNight live night.first, seed 2, byHands, no autoplay. readTheList: 772 items; 635/657 timed lines, 597 word rows kept. At the player's ante prompt send shop.buy:ball twice, each after the preceding handoff. Each arm observed money_spent ball $10 at world read ticks 3625 and 4217 and delivery counts at 4156 and 4960. Both actual table bodies settled. At tick 4961 only the moving body's initial position [.14,1.25,.79] and letFly velocity [0,.25,4.5] supplied. No generated hit, injected hook, input-gesture claim, altered physics or post-release trajectory changes.

| Observation | Later ball moving | First ball moving (control) |
|---|---|---|
| Sole wall hit, tick 4976 | bought.2 | bought.1 |
| Idle ID and position | bought.1 [.21,.77,.12] | bought.2 [−.18,.77,.07] |
| Impact substep, 4.476061896791414 m/s | [.14,.963538888888889,1.97] | same |
| Moving body at shop sync | [.14,.9569666666666667,1.9668916236827838] | same |
| Event at | [.21,.77,.12] | [.14,.9569666666666667,1.9668916236827838] |

Each raw hook is exactly `{"id":"ball.wall","tick":4976,"source":"ball"}`, no at field. Each emitted one sound play at 4976, source ball, group shop, rank [2,1,0], take 0, gain 0.973556, rate 1, null key, no loop, zero offset/fade. Neither row followed the body one tick later or duplicated. The expected position is the post-step snapshot used by production for positional passive sounds, not a substep or a moving source.

Q src/shop/hears.ts:2171–2184 identifies the body; system.ts:1310–1311 passes it. Engine.ts:984–989 stores speed but omits ball.wall from noiseThing. At 2054–2066 the resolver consequently receives the kind; 2334–2337 picks the first such thing. Only the first mover is correct. The scripted bounce (items.ts:376–384) is a different path. Proposed scope: include ball.wall in the existing private per-hook association, retaining finite non-away same-kind checks and current fallback. No changes to caps, row order, force, clock or rank policy.
