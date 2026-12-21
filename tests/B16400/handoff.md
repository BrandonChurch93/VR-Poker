# B16400 · same-key transfers, not simultaneous independent keys

Start 1 only: sparse worktree on 457cd2e72cf32e5102dbb8ace374dcd413c9cbea tree 3d2bb1deda5154073a3c56e7b04dec0497fb7c5d. setup.log includes the base, tracked trees and hashes, 15 copied reference checks, probe and Opus hashes. Setup 12:59:19–40 UTC (300/600 s). After checkout 4,880,789,504 bytes remained, below 5 GiB. No launch of Vitest or tsc here. No install, render, browser or game changes.

The two paid grips are fixtures; purchases, serving, controller pinch samples, released triggers, handoff, sound log, loader and player use game code. No manual edits to shop, row, receipt or hidden state. The modeled page's absence has no intervening simulation step. The site holds unrelated tape.hiss, interrupts the chosen target three times and returns exact Opus bytes to a header-based device double. Not hardware or acoustic proof.

Run both hand orders for two tanks and two cans. Stop a previous generation, restart A, join B while A works, release A, then maintain B across a whole period. Tank: retain original play phase through set; global since is play+1, B's active source is join+1 (not transfer+1). Spray: stop A and play B simultaneously, new since and phase at transfer. Require the sole source to follow B, never A, through two pose updates. Stopped variant releases B before leaving; its stop is pending when the loader completes. Waiting variant gives the player one draw before completion. Loaded variant gives none. Twelve cases, no results claimed.

## Remaining launches travel with the question

Use this same transfer.test.ts (SHA256 012bcbc1b38d5d8dd734d55b21854af8870cdc3ac97613a405f3f1225c374665) for both. Start 2 baseline 540/1080 s at this test commit, start 3 840/1680 s only after lead confirms B16398 pin with these tests. No B16395 rerun. Keep separate combined raw stdout/stderr logs and exit codes. Use timeout for the entire block. Do not proceed if local checkout, reference or byte gates fail.

Required: stock locked dependencies, root configs including vite.config.ts and tsconfig.json, src, tests, tools, kit, config, script, pins, sound JSON, parts JSON, audio/FORMAT.json, tests/shop.nomoney.pins.json, public JSON including audio manifest. Files under public/audio/opus: decode-test.ogg and sfx/{ext.blast,spray.stream,tape.hiss}.ogg. Exclude original reference directory via sparse checkout. Only use the git-blob copies under out/verified with the approved manifest hash 2711c8ef8df9cac46f3d4573daa3ab9b33e768d0 (git blob ID).

```sh
export VRPOKER_REFERENCE_COPY="$PWD/out/verified"
git show -s --format='%H %T'
(cd "$VRPOKER_REFERENCE_COPY" && sha256sum -c MANIFEST.sha256) || exit 98
node --input-type=module -e 'import {prepareReferences} from "./tools/lib/reference-setup.mjs"; console.log(await prepareReferences())' || exit 98
sha256sum tests/B16400/transfer.test.ts tsconfig.json public/audio/manifest.json
gate(){ date -u; df -B1 .; test "$(df --output=avail -B1 . | tail -1)" -ge 5368709120 || exit 99; }
v=0; t=0
gate
node_modules/.bin/vitest run tests/B16400/transfer.test.ts --reporter=verbose || v=$?
echo vitest=$v
gate
node_modules/.bin/tsc --noEmit -p tsconfig.json || t=$?
echo tsc=$t
date -u
exit $((v+t))
```
