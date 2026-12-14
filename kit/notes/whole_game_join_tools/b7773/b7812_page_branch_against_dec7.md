# The new page branch against the Dec 7 page branch, file by file

Written after a clock read of 11:09:33 AM MT, Dec 14, 2026. The next open thing of my notes (B7812 (6)). PAPER ONLY, from what I already hold: nothing run but a count over two kept lists; no call, no fetch, no build, no browser. I say which files differ, by name and bytes. I do not say what a visitor sees or hears differently: no look, sound or play is judged here.

The two sides:
- NEW: agent/page-built-07307998c, commit 0e46adbc9eb78e2746c169167e8841f935b98548 (the folder dist of Dec 12 at 07307998): 3,915 files, 283.06 MB. Read as the blob of each file of dist by `git hash-object` (the list of (1915); the branch's tree by the API has the same 3,915 files and bytes, (1920)).
- OLD: agent/page-built-d7bdc50f4, commit 23d02fd39ffc94e810352683c848c982ef1d902b: 3,655 files, 240.56 MB. Read today over GitHub's API as text (outside the repo, not a reading of record, B6519 (2)); still at 23d02fd3 on the remote at my ls-remote of 11:02 AM.
- STATED by the lead (B7801): the public page serves the build of Dec 7. Whether that build is this OLD branch's folder byte for byte: UNKNOWN to me.

## The count (MEASURED; a file is "the same" when its path and its blob are both the same)

| | files | MB |
|---|---|---|
| the same in both | 3,009 | 146.12 |
| changed (same path, other bytes) | 618 | 82.67 (new side) |
| added (path only in NEW) | 288 | 54.27 |
| gone (path only in OLD) | 28 | 3.88 |

3,009 + 618 + 288 = 3,915 (NEW). 3,009 + 618 + 28 = 3,655 (OLD). (One more NEW file has an OLD file's bytes under another path: 3,010 by bytes alone, as in (1915).)

## By folder

| folder | same | changed | added | gone |
|---|---|---|---|---|
| assets (the page's code and fonts) | 2 | 0 | 1 (index-COc4IE9L.js, 4.72 MB) | 28 (all .js, 3.88 MB) |
| assets/men | 4 (7.72 MB) | 8 (44.69 MB) | 0 | 0 |
| assets/ui | 0 | 4 (1.16 MB) | 0 | 0 |
| audio/manifest.json | 0 | 1 (3.37 to 3.72 MB) | 0 | 0 |
| audio/mp3 | 1,445 | 0 | 136 (2.32 MB) | 0 |
| audio/opus | 1,445 | 0 | 136 (2.46 MB) | 0 |
| baked | 39 (24.76 MB) | 2 (0.29 MB) | 0 | 0 |
| faces | 64 | 594 (all .json, 3.14 MB) | 0 | 0 |
| index.html | 0 | 1 | 0 | 0 |
| lobby-still.json, lobby-still.png | 0 | 0 | 2 (1.63 MB) | 0 |
| models/hands | 0 | 6 (21.42 MB) | 0 | 0 |
| models/room | 6 (11.89 MB) | 0 | 0 | 0 |
| models/table | 2 (6.59 MB) | 2 (8.24 MB) | 0 | 0 |
| models/test | 2 (6.13 MB) | 0 | 0 | 0 |
| packs | 0 | 0 | 12 (43.13 MB) | 0 |
| sw.js | 0 | 0 | 1 | 0 |

## The changed files by name, where they are few (bytes OLD to NEW, MB)

- assets/men: donnie-head.film.glb 9.88 to 7.73; donnie-head.rough.glb 3.42 to 3.49; sal-head.film.glb 9.45 to 5.45; sal-head.rough.glb 3.38 to 3.40; vince-head.film.glb 9.98 to 9.99; vince-head.rough.glb 3.53 to 3.54; sal-body.film.glb 6.70 to 6.70; sal-body.rough.glb 4.39 to 4.39. The same in both, 4 files: donnie-body.film.glb, donnie-body.rough.glb, vince-body.film.glb, vince-body.rough.glb.
- assets/ui: portrait-donnie.png, portrait-sal.png, portrait-vince.png, portraits.json.
- models/hands: left-hand.film.glb 9.92 to 9.10; left-hand.rough.glb 2.14 to 1.83; right-hand.film.glb 9.52 to 8.70; right-hand.rough.glb 2.10 to 1.78; build.film.json; build.rough.json.
- models/table: table_props.film.glb 5.89 to 5.89; table_props.rough.glb 2.36 to 2.36 (other bytes, the size the same to two places).
- baked: dartboard.256.webp, dartboard.512.webp.
- The room's 6 models and 39 of the 41 baked files: the same bytes in both.

## The added files

- audio: 134 voice files and 2 sfx files in each of the two sets (mp3 and opus): 272 files.
- packs: 8 audio packs (audio-0 to audio-7, .bin, 39.92 MB), audio-index json, faces json, faces-later json, manifest.json: 12 files, none on Dec 7.
- sw.js; lobby-still.png and lobby-still.json; the page's code as one file where Dec 7 had 28 more .js files.

## UNKNOWN

- What any of this is to the eye or the ear. Whether the public page serves the OLD branch's bytes. Whether sw.js or the packs behave as built at the public address (they were read only on my machine, in hostcheck's 13 lines and the page tests of Dec 12).
- Nothing named, offered or laid. No bar MET.
