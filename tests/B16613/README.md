# B16613 — overflow in the shop draw list

Baseline lead/join-b16611 ab5f6c1cc34dbb5866650f4a2404d505b29fa915, tree e7de4daf76655595c713f57b373e2c5bed472a5b. Candidate a9b78e69377842779418632418faa34016019a4a, tree f7412a7651dbd372d0b0172b9ba6a1512af985db. Three starts including setup. No retries.

## Reproduction

The fixture uses the real shop ledger, four $20 firecracker purchases, eleven named pulls per string, table spawning via stepBought, and two more $10 purchases with serveOrder. It supplies parent positions, visible resting positions for singles, a settled lighter, and hand poses via the rows' heldBy and where attributes. It calls serveOrder directly after each purchase rather than recording the live timeline. The flight, loose change and print controls are constructed rows. This measures draw-list membership and rocket pose, not a complete mouse night, a render, a physics measurement, or a performance benchmark.

Four bought strings and 44 detached visible singles filled all 48 slots. Only orders with data.bought count toward the eight-thing purchase cap. The lighter and ball were orders five and six. The baseline kept made.43 and made.44 rather than bought.5 and bought.6, including with the hands reversed. The separate rocket case lost the last grip. The candidate retains both purchases, shows the launched rocket once, keeps 48 unique IDs, and returns to ordinary table order as the crowd clears. The test is byte-identical in both attempts.

The shop now scans all eligible rows. A full list gives up the last member of the lowest strictly lower priority, preserving earlier ties and survivor order. Grips outrank purchases and prints; those outrank moving made items, which outrank resting loose singles and coins. The away rocket still has a guaranteed slot, using the same eviction rule. Only the draw list changes. Overflow still omits models; it does not remove world objects. No changes to the physics, ledger, stock tests, timing, audio or any other overlay insertion.

## Attempts

1. Setup: estimate 60 s, hard 120 s, reserve 5 GiB + 512 MiB, free 15714750464 bytes. Exit 0, 5.214 s. Verified parent and tree, 16 original identities and 15 manifest checks before sparse materialization. Reused dependencies with unchanged package and lock files.
2. Baseline: estimate 120 s, hard 240 s, reserve 5 GiB + 512 MiB, free 15255646208 bytes. Vitest reported 5 tests, 5 failed, 117 ms for the file. The output preview downstream of tee cut off the log after the last failed assertion. Total wall time and numeric Vitest exit were not captured. The outer pipeline status 0 was the preview's, not a successful test. The retained log is unedited.
3. Combined: estimate 240 s, hard 480 s, reserve 5 GiB + 1 GiB, free 15240978432 bytes before Vitest and 15240957952 before typecheck. Exit 0, 40.414 s. Vitest exit 0, 30.297 s wall, 4 files, 38 passed (5 focused, 12 things3d, 4 onecopy, 17 rocketseam). Typecheck exit 0, 10.051 s wall.

Commands:

    node_modules/.bin/vitest run --project unit tests/B16613/draw-cap.test.ts --maxWorkers=1 --retry=0 --no-color
    node_modules/.bin/vitest run --project unit tests/B16613/draw-cap.test.ts tests/shop.things3d.test.ts tests/shop.onecopy.test.ts tests/shop.rocketseam.test.ts --maxWorkers=1 --retry=0 --no-color
    npm run typecheck

SHA-256:

    2affbb5475d7c0d032ab8330c0281976af4ea69b5d49410a8d30e43aae493db1  setup.log
    3b31e6e5cb6c3b65ee63f31219723d8e8380d6b798825d390ffe9b493d9709d1  red.log
    1c8cdda7fcff06ff6bca52c3f7ab50a02f7dc468e3a820034581055dce33b17a  combined.log
    43031d40e3d1cb1b63b3133db6a690d76795c290fd52c34d5fe3321d413b0b41  draw-cap.test.ts
    a6919a0be5db18c341bddbdac4a7ea98f9b5c2643164b0d3001ff7e1e76d67ac  src/shop/things.ts
    ff36427597d085e983d24ec030cfa2d18f3bd34d2abbd55200a2081c7a0d0f35  src/shop/rocket.ts
