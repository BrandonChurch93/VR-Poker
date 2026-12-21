# B16530 — intact empty bottle, two orders, paid pour

Diagnostic red: 0/1. The physical shop sequence succeeded, but payout and redeal are not proved. Do not merge as green. Tracked parent 34a19feea38c2bc63abf79c4d2563dff8c438bf4 (lead/join-b16527), tree 96f622497704bb2689610a737f968581628c7a40. [Final test](empty-bottle.test.ts), [first log](probe.log), [final log](final.log). No game, stock test, script or pin changes.

## What ran

Three starts counted; no prior identical scenario found. The older priority control assigns fill zero; the six-order mouse case breaks the old bottle. Setup and each run had a 120 s estimate and 240 s hard cutoff. No overruns.

1. Setup 15:01:31–33 UTC. Existing sparse checkout, no install, ignored copies verified (manifest blob 2711c8ef8df9cac46f3d4573daa3ab9b33e768d0 and 15 SHA-256 checks). Package and lock unchanged. Projection 512 MiB; free bytes before verify, fetch and switch: 17230716928, 17230712832, 17230618624.
2. 17230508032 B free, 256 MiB projected. Test 00e7f54e9a696353a2a33701b86411ba1819219a, blob dd4db34ce2880ad2ab98e493cd8844c8424a20c9. Exit 1, 0/1, 6.74 s. At turn 1297 expected a full stock bottle, but setup.ts:16,47 gives 0.4. No grip or purchase reached.
3. 17230422016 B free, 256 MiB projected. Test 6e83e3dbc8eac6713f90c74f9a1ce3ace76d9064, blob a363370a933f0cea18b94389c5f7716984d3cb12. Correct stock fraction, require 300 mL before and 300 mL spilled, still require full paid bottle. Exit 1, 0/1, 60.12 s. No retries left.

Both probes: `timeout -s KILL 240 node_modules/.bin/vitest run --project unit tests/B16530/empty-bottle.test.ts --maxWorkers=1 --retry=0 --no-color`. Raw logs SHA-256: probe 7d9de8a294cd335e3dc8859db08f2a5b2e4c013ec0418726aacabe03534d5d47; final acf8717f5277da9284291ecaa28425b346dd295dc59bc8e63ec085096652c4a2.

## Observations in the final log

Live night.later, seed 1987, page list, autoplay off. Scripted poker hands for ante; emulated headset controller poses, trigger and squeeze for both bottles and actual printed controls. No named grip or injected purchase in that controller interval. No hardware claim. Ticks below are post-step world ticks, one after the game debit event stamp.

- Lines 5–18: first deal 724, player turn 1297. Stock grip 1461, first flow 1563. Body empty 1570 with 294.153920 mL still in neck. Both zero at 1865, 300 mL wet. Returned intact and asleep at [0.328,0.88,0.199] at 2099 and checked dry and reachable through 4200.
- Lines 19–43: open 2150. Lighter tapped Buy 2202, 10 game dollars debited 2269, served 2855. Whiskey Buy 2280, waiting while lighter sliding at 2776, 20 debited 2917, served 3448. Both on felt: bought.1 at [-0.21,0.09], bought.2 at [0.22,0.13]. Same five, pot 40, before_draw You/turn step 11, cash 190 to 160.
- Lines 44–58: controller grip bought.2 at 3672, flow 3739, pour.own 3770, pour.overfill 3860, set down 4200. Measured 242.058696 mL lost, 120 mL into glass.You and 122.058696 mL overflow. Both cues from bought.2. The old bottle stayed empty.
- Lines 59–60: one requested knock at 4200. At 34200 still step 11; logged charges exactly lighter 10, whiskey 20 to house, aggregate including pot 800 to 770, no skipped script lines. Only first deal_done seen. Assertion at test line 250 failed; subsequent assertions did not execute.

## Handoff limitation

The test switches back to poker and queues the knock before the next sample (lines 236–245). That input source was last sampled at tick 1296. In src/hands/sources/scripted.ts:1090–1114, at(4200) advances the private script clock through every missing tick before returning only the final pose. The knock's finite phases (420–433) run inside that catch-up. The test already marked step 11 answered, so no other knock was sent. This explains why the trace of a request is not evidence of a physical strike, game refusal or player-visible lock. No further runs.
