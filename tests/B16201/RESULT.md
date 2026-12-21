# B16201 — AI stage with retained X assets

MEASURED Dec 21, 2026 MT. Scope: private compatibility folder and strict local hosting check. No upload, live visit or stale-tab result.

## Composition

03:33:52–03:34:00. A separate empty folder received exact copies of the [128 pristine AI files](https://github.com/BrandonChurch93/VR-Poker/blob/b1ce4c77a56a1c545aeb33d3c1fe5641825451c4/tests/B16199/site.tsv) and the 38 missing hashed assets from [reproduced X](https://github.com/BrandonChurch93/VR-Poker/tree/13b10922a5d9ee152b28720c42db63cdc390863a/tests/B16193). Both complete source inventories were checked before and after. No overwrites, symbolic links or differing same-name immutable files were allowed.

retained.tsv lists all 35 X-only hashed JavaScript files and three X-only pack files: audio-12.59ccbcad.bin, audio-3.0e723ac1.bin and audio-index.9d6773ca.json. They add 17,364,185 bytes. The five mutable paths use AI bytes only: index.html, sw.js, lobby-still.json, audio/manifest.json and packs/manifest.json.

The result is 166 regular files, 161,271,145 bytes. pin.json records the sorted path, LF, raw-bytes site digest, the three source and output inventory hashes, and the retained-set hash. The AI HTML and entry assets/index-C_DRaMFB.js were unchanged. The complete private archive matched its ordered file list and all decompressed bytes, then was hashed again. See seal.json.

## Local check

03:34:04–23. Stock node tools/hostcheck.mjs --strict --skip-build --dist with the absolute stage directory and external --record passed 14/14; enclosing command exit 0. At least 5 GiB free before both starts. First load was 29 files, 7,487,587 bytes; ready was 101 files, 70,557,121 bytes. The largest file measured 8,276,780 bytes. No missing or outside request. The full inventory, site hash and archive digest matched again after the check.

Stock pack validation checks the current manifest. Retained files were separately matched to X by path, length and SHA-256. This does not establish browser behavior across a release.
