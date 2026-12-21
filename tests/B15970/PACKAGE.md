# J sealed runtime package

The local runtime build passed typecheck, build limits and independent byte checks. Not a remote deployment or gameplay result. J = 0df5bb02224f0ceb82410a564d7eed6f2e5b9648, tree 0b3255a5d5612a365140adafb3733f6224f16dec. Direct child of e5bfc791593ec88c03d1420a3e55dfc994cd6743; only src/shop/hears.ts and src/sound/player.ts changed.

Fresh sparse detached checkout. Complete public tree 9b3d275849ff1fefce3391349e7805eee86095b0, 3,897 tracked files, clean. Existing dependencies copied only after package and lockfile comparisons. No install. No reference masters in this checkout. VRPOKER_REFERENCE_COPY pointed to a separate copy, verifiedNames checked the committed manifest identity and all 15 SHA-256s.

| 21 Dec 2026 MT | Command / stage | Estimate / stop s | Free bytes before | Elapsed s | Exit |
|---|---|---:|---:|---:|---:|
| 01:31:44.331 | Prepare and verify checkout | 45 / 90 | 14,480,236,544 | 6.018 | 0 |
| 01:31:52.256 | npm run typecheck | 20 / 40 | 13,645,471,744 | 9.314 | 0 |
| 01:32:03.200 | npm run build:play | 40 / 80 | 13,645,467,648 | 21.680 | 0 |
| 01:32:27.970 | node seal-J.cjs seal and inventory checks | 25 / 50 | 13,493,227,520 | 1.905 | 0 |

[All 128 files with byte counts and hashes](J.tsv). Total 143,887,826 / 400,000,000 bytes, first code 7,472,303 / 25,000,000, largest packs/audio-12.59ccbcad.bin 8,276,780 / 10,000,000, build fails empty. Lobby still stamped 0df5bb0. 3,820 embedded members checked by build. Face packs: 657 performances, 76 sidecars. Audio: 946 Opus, 946 MP3 and 1,270 timing files in 21 packs. The [external guard](seal-J.cjs) checked every one of those 3,162 indexed slices against public, the stripped manifest, all sizes and paths, full clean stamp and Git short build and pack IDs. It matched the [C guard](../B15961/seal-C.cjs) after only product SHA and inventory filename changes. Syntax checked before use.

| Subject | SHA-256 |
|---|---|
| Sorted path + newline + bytes, repeated | 494930d4fd37099105600f4f79cdb5c34eb5e97eb0aef191ec697cfc579fe7ab |
| J.tsv | a924e9df9b8ed750ccdb29e548902be1e63f8443659221c0028ef5c092948994 |
| index.html | 52d573d2f87b985a2667240e566908fbc40418ce61df771f6d55fcbfe0eec8c4 |
| audio/manifest.json | 2741c7de44c7778bd7511287ccfcb4993fe2c24199e5fd1dddd22fd9fdd025fc |
| packs/manifest.json | bdc0d08882125a1741780c46dfc64591df9d66c34077de4125feaab41e339212 |
| seal-J.cjs | ef767ac7d2d92f7be5eb97cc2af4489fafb049d6226def26e5e396c187c0811b |

The [observer](hand.mjs) is kept outside the tested checkout. It records live desktop API observations on a stepped clock, not audio samples or device playback. It neither replaces game inputs nor modifies the audio graph. It uses the public keyboard controls and the stock browser launch settings.
