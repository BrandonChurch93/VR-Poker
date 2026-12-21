# B15962 · Start 1 — guide acquisition failed before release

Exact base 74d34482210856925aa1c2b765052797d6907bbd (tree c0b06ed35d099ecf08a4900667892e7d1416d657), with only the new guide-fan.test.ts present at start. Fixture SHA-256 cc0a440d38343b210b2050f7f96e69fb6f672aba210ff4939a28f0b5d79849b4. Same references tree as the verified B15955 archive copy, 15/15, same installed lockfile. No product edits, old test launches, tracking interruptions, purchases, builds or renders.

December 21 2026, 01:25:59.217–01:26:10.768 MT; 6,946,762,752 bytes free at start. One supervised process group, 35 s estimate / 70 s hard kill, 11.519 s wall, exit 1. From repository root, with VRPOKER_REFERENCE_COPY set to the externally verified copy:

    timeout --signal=KILL 70s node_modules/.bin/vitest run --project unit tests/B15962/guide-fan.test.ts --maxWorkers=1 --retry=0 --no-color

[Combined output](start1.txt), removing ANSI codes, absolute directory and padding; original log SHA-256 177ebf3aaa819df55c22cdcb61cb2e355a31833c685c5827eae0c656b1175f1e. The console's runner clock is UTC.

At live seed 1987 draw tick 2061, five dealt cards were in the left fan. The emulated right controller followed a planned approach for the ranking guide; the game saw only poses and axes. By 2159 it held house_card instead. No ranking acquisition, no throw, no measured return or recovery. Five unchanged IDs, $190 per player and $40 pot ($800), 19 physical stacks each plus 4 pot; no monitored card or hit cues during this setup. That is not a fan-return failure or pass.

The [two sheets](https://github.com/BrandonChurch93/VR-Poker/blob/74d34482210856925aa1c2b765052797d6907bbd/src/scenes/table/layout.ts#L377-L385) are adjacent. [Grip planning](https://github.com/BrandonChurch93/VR-Poker/blob/74d34482210856925aa1c2b765052797d6907bbd/src/hands/poses.ts#L157-L162) targets a carried offset; [live choice](https://github.com/BrandonChurch93/VR-Poker/blob/74d34482210856925aa1c2b765052797d6907bbd/src/hands/system.ts#L823-L840) uses the actual pinch point in sheet space, then proximity. This run did not measure pinch location at closure, so the wrong selection alone does not prove a product defect. No retry.
