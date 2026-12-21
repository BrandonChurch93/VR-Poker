# B16402 — single paid tool, two hands

The executed revision was 9323ec5b4ac9720e8eec6fd5c7d1b6257365b3dc, tree dba3c8eb15fc6cc2762b044f2bffa82c3d4cc461, on lead/join-b16398 at 157a32d30928d2c5db1c9706bcd486ef2e59183a, tree 465bd32fb484477e59584a51904ded4f61167095. Stock typecheck passed. Vitest ran all eight paths in 60.08 s and **failed eight** at the same final cue comparison, handover.test.ts:311. The original expectations used the resulting world clock instead of the input clock. The exact-clock correction in the subsequent commit has NOT been run or typechecked again. No fourth start.

The engine calls each system on tick N, then publishes world.tick N+1 (src/core/engine.ts:80–84). addSound records N (src/core/world.ts:1481–1486). All 60 actual non-set cue tuples in start3.log are exactly (original expected tick minus one, same id, same action). This is a test clock error, not evidence of early audio. The correction uses the upcoming input tick directly, still requiring exact equality without tolerance. The original run completed each path before comparing arrays; the later live-count, playing and bad assertions were not reached. The observations below are from the recorded data, not a passing suite.

## Measured paths

Every row uses a separate unmodified night.later capture-mode world, seed 16402, byHands on and autoplay off. The only supplied press is shop.buy:<item> on input 30. It is a real in-game debit, not menu navigation or real spending. Each world records one money_spent observation at post-step 32 ($20 hairspray / $40 extinguisher), one bought.1, one deliberate set-down, a distinct pickup by the peer after sleep, two fresh activations and no duplicate loop. Each stop has fadeTicks 3. All cues use thing:bought.1. The tank is pinned only once. No stock fixture, game logic or sound implementation changed.

Times in the hand columns are post-step world ticks; loop columns are raw sound ticks [play,stop). The first release is a deliberate set-down in every row. Last release is a set-down on desktop, tracking loss on controller.

| Tool | Input | Order | First hold | Second hold | First loop | Second loop | Peak arm mm |
|---|---|---|---|---|---|---|---:|
| Can | Controller | L→R | 975–1134 | 1302–1410 | 1053–1083 | 1379–1409 | 540.000 |
| Can | Mouse | L→R | 1072–1392 | 1650–1933 | 1199–1229 | 1777–1807 | 559.999 |
| Can | Controller | R→L | 966–1125 | 1290–1398 | 1044–1074 | 1367–1397 | 540.000 |
| Can | Mouse | R→L | 1059–1406 | 1655–1911 | 1186–1216 | 1782–1812 | 559.999 |
| Tank | Controller | L→R | 1019–1220 | 1427–1542 | 1117–1159 | 1499–1541 | 624.039 |
| Tank | Mouse | L→R | 1089–1433 | 1734–1990 | 1228–1270 | 1849–1891 | 561.250 |
| Tank | Controller | R→L | 1014–1215 | 1419–1534 | 1112–1154 | 1491–1533 | 624.039 |
| Tank | Mouse | R→L | 1087–1431 | 1717–1973 | 1226–1268 | 1832–1874 | 561.227 |

The 11,172 prop ticks include 3,572 held ticks (3,476 fully seated) and 576 live-loop ticks. The per-tick diagnostic maps are empty. The fingers are checked on every held tick, including blend: shown curls on table body for the can and the independent 698-triangle shop mesh reader for the tank. Max stock signed depth was −0.01287 mm; max seated thumb gap 2.092 mm; tank index-to-lever gap ≤0.186 mm pressed and ≥10.568 mm released; thumb/middle opposition dot ≤−0.7638. Minimum hand/hand gap 35.763 mm, hand/head 123.044 mm; no positive hand depth into felt. Wrist-relative object attachment error below 0.00008 mm.

**Reach is not cleared.** Both tank routes exceed the 560 mm arm sum (src/hands/sleeve.ts:24–25); peak shoulder-to-wrist is measured across both hands throughout the run, not localized to one stage. This is not a finding about hardware. The synthetic controller path does not apply the special left-tank height cap used for inspection in B12367. No assertion or path was relaxed to make it pass.

Controller input is scriptedHands fingersOnly → emulatedController → headsetSource, with a synthetic lean, squeeze and trigger. After the second activation only its controller loses grip pose for one tick. The tracked peer stays open. For 45 tracked ticks the returning side stays closed, awaitingOpen without pickup; the following opening clears that flag. No claim about a peer already closing within the 0.25 s acquisition window. Mouse input uses mouseHands pointer moves, down/up, E, T and Tab. Tab parks the original hand for 52 measured ticks without transferring the object, silences it, then a new down resumes the original carry before the deliberate up. No physical headset, XR session, DOM, audio playback, render, simultaneous theft attempt or isolated shop mocks.

## Reproduction and attempt accounting

1. Sparse clone with git clone -n --filter=blob:none --single-branch --depth=1 --branch lead/join-b16398 and verify base commit/tree above. Use non-cone sparse patterns from sparse.txt, materialize with git read-tree -mu HEAD; obtain the executed test blob 87a9134b50630b365a990b4ef3b9e29e70a49bbd from the agent branch. The stock toolchain's detached-copy setup uses Git tree metadata only. For this run the 16 entries were enumerated with git ls-tree -r HEAD; only git cat-file blob <OID> into out/b16402/<basename> supplied any file bytes. Verified git hash-object of the detached manifest 2711c8ef8df9cac46f3d4573daa3ab9b33e768d0, SHA-256 862a7e155ab49a70c169ed2262f1b7c2d59941185bee83d1379d0be18fe95f83, and sha256sum -c MANIFEST.sha256 in that output directory (15/15 OK). No original worktree copies. Estimate 4 min, cutoff 8 min.
2. Export VRPOKER_REFERENCE_COPY="$PWD/out/b16402". Node v20.20.2, npm 10.8.2, lock blob 311fe9aedbe1735f976057892739a223459a5644. npm ci --no-audit --no-fund installed 123 packages. npm run typecheck and npm test -- tests/B16402/handover.test.ts failed before cases: missing audio/FORMAT.json, tools/lib/*.d.mts plus a tuple inference error in the new test. Estimate 4 min, timeout 480 s. See start2.log, SHA-256 0f6030b4ca26794521bce4d1220dd4f93ad8236fbf9fe4f6d4b151d7d02379c4.
3. Completed the sparse dependency closure and typed the new tuple; no skipped tracked TS roots (2,693 under src/tests/tools including the new file, plus vite.config.ts). Ran npm run typecheck then npm test -- tests/B16402/handover.test.ts. Estimate 3 min, timeout 360 s. See start3.log, SHA-256 45d990b12814f4fa937ce0ae972e48dde7e2e117ab30770af2a7acda2239fd5e. Before each install/typecheck/test: df -B1 . and require available ≥5368709120 bytes. The smallest recorded value was 17,977,536,512 bytes. No other suites.
