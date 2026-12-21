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

## Tripo heads supplied for the game

STATED in the [project journal at the source revision](https://github.com/BrandonChurch93/VR-Poker/blob/39a6153eb82cbdbd89e0dfbcfd0e8b23f7c702eb/kit/PROGRESS.md#L998) (Status 152): on Dec 5, 2026 at 12:04 PM MT, the project owner supplied three Tripo GLBs and requested their use in place of the previous heads. The SHA-256 values below identify those inputs without publishing the originals or their transfer locations. The sizes and hashes are transcribed from the intake record, not remeasured here.

| Input | From and date | Bytes | Recorded source SHA-256 | Licence and credit |
| --- | --- | ---: | --- | --- |
| Sal head | Owner-supplied Tripo GLB, Dec 5, 2026 | 147,729,916 | `cafbfc00ba20383432a8a6bca0604a43e3e80ce02b9b2fd04f66cddc301989cc` | Specific terms UNKNOWN; see below |
| Vince head | Owner-supplied Tripo GLB, Dec 5, 2026 | 146,987,832 | `7c04bca4309fc9b6ea906cec484fe2a6a7218127b398e6734cad4b255fb55af6` | Specific terms UNKNOWN; see below |
| Donnie head | Owner-supplied Tripo GLB, Dec 5, 2026 | 148,755,372 | `dbde8338161b2ef76e50a7e5f307a5318f1b0a9f79d34a70b9ca32ac0e890e03` | Specific terms UNKNOWN; see below |

### Mounted game files

STATED in [Status 164](https://github.com/BrandonChurch93/VR-Poker/blob/39a6153eb82cbdbd89e0dfbcfd0e8b23f7c702eb/kit/PROGRESS.md#L986): integration at `cba93995` used the three supplied heads for all six exports. That is a lineage record, not a claim that the initial exports and later game files are byte-identical. The [technical record](https://github.com/BrandonChurch93/VR-Poker/blob/4e3f70bef42423a8c6f0386d831ed5b135acb978/deliver/looks/B15048/technical-record.md) describes the meshes, named shapes and eyes, not the rights to the inputs.

MEASURED Dec 20, 2026: SHA-256 of the game derivatives in [public/assets/men/ at 39a6153](https://github.com/BrandonChurch93/VR-Poker/tree/39a6153eb82cbdbd89e0dfbcfd0e8b23f7c702eb/public/assets/men), Git tree `6e058b53f86ef6042cb16dca6e057697a6d1b2fc`. Each row derives from the input of the same name above. [The loader](src/faces/head.ts) selects rough for live play and film for preview and film. [The mount](src/faces/body.ts) attaches the head root to the matching body socket with zero local offset, identity rotation and unit local scale. The body is a separate project asset, not a fourth supplied model.

| Game file relative to public/assets/men/ | Matching body | Bytes | Game file SHA-256 |
| --- | --- | ---: | --- |
| `sal-head.rough.glb` | `sal-body.rough.glb` | 3,397,200 | `b59581fc60e6c303bd4b9fd8b76795bac9d6bf40f496bfe723a383b9d8a00a54` |
| `sal-head.film.glb` | `sal-body.film.glb` | 5,451,236 | `a461f884fc73ff3e70d25a894b15b998620e3c34f47cb883f8167fefc495b351` |
| `vince-head.rough.glb` | `vince-body.rough.glb` | 3,539,896 | `cf2fda54cd2315dcdf4deddf7d59017eb14bdbad905f7d15a3cdea0c8113137f` |
| `vince-head.film.glb` | `vince-body.film.glb` | 9,989,532 | `29570caa9cfa75581cdbba07cdcfb3a1ad4cd880cbe7569c2d1e96b001deb843` |
| `donnie-head.rough.glb` | `donnie-body.rough.glb` | 3,406,476 | `58e180f220d64e73ca750b064427739c33f5f6fbe8719c5518175dd5e4bb71a1` |
| `donnie-head.film.glb` | `donnie-body.film.glb` | 7,627,712 | `80c11c2fc05b16ee82b53ff1ce3bfca26d7f79ec06629015b2f0c73958d35327` |

### Licence and attribution limits

STATED by Tripo, read Dec 20, 2026: [Terms of Service §§5.2.1–5.2.2](https://www.tripo3d.ai/terms) (updated Nov 13, 2026) distinguish paid content from free outputs. They describe commercial use of paid content subject to the agreement and third-party rights, and a waiver or public licence for qualifying free outputs, excluding uploaded inputs. The [commercial-use guide](https://www.tripo3d.ai/help/privacy-policy/how-to-use-tripo-models-commercially) and [pricing guide](https://www.tripo3d.ai/product-doc/getting-started/pricing-credits) give different guidance on free outputs, attribution and private settings.

UNKNOWN for these three inputs: generation dates, applicable terms at generation, paid entitlement, visibility settings, independent input-rights evidence and any required credit wording. The project owner's instruction documents the requested use. Neither that instruction nor the hashes establish a specific commercial licence for the game or video, or permission to redistribute the source GLBs.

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
