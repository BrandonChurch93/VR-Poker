# B16257 — verification incomplete

The joined candidate was not verified. Neither tier ran; there is no shader result, typecheck, catalog check or behavioral result here. This records checkout failures, not a game defect. No test, threshold, timeout, product file or dependency pin changed.

Candidate: `d74a3f10bc02ed780de90fa1eb8cd9e8fa3f7580`, tree `0c45e60ab24ac467a8c02ebdfb7d2e32353a5eb4`, only parent `7b08cf0143d63c1616388ca70a2c566a25a15517`. Status was clean before the suite and after collection failed. The logs alongside this note are the original combined stdout/stderr, including terminal control sequences. Timestamps below are Mountain Time on December 21, 2026; logs are UTC.

| Start | Start MT | Elapsed | Estimate / hard stop | Exit | Result |
| --- | --- | ---: | ---: | ---: | --- |
| 1 | 04:06:11.598 | 0.910 s | 480 / 960 s | 1 | Clone pinned. Bulk object fetch failed. |
| 2 | 04:06:33.176 | 51.370 s | 840 / 1680 s | 1 | Verified copies, sparse checkout and pinned install succeeded. The suite failed at import, before any test. |
| 3 | 04:07:38.115 | 0.107 s | 600 / 1200 s | 129 | Invalid sparse-checkout option; no hydration or test. |

Each start used `timeout --signal=KILL` with the indicated seconds on a Bash process group. The free-space floor was 5,368,709,120 bytes; readings are in the logs. No overrun. Three starts consumed. No subsequent run.

## Commands and findings

Start 1:

```sh
git clone --branch lead/join-b16248 --no-checkout --single-branch --depth 2 --filter=blob:none https://github.com/BrandonChurch93/VR-Poker.git B16257
cd B16257
tree=4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798
git fetch --no-tags --no-write-fetch-head origin $(git ls-tree "$tree"|awk '{print $3}')
```

Start 2 used the same clone. The manifest ID was `2711c8ef8df9cac46f3d4573daa3ab9b33e768d0`. For each of the 16 entries of that tree, the API response was decoded with `gh api repos/BrandonChurch93/VR-Poker/git/blobs/$id --jq .content |base64 -d|git hash-object -w --stdin` and checked against its Git ID. Each copy under `out/work/approved-$tree` came from `git cat-file blob "$id"` and was checked with `git hash-object --no-filters`. All 15 images passed `sha256sum --strict -c MANIFEST.sha256` on those copies. The reference tree was never checked out. Only the verified copy was designated by VRPOKER_REFERENCE_COPY.

```sh
git sparse-checkout set --no-cone '/*' '!/*/' /config/ /src/ /tools/ /parts/ /public/ /script/ /scripts/ /tests/ /sound/ /audio/FORMAT.json '/pipeline/**/*.ts' '/kit/*.md' /kit/shared/ /kit/addenda/
git checkout -b agent/b16257-proof HEAD
npm ci --no-audit --no-fund --fetch-retries=0
npm ls --depth=0
npm test -- tests/room.shaders.test.ts --no-file-parallelism --maxWorkers=1 --reporter=verbose
```

The suite blob was `2fb2084325d3d290102f5b715d45ab35b1020eef`. At `src/faces/rest.ts:4`, the sparse selection omitted the tracked JSON input `pipeline/blender/sal/sal.json`. That module also imports `pipeline/heads/vince/presets.json`; the actor study imports body JSON for each of the three men. The fixture omission prevented collection. No browser launched.

Start 3 stopped at this exact command:

```sh
git sparse-checkout add --no-cone /pipeline/blender/ /pipeline/heads/vince/presets.json '/pipeline/**/*.mjs' '/pipeline/**/*.mts' '/audio/**/*.json' /audio/LEDGER.csv
```

I incorrectly repeated the mode flag on `add`, which does not accept it. The existing sparse mode was already non-cone. The conditional follow-on commands were never reached: the same shader invocation above, then `npm run typecheck`, `npm run sound:played -- --check`, `npm run sound:played -- --shop-music --check`, and `npm test -- tests/B16242/cut.test.ts tests/B16242/refund.test.ts tests/B16246/flare.test.ts tests/B16247/slide.test.ts tests/B16217/listener.test.ts --no-file-parallelism --maxWorkers=1 --reporter=verbose`.

## SHA-256 of logs

```text
b2fe5052e52d725408a3b7bcff520e9ae66ebc28aa83d4e74871244aefdf463f  16257-setup.log
0c79a3d310993792c7b9dc4cfcd651b94793096e4b800571c184ba14738fae14  16257-combined.log
a39ba9e20c2688dcf0b353c2cdf2fb49b808915832a128d1b96249e18cab3314  16257-final.log
```
