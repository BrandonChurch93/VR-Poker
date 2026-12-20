# B14815 — Independent B14816 join check

Tested detached d5fe7e2f6a21610dec5d3b4ebc1711878df8294f, tree 3af59edb00bb6b89ee82fc558a1339cdb6ed2c63. Proof only; its parent is 802f114e207b3ee382032ad9355de4de2dd112cf. No private commits pushed.

The input bundle SHA-256 was bce202dac76fc8e163c6508960ba0a23cf2512b56889a0e6b84714ef9cad1e44. Git verified the bundle with prerequisites ee3ba0e0ab73ce2def8b40f6f450803cae3f4eb9 and 802f114e207b3ee382032ad9355de4de2dd112cf. Locally fetched refs/heads/lead/b14816-proof. First parent 480d9a28d joins e406d00b7 and c4df2c62f. Mouse blob 0d5b0f59c2cf29fdbc325e944de9ce106455ad40 contains the high-handle block immediately followed by the two-hand rank block (3219–3280). Second parent 939250a2c adds only shop touch and its two test files relative to the first parent.

## Observations

27/27 passed, including both shader tiers. No first failure.

| Stock Vitest target under tests/ | Passed | Runner duration |
|---|---:|---:|
| rank-arm | 4/4 | 30.25 s |
| shop-release-intent | 5/5 | 11.06 s |
| empty-approach | 2/2 | 12.11 s |
| hands.mouse-price.test.ts | 11/11 | 84.33 s |
| hands.mouse-drag-ante.test.ts | 3/3 | 14.16 s |
| room.shaders.test.ts | 2/2 | 245.43 s |

WebGL2 rough: 142 compiled, 71 linked, wall RGB [117,84,60], 33.952 s. Film: 216 compiled, 108 linked, RGB [116,83,59], 203.764 s. Each had zero shader, console-shader and GL errors, six print slots and print_1/made.1 picture true, share 1, drawn 1. Shader command exited 0.

Ranking card: each trace showed only pickup and one stack push. Each ended at 0 mm home offset, both hands empty, firstMenu −1, zero orders and purchases, one $10 payment and no errors.

| Hand and lean | Grab | Release | Rest | Ante |
|---|---:|---:|---:|---:|
| Left seated | 320 | 586 | 596 | 1073 |
| Left E | 410 | 676 | 686 | 1253 |
| Right seated | 320 | 586 | 596 | 1083 |
| Right E | 410 | 676 | 686 | 1263 |

The live mouse release check crossed the print at 587 with no press, touch, opening, visit or purchase; it paid $10 at 1073. The four Buy/Back release-versus-fresh-stroke checks are controlled reader samples, not mouse games. Separately the actual mouse house-card test changed category, tile, Buy and Back in 24 ticks each, $200 → $180, back to grid with the card still held. Off-target, pointer-loss, repeated and held-button controls passed.

The paid extinguisher guide injects the order, then checks the mouse approach. Right: press 967, hold 1027, peak 559.998959 mm at 1008. Left: 979, 1029, 559.999047 mm at 1010. Neither drifted or exceeded the 562 mm guard. Both kept full grip after returning to the seat.

The continuous bend across the line paid one $10 ante, left hand empty, head seated, Sal deal pending, $190 wallet and $40 pot. Both cancel paths retained the stack and $200/$30 through the stale release.

## Reproduction

Before materializing the fresh sparse checkout, archive the verified commit's references/approved tree to a fresh external out directory. Run sha256sum -c MANIFEST.sha256 there (15/15); check all 14 distinct configured PNG basenames from config/showcase.json exist there. Set VRPOKER_REFERENCE_COPY to that absolute directory. The worktree excluded references/approved. Node v20.20.2, npm 10.8.2; 14 GiB available. No changes to tests or product, no retries. This is targeted automated coverage, not a full suite or visitor run.

```sh
npm ci --ignore-scripts --no-audit --no-fund
npm run typecheck
node_modules/.bin/vitest run tests/room.shaders.test.ts --reporter=verbose
for spec in rank-arm shop-release-intent empty-approach hands.mouse-price.test.ts hands.mouse-drag-ante.test.ts; do
  node_modules/.bin/vitest run tests/$spec --reporter=verbose --maxWorkers=1
done
```

Install completed in 5.365 s; typecheck exited 0 in 10.428 s. Each unit invocation exited 0 separately. The shader invocation ran alongside the serial unit checks.
