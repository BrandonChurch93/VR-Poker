# Assets

Project: VR Poker.

Every file in this repo that was not written here, and every file a tool made. The build adds a row before it uses a new one (`kit/06-ASSETS.md`). Claims are labelled MEASURED, STATED or UNKNOWN.

## Approved pictures

The fourteen pictures in `references/approved/`, pinned in `references/approved/MANIFEST.sha256`, with their ids in `keys` in the config. Made in the look chat on Nov 30, 2026 (Round 4 and Round 5) by image models, from the planner's prompts. The eleven of Round 4 were approved by Brandon (Nov 30, 2026, 2:22 PM MT: "Round four just finished and it looks great!"). The three hand pictures of Round 5 were locked by the planner with four written fixes (`settled`, S6 to S9) on the list of Dec 1, 2026; Brandon gave the go at about 4:44 PM MT without changing it. Earlier rounds are in `references/drafts/`. Never changed.

## Music

Not generated. Finished recordings, chosen by the planner on Dec 1, 2026, and agreed by Brandon the same day ("Sounds great!", about 6:03 PM MT). Downloaded Dec 1, 2026 from the pages below. Length and loudness MEASURED from the files; licence STATED on the artist's site.

| File | Title and artist | Page | Licence | Used for | Measured | SHA-256 (full value in the config) |
| --- | --- | --- | --- | --- | --- | --- |
| `audio/music/source/Last Kiss Goodnight.mp3` | "Last Kiss Goodnight", Kevin MacLeod (incompetech.com) | [Last Kiss Goodnight](https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1100611) | Creative Commons: By Attribution 4.0 | the radio | 186.2 s, -15.4 LUFS | `087e60b07fd1a34c…` |
| `audio/music/source/In Your Arms.mp3` | "In Your Arms", Kevin MacLeod (incompetech.com) | [In Your Arms](https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1500042) | Creative Commons: By Attribution 4.0 | the radio | 168.8 s, -13.0 LUFS | `3b2c159f21abb801…` |
| `audio/music/source/Apero Hour.mp3` | "Apero Hour", Kevin MacLeod (incompetech.com) | [Apero Hour](https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1700070) | Creative Commons: By Attribution 4.0 | the radio | 283.0 s, -18.1 LUFS | `248e2bbd81c7f0bc…` |
| `audio/music/source/Niles Blues.mp3` | "Nile's Blues", Kevin MacLeod (incompetech.com) | [Nile's Blues](https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1100610) | Creative Commons: By Attribution 4.0 | the radio | 153.5 s, -10.2 LUFS | `11d494331d366514…` |
| `audio/music/source/Two Finger Johnny.mp3` | "Two Finger Johnny", Kevin MacLeod (incompetech.com) | [Two Finger Johnny](https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1500004) | Creative Commons: By Attribution 4.0 | Donnie's tape, in the boombox | 192.1 s, -10.4 LUFS | `0d673da8539cf8fe…` |

Licence text: https://creativecommons.org/licenses/by/4.0/. It asks for credit. The credit lines, shown on the Credits page in the game and in `CREDITS.md`:

- "Last Kiss Goodnight" Kevin MacLeod (incompetech.com). Licensed under Creative Commons: By Attribution 4.0. https://creativecommons.org/licenses/by/4.0/
- "In Your Arms" Kevin MacLeod (incompetech.com). Licensed under Creative Commons: By Attribution 4.0. https://creativecommons.org/licenses/by/4.0/
- "Apero Hour" Kevin MacLeod (incompetech.com). Licensed under Creative Commons: By Attribution 4.0. https://creativecommons.org/licenses/by/4.0/
- "Nile's Blues" Kevin MacLeod (incompetech.com). Licensed under Creative Commons: By Attribution 4.0. https://creativecommons.org/licenses/by/4.0/
- "Two Finger Johnny" Kevin MacLeod (incompetech.com). Licensed under Creative Commons: By Attribution 4.0. https://creativecommons.org/licenses/by/4.0/

Brandon may swap any piece for a file he supplies (`music.swap`).

## Voices

Brandon designed and approved the three fictional voices on Dec 1, 2026. All voice calls recorded in `audio/LEDGER.csv` used Eleven v4 (`eleven_v4`). The retained edits are under `audio/voice/cuts/`.

## Words and lists written at planning

| File | What it is | Made by |
| --- | --- | --- |
| `script/VR Poker - Script.md`, `script/lines.json` | Current script data including the additions: 598 spoken lines, 47 wordless sounds and 12 cues | The planner, with Brandon; additions in `kit/addenda/` |
| `script/moments.json`, `script/make_moments.py`, `script/review_set.json` | How the lines group and play; the eight review pieces | The planner, by program |
| `script/shop_events.json`, `script/VR Poker - Buy Menu Lines.md` | The buy menu's lines: the 100 lines of parts G and H and their 125 events (`kit/addenda/001-shop-lines.md`) | The planner, Dec 1, 2026; not yet read by Brandon |
| `sound/sounds.json`, `sound/SOUNDS.md`, `sound/build_sounds.py` | Every sound that is not a voice, with its spec and prompt | The planner, Dec 1, 2026 |
| `references/drafts/planning/` | The recommendations Brandon liked on Nov 30, 2026, and the lines cut from the script | The planner |

## Terms of the tools

Filled in at Phase 0, one row per tool that makes a picture, a sound, a voice or a model: tool, address of its terms, date read, what the terms say about use in a public game and video.

| Tool | Terms | Read on | What they allow |
| --- | --- | --- | --- |
| ElevenLabs, speech and effects | [Publishing and permitted use](https://elevenlabs.io/docs/help-center/legal/can-i-publish-the-content-i-generate-on-the-platform) | Dec 16, 2026 | Paid-plan output can be used commercially subject to the product terms, rights and policy requirements. Beta services are excluded. Free output requires attribution and is not licensed for commercial use. The ledger by itself does not verify subscription or beta status. |

## Generated sounds and voices

Use the shipped manifest, not the number of API calls, to count playable sounds. One request can yield multiple edits, and a paid take can be rejected.

The manifest has 772 items: 635 script recordings, 119 effects (292 pieces), 13 loops and 5 supplied music tracks. The 22 unrecorded script rows are wordless. [Missing takes and in-game behavior](src/sound/UNBUILT.md) also covers the missing cassette-load sound.

| Record | What it contains |
| --- | --- |
| [Shipped audio](public/audio/manifest.json) | Item IDs, lengths and encoded files for the Opus and MP3 playback paths |
| [Voice edits](audio/voice/cuts/) and [sound edits](audio/sfx/cuts/) | Retained files before browser encoding |
| [Production notes](audio/records/) | Per-item evidence, alignment, listening notes and missing takes |
| [Credit ledger](audio/LEDGER.csv) | Date, item, tool model, charge and running total for each request |

MEASURED Dec 16: 501 voice entries (`eleven_v4`, 16,909 credits) and 341 effects entries (`eleven_text_to_sound_v3`, 8,498 credits). The cumulative 25,407 credits exceed the authorized 25,000 by 407. No additional spending is authorized.

## Third-party files

One row per outside file (model, texture, font, code that ships), added before use: file, address, licence, credit, date.

| File | From | Licence | Credit | Date |
| --- | --- | --- | --- | --- |
| ICT-FaceKit, candidate starting head `ict_facekit`: `FaceXModel/generic_neutral_mesh.obj` and 53 of its 57 expression files. Kept in `.tools/templates/ICT-FaceKit/` (git-ignored), not in the repo; read by `pipeline/blender/look/templates.py` | [USC-ICT/ICT-FaceKit](https://github.com/USC-ICT/ICT-FaceKit) at commit `da5f95a607f5e6b37755b38d3385d7f2853732e5` | MIT (MEASURED: read in its `LICENSE` file, "MIT License, Copyright (c) 2020 USC Institute for Creative Technologies"). Allows commercial use; asks that the copyright and permission notice go with copies or substantial portions | "ICT-FaceKit, Copyright (c) 2020 USC Institute for Creative Technologies, MIT License": the line goes into `CREDITS.md` and the Credits page in the commit that first ships a head built from it (none ships yet) | Dec 2, 2026 |
| MPFB2 (MakeHuman's Blender add-on), candidate starting head `mpfb2`: the base mesh `src/mpfb/data/3dobjs/base.obj` and its vertex groups `src/mpfb/data/mesh_metadata/basemesh_vertex_groups.json`. Kept in `.tools/templates/mpfb2/` (git-ignored), not in the repo; read as data by `pipeline/blender/look/templates.py`. None of the add-on's code is run | [makehumancommunity/mpfb2](https://github.com/makehumancommunity/mpfb2) at commit `d9648f3257a0b9712281d466245f30d656250154` | Two licences (MEASURED: read in its `LICENSE.md`, `LICENSE.ASSETS.md`, `LICENSE.CODE.md`). Assets, among them "the base mesh and proxies" and "targets and modifiers": CC0 1.0 Universal. Source code: GPLv3; it stays under `.tools/` at build time and never ships | None asked (CC0) | Dec 2, 2026 |
| MPFB2 shape packs for `mpfb2`: `faceunits01.zip` (257,821 bytes, SHA-256 `d113107bd7eb59f3af4df6fc0ec29bfcc593f496d0b336aec14f086a80ce7146`), the 52 face-unit targets, and `visemes02.zip` (130,733 bytes, SHA-256 `a69ab6fb95ddd5f56f70acc7e859f5f9c6ae613c527d577ea1571eff2183d29e`), the 15 viseme targets. Kept in `.tools/templates/mpfb_packs/` (git-ignored), not in the repo | [faceunits01.zip](https://files.makehumancommunity.org/functional/faceunits01.zip), page [faceunits01](https://static.makehumancommunity.org/assets/assetpacks/faceunits01.html); [visemes02.zip](https://files.makehumancommunity.org/functional/visemes02.zip), page [visemes02](https://static.makehumancommunity.org/assets/assetpacks/visemes02.html) | CC0 (MEASURED: `"license": "CC0"` in `packs/faceunits01.json` and `packs/visemes02.json` inside the zips; author there: Mika Suominen) | None asked (CC0) | Dec 2, 2026 |
