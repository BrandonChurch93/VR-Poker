# B14985 · Player build at two mounts

The same 128-file player package loaded all three original speaker portraits from both `/` and `/site/`. Neither ordinary visit used the image retry or showed the procedural Donnie portrait. A separate local HTTP 404 check showed why a caption alone is insufficient proof of a successful load.

## Package checked

- Commit `0c48dd2d1b2108a16fdbf05d1928b8ed52af5d5b`, tree `7a348298640a42c81ac1f6299f3e02b0127a6794`. Fresh sparse checkout, Node 20.20.2, pinned `npm ci`. The approved reference copy passed all 15 manifest digests and covered the 14 configured pictures.
- `npm run build:play` from a clean tree produced 143,814,274 bytes in `out/work/play/site`. See `dist.stamp.json`, `build.log` and `build.json` for the commit, build output and file sizes.
- `SITE.sha256` lists every packaged file, relative to the site directory, sorted under the C locale. The manifest itself has SHA256 `17f9fcd7a850d0d0f7342b48681053b4501fc79c447837cd6375241006d7ba1c`. After the visits, all 128 checks passed and a newly generated list matched byte for byte, including the names.
- `npm run hostcheck -- --skip-build --strict --dist out/work/play/site`, with an external record path: 14/14 passed. The check inspected the previously built package rather than replacing it. This is why `hostcheck.json` reports `cleanBuild: false`; the build stamp records no changes. First load was 7,400,678 bytes, the largest file 8,276,780 bytes. See `hostcheck.log` and `hostcheck.json` for the local permission, sound, pack, budget and credit checks. No public site or headset was tested.

## Fresh local visits

Each case used a new browser and a strict loopback server with no cache reuse. The server mapped only the chosen mount to the package, checked response bytes against the manifest and had no root alias for the nested mount. No query, seeded replay, frame stepping or application code changes were used. Each visit clicked the enabled “Sit down” button, observed the first placed caption while seated and took a 1280×720 screenshot. The tick below is the state read before that screenshot, not a frame lock.

| Picture and adjacent .record.json | Mount | Live seed | Tick | HTTP through screenshot |
|---|---|---:|---:|---|
| root.png | / | 2921706237 | 8 | 102 successful, 0 errors |
| nested.png | /site/ | 3918971490 | 8 | 102 successful, 0 errors |
| missing.png (separate control) | /site/ | 2273875429 | 12 | 101 successful, 2 expected 404 responses |

In both ordinary visits the browser issued one fetch per portrait, with no image retry, uncaught exception, console error, failed request, outside origin or mount escape. The two request lists matched after removing the mount except for one audio pack: the root visit requested audio-6 and the nested visit audio-7. Both packs were present and matched their own digests.

The six successful portrait response bodies matched their corresponding Git originals byte for byte. The browser hashes, source blob IDs, paths, states and full server request logs are in the adjacent records.

| File below assets/ui/ | Bytes | Original and both browser responses, SHA256 |
|---|---:|---|
| portrait-sal.png | 388219 | `1a95584c3a06a314ff863a20b641f35688dcfbe5262de9a7530cf9acdbe8944c` |
| portrait-vince.png | 382941 | `4d74f0d36777b0be8041aeae3fc8f81493baf632c8e1567346d7931cc507865c` |
| portrait-donnie.png | 393428 | `e455acf759703cfc4611a83f8d1e90d509c2b45175f3dc383b245052104b6e33` |

## Separate missing-image control

Only for the third visit the local HTTP server returned 404 for `/site/assets/ui/portrait-donnie.png`. No asset was deleted, moved or edited. Both the fetch and the Image retry received that 404. The two corresponding console messages are in `missing.png.record.json`. Sal and Vince still loaded normally. No page exception occurred.

All three whole screenshots show Donnie’s E1.01 “There he is!” with a face in the ring. The third face visibly differs: the retry completes without a face in `src/ui/words3d.ts:349–370`, and `src/ui/cards.ts:150` uses the generated `speakerPortrait` instead. This did not happen in either ordinary visit.

As a cross-check, decode each screenshot as 8-bit RGB and average the absolute channel differences at matching pixel coordinates, without resizing. The 60×60 portrait region starting at (595, 80) differed by 0.0126 on a 0–255 scale between root and nested, versus 25.2652 between nested and missing. The 186×42 lettering region at (678, 89) differed by only 0.00017 between nested and missing. The whole scenes need not match because these are independent live nights.
