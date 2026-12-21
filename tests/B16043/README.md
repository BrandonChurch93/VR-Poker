# B16043 · U joined programs and sealed play site

MEASURED: typecheck exit 0, 2/2 shader cases, play build exit 0, 14/14 strict local checks on that exact package. No live visit, deployment, hardware test or whole-suite claim. Detached [U ba78d060fb91e3c572c35cbac211088c4c00a130](https://github.com/BrandonChurch93/VR-Poker/commit/ba78d060fb91e3c572c35cbac211088c4c00a130), tree d691ff40f42997b7ea0a4a73f28d36c6c28e7aac, lead/join-b16044. Its only parent was [T](https://github.com/BrandonChurch93/VR-Poker/commit/65f61fb564e9ef5ac2f9708626cf687d43efdffd). Only src/sound/player.ts and src/sound/visibility.ts changed from T. Evidence is separate from the clean checkout.

## Sealed package

The preserved out/work/play/site has 128 files and 143,895,265 bytes. The [inventory](U.tsv) is sorted relative path, byte length and SHA256, separated by tabs, one LF after each row. Recomputed the site SHA256 with the stock [siteHash](https://github.com/BrandonChurch93/VR-Poker/blob/ba78d060fb91e3c572c35cbac211088c4c00a130/tools/lib/frozen.mjs#L25-L36): each sorted path, LF, then raw file bytes. Matched [build](build.json) entries, sizes and totals, [stamp](dist.stamp.json) commit, empty changes, index digest, and strict [host record](hostcheck.other.json) count and bytes.

    3deff4590eefc49e168e074d444aae3d688678fe6de425ae37c0cf6febd8ff87  site
    3976f5c22606603a3f88c39a540bd27689bb8265d3382c7cecb5d0bd75c68162  U.tsv
    9622d52130674e915ff6bdd7ae93b285bd597e9c845f72df2967226ef59f8eef  site/index.html
    4b330bdc217c22257769f5999be8816c34a869cad847b0dfb401264ddf00fea4  dist.stamp.json
    b9a5065f7a3136357bb1b95ab9df63743c520f9b9e42d2bb74d18c2a90ab5255  build.json
    8188f45f4233d4592c9f1a3a5259bd939b70c4fdb23ec08f93683152c242eb87  hostcheck.other.json

Entry assets/index-B63l-17H.js. Largest file packs/audio-12.59ccbcad.bin at 8,276,780 bytes. The build checked 3,820 members, with 657 faces and 76 sidecars, 3,162 named audio entries and 21 packs. Hostcheck found 3,817 pack-only members plus face index and two direct probes; the shipped manifest names 1,890 files. All five music credits present.

The [build and host console](play.txt) includes **14** passing rows, not 13. No rebuild: pack integrity is a separate row and the default clean-build row is absent. cleanBuild=false identifies --skip-build; the independent stamp is clean. To the Sit down button, 29 files, 7,475,911 bytes, 0.608 s; to ready, 101 files, 70,545,426 bytes, 8.941 s. Zero missing or outside requests. Tracked vercel.json sets no Permissions-Policy header, and local top-page xr-spatial-tracking was allowed. This does not measure a public origin, embedding policy, or physical headset.

## Starts and controls

All starts were serial and each ran once. Times Dec 21 2026 UTC (subtract seven hours for MT). Independent session PGIDs, explicit group SIGKILL watchdog with a 0.2 s margin, minimum free space 5,368,709,120 bytes before each. No timeout; clean status before and after each npm or node check. [Checkout](checkout.txt), [typecheck and shader console](tests.txt).

| Stage | UTC start | PGID | Free bytes before | Estimate / limit (s) | Wall (s) | Exit |
| --- | --- | ---: | ---: | --- | ---: | ---: |
| Sparse U and locked dependencies | 09:19:26.020 | 8451 | 15,931,658,240 | 60 / 115 | 9.617 | 0 |
| npm run typecheck | 09:19:39.908 | 8808 | 15,034,241,024 | 30 / 58 | 9.304 | 0 |
| Room shader suite | 09:19:49.298 | 8901 | 15,034,232,832 | 300 / 595 | 218.011 | 0 |
| npm run build:play | 09:23:31.445 | 9701 | 14,961,532,928 | 60 / 115 | 21.837 | 0 |
| Strict play-site hostcheck | 09:23:53.357 | 10114 | 14,809,276,416 | 60 / 115 | 16.711 | 0 |

    npm test -- tests/room.shaders.test.ts --maxWorkers=1 --retry=0 --no-cache --reporter=verbose
    node tools/hostcheck.mjs --strict --skip-build --dist out/work/play/site

Rough 30.193 s, 142 shaders compiled, 71 programs linked, wall RGB 117,84,60. Film 178.912 s, 216 compiled, 108 linked, wall RGB 116,83,59. Both had zero shader, console shader and GL errors, six slots, night.later print_1 made.1 picture true, share 1 and drawn 1. Deprecation warning kept. No other views implied.

Matched 8,371 working files to Git including all tracked root files, src, public, tools, config, kit, script, scripts, parts, sound, tests (2,040 TS files), source music, FORMAT, LEDGER, pipeline TS/MTS/MJS and five imported pipeline JSONs. Only 11,217 pipeline, 3,644 audio, 318 out and 69 references omitted. Public tree 9b3d275849ff1fefce3391349e7805eee86095b0. No original pictures checked out; the stock object-ID materialization verified 16 blobs and all 15 manifest hashes in out/work/approved-4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798, the only VRPOKER_REFERENCE_COPY. Node 20.20.2, npm 10.8.2. Independent permission-preserving copy of the R lock install, excluding Vite caches, after package and lock byte comparisons. All nine direct versions verified. VRPOKER_AGENT=candidate_program_operator, NO_COLOR=1.
