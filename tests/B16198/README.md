# B16198 — AI standalone strict host check

All 14 checks passed on a single stock `npm run hostcheck -- --strict` with default clean dist and tracked vercel.json. The [stock record](hostcheck.json) reports pass and cleanBuild true and build exit 0. This was a local browser visit, not a play package, deployment, live check or hardware test.

## Pin and setup

The fetched agent/b16192-ah-played head was [AI](https://github.com/BrandonChurch93/VR-Poker/commit/04558ed03a54a82bb3687d14c869b74be0e0c641), tree `102dab14859aff35d4e47778cfc1f4b4ae4134a2`. Its sole parent was [AH](https://github.com/BrandonChurch93/VR-Poker/commit/59926ae2a318e45a92638681183ca147d4c756c3), whose sole parent was [B16190](https://github.com/BrandonChurch93/VR-Poker/commit/42577892f2085ff7d72219b8a944c3ba1ef1f549) per GitHub commit metadata.

The [fresh detached sparse checkout](prep.log) verified 8,703 tracked blobs. Package and lock matched AG byte for byte, so the local locked dependencies were reused via a hard-linked copy, with nine direct versions checked against the lock. The stock object-ID setup produced the external out/work reference copy. Its explicit VRPOKER_REFERENCE_COPY and 15/15 manifest were verified before hostcheck. Both stages checked that dist, the stamp and the build and host output directories were absent before the build.

| Stage on Dec 21, 2026 | UTC start | PGID | Free bytes at start | Wall seconds |
| --- | --- | ---: | ---: | ---: |
| Setup | 10:32:15.904 | 14668 | 6,593,929,216 | 8.405 |
| [Strict host](host.log) | 10:32:27.329 | 14950 | 5,962,145,792 | 40.829 |

Each group had a 300 s estimate and a SIGKILL watchdog set to 599 s. Both exited 0. Free space after the build during the visit was 5,667,311,616 bytes and after the command 5,668,327,424 bytes. Git status was clean.

## Results

| Scope | Files | Bytes | Limit, decimal bytes | Seconds |
| --- | ---: | ---: | ---: | ---: |
| [Default build](build.json) | 3,917 | 285,569,886 | 400,000,000 | 21.254 |
| assets/men/vince-head.film.glb | 1 | 9,989,532 | 10,000,000 | — |
| Requests through Sit down and still | 4 | 6,918,987 | 25,000,000 | 0.683 |
| Cumulative through ready | 55 | 74,058,008 | Uncapped | 9.344 |

The largest file has 10,468 bytes of room. The build had no failures and printed a chunk-size advisory. The [stamp](dist.stamp.json) identifies AI with no changes, lobby still enabled and embedded false.

Chrome for Testing 159.0.8154.6 made no outside or missing requests. The secure top page reported navigator.xr present and xr-spatial-tracking allowed; vercel.json set no Permissions-Policy. Both sound probes and all 3,162 named files were present, five of five credit lines covered ten music files, and the prohibited wording was absent from 1,943 text files.

Unmodified hostcheck.json SHA-256: `860b5f24a16280ecbdbf4460ecd1877d9188d53595965f276af63bf749cebc34`. The records are evidence only; no site files are included.
