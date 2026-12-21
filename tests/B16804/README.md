# B16804 — joined development runtime

Pass on the exact detached [B16803 join](https://github.com/BrandonChurch93/VR-Poker/commit/bceb46ab6108e6d2749722aef43e67c761866c65), not an inference from separate parent tests. Commit `bceb46ab6108e6d2749722aef43e67c761866c65`, tree `855c4d16af1c29fcf38db3e9f2f9cd28f32657ea`. Ordered parents `de8a1651407949dfd644b549e326d9aca84a5f50` and `02e3dbed8c783bf456976ccf1e2c79d79794f4b9`. See scope.json for both parent comparisons and combined.log for Git blob IDs and source SHA-256.

## Results from the third start

- Strict project typecheck passed in 10.233 s. Targeted Vitest passed 196/196 across 19 files in 98.244 s wall, serial, without filters on individual tests.
- 114 release/crowding checks include 29 B16785 cases. The bounded scripted release recovered the can at tick 5824 after the single woke and settled. This checks model allocation, not pixel visibility.
- 82 audio checks include 9 B16798 cases and all 6 B16312 line guards. An attached reaction followed the moving source, held through unavailable readings, recovered and detached. Explicit placement and ordinary speech were checked separately. This is fake-audio graph evidence, not headset or listening evidence.
- Mandatory unmodified tests/room.shaders.test.ts passed 2/2 serial, 10:33:18–10:37:00 MT, 221.067 s wall. Rough 31.193 s: 142 compiled, 71 linked, wall RGB 117/84/60. Film 181.239 s: 216 compiled, 108 linked, RGB 116/83/59. Each drew a developed print, reported six slots and zero shader, console shader or GL errors. The bundler logged an inlineDynamicImports deprecation warning.

## Attempts and commands

December 21, 2026, Mountain Standard Time. All three starts counted. The commands below were run in the external workspace with pipefail. Logs are raw; final.log retains terminal escapes from test output. The exact final driver is saved as shader04.sh.txt, not installed in the tested tree.

1. 10:30:05–10:30:05, 4 min estimate / 8 min limit. `timeout -k 5 480 bash join04.sh join04 2>&1 | tee out/B16804/setup.log | tail -16`. External wrapper parse failure (line numbers copied from a numbered listing), exit 2 before setup.
2. 10:30:33–10:31:09, 9/18 min. `timeout -k 5 1080 bash combined04.sh join04 2>&1 | tee out/B16804/combined.log | tail -22`. Setup passed, including exact parents, sparse checkout, package hashes and npm ci --ignore-scripts --no-audit --no-fund. A leftover standalone line number at wrapper line 85 caused exit 127 before types or tests.
3. 10:31:29–10:37:00, 14/28 min. `timeout -k 5 1680 bash shader04.sh 2>&1 | tee out/B16804/final.log | tail -25`. Authorized combined final start, exit 0. Reused the unchanged clean checkout and installation. No fourth start.

The detached reference copy was created by blob IDs from tree `4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798`, manifest blob `2711c8ef8df9cac46f3d4573daa3ab9b33e768d0`, with 14 keys and 15 checksums. VRPOKER_REFERENCE_COPY pointed only to that copy. Disk free was 10,890,616,832 bytes before setup and 9,600,950,272 at the final check. Git auto-GC and automatic maintenance were disabled. No standalone night, extra render, release or deployment.
