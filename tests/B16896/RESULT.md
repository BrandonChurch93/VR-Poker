# B16896 — local preflight of B16887

Dec 21, 2026 MT. Tested [0e86e8c17a4c5ebd8f35701ef03ed5b5e4a8e523](https://github.com/BrandonChurch93/VR-Poker/commit/0e86e8c17a4c5ebd8f35701ef03ed5b5e4a8e523), tree 067671e52d88148d98cbcf82f05f0f317d3afafe. No code or fixture edits. Both stock shader tests passed, player build passed, strict local hostcheck passed 14/14. The enclosing third job failed on auxiliary inventory logging; only post-check inventory hashes exist. No full-suite, live, stale-tab, deployment or release result.

## Measured stages

Three starts, no retries. This is a transcription of observed terminal excerpts, not the raw stdout files. build.json, dist.stamp.json and hostcheck.other.json are the stock machine records, copied intact. fixture.txt is a post-run snapshot before adding these files.

1. Setup at 11:40:44 (300 s estimate / 600 s cap), clean by 11:41:26. Fresh sparse worktree at the above commit; npm ci --offline --no-audit --no-fund (123 packages), pinned Chrome for Testing 159.0.8154.6 revision 1255, 15 GiB free, 3,897 tracked and present public files. Detached reference manifest matched. No dist or play build. The five source music files were added from that commit with git sparse-checkout add audio/music/source before build validation; the shader test uses public audio. No older build reused.
2. 11:41:34–11:45:09, 215.078 s (310 / 620 s). npm test -- tests/room.shaders.test.ts, exit 0, one file only. Vitest 4.1.12, rough 29,402 ms, film 176,936 ms. Stock 320×180 WebGL2 checks, including active print samplers. Warning and timing diagnostic retained below.
3. 11:45:14–11:45:53, 39.501 s (240 / 480 s). npm run build:play exit 0, then npm run hostcheck -- --skip-build --strict --dist out/work/play/site exit 0. No lobby skip. The hostcheck's cleanBuild=false means no second build. The stock stamp has empty changes, matching commit, embedded flag and index digest. 3,820 checked members, 946 Opus, 946 MP3, 1,270 timing files, 21 packs. First load 32 files / 7,570,722 bytes; ready 104 / 70,642,647. No outside or missing requests. Live permissions not requested.

~~~text
THE LIST READ (772 items, from public/audio/manifest.json on disk): 635 of 657 lines last their voice files' lengths, as on the page in a capture; word times of 635 lines handed to the captions, 597 kept.
[warn] `inlineDynamicImports` option is deprecated, please use `codeSplitting: false` instead.
[room.shaders] tier=rough compiled=142 linked=71 shaderErrors=0 consoleShaderErrors=0 wallRgb=[117,84,60] night.later printSlots=6 glErrors=0 developed=[{"row":"print_1","thing":"made.1","picture":true,"share":1,"drawn":1}]
[room.shaders] tier=film compiled=216 linked=108 shaderErrors=0 consoleShaderErrors=0 wallRgb=[116,83,59] night.later printSlots=6 glErrors=0 developed=[{"row":"print_1","thing":"made.1","picture":true,"share":1,"drawn":1}]
shaderExit=0
Config: valid with what is on disk.
Build done in 20.3 s.
buildExit=0
Error: Cannot find module '/home/user/workspace/host/out/work/B16896/inventory.mjs'
Hostcheck: PASS, 14 of 14 lines. Record: out/work/hostcheck/hostcheck.other.json
Error: Cannot find module '/home/user/workspace/host/out/work/B16896/inventory.mjs'
before=1 hostcheck=0 after=1
exit=1
~~~

The ignored helper and tee logs under out/work/B16896 disappeared during sparse expansion. Both supplemental Node commands failed with MODULE_NOT_FOUND. Afterward audit.mjs read the existing output without rebuilding, verified stock distOfTree, rejected nonregular entries and compared every path and length to build.json. It cannot establish pre/post identity for file contents. audit.txt records that measurement. SHA-256 of sorted paths + LF + raw bytes is 7e29366cb063bfb9348d457d8a5f6b69b9b95bf8617850bb63859bf544468b8e. SHA-256 of site.tsv is 5727bcd8a70d961261d6b84dc9625c2dabb5927d5bd3fc2d0e301395446b9cc4.

## Compatibility accounting, not staging

Compared to [B16201 sealed AI with X](https://github.com/BrandonChurch93/VR-Poker/blob/1f5d5cc8347f2a8c2c469f5cf1bd4daf80cf97dc/tests/B16201/site.tsv), SHA-256 739712a89e0b066ab1ca24d980e9336e605c219cb167ac3546250948719334df, as identified by [B16210](https://github.com/BrandonChurch93/VR-Poker/blob/92083a353445b061604845f6e4c75a12ce54d1fe/tests/B16210/receipt.md). This compares local manifests, not served bytes.

| Set | Paths | Bytes |
|---|---:|---:|
| Prior AI with retained X | 166 | 161,271,145 |
| New pristine player | 131 | 143,992,485 |
| Identical path, length and SHA-256 | 81 | 138,103,280 |
| Changed same path, new length totals | 4 | 17,483 |
| New only | 46 | 5,871,722 |
| Prior only | 81 | 23,150,634 |
| Projected new plus prior-only | 212 | 167,143,119 |

Only index.html, lobby-still.json, packs/manifest.json and sw.js changed in place. All are mutable by B16201 policy; audio/manifest.json was identical. No conflicting immutable path. comparison.json lists old and new lengths and hashes. Largest current file packs/audio-12.bb8873c3.bin is 8,276,780 bytes. Entry assets/index-DweIvmsD.js is 1,122,019 bytes.

Prior-only means 78 hashed scripts and three X pack files, including all 38 B16201 retained entries. A pristine replacement could strand old tabs requesting those paths. The projection counts each current path once and adds only absent prior paths, not old mutable versions. No retained files were fetched or tested, no combined folder created, no claim about host acceptance of 212 files.
