# B16450 — independent join verification

MEASURED: Stock TypeScript passed, all 156 focused tests passed, and both room WebGL2 tests passed. The candidate was lead/join-b16449 at 73c70c6ebcc2dae692231c3ae5e8ab1a2860ba16, tree c177262e2a70b61dc7cad5ee591c83c9630f6e3e, sole parent e1bb61812b80ca2fcd3459ef91639d00ddec0ac3. The checkout stayed clean through the final test. Evidence was added afterward.

## Results

- B16445 flight: 12/12. The 1,084 FLIGHT lines cover mouse, east, west, short, alone and running on rough and film. Across the 12 RESULT summaries, maximum reverse-seek error was 0, maximum bounded movement was 43.618 mm (60 mm limit), and minimum glass clearance was 0.965 mm. For mouse ticks 644–648, the smallest reduction in skin-to-stack gap against the test's five embedded baselines was 35.232 mm rough and 34.447 mm film (required >15 mm). This is not a fresh comparison run of the parent.
- B16446 lighter, B16447 flare and B16448 pour: 20/20 each. The tests exercise recovery and stale-start rejection with modeled transport, page and audio devices. They do not establish native playback or listening quality.
- Earlier coverage: bed/loop return 12/12, motor return 16/16, pressurized spray transfer 12/12, brought-back page 13/13 and page shutdown 31/31. These are distinct scenarios on one candidate, not one simultaneous live event.

| Room tier | Compiled / linked | Shader / console shader / GL errors | Wall RGB | Test / stock timeout |
| --- | --- | --- | --- | --- |
| Rough | 142 / 71 | 0 / 0 / 0 | 117,84,60 | 32.163 / 180 s |
| Film | 216 / 108 | 0 / 0 / 0 | 116,83,59 | 185.301 / 360 s |

Both reported six print slots and night.later print_1, made.1, picture true, share 1, drawn 1. The inlineDynamicImports deprecation warning was not a shader error. This covers the programs drawn by the stock checks, not headset performance, visual approval, a whole night or the full suite.

## Execution

December 21, 2026, America/Boise (logs UTC). Three starts, all exit 0 within estimates. No rerun. Free-space floor 5,368,709,120 bytes plus 3 GiB for install and shader run, 2 GiB for each focused command. No other browser detected before the serial shader launch. Minimum recorded during shaders: 17,246,756,864 bytes.

| Start | MT interval | Estimate / ceiling | Available bytes at gate |
| --- | --- | --- | --- |
| Setup, pin and install | 07:04:48–07:05:43.525 | 480 / 960 s | 18,705,719,296 initial; 17,746,513,920 install |
| Typecheck and focused | 07:05:53.460–07:07:02.550 | 300 / 600 s | 17,286,144,000; 17,286,135,808 |
| Stock shaders | 07:07:05.467–07:10:52.961 | 420 / 840 s | 17,284,542,464 |

Typecheck took 9.668 s. Vitest reported 56.19 s focused and 224.43 s shaders. Outer KILL timeouts were 590 and 835 s respectively; setup used separate remaining-budget guards. No changes to tests, code, timeouts, package pins or scripts.

Fresh depth-two blobless no-checkout clone; non-cone patterns and pin checks in setup logs. Before checkout, all 16 files were materialized by blob ID from tree 4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798 in a new ignored directory. Each Git ID, the manifest blob 2711c8ef8df9cac46f3d4573daa3ab9b33e768d0 and all 15 manifest SHA-256 entries matched. No original reference was checked out. All 3,897 public files were present and nonempty before install, including faces/G5.15.json. No FACES overrides or local Sal work models; the stock loader fell back to public/assets/men. Node v20.20.2, npm 10.8.2, lock blob 311fe9aedbe1735f976057892739a223459a5644. Room test blob 2fb2084325d3d290102f5b715d45ab35b1020eef, SHA-256 8d3a497fcef639116215e996905de6ac1c41d6b06126a00e573ada15528fea3a before and after.

Commands after sparse setup:

    export VRPOKER_REFERENCE_COPY="$PWD/out/work/approved-4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798"
    npm ci --no-audit --no-fund
    npm ls --depth=0
    npm run typecheck
    npm test -- tests/B16445/flight.test.ts tests/B16446/flame.test.ts tests/B16447/flare.test.ts tests/B16448/pour-return.test.ts tests/B16382/loop-return.test.ts tests/B16393/motor-return.test.ts tests/B16400/transfer.test.ts tests/livesound.broughtback.test.ts tests/livesound.pageshut.test.ts --no-file-parallelism --maxWorkers=1 --reporter=verbose
    npm test -- tests/room.shaders.test.ts --no-file-parallelism --maxWorkers=1 --reporter=verbose

Original combined command output, gzip, SHA-256 after decompression. setup2 starts at the first task command, excluding eight shell initialization lines. The preliminary B16444 README lookup returned 404; the directory listed receipt.md, which was read instead. No install, typecheck or test failed.

    28df2a6ca73db15442696be02110177a5c7b64d8e932f3693c10f7915edb6d61  setup1.log
    21f5960ef1c422b5dec25c4ce0149035e42c7d12c7acbf0e396505d58e86382c  setup2.log
    063c9c112eea57abff6a0966601ac63ad07c432eb3ab8dca4dc45dd1fdc17012  install.log
    b988df22382a7062e0469fb503e94b7c62dcb94b63034941701006a32addab17  focused.log
    80c9a9fb3bd3b5fb0191529de0022453f2b8816be43ce8e1c49b7fbbbc6c4543  shader.log
