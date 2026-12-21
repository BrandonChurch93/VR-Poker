# AG strict host check — 14 of 14 passed

One stock `npm run hostcheck -- --strict` completed against [AG](https://github.com/BrandonChurch93/VR-Poker/commit/05715a6692cdd1bdd87539dad0bbc3156bfc9887), tree `50ffd7563bc808ea76a05ad76a4a5c136582f5a8`, parent `fffec78379fea5477cce471036f6b5d3d8c29512`. [Stock record](hostcheck.json): pass true, cleanBuild true, build ran with exit 0. This was a local standalone dist build, not an embedded play package, deployment, live-address visit or headset test.

## Build and transfer

| Scope | Files | Bytes | Limit (decimal bytes) | Time |
| --- | ---: | ---: | ---: | ---: |
| Entire dist | 3,917 | 285,569,708 | 400,000,000 | Build 20.944 s |
| Largest: assets/men/vince-head.film.glb | 1 | 9,989,532 | 10,000,000 | — |
| Through Sit down and still | 4 | 6,918,811 | 25,000,000 | 0.727 s |
| Cumulative through ready | 55 | 74,057,830 | Not capped | 9.342 s |

The largest file has **10,468 bytes** of headroom. The first-load measurement is the browser request count and bytes, not the build's firstCodeBytes. [Build inventory](build.json) has no failures; the final chunk-size advisory survives in the [raw host log](host.log). [Stamp](dist.stamp.json) records the exact commit, no changes, lobby still enabled, embedded false.

Google Chrome for Testing 159.0.8154.6 requested only local files with no missing responses. The probe found both audio sets and decoder probes, all 3,162 named files, and five of five credit lines for ten shipped music files. The prohibited credit sentence was absent from 1,943 text files. The loopback top-level page reported a secure context, navigator.xr present and xr-spatial-tracking allowed. Tracked vercel.json set no Permissions-Policy. The live-address check was not requested.

## Execution

Two separate process groups on 21 Dec 2026 UTC. New detached checkout with no prior dist, stamp, build or host report paths, checked again before command launch. No --skip-build, --dist, --record or --live flags. No activity in prior output directories.

| Stage | Start UTC | PGID | Free bytes | Estimate / cap (s) | Wall (s) |
| --- | --- | ---: | ---: | ---: | ---: |
| [Pin and preflight](prep.log) | 10:26:27.617 | 11244 | 8,047,906,816 | 150 / 300 | 12.824 |
| [Stock hostcheck](host.log) | 10:26:45.611 | 11680 | 7,041,650,688 | 180 / 360 | 39.973 |

Both exited 0 under group SIGKILL watchdogs. Each checked the 5 GiB floor and external 15/15 reference inventory. Preflight verified all 8,701 checked-out blobs, tracked vercel.json, both 946-file audio sets, nine locked dependency versions and browser executable. Hostcheck sampled minimum free space 6,746,103,808 bytes. Checkout clean afterward; no retry or third start.

The unmodified out/work/hostcheck/hostcheck.json record has SHA-256 `028444c28ec1e4441dfe5b1435bbbe083ee796bc90b51f7ccdd0c038fe4a9a03`. Only records are committed here, not the build output.
