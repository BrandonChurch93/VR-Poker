# B16034 · S play package

[Exact lead/join-b16032](https://github.com/BrandonChurch93/VR-Poker/commit/1bd7c8a5c0f5495a0f7215bfbebd81e563a4f206), tree c37167be2676b8d499c251dcb299f5814af715ca, public 9b3d275849ff1fefce3391349e7805eee86095b0. The proof branch starts directly at S. Its files are not part of the product built. Fresh detached sparse product checkout, clean before and after. Separate output from [R](https://github.com/BrandonChurch93/VR-Poker/commit/3aac0ae8f17139aab6d6deba5c8840052cbc8451). Package and lock compared identical to R before copying local dependencies. No install. No reference masters checked out. verifiedNames checked 15 files on the verified external copy.

[Checkout log](checkout.txt) records each changed path versus R with Git blob ID and SHA-256. All five working files matched HEAD: src/capture/api.ts, src/capture/headset.ts, src/main.ts, src/scenes/table/things.ts, src/sound/visibility.ts.

| Dec 21 2026 UTC | Estimate / hard stop s | PGID | Free bytes before | Wall s | Exit |
|---|---|---|---:|---:|---:|
| Checkout 09:11:40.395 | 45 / 90 | 12303 | 7398318080 | 8.545 | 0 |
| [tsc --noEmit](typecheck.txt) 09:11:48.961 | 20 / 40 | 12502 | 6139883520 | 12.218 | 0 |
| [build:play](build.txt) 09:12:01.229 | 40 / 80 | 12657 | 6139879424 | 24.755 | 0 |
| [Seal](seal.txt) 09:12:26.023 | 25 / 50 | 13076 | 6419714048 | 1.205 | 0 |

Single start per stage, 6419693568 B free afterward. No hostcheck, visitor, deployment or hardware input claim. [Guard](seal-S.cjs) byte-compared with [R's guard](https://github.com/BrandonChurch93/VR-Poker/blob/cb5de787c060f719c0f67ad6455df953ea724a62/tests/B16027/seal-R.cjs) after changing only commit, tree and inventory name. Checks passed: clean stamp, build identity, 128 files 143894553 bytes total, 7475193 first code, 8276780 largest. 3820 packed members checked in the stock build, 3162 audio entries against public across 21 packs, 657 faces, 76 sidecars, six character GLBs and five music credits.

- Site SHA-256 (sorted path, newline, raw bytes): cd7183fc1b94c94bfe72e5e0b11c29e0ec08321eb8a6ccf30f7e06bed385cdab
- [Inventory](S.tsv) SHA-256: 63fc27a9d7d06e3f4e09da68f67f103ddd6a40c736498c3c06d536c08d85c227
