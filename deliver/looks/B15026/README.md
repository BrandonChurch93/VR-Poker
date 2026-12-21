# B15026 · Standalone shipping checks

MEASURED on 0400f69da12acf40f970f99134dcc52422129481, Dec 20, 2026 MT. **Parts failed.** These are standalone checks, not a play build, a release, a live-site check, or physical headset evidence.

| Original command | Exit | Result |
| --- | ---: | --- |
| `npm run build` | 0 | 3,917 files, 285,482,211 bytes; largest 9,989,532 bytes of 10,000,000. Both build warnings retained. |
| `npm run hostcheck -- --strict` | 0 | 14/14, independent clean rebuild. Initial 4 requests, 6,831,583 bytes; through ready 54 requests, 69,069,512 bytes. Both audio sets, 3,162 named files present. |
| `npm run determinism -- --preset hand.whole` | 0 | 6/6, two matching 6,840-tick takes. |
| `npm run determinism` | 0 | Default phase0.throw 6/6, two matching 240-tick takes. Both runs rough 640×360, seed 1987. |
| `npm run parts:made` | 0 | Register matches sources; this check allows stand-ins. |
| `npm run parts` | 1 | 1,815/1,838. Sound 761/784, other eight units 1,054/1,054. Zero source stand-in calls. |

The 23 failed rows in parts.all.json each have an empty files array in parts/PARTS.json and no corresponding item in public/audio/manifest.json after stripping the sound or sound.voice prefix. They are tape.load and 22 F1 voice takes. The strict host check covers what the manifest names, not what it omits. The register and manifest Git blobs are 54566e61340e4d53602a993d4de28f6f2056fea9 and 48219cb8271a9cbd58860769acc8e16d03320886.

Smallest safe correction: leave these rows open until authorized real takes are available, validated and included in both shipped sets. Then record the actual files and history and rerun both parts checks and strict hostcheck on the new clean commit. No gate change, relabeling, paid call or asset substitution.

Two clean sparse worktrees at the same SHA, each with npm ci --no-audit --no-fund. First: build, parts checks and whole hand. Second: strict hostcheck from absent dist, then default determinism. No skip flags. Both stamps match; both worktrees clean after checks. All registered file inputs present, including the F1 TSV, hand builder and variant helper. External VRPOKER_REFERENCE_COPY from archive tree 4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798, verified 16 Git blobs, 15 SHA-256 entries and 14 keys. Minimum displayed free space before jobs: 15 GiB.

Only hostcheck.log and hostcheck.json have personal names removed. Original SHA-256: log ebc495d2fa58dbb19c96c7cd3ff924c005852f3885eddc1d88b1b4e28ddf7de6; JSON 54b1987024968735c8ce530ef27c9aa2dad8d068a0f0d321c35b9c47c452fb5f. The two stamp files are copies of the standalone and host rebuild receipts.
