# B16389 · Room recovery on B16386

MEASURED: stock typecheck passed; **serial Vitest failed** with 335 passed, two failed and none skipped across 34 files in 503.19 s. Pin 457cd2e72cf32e5102dbb8ace374dcd413c9cbea, tree 3d2bb1deda5154073a3c56e7b04dec0497fb7c5d, parent a8dd5ed500cfca3a0bcc298665adf6ec59ed7639.

Both failures compare tracked inventories to stock in-memory text. The B206 comparison in tests/livesound.played.test.ts differs for bed.radio_static and felt.brush. The equality in tests/livesound.playedshop.test.ts differs for shop.slide, tape.hiss, rocket.launch, rocket.skitter and clip.buzz. The player.ts citations moved (e.g. 216 to 218 and 1500 to 1511). See the unmodified diffs at the end of 89checks.log. Neither writer was run and no test was retried.

- B16382 passed all 12. Before draw, hidden and player-first recovery each had four asks, one start and phase 4.083333333333334 s at tick 901, matching the required offset to 12 decimal places. No second start through tick 965. The seven cancellation controls and the skipped fan tick and voice controls passed.
- B16363 prefix, B16373 lifetime, B16365 camera, B16355 watch, B16341 thaw and B16349 jacket all passed. Room feed, tools mixer, visibility, loader, player and return guards passed. These are modeled playback checks, not physical headset or listening tests.
- Addendum 015: rough compiled/linked 142/71, wall RGB 117/84/60; film 216/108, 116/83/59. Both positive, brightest channel >30, six slots, a developed photo drawn once, zero shader, console-shader or GL errors. Bundler warning preserved.

## Starts · Dec 21 2026, Mountain Time

1. 06:03:33–06:04:34, 6 min estimate / 12 limit, exit 0. Separate sparse clone; stock immutable copies under out/work, manifest 2711c8ef8df9cac46f3d4573daa3ab9b33e768d0 and 15/15 digests verified. Parts, GLBs, manifest, package pins, audio format and source identities in 89setup.log. Fresh npm ci.
2. 06:04:43–06:13:18, 16/32 min, exit 1. npm run typecheck 0, one serial npm test 1. Exact paths, timestamps and stamps in 89checks.log. Every start above 5 GiB free. Clean before commands and no tracked change afterwards. The sole untracked B16363 generated pack moved outside the checkout intact; porcelain empty again.

Recorded by B16389. SHA-256:

    5bf372c70cc9d8948b51723e990d853e0074fc6c35a3c6e08c12d5a15a9603de  89checks.log
    27063d28dab294c1e53cd62ade5bc15e6337c9432938507b6fc3b9fd9a3f82ae  89setup.log
