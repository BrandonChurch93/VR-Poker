# B16495 — standalone package and local hostcheck

MEASURED: the stock standalone build exited 0 and the strict local hostcheck passed 14/14. Input was detached commit `541025070cc6a5d6221ebb0f90a54273f810b110`, tree `b9f0f3fdc04ac01bb34061644756dde21c1facc7`. The clean worktree at `/home/user/B16495-clean` retained `dist/` and `dist.stamp.json` at handoff. This is a sandbox path, not a live address or a retention guarantee. The receipt branch does not contain the site.

- [Native build inventory](build.json): 3,917 files, 285,617,872 bytes. Largest: assets/men/vince-head.film.glb, 9,989,532 bytes. [Stamp](dist.stamp.json) has no changes, embedded false, lobby still enabled, index SHA-256 `da8239cdd97b183cb420a699424ebb9802ef4ba37593ec628067c99bedc8bee2`.
- [Hostcheck](hostcheck.json): Sit down visible with still after 0.635 s, 4 files / 6,966,975 bytes. Ready after 9.499 s, 55 files / 74,105,994 bytes. No outside or missing requests. Both sound sets and all 3,162 named files accounted for, 5/5 credits, local top-level XR permission allowed. The native report's agent label is the tool default. Its build output preserves only the final warning line (chunk size); [raw strict log](strict.log) captures the outer command.
- [Full SHA-256 inventory](dist.sha256), checked using GNU sha256sum against all 3,917 files. Inventory SHA-256 `de7d14471704f9477e0a125573eae5a12bbb2763442c780ccf293fa3b82693d6`. Reproduce inside dist with `find . -type f -printf '%P\0' | LC_ALL=C sort -z | xargs -0 sha256sum`. [Checksums](receipts.tsv) list Git blob IDs and SHA-256 for the raw receipts.
- Stock Chrome for Testing 159.0.8154.6 via Playwright / ANGLE SwiftShader in software. The [automatic lobby still](lobby-still.json) uses the unchanged builder's rough night.first seed 2, eyes, 1280×720 (PNG Git blob `fd474129f5b9988c84519be5e869c6e870c6fc1f`); this is not gameplay evidence. No visitor, selected gameplay seed, tick stepping, rate change, listening check, headset trial, live visit, deployment or release decision. Gameplay and audible playback remain untested here.

## Starts, December 21, 2026

Times are Mountain time; logs use UTC. Every projection was in addition to 5 GiB held free. All starts had a hard timeout at twice estimate. No overrun.

| Start | MT interval | Estimate / cap (min) | Free bytes | Projected GiB | Exit |
|---|---|---|---|---|---|
| [Sparse checkout and offline install](provision.log) | 07:49:14–~07:49:33 | 4 / 8 | 18,638,307,328 / 17,924,075,520 | 3 / 2 | 1: zustand not cached |
| [Fresh detached staging and locked registry install](provision2.log) | 07:49:59–07:50:10 | 5 / 10 | 17,924,030,464 / 17,484,419,072 | 3 / 2 | 0 |
| [Strict stock hostcheck with built-in build](strict.log) | 07:50:14–07:50:55 | 5 / 10 | 17,024,090,112 | 3 | 0 |

The first end time is approximate from npm's timestamp. No checkout contained approved masters; object IDs were fetched from the pinned Git tree. Stock prepareReferences materialized independent out/work copies, all 15 rows checked against manifest blob `2711c8ef8df9cac46f3d4573daa3ab9b33e768d0`. The second staging used Node 20.20.2 and npm 10.8.2 with an unchanged lockfile; the first install used the same options plus --offline. dist and all hostcheck/build outputs were absent immediately before the last start. The stock “deleted and built again” line is generic.

```sh
export GIT_NO_LAZY_FETCH=1 GIT_NO_REPLACE_OBJECTS=1
npm ci --ignore-scripts --no-audit --no-fund --include=dev --include=optional
export VRPOKER_BROWSER="$HOME/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome"
export VRPOKER_REFERENCE_COPY="$PWD/out/work/approved-4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798"
npm run hostcheck -- --strict
```
