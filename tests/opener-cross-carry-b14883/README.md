# B14883 · Clear cross-table opener carry

Both hands now reach the requested free patch at **(155,275) mm** without exceeding the 560 mm arm. This is live engine input via the desktop mouse source, not a browser or rendering claim. No hand, object, game state, rule, timing or pose was injected.

## Versions

- Control: 478354a5b860175f1e2cdcd91d4d7bb4d22059d6, tree 23acd77f3005f82551d368aaced661399f4bd5ea.
- Game only: 8d38f3f76a678dc55554d12f0594ea738d6e7820, tree b8ee13c1c9c4576f50ab5f32df7e79ac61135a19. Only src/hands/sources/mouse.ts changed.
- Regression only: 0231ebedd0259a46b0f39437387d01353be375dc, tree 7cb0754c2af2552302e55e7477377985a66a63fd. Same trace blob c356be32a7242a9b00f7316559b33f9ef16b0dbb in all three runs.

## Cause and scope

The opener was already in the hand on the way to a legal spot. The wrist left the seated arm before button-up, so the existing release-only support came too late. Moving just the wrist back would change the landing. The first production attempt uses the existing sightline-following shoulder lean during an eligible seated drag and retains support for clearance and withdrawal. It does not change the view controls, arm length, collision geometry or solver. Manual lean, cap targeting and busy opposite hands are excluded from this new initiation path.

## Measurements

| Retaking hand | Control ticks beyond reach (inclusive) | First / maximum mm | Fixed peak mm, whole drag / from up | Up / release / sleep | Peak lean mm |
|---|---|---:|---:|---|---:|
| Left | 2107–2239 (133) | 560.057 / 661.610 | 537.703 / 512.044 | 2199 / 2215 / 2224 | 161.610 |
| Right | 2152–2238 (87) | 560.934 / 577.430 | 553.443 / 553.443 | 2211 / 2227 / 2236 | 77.430 |

The independent trace starts 119 ticks before up; the original geometry second-placement summary starts at up. The left approach peaks at tick 2098. Both checks extend to up+120. Peak wrist speeds across both hands after release were 2.199987 and 0.806762 m/s respectively. Head speed stayed within 0.700 m/s and lean returned to within 0.001 mm of seated by 2251 and 2256. Minimum hand-to-hand gaps were 29.274 and 166.085 mm, head gaps 230.878 and 354.894 mm. Grip reconstruction error stayed below 0.000072 mm.

The world target projected within 0.000064 px of the held pointer at 1280×720 during all 60 fixed ticks. The held opener eased into place: all 60 XYZ values for each side were identical to control. Both releases had zero horizontal slide, unchanged release/sleep ticks and final horizontal error under 0.00015 mm. Both tools were picked up again. The two reserved-row controls still settle at solver answers (141.481,322.053) and (136.615,321.307) mm, not at the blocked point.

Do not infer perfect mesh contact. The original conservative proximity tags (stacks, bottle and glass) are identical before and after, beginning with the case approach at 922. The inherited tilted-box estimate reaches about −11.826 mm before flattening; the physical solver underside minimum is 0 mm in both versions. This is the pre-existing B14873 contact caveat, not a new collision fix.

## Reproduction and evidence

Use the project's required sparse inputs, verified external VRPOKER_REFERENCE_COPY and locked npm dependencies. Check at least 5 GB free before each job. Use a separate clean worktree for each revision. Files here are lossless gzip logs; verify with `sha256sum -c SHA256SUMS` here. Run tests from the project root.

1. Obtain only deliver/looks/B14873/{geometry.test.ts.txt,candidate.config.mjs.txt} from 2d9fd385c31c38030f3bc2dc8ce777cc078645f6 using git archive. Place copies under ignored out/work with only the .txt suffix stripped. Git blobs must be 754360db7ab90c03667b88680ca58a87659b3b69 and b1aa908053dce9127d9c7442a0c16b82f63d4845. Run `npm test -- --config out/work/candidate.config.mjs --maxWorkers=1 --reporter=verbose`. baseline83: both clear routes red at geometry.test.ts:488 (reach), both reserved green. exact83: all four green.
2. For before/after comparison copy trajectory.test.ts into ignored out/work in each revision. Use a sibling trace.config.mjs importing base from "../../vite.config.ts" and exporting default { ...base, test: { include: ["out/work/trajectory.test.ts"] } }. Run `npm test -- --config out/work/trace.config.mjs --maxWorkers=1 --reporter=verbose`. trace-control83: two expected failures, arm only. trace-cross: two passes. On the test commit run `npm test -- tests/opener-cross-carry-b14883/trajectory.test.ts --maxWorkers=1 --reporter=verbose` (test83: two passes, identical CROSS JSON to trace-cross).
3. Each route waits for the player's ante, misses the case seated, leans to take a bottle, sets it down, opens it, sets the tool down and retakes it with the selected hand. Release E, drag for 60 ticks, hold stationary 60, release and observe 120. Each CROSS row is [tick, L reach, R reach, L speed, R speed, head speed, lean, hand gap, head gap, goal-to-cursor pixels, grip error, opener X, Y, Z] in metres and seconds unless noted. Extract records with `gzip -dc trace-cross.log.gz | sed -n 's/.*CROSS //p'`.
4. Initial type preview reported TS2307 for omitted pipeline modules (candidate83-type; truncated preview, pipeline status 141). Added tracked sparse pipeline source inputs only. `npm run typecheck` then passed on the candidate and with the new test (candidate83-type2 and test-type83).
5. Stock run on game-only revision: all 100 checks passed in 10 files (227.75 s), including both physical release/retake routes, three opener placements, hover, throws, beer and free placement. See stock83 for full command and output. Run `npm test -- tests/opener-release-reach/night.test.ts tests/case-placement/opener.test.ts tests/hands.mouse-beer.test.ts tests/hands.mouse-hover.test.ts tests/hands.qa5-beer-case.test.ts tests/hands.mouse-throw.test.ts tests/table.beer.test.ts tests/table.beercap.test.ts tests/table.freeplace.test.ts tests/hands.mouse-freeplace.test.ts --maxWorkers=1 --reporter=verbose`.
