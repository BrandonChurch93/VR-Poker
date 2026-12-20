# B14758 · Independent joined-game checks · 20 December 2026

These are focused checks, not a full-suite or visual acceptance claim. The evidence branch starts from gameplay ee3ba0e0ab73ce2def8b40f6f450803cae3f4eb9, not either candidate.

## B14757

- Commit `89fd02bb8188027a36b78f6c3de1671979faebee`, tree `66f538769584bf6612109c292039eac122cff837`.
- Bundle SHA-256 `fdf67201388766b5bcdb219a5df29d5a8a0add6e562c4d303bd8989506898ea5`; git bundle verify passed against the gameplay history.
- Approved tree `4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798`. Exported by tree ID to a separate out/refs directory. The copy passed sha256sum -c MANIFEST.sha256 (15/15), the 14 distinct configured names and prepareReferences. No masters in the working tree.

Fresh sparse checkout with root files and src, tests, config, public, kit, tools, script, scripts, parts, pipeline, sound and audio root files. npm ci, Node 20.20.2, Vitest 4.1.12, Chrome for Testing 159.0.8154.6. Empty git status --porcelain at start. All tests use the original files. Check at least 5 GiB free before each job.

```sh
export VRPOKER_REFERENCE_COPY="$PWD/../out/refs" NO_COLOR=1
npm test -- tests/room.shaders.test.ts --maxWorkers=1 --reporter=verbose
npm run sound:played -- --check
npm run sound:played -- --shop-music --check
npm run typecheck
```

The initial sparse checkout lacked sound/sounds.json; shader collection exited 1 before running tests (1.08 s). Included sound and audio root files from the pinned tree, including audio/FORMAT.json. The unchanged file then passed alone, 2/2 in 207.42 s (209.743 s wall). No shader, console shader or GL errors. Both tiers reported six print slots and one drawn developed print.

|Tier|Compiled|Linked|Wall RGB|Test ms|
|---|---:|---:|---|---:|
|Rough|142|71|117,84,60|27480|
|Film|216|108|116,83,59|174597|

Both inventories matched the checked-in text (exit 0). Game: 89/89 played, 0 unknown, 1.611 s. Shop/music: 48 played, 1 played by code without a file, 49 total, 2.310 s. Each read 532 files. TypeScript exited 0 in 8.225 s.

Local log SHA-256 (combined stdout and stderr):

```text
d7385966c39c79af3ae48d88e9734e1efd18534d8552c14186bdfca8a3b4775d  initial collection
5426a7df17b947ebd1b2b4118c29d5b2c0f0a6f1366efc5ace035f3b7be3575c  shader pair
5d2c06c2c2301981909eb8e0577dbae1ae692a432b7a8b5b16df8b20fd7d6956  game
2e2a588670b3291af7e462422aa09bbbc4cd1c73b61673a43d5962fe709af716  shop/music
898ed995a22fbf0d3179f4c1c73c769925cf6b4e6c10a32da5ee7cbcd567e6e1  typecheck
```
