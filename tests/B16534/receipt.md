# B16534 — Controller pickup, inspection and return

44/44 stock cases passed at 99852cea494cc8643517859340c9c6b13539765f, tree 5e587566ebe07ce235f1ef54f54cffc85e758380. [Original test](../hands.b12367-shop.test.ts) blob 6082f513eed5ad7db5d2e507d106a58c9185f5ca, unchanged including all assertions and the 60 s per-case timeout. One test start. [Raw Vitest output](vitest.log), SHA-256 946ec2b8bddc9c936ff1661ba42e06496ac550bc50d5595653d08982404a8a93.

## What passed

The stock file reads the sound list, starts night.later (seed 1987), presses buy for each paid delivery and drives emulated controllers with scripted poses and a leaning head. All 18 configured purchases plus seat keys, glass.You, whiskey_bottle and lighter appear exactly once per side. Cross-checked the 44 SERVED rows against the config and four seat IDs: no missing or duplicate pairs, no errors, no lost tracking or wrong holds. Each had one grip, 135–257 held ticks equal to release minus grab, 129–251 seated samples and six blend ticks (limit seven).

| Logged maximum | mm | Stock limit, mm |
|---|---:|---:|
| Thumb from seat, quarters both sides | 7.977 | 8 |
| Skin depth, right darts | 3.083 | 4 |
| Return distance, left clippers | 1.090 | 2 |
| Floor release height, right boombox | 1.848 | 2 |
| Wrist reach, right extinguisher | 542.182 | 560 |
| Input wrist reach | 540 | 560 |

The closest thumb result is only 0.023 mm below the limit at logged precision. Assertions use unrounded values. This is pickup, inspection and set-down in a simulated night, not a physical headset measurement, an item-use gag, proof of optimizer branch coverage, or a payout/redeal test.

## Execution

Dec 21, 2026, Mountain time. Minimum 5 GiB plus projected growth before each start. Existing locked modules (Node 20.20.2, npm 10.8.2, Vitest 4.1.12); no install. Detached VRPOKER_REFERENCE_COPY verified by raw blob IDs and 15/15 SHA-256 checks, manifest 2711c8ef8df9cac46f3d4573daa3ab9b33e768d0. No approved checkout.

| Start | MT | Estimate / cap, s | Free bytes / growth | Exit |
|---|---|---:|---|---:|
| [Sparse setup](setup.log) | 08:04:27–29 | 120 / 240 | 17,960,460,288 / 512 MiB | 129 |
| [Authorized setup correction](setup2.log) | 08:04:45–46 | 120 / 240 | 17,960,640,512 / 512 MiB | 0 |
| [Single launch](launch.log) | 08:04:46–08:06:22 | 300 / 600 | 17,960,603,648 / 1 GiB | 0 |

First setup stopped after switching to the pin: sparse-checkout add rejected --no-cone. The checkout was already non-cone. Second setup omitted that flag. Neither setup ran a test. [Launch script](launch.sh) ran from clean repository root with detached copy set and lazy fetch disabled: `npm test -- tests/hands.b12367-shop.test.ts`. Wall 95.807 s, Vitest 93.37 s. No retry.
