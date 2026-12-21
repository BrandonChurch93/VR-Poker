# B16658 · Joined dart sound and draw checks

The [joined build](https://github.com/BrandonChurch93/VR-Poker/commit/bce6a38ce4e8fdbc14f8894ad66dc21020ae9c76) passed full TypeScript checking but failed one of 120 selected tests. The two new files passed: [palm positions](../B16641/palm.test.ts) 2/2 and [crowded draws](../B16644/dart-draw.test.ts) 7/7. The single failure was a mixed ball/dart simulation, not a timeout.

## Run record

Target: lead/join-b16654, tree ea97d8b0adc45c7e26137505df60467a9af4d00d, parents fc110fb83072a5558cde5481986a4b334735e54f and e27a293fcc0c04f83f1c93a389ab872c98a82fac. The tested checkout was clean before and after the check. No local copy of the target commit or earlier check on this pin before setup. Reused installed dependencies (Node 20.20.2, Vitest 4.1.12), Git lock blob 311fe9aedbe1735f976057892739a223459a5644, npm offline. VRPOKER_REFERENCE_COPY pointed to the external copy under out/work from Git tree 4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798; manifest blob 2711c8ef8df9cac46f3d4573daa3ab9b33e768d0, 15/15 hashes checked.

| Start · Dec 21, 2026 UTC | Estimate / cap | Growth above 5 GiB | Result |
|---|---|---|---|
| 1 · [Setup](setup.log), 15:47:04–07 | 120 / 240 s | 2 GiB | Exit 0. Confirmed remote tip, new branch and clean pin. |
| 2 · [Failed preflight](preflight.log), 15:47:24 | 240 / 480 s | 1 GiB | Exit 128. My input list incorrectly named vitest.config.ts. No compiler or runner started. |
| 3 · [Combined output](units.log.gz), 15:47:43–15:50:02 | 240 / 480 s | 1 GiB | Corrected only the preflight path to vite.config.ts. Full tsc --noEmit exit 0; one stock vitest run exit 1, 15/16 files and 119/120 tests passed in 126.53 s. |

The log records all 16 test paths, blob checks, commands, free bytes and exit statuses. Unit coverage also included B16630, B16613, B16629, B16590, B15650, B15638, shop-repeat/handoff, shop.dartserve (28/28), shop.catch, shop.stuck, shop.bounces, shop.ballback, dart-hearing/flight and men.catches. No timeouts changed, no runner overrides, no full night, browser, render or retry. These are separate simulations, not a combined observation of pixels and audible playback.

## Mixed carry failure

In [B15650](../B15650/mixed.test.ts#L318-L328), one test took 20.645 s and failed nine soft assertions. The first at line 318 expected palm ticks [2913,3220] but got [2913]. The ball was caught at 2913; the first dart bounced at 2931 while the ball occupied the hand. The second dart launched at 3209. Vince was idle at 3212, adjusting his cuffs by 3216, and still adjusting them at impact 3219. The measured preFree was false, contrary to line 323. Tick 3220 produced a bounce instead of the expected catch. There was no board credit. The simulation reached hand two at 7916. See raw lines 163–166 and the runner's failure block.

This is consistent with the [cuff reservation](../../src/shop/system.ts#L1588-L1595), but the exact actionUntil is not in that trace. The [earlier green](https://github.com/BrandonChurch93/VR-Poker/blob/6824ebd1cf6b2fd3b4011bea6e38db0e08767784/deliver/looks/B15650/green.md) had six catch pose samples on the same test blob. [B15966 on J](https://github.com/BrandonChurch93/VR-Poker/blob/325776c1317dcf5105a0c4cd70489e7c39f6fea7/tests/B15966/README.md) already recorded cuffs at 3219, then a catch with no pose samples. I found that earlier mixed-case closure only after selecting it in this joint check. This is not a new isolated trial, and there is no direct-parent mixed result here to attribute the difference to either join. Keep the red; no further attempt.

## Integrity

Read-only receipt audit budget 45 / 90 s. The terminal preview was truncated, but tee captured complete combined stdout and stderr before preview limits. The compressed log round-tripped byte-for-byte against the original, including the banner, ANSI sequences and original assertion formatting. SHA-256:

- setup.log · 1,941 bytes · 9484e9befaad88ffe651734d7437a3c432c9812271529cd3e396c51b0cd1097b
- preflight.log · 1,811 bytes · 90923b8027a442a1f130deb72cfc77b8e558d8bf97aa50dd88d8989b2188d244
- units.log.gz · 22,564 bytes · c3b4535987a2cf00f6eae9ed1cb16b29a739d040b0af1f91f6cff25a70c6ec64
- Decompressed units.log · 174,571 bytes, 818 lines · b47352d32eee267258fe4f31a45bdc216526d8f29465cd0b21c859eac3b58316
