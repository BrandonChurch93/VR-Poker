# W: joined checks and sealed play package

[W 6a079079debe33207f3134b72289507f734b856f](https://github.com/BrandonChurch93/VR-Poker/commit/6a079079debe33207f3134b72289507f734b856f) passed typecheck, 52 focused unit cases, both stock shader tiers, the play build and all 14 strict local host checks. This is evidence for one private package. No live address, embedding or real headset check, deployment, guest replay, or full-suite claim.

## Identity and contents

Tree 2d4bb3e34c6bce698a0431d9cd415c7077f5a8b3, sole parent [V 619f39e](https://github.com/BrandonChurch93/VR-Poker/commit/619f39edf7fe4176b8e9b39d88a35fed4cba5e40). The changes from V are src/sound/system.ts, src/ui/page/page.ts, tests/page.headset-hint-b15665.test.ts. Relative to [U](https://github.com/BrandonChurch93/VR-Poker/commit/ba78d060fb91e3c572c35cbac211088c4c00a130) there are also two sound inventory documents. Public tree 9b3d275849ff1fefce3391349e7805eee86095b0.

- [Seal](W-seal.log) of out/work/play/site: **991b60be6d846af5c78e7a1c0a2c39a8093b0f549bbc3c726245732c8a556faa**, 128 files, 143,896,702 bytes. The stock [siteHash](https://github.com/BrandonChurch93/VR-Poker/blob/6a079079debe33207f3134b72289507f734b856f/tools/lib/frozen.mjs#L25-L36) hashes sorted forward-slash relative paths, LF, then raw bytes per file.
- [W.tsv](W.tsv) SHA256 d89c013bd2398cfa905ebaf3833632bc1d01ea568194050301d5dba71cc004cb. Each row is path, byte count, SHA256 separated by tabs, ending LF. Entry assets/index-BsFG5cd2.js, 1,042,628 bytes.
- Matched every [build](build.json) path and length, the [stamp](dist.stamp.json) full commit, empty changes and index.html digest, and [host](hostcheck.other.json) totals and passing rows. The host's cleanBuild=false is intentional: strict skip-build read the same site, not a second build.

## Results

Rough compiled 142 shaders, linked 71 programs; film 216 and 108. Neither reported shader, console shader or GL errors. Both drew nonblack walls and a developed picture. The play build checked 3,820 members; 657 faces and 76 sidecars, 946 Opus, 946 MP3 and 1,270 timing files across 21 audio packs. The largest file was packs/audio-12.59ccbcad.bin, 8,276,780 bytes.

The local host requested 29 files / 7,477,348 bytes through the Sit down button (0.553 s), then 101 files / 70,546,863 bytes cumulatively to ready (8.811 s). No missing or outside calls. Google Chrome for Testing 159.0.8154.6 reported xr-spatial-tracking allowed on the top-level local page. The tracked vercel.json sets no Permissions-Policy header. The check did not run with --live.

## Execution

21 December 2026 UTC (subtract seven hours for MST). One start each, serial, separate process groups with an explicit group SIGKILL deadline and no retries. Free bytes checked before every stage against 5,368,709,120. Each exit was 0 and the detached checkout remained clean.

| Stage and raw log | Start UTC | PGID | Free bytes | Estimate / cap (s) | Wall (s) |
|---|---|---:|---:|---:|---:|
| [Sparse checkout and copied lock install](W-prep.log) | 09:35:30.613 | 16471 | 14,726,230,016 | 60 / 115 | 11.263 |
| [Typecheck](W-type.log) | 09:35:46.048 | 16828 | 13,816,639,488 | 30 / 58 | 9.343 |
| [Unit, 3 files](W-unit.log) | 09:35:55.483 | 16958 | 13,816,627,200 | 30 / 58 | 5.935 |
| [Stock shaders](W-shader.log) | 09:36:01.507 | 17209 | 13,816,606,720 | 300 / 595 | 218.335 |
| [Play build](W-build.log) | 09:39:39.939 | 17901 | 13,809,541,120 | 60 / 115 | 22.553 |
| [Strict host](W-host.log) | 09:40:02.577 | 18345 | 13,657,292,800 | 60 / 115 | 17.750 |
| [Seal and inventory](W-seal.log) | 09:40:26.095 | 18629 | 13,657,280,512 | 10 / 19 | 0.517 |

All 8,371 included tracked files matched Git blobs, including all tsconfig paths and 2,040 test TS files. No original pictures checked out. Stock object-ID preparation verified the 15/15 manifest under out/work/approved-4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798, supplied as the absolute VRPOKER_REFERENCE_COPY. Independent copy from R after package and lock byte comparison, excluding Vite caches; all nine direct versions verified. Node 20.20.2, npm 10.8.2. No dependency installation. VRPOKER_AGENT=candidate_program_operator and NO_COLOR=1.

    npm run typecheck
    npm test -- --project unit tests/page.headset-hint-b15665.test.ts tests/ui.ownpage.test.ts tests/livesound.log.test.ts --maxWorkers=1 --retry=0 --no-cache --reporter=verbose
    npm test -- tests/room.shaders.test.ts --maxWorkers=1 --retry=0 --no-cache --reporter=verbose
    npm run build:play
    node tools/hostcheck.mjs --strict --skip-build --dist out/work/play/site
