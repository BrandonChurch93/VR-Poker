# B16767 · Independent check of the B16766 cuff reservation join

PASS: full tsc --noEmit and 49/49 tests across seven unchanged files. Tested clean detached f36fc40a05832a91e4353d21fe4fe67fd445319c (tree 23029a520f27f572bf1197df3a23e3105066fa73), not the later evidence commit. The join changes shop logic, not shader text. No assertion about peanut carry, held lines or a full night.

## Evidence

- [Setup](setup.log) and [file checks](files.log): detached reference copy, 15/15 manifest entries and 14/14 keys; test and 12 men's model hashes compared with HEAD. All 7,726 tracked files in src, tools, tests, public, config, script and sound present. Main rules fetched at dfb7e85d and rechecked at 89c0ba84 before posting; no intervening AGENTS, addenda or house rule changes. No main merge into this pinned proof.
- [CPU output](join.log): 10:00:20–10:03:31 MT, Dec 21 2026. Full tsc exit 0 in about 10s; five stock suites 41/41 in 178.69s. No parent module, injected substitute or changed fixture.
- [Browser output](browser.log): 10:03:38–10:09:13 MT, serial. Unmodified 015 shader check 2/2 in 210.94s; dart spacing 6/6 in 119.64s. Two suite processes with a frozen site each, not one build per tier. The inlineDynamicImports warning was a deprecation notice.

| File under tests | Pass | Measurement |
| --- | ---: | --- |
| B16762/reservation.test.ts | 2/2 | Rough Vince: six isolated cases. Active cuff during impact 3219 gives only bounce at 3220, no held pose, board or G3.05. Free, new-pick and expired controls each held 24 ticks with six poses, palm at 3220 and board at 3256. |
| B16747/dual.test.ts | 7/7 | Rough and film: 79 paired matrix comparisons each, zero max differences; peak 39.300 mm. |
| men.catches.test.ts | 2/2 | Six routes per tier including two bounces, both wrists and out-of-order seek. |
| shop.dartserve.test.ts | 28/28 | 16 distinct rough simulations reused by assertions; zero undrawn ticks reported in every trace. |
| shop.darts-live-gap.test.ts | 2/2 | Mouse-driven turn and gap, plus floor recovery and rail. |
| room.shaders.test.ts | 2/2 | One frozen build, two tiers; room.v1, room.v2 and seven eyes-frame still requests each. Six print slots and one developed photo drawn per tier. |
| shop.dartsapart.browser.test.ts | 6/6 | One eyes still per tier at tick 1080, 1360×765. Film cloth pixels 3/113 and 3/112; rough 3/112 and 4/112. Both 2.49 mm out versus 5.00 mm permitted. |

Rough compiled/linked 142/71, wall RGB 117/84/60. Film 216/108, wall 116/83/59. Shader, console shader and GL errors zero on each. Coverage is the exercised views only. The 20 explicit browser still requests do not count underlying samples, CPU pose evaluations or an extra 015 §2.1 shader-change proof.

## Execution

Three starts including setup: estimates/caps 3/6 min, 6/12 min, 8/16 min (browser split 5/10 and 3/6). No overruns. Free space exceeded 11 GB before launches, with projected growth below 2 GiB and 5 GiB reserved. Logs captured outside the checkout and imported after clean status checks, stripping terminal codes, trailing whitespace and the shell startup preamble. Commands are in the logs; VRPOKER_REFERENCE_COPY pointed to out/work/B16712 and B16747_PARENT was unset.
