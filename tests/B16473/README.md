# B16473 — private standalone package

Native build exit 0; strict local hostcheck exit 0, 13/13. The standalone site is usable locally at the tested revision. This is not a live-address, headset, gameplay, stale-retry behavior or release-gate verdict. No deployment, suite, fallback build or retry.

The input was a clean detached worktree of lead/join-b16472, commit `fc1164091fe81c60d171cccecaf7be814e37b436`, tree `ed27f115904c118d0cd3e9efc32c6a6f084fde55`. That identifies the stale-retry revision, not a build of the evidence commit. The private package remains in `/home/user/B16473/dist` on the original machine, with the adjacent [stock stamp](dist.stamp.json) showing no changes, lobby still enabled and embedded false. The branch contains receipts, not site binaries or a guarantee of machine retention.

## Inventory and integrity

- [Native byte inventory](build.json): 3,917 regular files, 285,616,627 bytes of 400 MB. Largest: assets/men/vince-head.film.glb, 9,989,532 bytes of 10 MB. No symlinks or special entries observed.
- [Full SHA-256 inventory](dist.sha256) itself hashed to `06e996204615b2257354ed56495d802a813ee6e56e7053efd533be7ea07bb108` before and after hostcheck. To reproduce the inventory from inside dist: `find . -type f -printf '%P\0' | LC_ALL=C sort -z | xargs -0 sha256sum` (GNU tools). Compare the entire output, not just named files.
- [Critical hashes](critical.sha256) include index.html, assets/index-DBVljI2u.js, sw.js, lobby still, manifests, 24 GLBs and all [native pack files](packs-manifest.json). This build uses .bin and .json rather than a literal .pack extension. The [lobby record](lobby-still.json) matches the PNG; the stamp matches the index hash and revision.
- [Identity accounting](identity.json): compared each public file's Git blob hash to the input tree and bytes to the shipped path. All 3,897 matched, including 102,779,748 GLB bytes and 3,163 audio paths (manifest plus 3,162 named files; 946 Ogg and 946 MP3). Group hashes cover path-sorted SHA-256 rows relative to dist with two spaces and LF, filtered to the corresponding public subset. The 20 generated paths are listed separately.
- All 946 audio index slices matched the individual Ogg files across nine bins, 39,919,229 bytes with no gaps or overlaps. MP3 remains loose. Pack sizes and filename hash prefixes matched. Parsed face index and 428 opening plus 229 later rows matched standalone packer semantics (omit made; retain timing.from and timing.checked). All 38 packed sidecars matched bursts, level30 and applicable positive seconds.

## Local visit

[Hostcheck report](hostcheck.json) and [log](hostcheck.log): 4 files / 6,965,729 bytes by Sit down at 0.7 s, under the 25 MB first-load limit. Ready was 55 files / 74,104,749 bytes at 9.205 s, observational only. No missing or outside requests, 5/5 music credits, local top-level XR permission allowed. No live check. The skip-build fields describe the visit only; the separate native build immediately preceded it.

[Build log](build.log): inlineDynamicImports deprecation and minified chunk above 4,000 kB. No build or hostcheck errors, no hostcheck warnings. One trailing space trimmed on the Vite reporter label in the log copy. Native JSON copies are byte-identical.

## Run record

21 Dec 2026, Mountain time (logs UTC). Three starts total, including provisioning. Estimates and hard caps in minutes; projections in addition to a 5 GiB reserve.

| Start | MT interval | Estimate / cap | Free bytes immediately before | Projected GiB | Exit |
|---|---|---:|---:|---:|---:|
| Sparse worktree / offline install | 07:39:57–07:40:17 | 4 / 8 | 14,809,227,264 / 13,562,830,848 | 3 / 2 | 0 |
| Native standalone build | 07:40:26–07:40:51 | 4 / 8 | 13,196,394,496 | 2 | 0 |
| Strict visit to existing dist | 07:41:01–07:41:19 | 3 / 6 | 12,902,526,976 | 1 | 0 |

Node 20.20.2, npm 10.8.2, Chrome 159.0.8154.6 (binary hash in build log). Stock safe helper supplied an independent out/work copy from the Git tree; 15/15 manifest rows verified against blob `2711c8ef8df9cac46f3d4573daa3ab9b33e768d0`. Local Git lazy fetching and replacement objects disabled. Commands in the stock worktree:

```sh
npm ci --offline --ignore-scripts --no-audit --no-fund --include=dev --include=optional
export VRPOKER_REFERENCE_COPY="$PWD/out/work/approved-4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798"
export VRPOKER_BROWSER="$HOME/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome"
timeout -s KILL 480 npm run build
timeout -s KILL 360 npm run hostcheck -- --skip-build --strict
```
