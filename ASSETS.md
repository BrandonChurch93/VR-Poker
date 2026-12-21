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

### Audio index · December 2026

[Voice requests](#voice-requests) · [Effects requests](#effects-requests) · [Voice cuts](#voice-cuts) · [Effects and loops](#effects-and-loops) · [Other audio edits](#other-audio-edits)

MEASURED from the [ledger](audio/LEDGER.csv): **842 requests**. The [shipping manifest](public/audio/manifest.json) lists **940 generated pieces**: 635 voice cuts, 292 effects and 13 loops. The five supplied music tracks are separate. A scene can supply several lines, and a rejected take can still incur a charge. Only the two request tables count credits. A request row is not a claim that its result shipped.

Each request links to its production notes. The first column identifies the original CSV line, including the header as line 1. Days and times are in December 2026, Mountain Time, on a 24-hour clock. Credits are the recorded charge, not a planned cost. The record for `peanut.note` is [talk.peanut](audio/records/talk.peanut.md), which also documents the earlier scene. [Missing takes](src/sound/UNBUILT.md) explains the gaps. This inventory does not change listening judgments.

The tables below describe [the indexed revision](https://github.com/BrandonChurch93/VR-Poker/commit/6a079079debe33207f3134b72289507f734b856f). To verify a link against that snapshot, use its path at that revision. File identifiers are the first 12 hexadecimal characters of Git blob IDs, not audio fingerprints.

Dec 21, 2026 · B16136 (on Y `be61dcd31b38`): from this correction forward, only the W inventory's `ext.blast` cut entry is superseded. The [cut](audio/sfx/cuts/ext.blast.piece1.wav) is now `6a6a73affa27`, [Opus](public/audio/opus/sfx/ext.blast.ogg) `97d5859d9498`, [MP3](public/audio/mp3/sfx/ext.blast.mp3) `4cdf04c514db`. See [public/audio/manifest.json](public/audio/manifest.json) and the [row record with SHA-256](audio/records/ext.blast.md). Same take and ledger row 349.

### Voice requests

ElevenLabs `eleven_v4` · 501 requests · 16,909 credits. Both the zero-charge mustache entry and its retry are included. A scene row represents the request, not a count of voices or finished cuts.

| CSV line | Day & time (MT) | Request and record | Request type | Source WAV | Credits |
|---:|---|---|---|---|---:|
| 4 | 02 00:16:18 | [bottle](audio/records/talk.bottle.md) | scene · take 1/1 | [bottle.take1](audio/voice/source/bottle.take1.wav) | 122 |
| 5 | 02 00:25:49 | [mustache](audio/records/talk.mustache.md) | scene · take 1/1 | Refused | 0 |
| 6 | 02 00:29:16 | [mustache](audio/records/talk.mustache.md) | scene · retry of take 1/1 | [mustache.take1](audio/voice/source/mustache.take1.wav) | 113 |
| 65 | 02 01:36:06 | [hand](audio/records/talk.hand.md) | scene · take 1/1 | [hand.take1](audio/voice/source/hand.take1.wav) | 439 |
| 218 | 02 02:29:35 | [A6.34](audio/records/talk.A6.34.md) | take 1/1 | [A6.34.take1](audio/voice/source/A6.34.take1.wav) | 8 |
| 219 | 02 02:29:42 | [debt](audio/records/talk.debt.md) | scene · take 1/1 | [debt.take1](audio/voice/source/debt.take1.wav) | 109 |
| 220 | 02 02:29:53 | [pride](audio/records/talk.pride.md) | scene · take 1/1 | [pride.take1](audio/voice/source/pride.take1.wav) | 432 |
| 221 | 02 02:30:16 | [weather](audio/records/talk.weather.md) | scene · take 1/1 | [weather.take1](audio/voice/source/weather.take1.wav) | 392 |
| 222 | 02 02:30:38 | [peanut](audio/records/talk.peanut.md) | scene · take 1/1 | [peanut.take1](audio/voice/source/peanut.take1.wav) | 140 |
| 223 | 02 02:30:50 | [head](audio/records/talk.head.md) | scene · take 1/1 | [head.take1](audio/voice/source/head.take1.wav) | 80 |
| 248 | 02 02:39:27 | [A1.02](audio/records/talk.A1.02.md) | take 1/1 | [A1.02.take1](audio/voice/source/A1.02.take1.wav) | 19 |
| 249 | 02 02:39:37 | [A2.01](audio/records/talk.A2.01.md) | take 1/1 | [A2.01.take1](audio/voice/source/A2.01.take1.wav) | 26 |
| 250 | 02 02:39:48 | [A6.27](audio/records/talk.A6.27.md) | take 1/1 | [A6.27.take1](audio/voice/source/A6.27.take1.wav) | 22 |
| 251 | 02 02:39:59 | [A3.07](audio/records/talk.A3.07.md) | take 1/1 | [A3.07.take1](audio/voice/source/A3.07.take1.wav) | 13 |
| 252 | 02 02:40:09 | [A6.38](audio/records/talk.A6.38.md) | take 1/1 | [A6.38.take1](audio/voice/source/A6.38.take1.wav) | 18 |
| 253 | 02 02:40:18 | [A6.48](audio/records/talk.A6.48.md) | take 1/1 | [A6.48.take1](audio/voice/source/A6.48.take1.wav) | 16 |
| 254 | 02 02:40:27 | [A6.43](audio/records/talk.A6.43.md) | take 1/1 | [A6.43.take1](audio/voice/source/A6.43.take1.wav) | 19 |
| 255 | 02 02:40:36 | [A5.01](audio/records/talk.A5.01.md) | take 1/1 | [A5.01.take1](audio/voice/source/A5.01.take1.wav) | 18 |
| 256 | 02 02:40:46 | [A5.16](audio/records/talk.A5.16.md) | take 1/1 | [A5.16.take1](audio/voice/source/A5.16.take1.wav) | 23 |
| 257 | 02 02:40:56 | [A5.16](audio/records/talk.A5.16.md) | remake of take 1/1 | [A5.16.take1.remake](audio/voice/source/A5.16.take1.remake.wav) | 23 |
| 258 | 02 02:41:05 | [A5.27](audio/records/talk.A5.27.md) | take 1/1 | [A5.27.take1](audio/voice/source/A5.27.take1.wav) | 20 |
| 259 | 02 02:41:14 | [A5.07](audio/records/talk.A5.07.md) | take 1/1 | [A5.07.take1](audio/voice/source/A5.07.take1.wav) | 9 |
| 260 | 02 02:41:21 | [A5.07](audio/records/talk.A5.07.md) | remake of take 1/1 | [A5.07.take1.remake](audio/voice/source/A5.07.take1.remake.wav) | 9 |
| 261 | 02 02:41:27 | [A5.20](audio/records/talk.A5.20.md) | take 1/1 | [A5.20.take1](audio/voice/source/A5.20.take1.wav) | 18 |
| 262 | 02 02:41:35 | [A5.33](audio/records/talk.A5.33.md) | take 1/1 | [A5.33.take1](audio/voice/source/A5.33.take1.wav) | 20 |
| 263 | 02 02:41:50 | [A6.11](audio/records/talk.A6.11.md) | take 1/1 | [A6.11.take1](audio/voice/source/A6.11.take1.wav) | 30 |
| 264 | 02 03:09:12 | [A6.22](audio/records/talk.A6.22.md) | take 1/1 | [A6.22.take1](audio/voice/source/A6.22.take1.wav) | 16 |
| 265 | 02 03:09:21 | [A6.66](audio/records/talk.A6.66.md) | take 1/1 | [A6.66.take1](audio/voice/source/A6.66.take1.wav) | 22 |
| 266 | 02 03:09:31 | [A6.79](audio/records/talk.A6.79.md) | take 1/1 | [A6.79.take1](audio/voice/source/A6.79.take1.wav) | 25 |
| 267 | 02 03:09:40 | [A7.01](audio/records/talk.A7.01.md) | take 1/1 | [A7.01.take1](audio/voice/source/A7.01.take1.wav) | 17 |
| 268 | 02 03:09:49 | [A9.16](audio/records/talk.A9.16.md) | take 1/1 | [A9.16.take1](audio/voice/source/A9.16.take1.wav) | 20 |
| 269 | 02 03:09:58 | [A7.09](audio/records/talk.A7.09.md) | take 1/1 | [A7.09.take1](audio/voice/source/A7.09.take1.wav) | 15 |
| 270 | 02 03:10:08 | [A10.18](audio/records/talk.A10.18.md) | take 1/1 | [A10.18.take1](audio/voice/source/A10.18.take1.wav) | 21 |
| 271 | 02 03:10:17 | [A10.41](audio/records/talk.A10.41.md) | take 1/1 | [A10.41.take1](audio/voice/source/A10.41.take1.wav) | 24 |
| 274 | 02 04:05:44 | [A5.33](audio/records/talk.A5.33.md) | remake of take 1/1 | [A5.33.take1.remake](audio/voice/source/A5.33.take1.remake.wav) | 20 |
| 376 | 02 13:43:36 | [peanut.note](audio/records/talk.peanut.md) | paired lines | [peanut.note.take1](audio/voice/source/peanut.note.take1.wav) | 59 |
| 377 | 02 13:46:56 | [peanut.note](audio/records/talk.peanut.md) | paired remake | [peanut.note.take1.remake](audio/voice/source/peanut.note.take1.remake.wav) | 59 |
| 378 | 02 15:20:57 | [peanut.note](audio/records/talk.peanut.md) | wordless | [peanut.note.wordless](audio/voice/source/peanut.note.wordless.wav) | 59 |
| 379 | 04 23:51:26 | [peanut.note](audio/records/talk.peanut.md) | laugh 1 | [peanut.note.laugh1](audio/voice/source/peanut.note.laugh1.wav) | 72 |
| 380 | 04 23:57:03 | [peanut.note](audio/records/talk.peanut.md) | laugh 2 | [peanut.note.laugh2](audio/voice/source/peanut.note.laugh2.wav) | 73 |
| 381 | 04 23:59:22 | [peanut.note](audio/records/talk.peanut.md) | laugh 3 | [peanut.note.laugh3](audio/voice/source/peanut.note.laugh3.wav) | 70 |
| 382 | 05 01:12:11 | [A6.23](audio/records/talk.A6.23.md) | take 1/1 | [A6.23.take1](audio/voice/source/A6.23.take1.wav) | 9 |
| 383 | 05 01:16:02 | [A6.29](audio/records/talk.A6.29.md) | take 1/1 | [A6.29.take1](audio/voice/source/A6.29.take1.wav) | 11 |
| 384 | 05 01:16:31 | [A6.39](audio/records/talk.A6.39.md) | take 1/1 | [A6.39.take1](audio/voice/source/A6.39.take1.wav) | 8 |
| 385 | 05 01:16:59 | [A6.08](audio/records/talk.A6.08.md) | take 1/1 | [A6.08.take1](audio/voice/source/A6.08.take1.wav) | 9 |
| 386 | 05 01:17:18 | [A3.10](audio/records/talk.A3.10.md) | take 1/1 | [A3.10.take1](audio/voice/source/A3.10.take1.wav) | 14 |
| 387 | 05 01:17:37 | [A5.15](audio/records/talk.A5.15.md) | take 1/1 | [A5.15.take1](audio/voice/source/A5.15.take1.wav) | 9 |
| 388 | 05 01:17:56 | [A5.09](audio/records/talk.A5.09.md) | take 1/1 | [A5.09.take1](audio/voice/source/A5.09.take1.wav) | 10 |
| 389 | 05 01:18:18 | [A5.05](audio/records/talk.A5.05.md) | take 1/1 | [A5.05.take1](audio/voice/source/A5.05.take1.wav) | 19 |
| 390 | 05 01:18:39 | [B1.07](audio/records/talk.B1.07.md) | take 1/1 | [B1.07.take1](audio/voice/source/B1.07.take1.wav) | 17 |
| 391 | 05 01:18:57 | [A6.64](audio/records/talk.A6.64.md) | take 1/1 | [A6.64.take1](audio/voice/source/A6.64.take1.wav) | 8 |
| 392 | 05 01:19:16 | [A1.01](audio/records/talk.A1.01.md) | take 1/1 | [A1.01.take1](audio/voice/source/A1.01.take1.wav) | 15 |
| 393 | 05 01:19:49 | [A7.05](audio/records/talk.A7.05.md) | take 1/1 | [A7.05.take1](audio/voice/source/A7.05.take1.wav) | 16 |
| 394 | 05 01:20:10 | [B1.09](audio/records/talk.B1.09.md) | take 1/1 | [B1.09.take1](audio/voice/source/B1.09.take1.wav) | 20 |
| 395 | 05 01:20:29 | [A9.11](audio/records/talk.A9.11.md) | take 1/1 | [A9.11.take1](audio/voice/source/A9.11.take1.wav) | 13 |
| 396 | 05 01:21:01 | [A5.22](audio/records/talk.A5.22.md) | take 1/1 | [A5.22.take1](audio/voice/source/A5.22.take1.wav) | 19 |
| 397 | 05 01:21:24 | [A5.28](audio/records/talk.A5.28.md) | take 1/1 | [A5.28.take1](audio/voice/source/A5.28.take1.wav) | 21 |
| 398 | 05 01:21:48 | [A6.45](audio/records/talk.A6.45.md) | take 1/1 | [A6.45.take1](audio/voice/source/A6.45.take1.wav) | 11 |
| 399 | 05 01:22:14 | [A3.02](audio/records/talk.A3.02.md) | take 1/1 | [A3.02.take1](audio/voice/source/A3.02.take1.wav) | 16 |
| 400 | 05 01:22:33 | [A9.07](audio/records/talk.A9.07.md) | take 1/1 | [A9.07.take1](audio/voice/source/A9.07.take1.wav) | 13 |
| 401 | 05 01:23:03 | [A9.09](audio/records/talk.A9.09.md) | take 1/1 | [A9.09.take1](audio/voice/source/A9.09.take1.wav) | 12 |
| 402 | 05 01:23:36 | [B1.01](audio/records/talk.B1.01.md) | take 1/1 | [B1.01.take1](audio/voice/source/B1.01.take1.wav) | 18 |
| 403 | 05 01:24:12 | [A5.13](audio/records/talk.A5.13.md) | take 1/1 | [A5.13.take1](audio/voice/source/A5.13.take1.wav) | 8 |
| 404 | 05 01:24:31 | [A5.14](audio/records/talk.A5.14.md) | take 1/1 | [A5.14.take1](audio/voice/source/A5.14.take1.wav) | 8 |
| 405 | 05 01:24:51 | [A6.70](audio/records/talk.A6.70.md) | take 1/1 | [A6.70.take1](audio/voice/source/A6.70.take1.wav) | 10 |
| 406 | 05 01:25:09 | [B1.04](audio/records/talk.B1.04.md) | take 1/1 | [B1.04.take1](audio/voice/source/B1.04.take1.wav) | 17 |
| 407 | 05 01:25:39 | [A3.01](audio/records/talk.A3.01.md) | take 1/1 | [A3.01.take1](audio/voice/source/A3.01.take1.wav) | 21 |
| 408 | 05 01:26:09 | [B1.13](audio/records/talk.B1.13.md) | take 1/1 | [B1.13.take1](audio/voice/source/B1.13.take1.wav) | 17 |
| 409 | 05 01:26:27 | [A8.03](audio/records/talk.A8.03.md) | take 1/1 | [A8.03.take1](audio/voice/source/A8.03.take1.wav) | 20 |
| 410 | 05 01:26:57 | [A6.73](audio/records/talk.A6.73.md) | take 1/1 | [A6.73.take1](audio/voice/source/A6.73.take1.wav) | 14 |
| 411 | 05 01:27:16 | [A7.06](audio/records/talk.A7.06.md) | take 1/1 | [A7.06.take1](audio/voice/source/A7.06.take1.wav) | 17 |
| 412 | 05 01:27:35 | [A2.03](audio/records/talk.A2.03.md) | take 1/1 | [A2.03.take1](audio/voice/source/A2.03.take1.wav) | 18 |
| 413 | 05 01:28:05 | [A6.54](audio/records/talk.A6.54.md) | take 1/1 | [A6.54.take1](audio/voice/source/A6.54.take1.wav) | 16 |
| 414 | 05 01:28:24 | [A6.12](audio/records/talk.A6.12.md) | take 1/1 | [A6.12.take1](audio/voice/source/A6.12.take1.wav) | 13 |
| 415 | 05 01:28:47 | [A4.03](audio/records/talk.A4.03.md) | take 1/1 | [A4.03.take1](audio/voice/source/A4.03.take1.wav) | 17 |
| 416 | 05 01:29:06 | [A1.10](audio/records/talk.A1.10.md) | take 1/1 | [A1.10.take1](audio/voice/source/A1.10.take1.wav) | 24 |
| 417 | 05 01:29:26 | [A5.08](audio/records/talk.A5.08.md) | take 1/1 | [A5.08.take1](audio/voice/source/A5.08.take1.wav) | 9 |
| 418 | 05 01:29:49 | [rest.A13.m02](audio/records/talk.rest.A13.m02.md) | scene · take 1/1 | [rest.A13.m02.take1](audio/voice/source/rest.A13.m02.take1.wav) | 80 |
| 419 | 05 01:30:26 | [A7.12](audio/records/talk.A7.12.md) | take 1/1 | [A7.12.take1](audio/voice/source/A7.12.take1.wav) | 8 |
| 420 | 05 01:30:46 | [A6.01](audio/records/talk.A6.01.md) | take 1/1 | [A6.01.take1](audio/voice/source/A6.01.take1.wav) | 14 |
| 421 | 05 01:31:06 | [A9.17](audio/records/talk.A9.17.md) | take 1/1 | [A9.17.take1](audio/voice/source/A9.17.take1.wav) | 13 |
| 422 | 05 01:31:25 | [B1.11](audio/records/talk.B1.11.md) | take 1/1 | [B1.11.take1](audio/voice/source/B1.11.take1.wav) | 19 |
| 423 | 05 01:31:45 | [A6.50](audio/records/talk.A6.50.md) | take 1/1 | [A6.50.take1](audio/voice/source/A6.50.take1.wav) | 9 |
| 424 | 05 01:32:04 | [A7.08](audio/records/talk.A7.08.md) | take 1/1 | [A7.08.take1](audio/voice/source/A7.08.take1.wav) | 18 |
| 425 | 05 01:32:23 | [A9.13](audio/records/talk.A9.13.md) | take 1/1 | [A9.13.take1](audio/voice/source/A9.13.take1.wav) | 14 |
| 426 | 05 01:32:42 | [A6.76](audio/records/talk.A6.76.md) | take 1/1 | [A6.76.take1](audio/voice/source/A6.76.take1.wav) | 15 |
| 427 | 05 01:33:02 | [B1.10](audio/records/talk.B1.10.md) | take 1/1 | [B1.10.take1](audio/voice/source/B1.10.take1.wav) | 22 |
| 428 | 05 01:33:21 | [A5.26](audio/records/talk.A5.26.md) | take 1/1 | [A5.26.take1](audio/voice/source/A5.26.take1.wav) | 20 |
| 429 | 05 01:33:40 | [rest.A4.m03](audio/records/talk.rest.A4.m03.md) | scene · take 1/1 | [rest.A4.m03.take1](audio/voice/source/rest.A4.m03.take1.wav) | 40 |
| 430 | 05 01:34:18 | [A7.10](audio/records/talk.A7.10.md) | take 1/1 | [A7.10.take1](audio/voice/source/A7.10.take1.wav) | 18 |
| 431 | 05 01:34:37 | [A5.11](audio/records/talk.A5.11.md) | take 1/1 | [A5.11.take1](audio/voice/source/A5.11.take1.wav) | 16 |
| 432 | 05 01:34:56 | [A8.05](audio/records/talk.A8.05.md) | take 1/1 | [A8.05.take1](audio/voice/source/A8.05.take1.wav) | 19 |
| 433 | 05 01:36:03 | [A6.58](audio/records/talk.A6.58.md) | take 1/1 | [A6.58.take1](audio/voice/source/A6.58.take1.wav) | 18 |
| 434 | 05 01:36:52 | [A9.03](audio/records/talk.A9.03.md) | take 1/1 | [A9.03.take1](audio/voice/source/A9.03.take1.wav) | 11 |
| 435 | 05 01:37:57 | [A5.21](audio/records/talk.A5.21.md) | take 1/1 | [A5.21.take1](audio/voice/source/A5.21.take1.wav) | 18 |
| 436 | 05 01:38:55 | [A9.22](audio/records/talk.A9.22.md) | take 1/1 | [A9.22.take1](audio/voice/source/A9.22.take1.wav) | 13 |
| 437 | 05 01:40:00 | [A6.05](audio/records/talk.A6.05.md) | take 1/1 | [A6.05.take1](audio/voice/source/A6.05.take1.wav) | 12 |
| 438 | 05 01:41:06 | [A6.18](audio/records/talk.A6.18.md) | take 1/1 | [A6.18.take1](audio/voice/source/A6.18.take1.wav) | 7 |
| 439 | 05 01:43:00 | [A5.24](audio/records/talk.A5.24.md) | take 1/1 | [A5.24.take1](audio/voice/source/A5.24.take1.wav) | 19 |
| 440 | 05 01:44:27 | [A7.11](audio/records/talk.A7.11.md) | take 1/1 | [A7.11.take1](audio/voice/source/A7.11.take1.wav) | 26 |
| 441 | 05 01:45:51 | [A5.18](audio/records/talk.A5.18.md) | take 1/1 | [A5.18.take1](audio/voice/source/A5.18.take1.wav) | 22 |
| 442 | 05 01:46:36 | [A10.38](audio/records/talk.A10.38.md) | take 1/1 | [A10.38.take1](audio/voice/source/A10.38.take1.wav) | 12 |
| 443 | 05 01:47:01 | [A9.20](audio/records/talk.A9.20.md) | take 1/1 | [A9.20.take1](audio/voice/source/A9.20.take1.wav) | 15 |
| 444 | 05 01:52:08 | [A3.16](audio/records/talk.A3.16.md) | take 1/1 | [A3.16.take1](audio/voice/source/A3.16.take1.wav) | 19 |
| 445 | 05 01:53:00 | [B6.01](audio/records/talk.B6.01.md) | take 1/1 | [B6.01.take1](audio/voice/source/B6.01.take1.wav) | 15 |
| 446 | 05 01:53:48 | [E4.08](audio/records/talk.E4.08.md) | take 1/1 | [E4.08.take1](audio/voice/source/E4.08.take1.wav) | 12 |
| 447 | 05 01:54:49 | [A6.07](audio/records/talk.A6.07.md) | take 1/1 | [A6.07.take1](audio/voice/source/A6.07.take1.wav) | 17 |
| 448 | 05 01:55:33 | [A8.01](audio/records/talk.A8.01.md) | take 1/1 | [A8.01.take1](audio/voice/source/A8.01.take1.wav) | 20 |
| 449 | 05 01:56:19 | [D3.07](audio/records/talk.D3.07.md) | take 1/1 | [D3.07.take1](audio/voice/source/D3.07.take1.wav) | 14 |
| 450 | 05 01:57:19 | [B10.01](audio/records/talk.B10.01.md) | take 1/1 | [B10.01.take1](audio/voice/source/B10.01.take1.wav) | 17 |
| 451 | 05 01:57:59 | [A10.20](audio/records/talk.A10.20.md) | take 1/1 | [A10.20.take1](audio/voice/source/A10.20.take1.wav) | 19 |
| 452 | 05 01:58:45 | [A10.08](audio/records/talk.A10.08.md) | take 1/1 | [A10.08.take1](audio/voice/source/A10.08.take1.wav) | 10 |
| 453 | 05 01:59:34 | [A1.11](audio/records/talk.A1.11.md) | take 1/1 | [A1.11.take1](audio/voice/source/A1.11.take1.wav) | 27 |
| 454 | 05 02:00:22 | [A10.39](audio/records/talk.A10.39.md) | take 1/1 | [A10.39.take1](audio/voice/source/A10.39.take1.wav) | 18 |
| 455 | 05 02:01:11 | [A7.19](audio/records/talk.A7.19.md) | take 1/1 | [A7.19.take1](audio/voice/source/A7.19.take1.wav) | 23 |
| 456 | 05 02:02:02 | [A5.31](audio/records/talk.A5.31.md) | take 1/1 | [A5.31.take1](audio/voice/source/A5.31.take1.wav) | 31 |
| 457 | 05 02:02:52 | [B3.09](audio/records/talk.B3.09.md) | take 1/1 | [B3.09.take1](audio/voice/source/B3.09.take1.wav) | 23 |
| 458 | 05 02:03:38 | [D3.01](audio/records/talk.D3.01.md) | take 1/1 | [D3.01.take1](audio/voice/source/D3.01.take1.wav) | 18 |
| 459 | 05 02:04:20 | [D3.04](audio/records/talk.D3.04.md) | take 1/1 | [D3.04.take1](audio/voice/source/D3.04.take1.wav) | 18 |
| 460 | 05 02:05:03 | [A6.04](audio/records/talk.A6.04.md) | take 1/1 | [A6.04.take1](audio/voice/source/A6.04.take1.wav) | 19 |
| 461 | 05 02:05:56 | [rest.D1.m10](audio/records/talk.rest.D1.m10.md) | scene · take 1/1 | [rest.D1.m10.take1](audio/voice/source/rest.D1.m10.take1.wav) | 33 |
| 462 | 05 02:06:41 | [B5.04](audio/records/talk.B5.04.md) | take 1/1 | [B5.04.take1](audio/voice/source/B5.04.take1.wav) | 15 |
| 463 | 05 02:07:50 | [A7.07](audio/records/talk.A7.07.md) | take 1/1 | [A7.07.take1](audio/voice/source/A7.07.take1.wav) | 26 |
| 464 | 05 02:08:30 | [A2.07](audio/records/talk.A2.07.md) | take 1/1 | [A2.07.take1](audio/voice/source/A2.07.take1.wav) | 26 |
| 465 | 05 02:09:05 | [B1.03](audio/records/talk.B1.03.md) | take 1/1 | [B1.03.take1](audio/voice/source/B1.03.take1.wav) | 26 |
| 466 | 05 02:09:51 | [A8.07](audio/records/talk.A8.07.md) | take 1/1 | [A8.07.take1](audio/voice/source/A8.07.take1.wav) | 28 |
| 467 | 05 02:10:40 | [rest.B2.m01](audio/records/talk.rest.B2.m01.md) | scene · take 1/1 | [rest.B2.m01.take1](audio/voice/source/rest.B2.m01.take1.wav) | 70 |
| 468 | 05 03:24:09 | [rest.D1.m07](audio/records/talk.rest.D1.m07.md) | scene · take 1/1 | [rest.D1.m07.take1](audio/voice/source/rest.D1.m07.take1.wav) | 88 |
| 469 | 05 03:25:27 | [A10.30](audio/records/talk.A10.30.md) | take 1/1 | [A10.30.take1](audio/voice/source/A10.30.take1.wav) | 11 |
| 470 | 05 03:26:10 | [A9.24](audio/records/talk.A9.24.md) | take 1/1 | [A9.24.take1](audio/voice/source/A9.24.take1.wav) | 31 |
| 471 | 05 03:27:09 | [A6.82](audio/records/talk.A6.82.md) | take 1/1 | [A6.82.take1](audio/voice/source/A6.82.take1.wav) | 24 |
| 472 | 05 03:28:05 | [rest.A10.m03](audio/records/talk.rest.A10.m03.md) | scene · take 1/1 | [rest.A10.m03.take1](audio/voice/source/rest.A10.m03.take1.wav) | 42 |
| 473 | 05 03:29:31 | [rest.A13.m03](audio/records/talk.rest.A13.m03.md) | scene · take 1/1 | [rest.A13.m03.take1](audio/voice/source/rest.A13.m03.take1.wav) | 48 |
| 474 | 05 03:30:35 | [B6.04](audio/records/talk.B6.04.md) | take 1/1 | [B6.04.take1](audio/voice/source/B6.04.take1.wav) | 18 |
| 475 | 05 03:31:31 | [A7.13](audio/records/talk.A7.13.md) | take 1/1 | [A7.13.take1](audio/voice/source/A7.13.take1.wav) | 22 |
| 476 | 05 03:32:28 | [A12.04](audio/records/talk.A12.04.md) | take 1/1 | [A12.04.take1](audio/voice/source/A12.04.take1.wav) | 13 |
| 477 | 05 03:33:20 | [A11.11](audio/records/talk.A11.11.md) | take 1/1 | [A11.11.take1](audio/voice/source/A11.11.take1.wav) | 20 |
| 478 | 05 03:34:11 | [A1.06](audio/records/talk.A1.06.md) | take 1/1 | [A1.06.take1](audio/voice/source/A1.06.take1.wav) | 33 |
| 479 | 05 03:35:01 | [rest.E4.m01](audio/records/talk.rest.E4.m01.md) | scene · take 1/1 | [rest.E4.m01.take1](audio/voice/source/rest.E4.m01.take1.wav) | 64 |
| 480 | 05 03:36:05 | [B1.06](audio/records/talk.B1.06.md) | take 1/1 | [B1.06.take1](audio/voice/source/B1.06.take1.wav) | 29 |
| 481 | 05 03:36:54 | [A6.60](audio/records/talk.A6.60.md) | take 1/1 | [A6.60.take1](audio/voice/source/A6.60.take1.wav) | 14 |
| 482 | 05 03:37:18 | [A6.33](audio/records/talk.A6.33.md) | take 1/1 | [A6.33.take1](audio/voice/source/A6.33.take1.wav) | 34 |
| 483 | 05 03:38:14 | [A6.53](audio/records/talk.A6.53.md) | take 1/1 | [A6.53.take1](audio/voice/source/A6.53.take1.wav) | 16 |
| 484 | 05 03:38:46 | [B1.15](audio/records/talk.B1.15.md) | take 1/1 | [B1.15.take1](audio/voice/source/B1.15.take1.wav) | 32 |
| 485 | 05 03:39:36 | [rest.D3.m06](audio/records/talk.rest.D3.m06.md) | scene · take 1/1 | [rest.D3.m06.take1](audio/voice/source/rest.D3.m06.take1.wav) | 55 |
| 486 | 05 03:40:29 | [rest.D2.m05](audio/records/talk.rest.D2.m05.md) | scene · take 1/1 | [rest.D2.m05.take1](audio/voice/source/rest.D2.m05.take1.wav) | 215 |
| 487 | 05 03:41:25 | [rest.B3.m02](audio/records/talk.rest.B3.m02.md) | scene · take 1/1 | [rest.B3.m02.take1](audio/voice/source/rest.B3.m02.take1.wav) | 54 |
| 488 | 05 03:48:58 | [F1.31](audio/records/talk.F1.31.md) | take 1/1 | [F1.31.take1](audio/voice/source/F1.31.take1.wav) | 24 |
| 489 | 05 03:53:05 | [F1.32](audio/records/talk.F1.32.md) | take 1/1 | [F1.32.take1](audio/voice/source/F1.32.take1.wav) | 25 |
| 490 | 05 03:53:43 | [F1.33](audio/records/talk.F1.33.md) | take 1/1 | [F1.33.take1](audio/voice/source/F1.33.take1.wav) | 36 |
| 491 | 05 04:01:15 | [F1.34](audio/records/talk.F1.34.md) | take 1/1 | [F1.34.take1](audio/voice/source/F1.34.take1.wav) | 21 |
| 492 | 05 04:02:04 | [F1.35](audio/records/talk.F1.35.md) | take 1/1 | [F1.35.take1](audio/voice/source/F1.35.take1.wav) | 37 |
| 493 | 05 04:02:27 | [F1.03](audio/records/talk.F1.03.md) | take 1/1 | [F1.03.take1](audio/voice/source/F1.03.take1.wav) | 40 |
| 494 | 05 04:02:53 | [F1.04](audio/records/talk.F1.04.md) | take 1/1 | [F1.04.take1](audio/voice/source/F1.04.take1.wav) | 28 |
| 495 | 05 04:03:42 | [F1.05](audio/records/talk.F1.05.md) | take 1/1 | [F1.05.take1](audio/voice/source/F1.05.take1.wav) | 30 |
| 496 | 05 04:07:18 | [A5.32](audio/records/talk.A5.32.md) | take 1/1 | [A5.32.take1](audio/voice/source/A5.32.take1.wav) | 27 |
| 497 | 05 04:08:23 | [rest.D1.m12](audio/records/talk.rest.D1.m12.md) | scene · take 1/1 | [rest.D1.m12.take1](audio/voice/source/rest.D1.m12.take1.wav) | 69 |
| 498 | 05 04:09:23 | [rest.D1.m13](audio/records/talk.rest.D1.m13.md) | scene · take 1/1 | [rest.D1.m13.take1](audio/voice/source/rest.D1.m13.take1.wav) | 36 |
| 499 | 05 04:10:15 | [A9.29](audio/records/talk.A9.29.md) | take 1/1 | [A9.29.take1](audio/voice/source/A9.29.take1.wav) | 13 |
| 500 | 05 04:10:39 | [C11.06](audio/records/talk.C11.06.md) | take 1/1 | [C11.06.take1](audio/voice/source/C11.06.take1.wav) | 12 |
| 501 | 05 04:11:30 | [C2.10](audio/records/talk.C2.10.md) | take 1/1 | [C2.10.take1](audio/voice/source/C2.10.take1.wav) | 11 |
| 502 | 05 04:12:20 | [A11.07](audio/records/talk.A11.07.md) | take 1/1 | [A11.07.take1](audio/voice/source/A11.07.take1.wav) | 20 |
| 503 | 05 04:13:10 | [B7.01](audio/records/talk.B7.01.md) | take 1/1 | [B7.01.take1](audio/voice/source/B7.01.take1.wav) | 18 |
| 504 | 05 04:13:59 | [A10.13](audio/records/talk.A10.13.md) | take 1/1 | [A10.13.take1](audio/voice/source/A10.13.take1.wav) | 32 |
| 505 | 05 04:14:50 | [A9.30](audio/records/talk.A9.30.md) | take 1/1 | [A9.30.take1](audio/voice/source/A9.30.take1.wav) | 17 |
| 506 | 05 04:15:41 | [A9.01](audio/records/talk.A9.01.md) | take 1/1 | [A9.01.take1](audio/voice/source/A9.01.take1.wav) | 26 |
| 507 | 05 04:16:33 | [A9.32](audio/records/talk.A9.32.md) | take 1/1 | [A9.32.take1](audio/voice/source/A9.32.take1.wav) | 16 |
| 508 | 05 04:17:23 | [A9.05](audio/records/talk.A9.05.md) | take 1/1 | [A9.05.take1](audio/voice/source/A9.05.take1.wav) | 28 |
| 509 | 05 04:18:14 | [B6.06](audio/records/talk.B6.06.md) | take 1/1 | [B6.06.take1](audio/voice/source/B6.06.take1.wav) | 24 |
| 510 | 05 05:14:27 | [F1.31](audio/records/talk.F1.31.md) | remake of take 1/1 | [F1.31.take1.remake](audio/voice/source/F1.31.take1.remake.wav) | 8 |
| 511 | 05 05:15:18 | [F1.05](audio/records/talk.F1.05.md) | remake of take 1/1 | [F1.05.take1.remake](audio/voice/source/F1.05.take1.remake.wav) | 18 |
| 512 | 05 05:16:44 | [A6.18](audio/records/talk.A6.18.md) | remake of take 1/1 | [A6.18.take1.remake](audio/voice/source/A6.18.take1.remake.wav) | 7 |
| 513 | 05 05:21:49 | [C11.01](audio/records/talk.C11.01.md) | take 1/1 | [C11.01.take1](audio/voice/source/C11.01.take1.wav) | 13 |
| 514 | 05 05:22:40 | [rest.D1.m11](audio/records/talk.rest.D1.m11.md) | scene · take 1/1 | [rest.D1.m11.take1](audio/voice/source/rest.D1.m11.take1.wav) | 56 |
| 515 | 05 05:23:38 | [A10.27](audio/records/talk.A10.27.md) | take 1/1 | [A10.27.take1](audio/voice/source/A10.27.take1.wav) | 8 |
| 516 | 05 05:24:36 | [C11.08](audio/records/talk.C11.08.md) | take 1/1 | [C11.08.take1](audio/voice/source/C11.08.take1.wav) | 14 |
| 517 | 05 05:25:26 | [rest.D3.m02](audio/records/talk.rest.D3.m02.md) | scene · take 1/1 | [rest.D3.m02.take1](audio/voice/source/rest.D3.m02.take1.wav) | 22 |
| 518 | 05 05:26:19 | [rest.B12.m01](audio/records/talk.rest.B12.m01.md) | scene · take 1/1 | [rest.B12.m01.take1](audio/voice/source/rest.B12.m01.take1.wav) | 131 |
| 519 | 05 05:27:37 | [B3.01](audio/records/talk.B3.01.md) | take 1/1 | [B3.01.take1](audio/voice/source/B3.01.take1.wav) | 17 |
| 520 | 05 05:28:27 | [rest.B2.m03](audio/records/talk.rest.B2.m03.md) | scene · take 1/1 | [rest.B2.m03.take1](audio/voice/source/rest.B2.m03.take1.wav) | 95 |
| 521 | 05 05:37:46 | [D3.10](audio/records/talk.D3.10.md) | take 1/1 | [D3.10.take1](audio/voice/source/D3.10.take1.wav) | 24 |
| 522 | 05 05:38:38 | [rest.D1.m08](audio/records/talk.rest.D1.m08.md) | scene · take 1/1 | [rest.D1.m08.take1](audio/voice/source/rest.D1.m08.take1.wav) | 123 |
| 523 | 05 05:39:43 | [E4.07](audio/records/talk.E4.07.md) | take 1/1 | [E4.07.take1](audio/voice/source/E4.07.take1.wav) | 34 |
| 524 | 05 05:40:35 | [B5.07](audio/records/talk.B5.07.md) | take 1/1 | [B5.07.take1](audio/voice/source/B5.07.take1.wav) | 32 |
| 525 | 05 05:41:26 | [A10.34](audio/records/talk.A10.34.md) | take 1/1 | [A10.34.take1](audio/voice/source/A10.34.take1.wav) | 11 |
| 526 | 05 05:41:55 | [A9.26](audio/records/talk.A9.26.md) | take 1/1 | [A9.26.take1](audio/voice/source/A9.26.take1.wav) | 14 |
| 527 | 05 05:42:45 | [A6.63](audio/records/talk.A6.63.md) | take 1/1 | [A6.63.take1](audio/voice/source/A6.63.take1.wav) | 35 |
| 528 | 05 05:43:38 | [E9.01](audio/records/talk.E9.01.md) | take 1/1 | [E9.01.take1](audio/voice/source/E9.01.take1.wav) | 17 |
| 529 | 05 05:44:29 | [rest.D2.m06](audio/records/talk.rest.D2.m06.md) | scene · take 1/1 | [rest.D2.m06.take1](audio/voice/source/rest.D2.m06.take1.wav) | 145 |
| 530 | 05 05:45:38 | [A10.06](audio/records/talk.A10.06.md) | take 1/1 | [A10.06.take1](audio/voice/source/A10.06.take1.wav) | 15 |
| 531 | 05 05:46:28 | [C7.02](audio/records/talk.C7.02.md) | take 1/1 | [C7.02.take1](audio/voice/source/C7.02.take1.wav) | 15 |
| 532 | 05 05:47:18 | [B2.04](audio/records/talk.B2.04.md) | take 1/1 | [B2.04.take1](audio/voice/source/B2.04.take1.wav) | 14 |
| 533 | 05 05:48:08 | [C12.01](audio/records/talk.C12.01.md) | take 1/1 | [C12.01.take1](audio/voice/source/C12.01.take1.wav) | 14 |
| 534 | 05 05:48:57 | [E2.01](audio/records/talk.E2.01.md) | take 1/1 | [E2.01.take1](audio/voice/source/E2.01.take1.wav) | 39 |
| 535 | 05 05:49:57 | [D5.01](audio/records/talk.D5.01.md) | take 1/1 | [D5.01.take1](audio/voice/source/D5.01.take1.wav) | 24 |
| 536 | 05 05:50:56 | [C11.15](audio/records/talk.C11.15.md) | take 1/1 | [C11.15.take1](audio/voice/source/C11.15.take1.wav) | 16 |
| 537 | 05 05:51:46 | [rest.B12.m02](audio/records/talk.rest.B12.m02.md) | scene · take 1/1 | [rest.B12.m02.take1](audio/voice/source/rest.B12.m02.take1.wav) | 43 |
| 538 | 05 05:52:39 | [D5.08](audio/records/talk.D5.08.md) | take 1/1 | [D5.08.take1](audio/voice/source/D5.08.take1.wav) | 26 |
| 539 | 05 05:53:32 | [E2.02](audio/records/talk.E2.02.md) | take 1/1 | [E2.02.take1](audio/voice/source/E2.02.take1.wav) | 38 |
| 540 | 05 05:54:24 | [rest.C3.m02](audio/records/talk.rest.C3.m02.md) | scene · take 1/1 | [rest.C3.m02.take1](audio/voice/source/rest.C3.m02.take1.wav) | 39 |
| 541 | 05 05:55:20 | [rest.E1.m01](audio/records/talk.rest.E1.m01.md) | scene · take 1/1 | [rest.E1.m01.take1](audio/voice/source/rest.E1.m01.take1.wav) | 290 |
| 542 | 05 05:57:04 | [B8.01](audio/records/talk.B8.01.md) | take 1/1 | [B8.01.take1](audio/voice/source/B8.01.take1.wav) | 11 |
| 543 | 05 05:58:00 | [E4.09](audio/records/talk.E4.09.md) | take 1/1 | [E4.09.take1](audio/voice/source/E4.09.take1.wav) | 44 |
| 544 | 05 05:58:51 | [rest.C10.m04](audio/records/talk.rest.C10.m04.md) | scene · take 1/1 | [rest.C10.m04.take1](audio/voice/source/rest.C10.m04.take1.wav) | 81 |
| 545 | 05 06:51:07 | [rest.D3.m04](audio/records/talk.rest.D3.m04.md) | scene · take 1/1 | [rest.D3.m04.take1](audio/voice/source/rest.D3.m04.take1.wav) | 45 |
| 546 | 05 06:52:09 | [E2.05](audio/records/talk.E2.05.md) | take 1/1 | [E2.05.take1](audio/voice/source/E2.05.take1.wav) | 43 |
| 547 | 05 06:53:04 | [E8.02](audio/records/talk.E8.02.md) | take 1/1 | [E8.02.take1](audio/voice/source/E8.02.take1.wav) | 33 |
| 548 | 05 06:54:03 | [A9.28](audio/records/talk.A9.28.md) | take 1/1 | [A9.28.take1](audio/voice/source/A9.28.take1.wav) | 20 |
| 549 | 05 06:54:54 | [A9.35](audio/records/talk.A9.35.md) | take 1/1 | [A9.35.take1](audio/voice/source/A9.35.take1.wav) | 19 |
| 550 | 05 06:55:44 | [C11.05](audio/records/talk.C11.05.md) | take 1/1 | [C11.05.take1](audio/voice/source/C11.05.take1.wav) | 21 |
| 551 | 05 06:56:35 | [rest.A12.m02](audio/records/talk.rest.A12.m02.md) | scene · take 1/1 | [rest.A12.m02.take1](audio/voice/source/rest.A12.m02.take1.wav) | 58 |
| 552 | 05 06:57:29 | [rest.B13.m02](audio/records/talk.rest.B13.m02.md) | scene · take 1/1 | [rest.B13.m02.take1](audio/voice/source/rest.B13.m02.take1.wav) | 51 |
| 553 | 05 06:58:23 | [rest.B6.m03](audio/records/talk.rest.B6.m03.md) | scene · take 1/1 | [rest.B6.m03.take1](audio/voice/source/rest.B6.m03.take1.wav) | 31 |
| 554 | 05 06:59:17 | [A11.05](audio/records/talk.A11.05.md) | take 1/1 | [A11.05.take1](audio/voice/source/A11.05.take1.wav) | 14 |
| 555 | 05 07:00:14 | [D4.05](audio/records/talk.D4.05.md) | take 1/1 | [D4.05.take1](audio/voice/source/D4.05.take1.wav) | 25 |
| 556 | 05 07:01:05 | [rest.E1.m02](audio/records/talk.rest.E1.m02.md) | scene · take 1/1 | [rest.E1.m02.take1](audio/voice/source/rest.E1.m02.take1.wav) | 181 |
| 557 | 05 07:09:10 | [rest.E9.m02](audio/records/talk.rest.E9.m02.md) | scene · take 1/1 | [rest.E9.m02.take1](audio/voice/source/rest.E9.m02.take1.wav) | 95 |
| 558 | 05 07:10:19 | [D5.08a](audio/records/talk.D5.08a.md) | take 1/1 | [D5.08a.take1](audio/voice/source/D5.08a.take1.wav) | 10 |
| 559 | 05 07:11:26 | [A8.11](audio/records/talk.A8.11.md) | take 1/1 | [A8.11.take1](audio/voice/source/A8.11.take1.wav) | 28 |
| 560 | 05 07:12:20 | [E2.03](audio/records/talk.E2.03.md) | take 1/1 | [E2.03.take1](audio/voice/source/E2.03.take1.wav) | 48 |
| 561 | 05 07:12:57 | [D4.03](audio/records/talk.D4.03.md) | take 1/1 | [D4.03.take1](audio/voice/source/D4.03.take1.wav) | 15 |
| 562 | 05 07:13:46 | [E2.04](audio/records/talk.E2.04.md) | take 1/1 | [E2.04.take1](audio/voice/source/E2.04.take1.wav) | 50 |
| 563 | 05 07:14:38 | [D4.02](audio/records/talk.D4.02.md) | take 1/1 | [D4.02.take1](audio/voice/source/D4.02.take1.wav) | 29 |
| 564 | 05 07:15:29 | [B8.06](audio/records/talk.B8.06.md) | take 1/1 | [B8.06.take1](audio/voice/source/B8.06.take1.wav) | 19 |
| 565 | 05 07:16:20 | [C4.04](audio/records/talk.C4.04.md) | take 1/1 | [C4.04.take1](audio/voice/source/C4.04.take1.wav) | 21 |
| 566 | 05 07:17:10 | [A6.15](audio/records/talk.A6.15.md) | take 1/1 | [A6.15.take1](audio/voice/source/A6.15.take1.wav) | 19 |
| 567 | 05 07:18:02 | [A8.09](audio/records/talk.A8.09.md) | take 1/1 | [A8.09.take1](audio/voice/source/A8.09.take1.wav) | 29 |
| 568 | 05 07:18:52 | [C4.05](audio/records/talk.C4.05.md) | take 1/1 | [C4.05.take1](audio/voice/source/C4.05.take1.wav) | 23 |
| 569 | 05 07:19:51 | [B11.05](audio/records/talk.B11.05.md) | take 1/1 | [B11.05.take1](audio/voice/source/B11.05.take1.wav) | 24 |
| 570 | 05 07:21:27 | [A12.02](audio/records/talk.A12.02.md) | take 1/1 | [A12.02.take1](audio/voice/source/A12.02.take1.wav) | 43 |
| 571 | 05 07:22:20 | [A9.31](audio/records/talk.A9.31.md) | take 1/1 | [A9.31.take1](audio/voice/source/A9.31.take1.wav) | 27 |
| 572 | 05 07:23:12 | [C10.07](audio/records/talk.C10.07.md) | take 1/1 | [C10.07.take1](audio/voice/source/C10.07.take1.wav) | 18 |
| 573 | 05 07:24:03 | [A8.10](audio/records/talk.A8.10.md) | take 1/1 | [A8.10.take1](audio/voice/source/A8.10.take1.wav) | 28 |
| 574 | 05 07:25:10 | [A9.27](audio/records/talk.A9.27.md) | take 1/1 | [A9.27.take1](audio/voice/source/A9.27.take1.wav) | 31 |
| 575 | 05 07:26:01 | [A10.01](audio/records/talk.A10.01.md) | take 1/1 | [A10.01.take1](audio/voice/source/A10.01.take1.wav) | 16 |
| 576 | 05 07:26:50 | [A7.14](audio/records/talk.A7.14.md) | take 1/1 | [A7.14.take1](audio/voice/source/A7.14.take1.wav) | 28 |
| 577 | 05 07:27:44 | [C7.05](audio/records/talk.C7.05.md) | take 1/1 | [C7.05.take1](audio/voice/source/C7.05.take1.wav) | 24 |
| 578 | 05 07:28:37 | [rest.C12.m02](audio/records/talk.rest.C12.m02.md) | scene · take 1/1 | [rest.C12.m02.take1](audio/voice/source/rest.C12.m02.take1.wav) | 50 |
| 579 | 05 07:29:29 | [rest.C8.m01](audio/records/talk.rest.C8.m01.md) | scene · take 1/1 | [rest.C8.m01.take1](audio/voice/source/rest.C8.m01.take1.wav) | 74 |
| 580 | 05 07:30:27 | [C11.14](audio/records/talk.C11.14.md) | take 1/1 | [C11.14.take1](audio/voice/source/C11.14.take1.wav) | 25 |
| 581 | 05 07:31:16 | [rest.C8.m02](audio/records/talk.rest.C8.m02.md) | scene · take 1/1 | [rest.C8.m02.take1](audio/voice/source/rest.C8.m02.take1.wav) | 36 |
| 582 | 05 07:32:10 | [rest.C6.m01](audio/records/talk.rest.C6.m01.md) | scene · take 1/1 | [rest.C6.m01.take1](audio/voice/source/rest.C6.m01.take1.wav) | 63 |
| 583 | 05 07:33:04 | [C7.09](audio/records/talk.C7.09.md) | take 1/1 | [C7.09.take1](audio/voice/source/C7.09.take1.wav) | 25 |
| 584 | 05 07:33:54 | [C2.12](audio/records/talk.C2.12.md) | take 1/1 | [C2.12.take1](audio/voice/source/C2.12.take1.wav) | 29 |
| 585 | 05 07:38:47 | [A6.56](audio/records/talk.A6.56.md) | take 1/1 | [A6.56.take1](audio/voice/source/A6.56.take1.wav) | 25 |
| 586 | 05 07:39:45 | [A9.34](audio/records/talk.A9.34.md) | take 1/1 | [A9.34.take1](audio/voice/source/A9.34.take1.wav) | 29 |
| 587 | 05 07:40:36 | [G4.23](audio/records/talk.G4.23.md) | take 1/1 | [G4.23.take1](audio/voice/source/G4.23.take1.wav) | 8 |
| 588 | 05 07:41:24 | [A9.33](audio/records/talk.A9.33.md) | take 1/1 | [A9.33.take1](audio/voice/source/A9.33.take1.wav) | 29 |
| 589 | 05 07:55:37 | [rest.D2.m03](audio/records/talk.rest.D2.m03.md) | scene · take 1/1 | [rest.D2.m03.take1](audio/voice/source/rest.D2.m03.take1.wav) | 340 |
| 590 | 05 07:57:44 | [rest.D2.m02](audio/records/talk.rest.D2.m02.md) | scene · take 1/1 | [rest.D2.m02.take1](audio/voice/source/rest.D2.m02.take1.wav) | 398 |
| 591 | 05 08:09:08 | [A3.01](audio/records/talk.A3.01.md) | remake of take 1/1 | [A3.01.take1.remake](audio/voice/source/A3.01.take1.remake.wav) | 21 |
| 592 | 05 08:10:19 | [A8.03](audio/records/talk.A8.03.md) | remake of take 1/1 | [A8.03.take1.remake](audio/voice/source/A8.03.take1.remake.wav) | 20 |
| 593 | 05 08:11:48 | [B1.04](audio/records/talk.B1.04.md) | remake of take 1/1 | [B1.04.take1.remake](audio/voice/source/B1.04.take1.remake.wav) | 17 |
| 594 | 05 08:13:32 | [A2.03](audio/records/talk.A2.03.md) | remake of take 1/1 | [A2.03.take1.remake](audio/voice/source/A2.03.take1.remake.wav) | 18 |
| 595 | 05 08:14:38 | [A5.24](audio/records/talk.A5.24.md) | remake of take 1/1 | [A5.24.take1.remake](audio/voice/source/A5.24.take1.remake.wav) | 19 |
| 596 | 05 08:15:31 | [E2.03](audio/records/talk.E2.03.md) | remake of take 1/1 | [E2.03.take1.remake](audio/voice/source/E2.03.take1.remake.wav) | 48 |
| 597 | 05 08:16:44 | [A6.53](audio/records/talk.A6.53.md) | remake of take 1/1 | [A6.53.take1.remake](audio/voice/source/A6.53.take1.remake.wav) | 16 |
| 598 | 05 08:17:17 | [A6.60](audio/records/talk.A6.60.md) | remake of take 1/1 | [A6.60.take1.remake](audio/voice/source/A6.60.take1.remake.wav) | 14 |
| 599 | 05 08:17:41 | [A9.29](audio/records/talk.A9.29.md) | remake of take 1/1 | [A9.29.take1.remake](audio/voice/source/A9.29.take1.remake.wav) | 13 |
| 600 | 05 08:27:20 | [rest.D2.m05](audio/records/talk.rest.D2.m05.md) | scene · remake of take 1/1 | [rest.D2.m05.take1.remake](audio/voice/source/rest.D2.m05.take1.remake.wav) | 205 |
| 601 | 05 08:28:52 | [rest.C10.m04](audio/records/talk.rest.C10.m04.md) | scene · remake of take 1/1 | [rest.C10.m04.take1.remake](audio/voice/source/rest.C10.m04.take1.remake.wav) | 81 |
| 602 | 05 08:30:05 | [A9.07](audio/records/talk.A9.07.md) | remake of take 1/1 | [A9.07.take1.remake](audio/voice/source/A9.07.take1.remake.wav) | 13 |
| 603 | 05 08:31:16 | [E2.05](audio/records/talk.E2.05.md) | remake of take 1/1 | [E2.05.take1.remake](audio/voice/source/E2.05.take1.remake.wav) | 43 |
| 604 | 05 08:32:30 | [A10.30](audio/records/talk.A10.30.md) | remake of take 1/1 | [A10.30.take1.remake](audio/voice/source/A10.30.take1.remake.wav) | 11 |
| 605 | 05 08:46:07 | [rest.C2.m02](audio/records/talk.rest.C2.m02.md) | scene · take 1/1 | [rest.C2.m02.take1](audio/voice/source/rest.C2.m02.take1.wav) | 75 |
| 606 | 05 08:47:18 | [B7.17](audio/records/talk.B7.17.md) | take 1/1 | [B7.17.take1](audio/voice/source/B7.17.take1.wav) | 15 |
| 607 | 05 08:47:51 | [C5.02](audio/records/talk.C5.02.md) | take 1/1 | [C5.02.take1](audio/voice/source/C5.02.take1.wav) | 14 |
| 608 | 05 08:48:25 | [G5.12](audio/records/talk.G5.12.md) | take 1/1 | [G5.12.take1](audio/voice/source/G5.12.take1.wav) | 11 |
| 609 | 05 10:18:25 | [peanut.note](audio/records/talk.peanut.md) | laugh 4 | [peanut.note.laugh4](audio/voice/source/peanut.note.laugh4.wav) | 11 |
| 610 | 05 10:50:13 | [B7.17](audio/records/talk.B7.17.md) | remake of take 1/1 | [B7.17.take1.remake](audio/voice/source/B7.17.take1.remake.wav) | 15 |
| 611 | 05 10:51:37 | [F1.18](audio/records/talk.F1.18.md) | take 1/1 | [F1.18.take1](audio/voice/source/F1.18.take1.wav) | 4 |
| 612 | 05 10:52:40 | [F1.19](audio/records/talk.F1.19.md) | take 1/1 | [F1.19.take1](audio/voice/source/F1.19.take1.wav) | 7 |
| 613 | 05 10:53:46 | [F1.20](audio/records/talk.F1.20.md) | take 1/1 | [F1.20.take1](audio/voice/source/F1.20.take1.wav) | 6 |
| 614 | 05 10:54:03 | [F1.20](audio/records/talk.F1.20.md) | remake of take 1/1 | [F1.20.take1.remake](audio/voice/source/F1.20.take1.remake.wav) | 6 |
| 615 | 05 10:55:05 | [F1.22](audio/records/talk.F1.22.md) | take 1/1 | [F1.22.take1](audio/voice/source/F1.22.take1.wav) | 5 |
| 616 | 05 10:55:21 | [F1.22](audio/records/talk.F1.22.md) | remake of take 1/1 | [F1.22.take1.remake](audio/voice/source/F1.22.take1.remake.wav) | 5 |
| 617 | 05 10:55:38 | [F1.23](audio/records/talk.F1.23.md) | take 1/1 | [F1.23.take1](audio/voice/source/F1.23.take1.wav) | 5 |
| 618 | 05 10:56:47 | [F1.24](audio/records/talk.F1.24.md) | take 1/1 | [F1.24.take1](audio/voice/source/F1.24.take1.wav) | 7 |
| 619 | 05 10:57:48 | [F1.25](audio/records/talk.F1.25.md) | take 1/1 | [F1.25.take1](audio/voice/source/F1.25.take1.wav) | 9 |
| 620 | 05 10:58:05 | [F1.25](audio/records/talk.F1.25.md) | remake of take 1/1 | [F1.25.take1.remake](audio/voice/source/F1.25.take1.remake.wav) | 9 |
| 621 | 05 10:58:22 | [F1.26](audio/records/talk.F1.26.md) | take 1/1 | [F1.26.take1](audio/voice/source/F1.26.take1.wav) | 6 |
| 622 | 05 10:58:39 | [F1.26](audio/records/talk.F1.26.md) | remake of take 1/1 | [F1.26.take1.remake](audio/voice/source/F1.26.take1.remake.wav) | 6 |
| 623 | 05 10:58:55 | [F1.27](audio/records/talk.F1.27.md) | take 1/1 | [F1.27.take1](audio/voice/source/F1.27.take1.wav) | 6 |
| 624 | 05 10:59:12 | [F1.27](audio/records/talk.F1.27.md) | remake of take 1/1 | [F1.27.take1.remake](audio/voice/source/F1.27.take1.remake.wav) | 6 |
| 625 | 05 10:59:29 | [F1.29](audio/records/talk.F1.29.md) | take 1/1 | [F1.29.take1](audio/voice/source/F1.29.take1.wav) | 6 |
| 626 | 05 10:59:45 | [F1.29](audio/records/talk.F1.29.md) | remake of take 1/1 | [F1.29.take1.remake](audio/voice/source/F1.29.take1.remake.wav) | 6 |
| 627 | 05 11:00:02 | [B2.r01](audio/records/talk.B2.r01.md) | take 1/1 | [B2.r01.take1](audio/voice/source/B2.r01.take1.wav) | 8 |
| 628 | 05 11:00:23 | [D2.r02](audio/records/talk.D2.r02.md) | take 1/1 | [D2.r02.take1](audio/voice/source/D2.r02.take1.wav) | 9 |
| 629 | 05 11:00:39 | [C10.r01](audio/records/talk.C10.r01.md) | take 1/1 | [C10.r01.take1](audio/voice/source/C10.r01.take1.wav) | 9 |
| 630 | 05 11:12:01 | [rest.C15.m01](audio/records/talk.rest.C15.m01.md) | scene · take 1/1 | [rest.C15.m01.take1](audio/voice/source/rest.C15.m01.take1.wav) | 55 |
| 631 | 05 11:13:17 | [B9.01](audio/records/talk.B9.01.md) | take 1/1 | [B9.01.take1](audio/voice/source/B9.01.take1.wav) | 21 |
| 632 | 05 11:14:24 | [rest.D1.m14](audio/records/talk.rest.D1.m14.md) | scene · take 1/1 | [rest.D1.m14.take1](audio/voice/source/rest.D1.m14.take1.wav) | 142 |
| 633 | 05 11:16:06 | [rest.D1.m03](audio/records/talk.rest.D1.m03.md) | scene · take 1/1 | [rest.D1.m03.take1](audio/voice/source/rest.D1.m03.take1.wav) | 54 |
| 634 | 05 11:17:17 | [B8.10](audio/records/talk.B8.10.md) | take 1/1 | [B8.10.take1](audio/voice/source/B8.10.take1.wav) | 29 |
| 635 | 05 11:18:22 | [A9.36](audio/records/talk.A9.36.md) | take 1/1 | [A9.36.take1](audio/voice/source/A9.36.take1.wav) | 29 |
| 636 | 05 11:19:31 | [rest.D1.m02](audio/records/talk.rest.D1.m02.md) | scene · take 1/1 | [rest.D1.m02.take1](audio/voice/source/rest.D1.m02.take1.wav) | 76 |
| 637 | 05 11:21:04 | [C1.01](audio/records/talk.C1.01.md) | take 1/1 | [C1.01.take1](audio/voice/source/C1.01.take1.wav) | 29 |
| 638 | 05 11:22:09 | [C11.04](audio/records/talk.C11.04.md) | take 1/1 | [C11.04.take1](audio/voice/source/C11.04.take1.wav) | 32 |
| 639 | 05 11:23:17 | [rest.D1.m05](audio/records/talk.rest.D1.m05.md) | scene · take 1/1 | [rest.D1.m05.take1](audio/voice/source/rest.D1.m05.take1.wav) | 81 |
| 640 | 05 11:24:42 | [B11.02](audio/records/talk.B11.02.md) | take 1/1 | [B11.02.take1](audio/voice/source/B11.02.take1.wav) | 29 |
| 641 | 05 11:25:49 | [C4.03](audio/records/talk.C4.03.md) | take 1/1 | [C4.03.take1](audio/voice/source/C4.03.take1.wav) | 30 |
| 642 | 05 11:26:55 | [rest.E5.m03](audio/records/talk.rest.E5.m03.md) | scene · take 1/1 | [rest.E5.m03.take1](audio/voice/source/rest.E5.m03.take1.wav) | 52 |
| 643 | 05 11:28:04 | [A9.25](audio/records/talk.A9.25.md) | take 1/1 | [A9.25.take1](audio/voice/source/A9.25.take1.wav) | 28 |
| 644 | 05 11:29:09 | [rest.D1.m06](audio/records/talk.rest.D1.m06.md) | scene · take 1/1 | [rest.D1.m06.take1](audio/voice/source/rest.D1.m06.take1.wav) | 83 |
| 645 | 05 11:30:31 | [B5.09](audio/records/talk.B5.09.md) | take 1/1 | [B5.09.take1](audio/voice/source/B5.09.take1.wav) | 44 |
| 646 | 05 11:31:38 | [A10.37](audio/records/talk.A10.37.md) | take 1/1 | [A10.37.take1](audio/voice/source/A10.37.take1.wav) | 24 |
| 647 | 05 11:32:42 | [C1.07](audio/records/talk.C1.07.md) | take 1/1 | [C1.07.take1](audio/voice/source/C1.07.take1.wav) | 32 |
| 648 | 05 11:33:48 | [C8.07](audio/records/talk.C8.07.md) | take 1/1 | [C8.07.take1](audio/voice/source/C8.07.take1.wav) | 20 |
| 649 | 05 11:59:52 | [B2.r01](audio/records/talk.B2.r01.md) | remake of take 1/1 | [B2.r01.take1.remake](audio/voice/source/B2.r01.take1.remake.wav) | 8 |
| 650 | 05 12:00:52 | [D2.r02](audio/records/talk.D2.r02.md) | remake of take 1/1 | [D2.r02.take1.remake](audio/voice/source/D2.r02.take1.remake.wav) | 9 |
| 651 | 05 12:10:41 | [H1.05](audio/records/talk.H1.05.md) | take 1/1 | [H1.05.take1](audio/voice/source/H1.05.take1.wav) | 10 |
| 652 | 05 12:11:46 | [C11.10](audio/records/talk.C11.10.md) | take 1/1 | [C11.10.take1](audio/voice/source/C11.10.take1.wav) | 39 |
| 653 | 05 12:12:52 | [G3.10](audio/records/talk.G3.10.md) | take 1/1 | [G3.10.take1](audio/voice/source/G3.10.take1.wav) | 12 |
| 654 | 05 12:13:58 | [C2.09](audio/records/talk.C2.09.md) | take 1/1 | [C2.09.take1](audio/voice/source/C2.09.take1.wav) | 37 |
| 655 | 05 12:15:04 | [C14.07](audio/records/talk.C14.07.md) | take 1/1 | [C14.07.take1](audio/voice/source/C14.07.take1.wav) | 13 |
| 656 | 05 12:16:09 | [G5.06](audio/records/talk.G5.06.md) | take 1/1 | [G5.06.take1](audio/voice/source/G5.06.take1.wav) | 12 |
| 657 | 05 12:17:13 | [G3.05](audio/records/talk.G3.05.md) | take 1/1 | [G3.05.take1](audio/voice/source/G3.05.take1.wav) | 12 |
| 658 | 05 12:18:17 | [A7.21](audio/records/talk.A7.21.md) | take 1/1 | [A7.21.take1](audio/voice/source/A7.21.take1.wav) | 18 |
| 659 | 05 12:19:22 | [B7.03](audio/records/talk.B7.03.md) | take 1/1 | [B7.03.take1](audio/voice/source/B7.03.take1.wav) | 10 |
| 660 | 05 12:20:26 | [rest.B12.m04](audio/records/talk.rest.B12.m04.md) | scene · take 1/1 | [rest.B12.m04.take1](audio/voice/source/rest.B12.m04.take1.wav) | 89 |
| 661 | 05 12:21:41 | [A10.35](audio/records/talk.A10.35.md) | take 1/1 | [A10.35.take1](audio/voice/source/A10.35.take1.wav) | 29 |
| 662 | 05 12:22:44 | [C9.04](audio/records/talk.C9.04.md) | take 1/1 | [C9.04.take1](audio/voice/source/C9.04.take1.wav) | 14 |
| 663 | 05 12:23:11 | [C9.04](audio/records/talk.C9.04.md) | remake of take 1/1 | [C9.04.take1.remake](audio/voice/source/C9.04.take1.remake.wav) | 14 |
| 664 | 05 12:23:35 | [G4.09](audio/records/talk.G4.09.md) | take 1/1 | [G4.09.take1](audio/voice/source/G4.09.take1.wav) | 12 |
| 665 | 05 12:24:37 | [rest.G4.m01](audio/records/talk.rest.G4.m01.md) | scene · take 1/1 | [rest.G4.m01.take1](audio/voice/source/rest.G4.m01.take1.wav) | 30 |
| 666 | 05 12:25:44 | [D5.05](audio/records/talk.D5.05.md) | take 1/1 | [D5.05.take1](audio/voice/source/D5.05.take1.wav) | 24 |
| 667 | 05 12:26:50 | [B7.11](audio/records/talk.B7.11.md) | take 1/1 | [B7.11.take1](audio/voice/source/B7.11.take1.wav) | 29 |
| 668 | 05 12:27:56 | [H1.02](audio/records/talk.H1.02.md) | take 1/1 | [H1.02.take1](audio/voice/source/H1.02.take1.wav) | 14 |
| 669 | 05 12:29:00 | [C2.01](audio/records/talk.C2.01.md) | take 1/1 | [C2.01.take1](audio/voice/source/C2.01.take1.wav) | 39 |
| 670 | 05 12:30:05 | [C9.01](audio/records/talk.C9.01.md) | take 1/1 | [C9.01.take1](audio/voice/source/C9.01.take1.wav) | 39 |
| 671 | 05 12:31:10 | [G5.17](audio/records/talk.G5.17.md) | take 1/1 | [G5.17.take1](audio/voice/source/G5.17.take1.wav) | 12 |
| 672 | 05 12:32:14 | [A10.23](audio/records/talk.A10.23.md) | take 1/1 | [A10.23.take1](audio/voice/source/A10.23.take1.wav) | 10 |
| 673 | 05 12:32:38 | [A10.23](audio/records/talk.A10.23.md) | remake of take 1/1 | [A10.23.take1.remake](audio/voice/source/A10.23.take1.remake.wav) | 10 |
| 674 | 05 12:33:54 | [B12.19](audio/records/talk.B12.19.md) | take 1/1 | [B12.19.take1](audio/voice/source/B12.19.take1.wav) | 28 |
| 675 | 05 12:35:07 | [H1.11](audio/records/talk.H1.11.md) | take 1/1 | [H1.11.take1](audio/voice/source/H1.11.take1.wav) | 15 |
| 676 | 05 12:36:14 | [C6.07](audio/records/talk.C6.07.md) | take 1/1 | [C6.07.take1](audio/voice/source/C6.07.take1.wav) | 16 |
| 677 | 05 12:37:21 | [G4.20](audio/records/talk.G4.20.md) | take 1/1 | [G4.20.take1](audio/voice/source/G4.20.take1.wav) | 15 |
| 678 | 05 12:38:47 | [H1.08](audio/records/talk.H1.08.md) | take 1/1 | [H1.08.take1](audio/voice/source/H1.08.take1.wav) | 15 |
| 679 | 05 12:39:51 | [B12.22](audio/records/talk.B12.22.md) | take 1/1 | [B12.22.take1](audio/voice/source/B12.22.take1.wav) | 22 |
| 680 | 05 12:40:54 | [B8.03](audio/records/talk.B8.03.md) | take 1/1 | [B8.03.take1](audio/voice/source/B8.03.take1.wav) | 28 |
| 681 | 05 12:42:14 | [B8.11](audio/records/talk.B8.11.md) | take 1/1 | [B8.11.take1](audio/voice/source/B8.11.take1.wav) | 38 |
| 682 | 05 12:43:22 | [H1.14](audio/records/talk.H1.14.md) | take 1/1 | [H1.14.take1](audio/voice/source/H1.14.take1.wav) | 13 |
| 683 | 05 12:44:25 | [G3.15](audio/records/talk.G3.15.md) | take 1/1 | [G3.15.take1](audio/voice/source/G3.15.take1.wav) | 15 |
| 684 | 05 12:45:37 | [B2.15](audio/records/talk.B2.15.md) | take 1/1 | [B2.15.take1](audio/voice/source/B2.15.take1.wav) | 24 |
| 685 | 05 12:46:43 | [A8.12](audio/records/talk.A8.12.md) | take 1/1 | [A8.12.take1](audio/voice/source/A8.12.take1.wav) | 35 |
| 686 | 05 12:47:48 | [E5.04](audio/records/talk.E5.04.md) | take 1/1 | [E5.04.take1](audio/voice/source/E5.04.take1.wav) | 22 |
| 687 | 05 12:48:52 | [B9.05](audio/records/talk.B9.05.md) | take 1/1 | [B9.05.take1](audio/voice/source/B9.05.take1.wav) | 15 |
| 688 | 05 12:50:11 | [B9.04](audio/records/talk.B9.04.md) | take 1/1 | [B9.04.take1](audio/voice/source/B9.04.take1.wav) | 28 |
| 689 | 05 12:51:17 | [rest.G3.m02](audio/records/talk.rest.G3.m02.md) | scene · take 1/1 | [rest.G3.m02.take1](audio/voice/source/rest.G3.m02.take1.wav) | 34 |
| 690 | 05 12:52:34 | [E8.01](audio/records/talk.E8.01.md) | take 1/1 | [E8.01.take1](audio/voice/source/E8.01.take1.wav) | 21 |
| 691 | 05 12:53:40 | [C10.01](audio/records/talk.C10.01.md) | take 1/1 | [C10.01.take1](audio/voice/source/C10.01.take1.wav) | 19 |
| 692 | 05 12:54:45 | [rest.C10.m02](audio/records/talk.rest.C10.m02.md) | scene · take 1/1 | [rest.C10.m02.take1](audio/voice/source/rest.C10.m02.take1.wav) | 53 |
| 693 | 05 12:56:04 | [B9.07](audio/records/talk.B9.07.md) | take 1/1 | [B9.07.take1](audio/voice/source/B9.07.take1.wav) | 18 |
| 694 | 05 13:10:57 | [F1.26](audio/records/talk.F1.26.md) | third take | [F1.26.take1.third](audio/voice/source/F1.26.take1.third.wav) | 4 |
| 695 | 05 13:38:30 | [B4.07](audio/records/talk.B4.07.md) | take 1/1 | [B4.07.take1](audio/voice/source/B4.07.take1.wav) | 39 |
| 696 | 05 13:39:54 | [G4.15](audio/records/talk.G4.15.md) | take 1/1 | [G4.15.take1](audio/voice/source/G4.15.take1.wav) | 34 |
| 697 | 05 13:41:11 | [rest.E5.m01](audio/records/talk.rest.E5.m01.md) | scene · take 1/1 | [rest.E5.m01.take1](audio/voice/source/rest.E5.m01.take1.wav) | 46 |
| 698 | 05 13:42:35 | [A3.13](audio/records/talk.A3.13.md) | take 1/1 | [A3.13.take1](audio/voice/source/A3.13.take1.wav) | 17 |
| 699 | 05 13:43:51 | [rest.E8.m03](audio/records/talk.rest.E8.m03.md) | scene · take 1/1 | [rest.E8.m03.take1](audio/voice/source/rest.E8.m03.take1.wav) | 31 |
| 700 | 05 13:45:10 | [rest.G3.m17](audio/records/talk.rest.G3.m17.md) | scene · take 1/1 | [rest.G3.m17.take1](audio/voice/source/rest.G3.m17.take1.wav) | 60 |
| 701 | 05 13:46:39 | [A8.13](audio/records/talk.A8.13.md) | take 1/1 | [A8.13.take1](audio/voice/source/A8.13.take1.wav) | 39 |
| 702 | 05 13:47:55 | [A6.16](audio/records/talk.A6.16.md) | take 1/1 | [A6.16.take1](audio/voice/source/A6.16.take1.wav) | 23 |
| 703 | 05 13:49:12 | [rest.G4.m10](audio/records/talk.rest.G4.m10.md) | scene · take 1/1 | [rest.G4.m10.take1](audio/voice/source/rest.G4.m10.take1.wav) | 43 |
| 704 | 05 13:51:11 | [B5.02](audio/records/talk.B5.02.md) | take 1/1 | [B5.02.take1](audio/voice/source/B5.02.take1.wav) | 25 |
| 705 | 05 13:51:47 | [B5.02](audio/records/talk.B5.02.md) | remake of take 1/1 | [B5.02.take1.remake](audio/voice/source/B5.02.take1.remake.wav) | 25 |
| 706 | 05 13:53:35 | [C5.05](audio/records/talk.C5.05.md) | take 1/1 | [C5.05.take1](audio/voice/source/C5.05.take1.wav) | 23 |
| 707 | 05 13:54:48 | [B7.16](audio/records/talk.B7.16.md) | take 1/1 | [B7.16.take1](audio/voice/source/B7.16.take1.wav) | 20 |
| 708 | 05 13:55:58 | [G3.09](audio/records/talk.G3.09.md) | take 1/1 | [G3.09.take1](audio/voice/source/G3.09.take1.wav) | 20 |
| 709 | 05 13:57:07 | [H1.09](audio/records/talk.H1.09.md) | take 1/1 | [H1.09.take1](audio/voice/source/H1.09.take1.wav) | 20 |
| 710 | 05 13:58:17 | [G4.22](audio/records/talk.G4.22.md) | take 1/1 | [G4.22.take1](audio/voice/source/G4.22.take1.wav) | 21 |
| 711 | 05 13:59:28 | [G3.11](audio/records/talk.G3.11.md) | take 1/1 | [G3.11.take1](audio/voice/source/G3.11.take1.wav) | 23 |
| 712 | 05 14:00:36 | [B9.06](audio/records/talk.B9.06.md) | take 1/1 | [B9.06.take1](audio/voice/source/B9.06.take1.wav) | 20 |
| 713 | 05 14:01:13 | [B9.06](audio/records/talk.B9.06.md) | remake of take 1/1 | [B9.06.take1.remake](audio/voice/source/B9.06.take1.remake.wav) | 20 |
| 714 | 05 14:02:37 | [rest.G5.m11](audio/records/talk.rest.G5.m11.md) | scene · take 1/1 | [rest.G5.m11.take1](audio/voice/source/rest.G5.m11.take1.wav) | 73 |
| 715 | 05 14:03:24 | [rest.G5.m11](audio/records/talk.rest.G5.m11.md) | scene · remake of take 1/1 | [rest.G5.m11.take1.remake](audio/voice/source/rest.G5.m11.take1.remake.wav) | 73 |
| 716 | 05 14:04:50 | [C5.04](audio/records/talk.C5.04.md) | take 1/1 | [C5.04.take1](audio/voice/source/C5.04.take1.wav) | 27 |
| 717 | 05 14:06:00 | [rest.E3.m01](audio/records/talk.rest.E3.m01.md) | scene · take 1/1 | [rest.E3.m01.take1](audio/voice/source/rest.E3.m01.take1.wav) | 67 |
| 718 | 05 14:07:26 | [D5.05a](audio/records/talk.D5.05a.md) | take 1/1 | [D5.05a.take1](audio/voice/source/D5.05a.take1.wav) | 15 |
| 719 | 05 14:08:35 | [rest.G4.m08](audio/records/talk.rest.G4.m08.md) | scene · take 1/1 | [rest.G4.m08.take1](audio/voice/source/rest.G4.m08.take1.wav) | 70 |
| 720 | 05 14:09:53 | [G1.02](audio/records/talk.G1.02.md) | take 1/1 | [G1.02.take1](audio/voice/source/G1.02.take1.wav) | 24 |
| 721 | 05 14:11:18 | [G4.04](audio/records/talk.G4.04.md) | take 1/1 | [G4.04.take1](audio/voice/source/G4.04.take1.wav) | 22 |
| 722 | 05 14:14:49 | [rest.G3.m18](audio/records/talk.rest.G3.m18.md) | scene · take 1/1 | [rest.G3.m18.take1](audio/voice/source/rest.G3.m18.take1.wav) | 45 |
| 723 | 05 14:15:59 | [C6.11](audio/records/talk.C6.11.md) | take 1/1 | [C6.11.take1](audio/voice/source/C6.11.take1.wav) | 24 |
| 724 | 05 14:17:10 | [G4.08](audio/records/talk.G4.08.md) | take 1/1 | [G4.08.take1](audio/voice/source/G4.08.take1.wav) | 25 |
| 725 | 05 14:18:39 | [rest.G4.m04](audio/records/talk.rest.G4.m04.md) | scene · take 1/1 | [rest.G4.m04.take1](audio/voice/source/rest.G4.m04.take1.wav) | 84 |
| 726 | 05 14:20:54 | [H1.15](audio/records/talk.H1.15.md) | take 1/1 | [H1.15.take1](audio/voice/source/H1.15.take1.wav) | 26 |
| 727 | 05 14:22:30 | [H1.15](audio/records/talk.H1.15.md) | remake of take 1/1 | [H1.15.take1.remake](audio/voice/source/H1.15.take1.remake.wav) | 26 |
| 728 | 05 14:23:56 | [G5.05](audio/records/talk.G5.05.md) | take 1/1 | [G5.05.take1](audio/voice/source/G5.05.take1.wav) | 26 |
| 729 | 05 14:25:12 | [B5.01](audio/records/talk.B5.01.md) | take 1/1 | [B5.01.take1](audio/voice/source/B5.01.take1.wav) | 34 |
| 730 | 05 14:26:26 | [rest.C6.m02](audio/records/talk.rest.C6.m02.md) | scene · take 1/1 | [rest.C6.m02.take1](audio/voice/source/rest.C6.m02.take1.wav) | 49 |
| 731 | 05 14:28:25 | [rest.G3.m16](audio/records/talk.rest.G3.m16.md) | scene · take 1/1 | [rest.G3.m16.take1](audio/voice/source/rest.G3.m16.take1.wav) | 57 |
| 732 | 05 14:29:37 | [G5.08](audio/records/talk.G5.08.md) | take 1/1 | [G5.08.take1](audio/voice/source/G5.08.take1.wav) | 26 |
| 733 | 05 14:30:47 | [rest.B12.m03](audio/records/talk.rest.B12.m03.md) | scene · take 1/1 | [rest.B12.m03.take1](audio/voice/source/rest.B12.m03.take1.wav) | 73 |
| 734 | 05 14:32:24 | [H1.01](audio/records/talk.H1.01.md) | take 1/1 | [H1.01.take1](audio/voice/source/H1.01.take1.wav) | 23 |
| 735 | 05 14:33:32 | [rest.G2.m06](audio/records/talk.rest.G2.m06.md) | scene · take 1/1 | [rest.G2.m06.take1](audio/voice/source/rest.G2.m06.take1.wav) | 50 |
| 736 | 05 14:34:44 | [C3.06](audio/records/talk.C3.06.md) | take 1/1 | [C3.06.take1](audio/voice/source/C3.06.take1.wav) | 21 |
| 737 | 05 14:35:53 | [G4.24](audio/records/talk.G4.24.md) | take 1/1 | [G4.24.take1](audio/voice/source/G4.24.take1.wav) | 29 |
| 738 | 05 14:36:28 | [G4.24](audio/records/talk.G4.24.md) | remake of take 1/1 | [G4.24.take1.remake](audio/voice/source/G4.24.take1.remake.wav) | 29 |
| 739 | 05 14:37:03 | [H1.03](audio/records/talk.H1.03.md) | take 1/1 | [H1.03.take1](audio/voice/source/H1.03.take1.wav) | 29 |
| 740 | 05 14:38:12 | [rest.G4.m07](audio/records/talk.rest.G4.m07.md) | scene · take 1/1 | [rest.G4.m07.take1](audio/voice/source/rest.G4.m07.take1.wav) | 54 |
| 741 | 05 14:39:31 | [G3.07](audio/records/talk.G3.07.md) | take 1/1 | [G3.07.take1](audio/voice/source/G3.07.take1.wav) | 27 |
| 742 | 05 14:40:55 | [G3.12](audio/records/talk.G3.12.md) | take 1/1 | [G3.12.take1](audio/voice/source/G3.12.take1.wav) | 27 |
| 743 | 05 14:42:01 | [H1.16](audio/records/talk.H1.16.md) | take 1/1 | [H1.16.take1](audio/voice/source/H1.16.take1.wav) | 29 |
| 744 | 05 14:43:09 | [G3.01](audio/records/talk.G3.01.md) | take 1/1 | [G3.01.take1](audio/voice/source/G3.01.take1.wav) | 29 |
| 745 | 05 14:44:18 | [rest.G2.m04](audio/records/talk.rest.G2.m04.md) | scene · take 1/1 | [rest.G2.m04.take1](audio/voice/source/rest.G2.m04.take1.wav) | 59 |
| 746 | 05 14:45:49 | [H1.13](audio/records/talk.H1.13.md) | take 1/1 | [H1.13.take1](audio/voice/source/H1.13.take1.wav) | 29 |
| 747 | 05 14:46:57 | [B9.11](audio/records/talk.B9.11.md) | take 1/1 | [B9.11.take1](audio/voice/source/B9.11.take1.wav) | 30 |
| 748 | 05 15:17:15 | [rest.G5.m02](audio/records/talk.rest.G5.m02.md) | scene · take 1/1 | [rest.G5.m02.take1](audio/voice/source/rest.G5.m02.take1.wav) | 80 |
| 749 | 05 15:18:32 | [H1.07](audio/records/talk.H1.07.md) | take 1/1 | [H1.07.take1](audio/voice/source/H1.07.take1.wav) | 27 |
| 750 | 05 15:19:45 | [G2.06](audio/records/talk.G2.06.md) | take 1/1 | [G2.06.take1](audio/voice/source/G2.06.take1.wav) | 33 |
| 751 | 05 15:25:16 | [G5.07](audio/records/talk.G5.07.md) | take 1/1 | [G5.07.take1](audio/voice/source/G5.07.take1.wav) | 33 |
| 752 | 05 15:26:21 | [G3.16](audio/records/talk.G3.16.md) | take 1/1 | [G3.16.take1](audio/voice/source/G3.16.take1.wav) | 35 |
| 753 | 05 15:27:28 | [H1.12](audio/records/talk.H1.12.md) | take 1/1 | [H1.12.take1](audio/voice/source/H1.12.take1.wav) | 33 |
| 754 | 05 15:32:15 | [H1.12](audio/records/talk.H1.12.md) | remake of take 1/1 | [H1.12.take1.remake](audio/voice/source/H1.12.take1.remake.wav) | 33 |
| 755 | 05 15:33:41 | [B7.07](audio/records/talk.B7.07.md) | take 1/1 | [B7.07.take1](audio/voice/source/B7.07.take1.wav) | 33 |
| 756 | 05 15:34:48 | [G3.06](audio/records/talk.G3.06.md) | take 1/1 | [G3.06.take1](audio/voice/source/G3.06.take1.wav) | 35 |
| 757 | 05 15:40:08 | [A3.19](audio/records/talk.A3.19.md) | take 1/1 | [A3.19.take1](audio/voice/source/A3.19.take1.wav) | 12 |
| 758 | 05 15:41:11 | [C6.10](audio/records/talk.C6.10.md) | take 1/1 | [C6.10.take1](audio/voice/source/C6.10.take1.wav) | 11 |
| 759 | 06 23:12:07 | [A11.04](audio/records/talk.A11.04.md) | take 1/1 | [A11.04.take1](audio/voice/source/A11.04.take1.wav) | 24 |
| 760 | 06 23:12:52 | [B4.01](audio/records/talk.B4.01.md) | take 1/1 | [B4.01.take1](audio/voice/source/B4.01.take1.wav) | 29 |
| 761 | 06 23:13:19 | [B7.02](audio/records/talk.B7.02.md) | take 1/1 | [B7.02.take1](audio/voice/source/B7.02.take1.wav) | 30 |
| 762 | 06 23:13:44 | [A11.01](audio/records/talk.A11.01.md) | take 1/1 | [A11.01.take1](audio/voice/source/A11.01.take1.wav) | 29 |
| 763 | 06 23:14:24 | [rest.B13.m01](audio/records/talk.rest.B13.m01.md) | scene · take 1/1 | [rest.B13.m01.take1](audio/voice/source/rest.B13.m01.take1.wav) | 50 |
| 764 | 06 23:14:48 | [B4.04](audio/records/talk.B4.04.md) | take 1/1 | [B4.04.take1](audio/voice/source/B4.04.take1.wav) | 26 |
| 765 | 06 23:15:06 | [rest.E8.m04](audio/records/talk.rest.E8.m04.md) | scene · take 1/1 | [rest.E8.m04.take1](audio/voice/source/rest.E8.m04.take1.wav) | 64 |
| 766 | 07 02:20:25 | [rest.G5.m01](audio/records/talk.rest.G5.m01.md) | scene · take 1/1 | [rest.G5.m01.take1](audio/voice/source/rest.G5.m01.take1.wav) | 69 |
| 767 | 07 02:21:05 | [rest.G5.m01](audio/records/talk.rest.G5.m01.md) | scene · remake of take 1/1 | [rest.G5.m01.take1.remake](audio/voice/source/rest.G5.m01.take1.remake.wav) | 69 |
| 768 | 07 02:21:42 | [rest.G4.m11](audio/records/talk.rest.G4.m11.md) | scene · take 1/1 | [rest.G4.m11.take1](audio/voice/source/rest.G4.m11.take1.wav) | 67 |
| 769 | 07 02:22:03 | [H1.04](audio/records/talk.H1.04.md) | take 1/1 | [H1.04.take1](audio/voice/source/H1.04.take1.wav) | 40 |
| 770 | 07 02:22:20 | [C5.06](audio/records/talk.C5.06.md) | take 1/1 | [C5.06.take1](audio/voice/source/C5.06.take1.wav) | 41 |
| 771 | 07 02:22:53 | [C5.06](audio/records/talk.C5.06.md) | remake of take 1/1 | [C5.06.take1.remake](audio/voice/source/C5.06.take1.remake.wav) | 41 |
| 772 | 07 02:23:23 | [H1.10](audio/records/talk.H1.10.md) | take 1/1 | [H1.10.take1](audio/voice/source/H1.10.take1.wav) | 36 |
| 773 | 07 02:23:55 | [H1.10](audio/records/talk.H1.10.md) | remake of take 1/1 | [H1.10.take1.remake](audio/voice/source/H1.10.take1.remake.wav) | 36 |
| 774 | 07 02:24:17 | [G3.08](audio/records/talk.G3.08.md) | take 1/1 | [G3.08.take1](audio/voice/source/G3.08.take1.wav) | 36 |
| 775 | 07 02:24:30 | [G3.14](audio/records/talk.G3.14.md) | take 1/1 | [G3.14.take1](audio/voice/source/G3.14.take1.wav) | 42 |
| 776 | 07 02:24:43 | [G2.03](audio/records/talk.G2.03.md) | take 1/1 | [G2.03.take1](audio/voice/source/G2.03.take1.wav) | 36 |
| 777 | 07 02:24:57 | [G3.13](audio/records/talk.G3.13.md) | take 1/1 | [G3.13.take1](audio/voice/source/G3.13.take1.wav) | 39 |
| 778 | 07 02:25:28 | [G2.01](audio/records/talk.G2.01.md) | take 1/1 | [G2.01.take1](audio/voice/source/G2.01.take1.wav) | 45 |
| 779 | 07 02:25:42 | [G1.01](audio/records/talk.G1.01.md) | take 1/1 | [G1.01.take1](audio/voice/source/G1.01.take1.wav) | 52 |
| 780 | 07 02:25:57 | [H1.06](audio/records/talk.H1.06.md) | take 1/1 | [H1.06.take1](audio/voice/source/H1.06.take1.wav) | 33 |
| 781 | 07 02:26:10 | [G1.03](audio/records/talk.G1.03.md) | take 1/1 | [G1.03.take1](audio/voice/source/G1.03.take1.wav) | 35 |
| 782 | 07 02:26:24 | [G4.03](audio/records/talk.G4.03.md) | take 1/1 | [G4.03.take1](audio/voice/source/G4.03.take1.wav) | 33 |
| 783 | 07 02:26:37 | [G5.11](audio/records/talk.G5.11.md) | take 1/1 | [G5.11.take1](audio/voice/source/G5.11.take1.wav) | 49 |
| 784 | 07 02:26:52 | [G4.21](audio/records/talk.G4.21.md) | take 1/1 | [G4.21.take1](audio/voice/source/G4.21.take1.wav) | 34 |
| 785 | 07 02:27:06 | [G5.10](audio/records/talk.G5.10.md) | take 1/1 | [G5.10.take1](audio/voice/source/G5.10.take1.wav) | 40 |
| 786 | 07 02:27:38 | [H1.17](audio/records/talk.H1.17.md) | take 1/1 | [H1.17.take1](audio/voice/source/H1.17.take1.wav) | 33 |
| 787 | 07 02:27:53 | [B9.09](audio/records/talk.B9.09.md) | take 1/1 | [B9.09.take1](audio/voice/source/B9.09.take1.wav) | 37 |
| 788 | 07 02:28:08 | [C9.03](audio/records/talk.C9.03.md) | take 1/1 | [C9.03.take1](audio/voice/source/C9.03.take1.wav) | 31 |
| 789 | 07 02:28:22 | [G5.09](audio/records/talk.G5.09.md) | take 1/1 | [G5.09.take1](audio/voice/source/G5.09.take1.wav) | 34 |
| 790 | 07 10:36:46 | [rest.G5.m01](audio/records/talk.rest.G5.m01.md) | scene · third take | [rest.G5.m01.take1.third](audio/voice/source/rest.G5.m01.take1.third.wav) | 69 |
| 791 | 07 10:38:16 | [C5.06](audio/records/talk.C5.06.md) | third take | [C5.06.take1.third](audio/voice/source/C5.06.take1.third.wav) | 41 |
| 792 | 07 10:38:57 | [rest.G5.m01](audio/records/talk.rest.G5.m01.md) | scene · fourth take | [rest.G5.m01.take1.fourth](audio/voice/source/rest.G5.m01.take1.fourth.wav) | 69 |
| 793 | 07 10:54:56 | [G2.02](audio/records/talk.G2.02.md) | take 1/1 | [G2.02.take1](audio/voice/source/G2.02.take1.wav) | 31 |
| 794 | 07 10:55:13 | [G5.16](audio/records/talk.G5.16.md) | take 1/1 | [G5.16.take1](audio/voice/source/G5.16.take1.wav) | 38 |
| 795 | 07 10:55:33 | [C11.13](audio/records/talk.C11.13.md) | take 1/1 | [C11.13.take1](audio/voice/source/C11.13.take1.wav) | 32 |
| 796 | 07 10:55:48 | [D3.23](audio/records/talk.D3.23.md) | take 1/1 | [D3.23.take1](audio/voice/source/D3.23.take1.wav) | 27 |
| 797 | 07 11:10:10 | [D3.23](audio/records/talk.D3.23.md) | remake of take 1/1 | [D3.23.take1.remake](audio/voice/source/D3.23.take1.remake.wav) | 27 |
| 798 | 07 11:21:15 | [D3.24](audio/records/talk.D3.24.md) | take 1/1 | [D3.24.take1](audio/voice/source/D3.24.take1.wav) | 25 |
| 799 | 07 11:21:31 | [G3.04](audio/records/talk.G3.04.md) | take 1/1 | [G3.04.take1](audio/voice/source/G3.04.take1.wav) | 26 |
| 800 | 07 11:21:47 | [C6.09](audio/records/talk.C6.09.md) | take 1/1 | [C6.09.take1](audio/voice/source/C6.09.take1.wav) | 18 |
| 801 | 07 11:22:18 | [H2.04](audio/records/talk.H2.04.md) | take 1/1 | [H2.04.take1](audio/voice/source/H2.04.take1.wav) | 11 |
| 802 | 07 11:22:32 | [C1.03](audio/records/talk.C1.03.md) | take 1/1 | [C1.03.take1](audio/voice/source/C1.03.take1.wav) | 12 |
| 803 | 07 11:22:52 | [H2.05](audio/records/talk.H2.05.md) | take 1/1 | [H2.05.take1](audio/voice/source/H2.05.take1.wav) | 20 |
| 804 | 07 11:23:06 | [H2.07](audio/records/talk.H2.07.md) | take 1/1 | [H2.07.take1](audio/voice/source/H2.07.take1.wav) | 34 |
| 805 | 07 11:23:30 | [H2.08](audio/records/talk.H2.08.md) | take 1/1 | [H2.08.take1](audio/voice/source/H2.08.take1.wav) | 35 |
| 806 | 07 11:23:45 | [H2.01](audio/records/talk.H2.01.md) | take 1/1 | [H2.01.take1](audio/voice/source/H2.01.take1.wav) | 36 |
| 807 | 07 11:24:01 | [H2.06](audio/records/talk.H2.06.md) | take 1/1 | [H2.06.take1](audio/voice/source/H2.06.take1.wav) | 38 |
| 808 | 07 11:24:23 | [G5.15](audio/records/talk.G5.15.md) | take 1/1 | [G5.15.take1](audio/voice/source/G5.15.take1.wav) | 39 |
| 809 | 07 11:24:39 | [H2.02](audio/records/talk.H2.02.md) | take 1/1 | [H2.02.take1](audio/voice/source/H2.02.take1.wav) | 42 |
| 810 | 07 11:24:54 | [H2.03](audio/records/talk.H2.03.md) | take 1/1 | [H2.03.take1](audio/voice/source/H2.03.take1.wav) | 44 |
| 811 | 07 11:25:10 | [rest.D1.m15](audio/records/talk.rest.D1.m15.md) | scene · take 1/1 | [rest.D1.m15.take1](audio/voice/source/rest.D1.m15.take1.wav) | 53 |
| 812 | 07 11:25:36 | [H2.07](audio/records/talk.H2.07.md) | remake of take 1/1 | [H2.07.take1.remake](audio/voice/source/H2.07.take1.remake.wav) | 34 |
| 813 | 07 11:26:08 | [H2.07](audio/records/talk.H2.07.md) | third take | [H2.07.take1.third](audio/voice/source/H2.07.take1.third.wav) | 34 |
| 814 | 07 12:15:48 | [H1.10](audio/records/talk.H1.10.md) | third take | [H1.10.take1.third](audio/voice/source/H1.10.take1.third.wav) | 36 |
| 815 | 07 12:16:23 | [D2.r02](audio/records/talk.D2.r02.md) | third take | [D2.r02.take1.third](audio/voice/source/D2.r02.take1.third.wav) | 9 |
| 816 | 07 12:16:37 | [F1.01](audio/records/talk.F1.01.md) | take 1/1 | [F1.01.take1](audio/voice/source/F1.01.take1.wav) | 16 |
| 817 | 07 12:16:51 | [F1.02](audio/records/talk.F1.02.md) | take 1/1 | [F1.02.take1](audio/voice/source/F1.02.take1.wav) | 17 |
| 818 | 07 12:17:19 | [F1.05](audio/records/talk.F1.05.md) | third take | [F1.05.take1.third](audio/voice/source/F1.05.take1.third.wav) | 18 |
| 819 | 07 12:17:33 | [F1.17](audio/records/talk.F1.17.md) | take 1/1 | [F1.17.take1](audio/voice/source/F1.17.take1.wav) | 16 |
| 820 | 07 12:17:54 | [D2.r02](audio/records/talk.D2.r02.md) | fourth take | [D2.r02.take1.fourth](audio/voice/source/D2.r02.take1.fourth.wav) | 9 |
| 821 | 07 12:18:07 | [F1.01](audio/records/talk.F1.01.md) | remake of take 1/1 | [F1.01.take1.remake](audio/voice/source/F1.01.take1.remake.wav) | 16 |
| 822 | 07 12:18:22 | [F1.02](audio/records/talk.F1.02.md) | remake of take 1/1 | [F1.02.take1.remake](audio/voice/source/F1.02.take1.remake.wav) | 17 |
| 823 | 07 12:18:44 | [F1.05](audio/records/talk.F1.05.md) | fourth take | [F1.05.take1.fourth](audio/voice/source/F1.05.take1.fourth.wav) | 18 |
| 824 | 07 12:18:59 | [F1.17](audio/records/talk.F1.17.md) | remake of take 1/1 | [F1.17.take1.remake](audio/voice/source/F1.17.take1.remake.wav) | 16 |
| 826 | 08 11:14:08 | [D2.r02](audio/records/talk.D2.r02.md) | fifth take | [D2.r02.take1.fifth](audio/voice/source/D2.r02.take1.fifth.wav) | 9 |
| 827 | 08 16:07:12 | [F1.05](audio/records/talk.F1.05.md) | fifth take | [F1.05.take1.fifth](audio/voice/source/F1.05.take1.fifth.wav) | 7 |
| 828 | 08 16:08:00 | [F1.06](audio/records/talk.F1.06.md) | take 1/1 | [F1.06.take1](audio/voice/source/F1.06.take1.wav) | 6 |
| 829 | 08 16:08:35 | [F1.08](audio/records/talk.F1.08.md) | take 1/1 | [F1.08.take1](audio/voice/source/F1.08.take1.wav) | 5 |
| 830 | 08 16:09:06 | [F1.16](audio/records/talk.F1.16.md) | take 1/1 | [F1.16.take1](audio/voice/source/F1.16.take1.wav) | 6 |
| 831 | 08 16:09:31 | [F1.45](audio/records/talk.F1.45.md) | take 1/1 | [F1.45.take1](audio/voice/source/F1.45.take1.wav) | 5 |
| 832 | 08 16:12:56 | [F1.05](audio/records/talk.F1.05.md) | sixth take | [F1.05.take1.sixth](audio/voice/source/F1.05.take1.sixth.wav) | 6 |
| 833 | 08 16:54:15 | [F1.15](audio/records/talk.F1.15.md) | take 1/1 | [F1.15.take1](audio/voice/source/F1.15.take1.wav) | 9 |
| 834 | 08 17:22:01 | [F1.15](audio/records/talk.F1.15.md) | remake of take 1/1 | [F1.15.take1.remake](audio/voice/source/F1.15.take1.remake.wav) | 7 |
| 836 | 08 20:12:49 | [F1.01](audio/records/talk.F1.01.md) | third take | [F1.01.take1.third](audio/voice/source/F1.01.take1.third.wav) | 7 |
| 837 | 08 20:13:38 | [F1.02](audio/records/talk.F1.02.md) | third take | [F1.02.take1.third](audio/voice/source/F1.02.take1.third.wav) | 7 |
| 838 | 08 20:14:19 | [F1.17](audio/records/talk.F1.17.md) | third take | [F1.17.take1.third](audio/voice/source/F1.17.take1.third.wav) | 5 |
| 839 | 08 20:15:58 | [F1.01](audio/records/talk.F1.01.md) | fourth take | [F1.01.take1.fourth](audio/voice/source/F1.01.take1.fourth.wav) | 7 |
| 840 | 08 20:16:55 | [F1.02](audio/records/talk.F1.02.md) | fourth take | [F1.02.take1.fourth](audio/voice/source/F1.02.take1.fourth.wav) | 8 |
| 841 | 08 20:17:42 | [F1.17](audio/records/talk.F1.17.md) | fourth take | [F1.17.take1.fourth](audio/voice/source/F1.17.take1.fourth.wav) | 5 |
| 842 | 08 22:11:31 | [F1.01](audio/records/talk.F1.01.md) | fifth take | [F1.01.take1.fifth](audio/voice/source/F1.01.take1.fifth.wav) | 6 |
| 843 | 08 22:12:41 | [F1.01](audio/records/talk.F1.01.md) | sixth take | [F1.01.take1.sixth](audio/voice/source/F1.01.take1.sixth.wav) | 6 |

### Effects requests

ElevenLabs `eleven_text_to_sound_v3` · 341 requests · 8,498 credits. Take and piece numbers describe the requests, not necessarily the final piece order. The two cassette-load requests are included even though the effect is absent from the shipped list.

| CSV line | Day & time (MT) | Request and record | Request type | Source WAV | Credits |
|---:|---|---|---|---|---:|
| 2 | 01 23:33:14 | [fan.tick](audio/records/fan.tick.md) | take 1/1 | [fan.tick.take1](audio/sfx/source/fan.tick.take1.wav) | 44 |
| 3 | 01 23:35:35 | [fan.tick](audio/records/fan.tick.md) | remake of take 1/1 | [fan.tick.take1.remake](audio/sfx/source/fan.tick.take1.remake.wav) | 44 |
| 7 | 02 01:04:53 | [bed.room_tone](audio/records/bed.room_tone.md) | take 1/1 | [bed.room_tone.take1](audio/sfx/source/bed.room_tone.take1.wav) | 330 |
| 8 | 02 01:05:18 | [bed.fan_motor](audio/records/bed.fan_motor.md) | take 1/1 | [bed.fan_motor.take1](audio/sfx/source/bed.fan_motor.take1.wav) | 220 |
| 9 | 02 01:05:31 | [bed.neon](audio/records/bed.neon.md) | take 1/1 | [bed.neon.take1](audio/sfx/source/bed.neon.take1.wav) | 165 |
| 10 | 02 01:05:41 | [bed.neon](audio/records/bed.neon.md) | remake of take 1/1 | [bed.neon.take1.remake](audio/sfx/source/bed.neon.take1.remake.wav) | 165 |
| 11 | 02 01:05:52 | [bed.street](audio/records/bed.street.md) | take 1/1 | [bed.street.take1](audio/sfx/source/bed.street.take1.wav) | 330 |
| 12 | 02 01:06:06 | [bed.radio_static](audio/records/bed.radio_static.md) | take 1/1 | [bed.radio_static.take1](audio/sfx/source/bed.radio_static.take1.wav) | 165 |
| 13 | 02 01:06:16 | [bed.radio_static](audio/records/bed.radio_static.md) | remake of take 1/1 | [bed.radio_static.take1.remake](audio/sfx/source/bed.radio_static.take1.remake.wav) | 165 |
| 14 | 02 01:06:27 | [cards.riffle](audio/records/cards.riffle.md) | take 1/2 | [cards.riffle.take1](audio/sfx/source/cards.riffle.take1.wav) | 44 |
| 15 | 02 01:06:35 | [cards.riffle](audio/records/cards.riffle.md) | take 2/2 | [cards.riffle.take2](audio/sfx/source/cards.riffle.take2.wav) | 44 |
| 16 | 02 01:06:44 | [cards.deal](audio/records/cards.deal.md) | take 1/1 | [cards.deal.take1](audio/sfx/source/cards.deal.take1.wav) | 66 |
| 17 | 02 01:06:53 | [cards.deal](audio/records/cards.deal.md) | remake of take 1/1 | [cards.deal.take1.remake](audio/sfx/source/cards.deal.take1.remake.wav) | 66 |
| 18 | 02 01:07:02 | [cards.toss](audio/records/cards.toss.md) | take 1/1 | [cards.toss.take1](audio/sfx/source/cards.toss.take1.wav) | 55 |
| 19 | 02 01:07:11 | [cards.toss](audio/records/cards.toss.md) | remake of take 1/1 | [cards.toss.take1.remake](audio/sfx/source/cards.toss.take1.remake.wav) | 55 |
| 20 | 02 01:07:20 | [cards.flip](audio/records/cards.flip.md) | take 1/1 | [cards.flip.take1](audio/sfx/source/cards.flip.take1.wav) | 55 |
| 21 | 02 01:07:29 | [cards.flip](audio/records/cards.flip.md) | remake of take 1/1 | [cards.flip.take1.remake](audio/sfx/source/cards.flip.take1.remake.wav) | 55 |
| 22 | 02 01:07:38 | [cards.pickup](audio/records/cards.pickup.md) | take 1/1 | [cards.pickup.take1](audio/sfx/source/cards.pickup.take1.wav) | 55 |
| 23 | 02 01:07:48 | [cards.pickup](audio/records/cards.pickup.md) | remake of take 1/1 | [cards.pickup.take1.remake](audio/sfx/source/cards.pickup.take1.remake.wav) | 55 |
| 24 | 02 01:07:57 | [cards.slide](audio/records/cards.slide.md) | take 1/1 | [cards.slide.take1](audio/sfx/source/cards.slide.take1.wav) | 55 |
| 25 | 02 01:08:08 | [cards.slide](audio/records/cards.slide.md) | remake of take 1/1 | [cards.slide.take1.remake](audio/sfx/source/cards.slide.take1.remake.wav) | 55 |
| 26 | 02 01:08:17 | [money.push](audio/records/money.push.md) | take 1/1 | [money.push.take1](audio/sfx/source/money.push.take1.wav) | 66 |
| 27 | 02 01:08:27 | [money.push](audio/records/money.push.md) | remake of take 1/1 | [money.push.take1.remake](audio/sfx/source/money.push.take1.remake.wav) | 66 |
| 28 | 02 01:08:36 | [money.drop](audio/records/money.drop.md) | take 1/1 | [money.drop.take1](audio/sfx/source/money.drop.take1.wav) | 55 |
| 29 | 02 01:08:46 | [money.rake](audio/records/money.rake.md) | take 1/2 | [money.rake.take1](audio/sfx/source/money.rake.take1.wav) | 33 |
| 30 | 02 01:26:17 | [money.rake](audio/records/money.rake.md) | take 2/2 | [money.rake.take2](audio/sfx/source/money.rake.take2.wav) | 33 |
| 31 | 02 01:26:26 | [pour.short](audio/records/pour.short.md) | take 1/2 | [pour.short.take1](audio/sfx/source/pour.short.take1.wav) | 22 |
| 32 | 02 01:26:34 | [pour.short](audio/records/pour.short.md) | take 2/2 | [pour.short.take2](audio/sfx/source/pour.short.take2.wav) | 22 |
| 33 | 02 01:26:42 | [pour.stream](audio/records/pour.stream.md) | take 1/1 | [pour.stream.take1](audio/sfx/source/pour.stream.take1.wav) | 88 |
| 34 | 02 01:26:52 | [pour.stream](audio/records/pour.stream.md) | remake of take 1/1 | [pour.stream.take1.remake](audio/sfx/source/pour.stream.take1.remake.wav) | 88 |
| 35 | 02 01:27:01 | [pour.overflow](audio/records/pour.overflow.md) | take 1/1 | [pour.overflow.take1](audio/sfx/source/pour.overflow.take1.wav) | 44 |
| 36 | 02 01:27:10 | [glass.tip](audio/records/glass.tip.md) | take 1/2 | [glass.tip.take1](audio/sfx/source/glass.tip.take1.wav) | 44 |
| 37 | 02 01:27:18 | [glass.tip](audio/records/glass.tip.md) | take 2/2 | [glass.tip.take2](audio/sfx/source/glass.tip.take2.wav) | 44 |
| 38 | 02 01:27:28 | [beer.cap](audio/records/beer.cap.md) | take 1/2 | [beer.cap.take1](audio/sfx/source/beer.cap.take1.wav) | 22 |
| 39 | 02 01:27:36 | [beer.cap](audio/records/beer.cap.md) | take 2/2 | [beer.cap.take2](audio/sfx/source/beer.cap.take2.wav) | 22 |
| 40 | 02 01:27:44 | [beer.cap](audio/records/beer.cap.md) | remake of take 2/2 | [beer.cap.take2.remake](audio/sfx/source/beer.cap.take2.remake.wav) | 22 |
| 41 | 02 01:27:53 | [beer.crate](audio/records/beer.crate.md) | take 1/2 | [beer.crate.take1](audio/sfx/source/beer.crate.take1.wav) | 33 |
| 42 | 02 01:28:02 | [beer.crate](audio/records/beer.crate.md) | take 2/2 | [beer.crate.take2](audio/sfx/source/beer.crate.take2.wav) | 33 |
| 43 | 02 01:28:10 | [bottle.smash](audio/records/bottle.smash.md) | take 1/2 | [bottle.smash.take1](audio/sfx/source/bottle.smash.take1.wav) | 33 |
| 44 | 02 01:28:19 | [bottle.smash](audio/records/bottle.smash.md) | take 2/2 | [bottle.smash.take2](audio/sfx/source/bottle.smash.take2.wav) | 33 |
| 45 | 02 01:28:28 | [glass.smash](audio/records/glass.smash.md) | take 1/2 | [glass.smash.take1](audio/sfx/source/glass.smash.take1.wav) | 28 |
| 46 | 02 01:28:36 | [glass.smash](audio/records/glass.smash.md) | take 2/2 | No kept take | 28 |
| 47 | 02 01:33:32 | [glass.smash](audio/records/glass.smash.md) | retry of take 2/2 | [glass.smash.take2](audio/sfx/source/glass.smash.take2.wav) | 28 |
| 48 | 02 01:33:40 | [liquid.thrown](audio/records/liquid.thrown.md) | take 1/2 | [liquid.thrown.take1](audio/sfx/source/liquid.thrown.take1.wav) | 22 |
| 49 | 02 01:33:49 | [liquid.thrown](audio/records/liquid.thrown.md) | take 2/2 | [liquid.thrown.take2](audio/sfx/source/liquid.thrown.take2.wav) | 22 |
| 50 | 02 01:33:57 | [liquid.poured](audio/records/liquid.poured.md) | take 1/1 | [liquid.poured.take1](audio/sfx/source/liquid.poured.take1.wav) | 33 |
| 51 | 02 01:34:05 | [lighter.flame](audio/records/lighter.flame.md) | take 1/1 | [lighter.flame.take1](audio/sfx/source/lighter.flame.take1.wav) | 66 |
| 52 | 02 01:34:14 | [street.car_pass](audio/records/street.car_pass.md) | take 1/2 | [street.car_pass.take1](audio/sfx/source/street.car_pass.take1.wav) | 88 |
| 53 | 02 01:34:23 | [street.car_pass](audio/records/street.car_pass.md) | take 2/2 | [street.car_pass.take2](audio/sfx/source/street.car_pass.take2.wav) | 88 |
| 54 | 02 01:34:33 | [street.horn_far](audio/records/street.horn_far.md) | take 1/1 | [street.horn_far.take1](audio/sfx/source/street.horn_far.take1.wav) | 33 |
| 55 | 02 01:34:41 | [street.siren_pass](audio/records/street.siren_pass.md) | take 1/1 | [street.siren_pass.take1](audio/sfx/source/street.siren_pass.take1.wav) | 132 |
| 56 | 02 01:34:52 | [cards.overhand](audio/records/cards.overhand.md) | take 1/1 | [cards.overhand.take1](audio/sfx/source/cards.overhand.take1.wav) | 33 |
| 57 | 02 01:35:00 | [cards.floor](audio/records/cards.floor.md) | take 1/1 | [cards.floor.take1](audio/sfx/source/cards.floor.take1.wav) | 22 |
| 58 | 02 01:35:09 | [beer.smash](audio/records/beer.smash.md) | take 1/1 | [beer.smash.take1](audio/sfx/source/beer.smash.take1.wav) | 33 |
| 59 | 02 01:35:17 | [cigar.light](audio/records/cigar.light.md) | take 1/1 | [cigar.light.take1](audio/sfx/source/cigar.light.take1.wav) | 33 |
| 60 | 02 01:35:26 | [dice.floor](audio/records/dice.floor.md) | take 1/2 | [dice.floor.take1](audio/sfx/source/dice.floor.take1.wav) | 28 |
| 61 | 02 01:35:36 | [dice.floor](audio/records/dice.floor.md) | remake of take 1/2 | [dice.floor.take1.remake](audio/sfx/source/dice.floor.take1.remake.wav) | 28 |
| 62 | 02 01:35:43 | [dice.floor](audio/records/dice.floor.md) | take 2/2 | [dice.floor.take2](audio/sfx/source/dice.floor.take2.wav) | 28 |
| 63 | 02 01:35:51 | [dice.floor](audio/records/dice.floor.md) | remake of take 2/2 | [dice.floor.take2.remake](audio/sfx/source/dice.floor.take2.remake.wav) | 28 |
| 64 | 02 01:35:58 | [lamp.swing](audio/records/lamp.swing.md) | take 1/1 | [lamp.swing.take1](audio/sfx/source/lamp.swing.take1.wav) | 33 |
| 66 | 02 01:52:09 | [table.knock](audio/records/table.knock.md) | piece 1/4 | [table.knock.piece1](audio/sfx/source/table.knock.piece1.wav) | 11 |
| 67 | 02 01:52:17 | [table.knock](audio/records/table.knock.md) | piece 2/4 | [table.knock.piece2](audio/sfx/source/table.knock.piece2.wav) | 11 |
| 68 | 02 01:52:24 | [table.knock](audio/records/table.knock.md) | piece 3/4 | [table.knock.piece3](audio/sfx/source/table.knock.piece3.wav) | 11 |
| 69 | 02 01:52:32 | [table.knock](audio/records/table.knock.md) | piece 4/4 | [table.knock.piece4](audio/sfx/source/table.knock.piece4.wav) | 11 |
| 70 | 02 01:52:40 | [keys.drop](audio/records/keys.drop.md) | piece 1/2 | [keys.drop.piece1](audio/sfx/source/keys.drop.piece1.wav) | 17 |
| 71 | 02 01:52:49 | [keys.drop](audio/records/keys.drop.md) | piece 2/2 | [keys.drop.piece2](audio/sfx/source/keys.drop.piece2.wav) | 17 |
| 72 | 02 01:52:57 | [glass.down_felt](audio/records/glass.down_felt.md) | piece 1/4 | [glass.down_felt.piece1](audio/sfx/source/glass.down_felt.piece1.wav) | 11 |
| 73 | 02 01:53:05 | [glass.down_felt](audio/records/glass.down_felt.md) | piece 2/4 | [glass.down_felt.piece2](audio/sfx/source/glass.down_felt.piece2.wav) | 11 |
| 74 | 02 01:53:13 | [glass.down_felt](audio/records/glass.down_felt.md) | piece 3/4 | [glass.down_felt.piece3](audio/sfx/source/glass.down_felt.piece3.wav) | 11 |
| 75 | 02 01:53:20 | [glass.down_felt](audio/records/glass.down_felt.md) | piece 4/4 | [glass.down_felt.piece4](audio/sfx/source/glass.down_felt.piece4.wav) | 11 |
| 76 | 02 01:53:28 | [glass.clink](audio/records/glass.clink.md) | piece 1/3 | [glass.clink.piece1](audio/sfx/source/glass.clink.piece1.wav) | 11 |
| 77 | 02 01:53:36 | [glass.clink](audio/records/glass.clink.md) | piece 2/3 | [glass.clink.piece2](audio/sfx/source/glass.clink.piece2.wav) | 11 |
| 78 | 02 01:53:44 | [glass.clink](audio/records/glass.clink.md) | piece 3/3 | [glass.clink.piece3](audio/sfx/source/glass.clink.piece3.wav) | 11 |
| 79 | 02 01:53:52 | [pour.glug](audio/records/pour.glug.md) | piece 1/4 | [pour.glug.piece1](audio/sfx/source/pour.glug.piece1.wav) | 11 |
| 80 | 02 01:53:58 | [pour.glug](audio/records/pour.glug.md) | piece 2/4 | [pour.glug.piece2](audio/sfx/source/pour.glug.piece2.wav) | 11 |
| 81 | 02 01:54:05 | [pour.glug](audio/records/pour.glug.md) | piece 3/4 | [pour.glug.piece3](audio/sfx/source/pour.glug.piece3.wav) | 11 |
| 82 | 02 01:54:12 | [pour.glug](audio/records/pour.glug.md) | piece 4/4 | [pour.glug.piece4](audio/sfx/source/pour.glug.piece4.wav) | 11 |
| 83 | 02 01:54:19 | [lighter.open](audio/records/lighter.open.md) | piece 1/3 | [lighter.open.piece1](audio/sfx/source/lighter.open.piece1.wav) | 11 |
| 84 | 02 01:54:27 | [lighter.open](audio/records/lighter.open.md) | piece 2/3 | [lighter.open.piece2](audio/sfx/source/lighter.open.piece2.wav) | 11 |
| 85 | 02 01:54:34 | [lighter.open](audio/records/lighter.open.md) | piece 3/3 | [lighter.open.piece3](audio/sfx/source/lighter.open.piece3.wav) | 11 |
| 86 | 02 01:54:41 | [lighter.strike](audio/records/lighter.strike.md) | piece 1/3 | [lighter.strike.piece1](audio/sfx/source/lighter.strike.piece1.wav) | 11 |
| 87 | 02 01:54:47 | [lighter.strike](audio/records/lighter.strike.md) | piece 2/3 | [lighter.strike.piece2](audio/sfx/source/lighter.strike.piece2.wav) | 11 |
| 88 | 02 01:54:53 | [lighter.strike](audio/records/lighter.strike.md) | piece 3/3 | [lighter.strike.piece3](audio/sfx/source/lighter.strike.piece3.wav) | 11 |
| 89 | 02 01:55:00 | [lighter.close](audio/records/lighter.close.md) | piece 1/3 | [lighter.close.piece1](audio/sfx/source/lighter.close.piece1.wav) | 11 |
| 90 | 02 01:55:14 | [lighter.close](audio/records/lighter.close.md) | piece 2/3 | [lighter.close.piece2](audio/sfx/source/lighter.close.piece2.wav) | 11 |
| 91 | 02 01:55:22 | [lighter.close](audio/records/lighter.close.md) | piece 3/3 | [lighter.close.piece3](audio/sfx/source/lighter.close.piece3.wav) | 11 |
| 92 | 02 01:55:29 | [cigar.draw](audio/records/cigar.draw.md) | piece 1/3 | [cigar.draw.piece1](audio/sfx/source/cigar.draw.piece1.wav) | 17 |
| 93 | 02 01:55:44 | [cigar.draw](audio/records/cigar.draw.md) | piece 2/3 | [cigar.draw.piece2](audio/sfx/source/cigar.draw.piece2.wav) | 17 |
| 94 | 02 01:55:52 | [cigar.draw](audio/records/cigar.draw.md) | piece 3/3 | [cigar.draw.piece3](audio/sfx/source/cigar.draw.piece3.wav) | 17 |
| 95 | 02 02:03:43 | [peanut.crack](audio/records/peanut.crack.md) | piece 1/4 | [peanut.crack.piece1](audio/sfx/source/peanut.crack.piece1.wav) | 11 |
| 96 | 02 02:03:55 | [peanut.crack](audio/records/peanut.crack.md) | piece 2/4 | [peanut.crack.piece2](audio/sfx/source/peanut.crack.piece2.wav) | 11 |
| 97 | 02 02:04:02 | [peanut.crack](audio/records/peanut.crack.md) | piece 3/4 | [peanut.crack.piece3](audio/sfx/source/peanut.crack.piece3.wav) | 11 |
| 98 | 02 02:04:10 | [peanut.crack](audio/records/peanut.crack.md) | piece 4/4 | [peanut.crack.piece4](audio/sfx/source/peanut.crack.piece4.wav) | 11 |
| 99 | 02 02:04:20 | [peanut.head](audio/records/peanut.head.md) | piece 1/3 | [peanut.head.piece1](audio/sfx/source/peanut.head.piece1.wav) | 11 |
| 100 | 02 02:04:29 | [peanut.head](audio/records/peanut.head.md) | piece 2/3 | [peanut.head.piece2](audio/sfx/source/peanut.head.piece2.wav) | 11 |
| 101 | 02 02:04:35 | [peanut.head](audio/records/peanut.head.md) | piece 3/3 | [peanut.head.piece3](audio/sfx/source/peanut.head.piece3.wav) | 11 |
| 102 | 02 02:04:44 | [peanut.plop](audio/records/peanut.plop.md) | piece 1/2 | [peanut.plop.piece1](audio/sfx/source/peanut.plop.piece1.wav) | 17 |
| 103 | 02 02:04:52 | [peanut.plop](audio/records/peanut.plop.md) | piece 2/2 | [peanut.plop.piece2](audio/sfx/source/peanut.plop.piece2.wav) | 17 |
| 104 | 02 02:04:59 | [dice.roll](audio/records/dice.roll.md) | piece 1/3 | [dice.roll.piece1](audio/sfx/source/dice.roll.piece1.wav) | 17 |
| 105 | 02 02:05:10 | [dice.roll](audio/records/dice.roll.md) | piece 2/3 | [dice.roll.piece2](audio/sfx/source/dice.roll.piece2.wav) | 17 |
| 106 | 02 02:05:17 | [dice.roll](audio/records/dice.roll.md) | piece 3/3 | [dice.roll.piece3](audio/sfx/source/dice.roll.piece3.wav) | 17 |
| 107 | 02 02:05:27 | [lamp.chain](audio/records/lamp.chain.md) | piece 1/3 | [lamp.chain.piece1](audio/sfx/source/lamp.chain.piece1.wav) | 17 |
| 108 | 02 02:05:34 | [lamp.chain](audio/records/lamp.chain.md) | piece 2/3 | [lamp.chain.piece2](audio/sfx/source/lamp.chain.piece2.wav) | 17 |
| 109 | 02 02:05:43 | [lamp.chain](audio/records/lamp.chain.md) | piece 3/3 | [lamp.chain.piece3](audio/sfx/source/lamp.chain.piece3.wav) | 17 |
| 110 | 02 02:05:51 | [watch.button](audio/records/watch.button.md) | piece 1/3 | [watch.button.piece1](audio/sfx/source/watch.button.piece1.wav) | 6 |
| 111 | 02 02:05:58 | [watch.button](audio/records/watch.button.md) | piece 2/3 | [watch.button.piece2](audio/sfx/source/watch.button.piece2.wav) | 6 |
| 112 | 02 02:06:04 | [watch.button](audio/records/watch.button.md) | piece 3/3 | [watch.button.piece3](audio/sfx/source/watch.button.piece3.wav) | 6 |
| 113 | 02 02:06:11 | [chair.creak](audio/records/chair.creak.md) | piece 1/4 | [chair.creak.piece1](audio/sfx/source/chair.creak.piece1.wav) | 11 |
| 114 | 02 02:06:25 | [chair.creak](audio/records/chair.creak.md) | piece 2/4 | [chair.creak.piece2](audio/sfx/source/chair.creak.piece2.wav) | 11 |
| 115 | 02 02:06:32 | [chair.creak](audio/records/chair.creak.md) | piece 3/4 | [chair.creak.piece3](audio/sfx/source/chair.creak.piece3.wav) | 11 |
| 116 | 02 02:06:38 | [chair.creak](audio/records/chair.creak.md) | piece 4/4 | [chair.creak.piece4](audio/sfx/source/chair.creak.piece4.wav) | 11 |
| 117 | 02 02:06:46 | [drop.felt](audio/records/drop.felt.md) | piece 1/3 | [drop.felt.piece1](audio/sfx/source/drop.felt.piece1.wav) | 11 |
| 118 | 02 02:06:52 | [drop.felt](audio/records/drop.felt.md) | piece 2/3 | [drop.felt.piece2](audio/sfx/source/drop.felt.piece2.wav) | 11 |
| 119 | 02 02:06:58 | [drop.felt](audio/records/drop.felt.md) | piece 3/3 | [drop.felt.piece3](audio/sfx/source/drop.felt.piece3.wav) | 11 |
| 120 | 02 02:07:05 | [drop.metal_floor](audio/records/drop.metal_floor.md) | piece 1/3 | [drop.metal_floor.piece1](audio/sfx/source/drop.metal_floor.piece1.wav) | 11 |
| 121 | 02 02:07:11 | [drop.metal_floor](audio/records/drop.metal_floor.md) | piece 2/3 | [drop.metal_floor.piece2](audio/sfx/source/drop.metal_floor.piece2.wav) | 11 |
| 122 | 02 02:07:17 | [drop.metal_floor](audio/records/drop.metal_floor.md) | piece 3/3 | [drop.metal_floor.piece3](audio/sfx/source/drop.metal_floor.piece3.wav) | 11 |
| 123 | 02 02:07:24 | [hit.slap](audio/records/hit.slap.md) | piece 1/3 | [hit.slap.piece1](audio/sfx/source/hit.slap.piece1.wav) | 11 |
| 124 | 02 02:07:38 | [hit.slap](audio/records/hit.slap.md) | piece 2/3 | [hit.slap.piece2](audio/sfx/source/hit.slap.piece2.wav) | 11 |
| 125 | 02 02:07:45 | [hit.slap](audio/records/hit.slap.md) | piece 3/3 | [hit.slap.piece3](audio/sfx/source/hit.slap.piece3.wav) | 11 |
| 126 | 02 02:07:52 | [hit.pat](audio/records/hit.pat.md) | piece 1/3 | [hit.pat.piece1](audio/sfx/source/hit.pat.piece1.wav) | 11 |
| 127 | 02 02:07:58 | [hit.pat](audio/records/hit.pat.md) | piece 2/3 | [hit.pat.piece2](audio/sfx/source/hit.pat.piece2.wav) | 11 |
| 128 | 02 02:08:03 | [hit.pat](audio/records/hit.pat.md) | piece 3/3 | [hit.pat.piece3](audio/sfx/source/hit.pat.piece3.wav) | 11 |
| 129 | 02 02:08:11 | [hit.head_pat](audio/records/hit.head_pat.md) | piece 1/3 | [hit.head_pat.piece1](audio/sfx/source/hit.head_pat.piece1.wav) | 11 |
| 130 | 02 02:08:25 | [hit.head_pat](audio/records/hit.head_pat.md) | piece 2/3 | [hit.head_pat.piece2](audio/sfx/source/hit.head_pat.piece2.wav) | 11 |
| 131 | 02 02:08:33 | [hit.head_pat](audio/records/hit.head_pat.md) | piece 3/3 | [hit.head_pat.piece3](audio/sfx/source/hit.head_pat.piece3.wav) | 11 |
| 132 | 02 02:08:40 | [hit.body](audio/records/hit.body.md) | piece 1/3 | [hit.body.piece1](audio/sfx/source/hit.body.piece1.wav) | 11 |
| 133 | 02 02:08:55 | [hit.body](audio/records/hit.body.md) | piece 2/3 | [hit.body.piece2](audio/sfx/source/hit.body.piece2.wav) | 11 |
| 134 | 02 02:09:02 | [hit.body](audio/records/hit.body.md) | piece 3/3 | [hit.body.piece3](audio/sfx/source/hit.body.piece3.wav) | 11 |
| 135 | 02 02:09:09 | [neon.flicker](audio/records/neon.flicker.md) | piece 1/2 | [neon.flicker.piece1](audio/sfx/source/neon.flicker.piece1.wav) | 17 |
| 136 | 02 02:09:15 | [neon.flicker](audio/records/neon.flicker.md) | piece 2/2 | [neon.flicker.piece2](audio/sfx/source/neon.flicker.piece2.wav) | 17 |
| 137 | 02 02:09:22 | [money.roll](audio/records/money.roll.md) | piece 1/3 | [money.roll.piece1](audio/sfx/source/money.roll.piece1.wav) | 11 |
| 138 | 02 02:09:29 | [money.roll](audio/records/money.roll.md) | piece 2/3 | [money.roll.piece2](audio/sfx/source/money.roll.piece2.wav) | 11 |
| 139 | 02 02:09:36 | [money.roll](audio/records/money.roll.md) | piece 3/3 | [money.roll.piece3](audio/sfx/source/money.roll.piece3.wav) | 11 |
| 140 | 02 02:09:46 | [money.handle](audio/records/money.handle.md) | piece 1/3 | [money.handle.piece1](audio/sfx/source/money.handle.piece1.wav) | 11 |
| 141 | 02 02:09:54 | [money.handle](audio/records/money.handle.md) | piece 2/3 | [money.handle.piece2](audio/sfx/source/money.handle.piece2.wav) | 11 |
| 142 | 02 02:10:04 | [money.handle](audio/records/money.handle.md) | piece 3/3 | [money.handle.piece3](audio/sfx/source/money.handle.piece3.wav) | 11 |
| 143 | 02 02:10:13 | [money.jacket](audio/records/money.jacket.md) | piece 1/2 | [money.jacket.piece1](audio/sfx/source/money.jacket.piece1.wav) | 22 |
| 144 | 02 02:10:22 | [money.jacket](audio/records/money.jacket.md) | piece 2/2 | [money.jacket.piece2](audio/sfx/source/money.jacket.piece2.wav) | 22 |
| 145 | 02 02:10:30 | [keys.handle](audio/records/keys.handle.md) | piece 1/2 | [keys.handle.piece1](audio/sfx/source/keys.handle.piece1.wav) | 17 |
| 146 | 02 02:10:39 | [keys.handle](audio/records/keys.handle.md) | piece 2/2 | [keys.handle.piece2](audio/sfx/source/keys.handle.piece2.wav) | 17 |
| 147 | 02 02:10:47 | [table.slap](audio/records/table.slap.md) | piece 1/3 | [table.slap.piece1](audio/sfx/source/table.slap.piece1.wav) | 11 |
| 148 | 02 02:11:01 | [table.slap](audio/records/table.slap.md) | piece 2/3 | [table.slap.piece2](audio/sfx/source/table.slap.piece2.wav) | 11 |
| 149 | 02 02:11:08 | [table.slap](audio/records/table.slap.md) | piece 3/3 | [table.slap.piece3](audio/sfx/source/table.slap.piece3.wav) | 11 |
| 150 | 02 02:11:15 | [card.ranking](audio/records/card.ranking.md) | piece 1/2 | [card.ranking.piece1](audio/sfx/source/card.ranking.piece1.wav) | 17 |
| 151 | 02 02:11:21 | [card.ranking](audio/records/card.ranking.md) | piece 2/2 | [card.ranking.piece2](audio/sfx/source/card.ranking.piece2.wav) | 17 |
| 152 | 02 02:11:27 | [glass.down_wood](audio/records/glass.down_wood.md) | piece 1/3 | [glass.down_wood.piece1](audio/sfx/source/glass.down_wood.piece1.wav) | 11 |
| 153 | 02 02:11:34 | [glass.down_wood](audio/records/glass.down_wood.md) | piece 2/3 | [glass.down_wood.piece2](audio/sfx/source/glass.down_wood.piece2.wav) | 11 |
| 154 | 02 02:11:40 | [glass.down_wood](audio/records/glass.down_wood.md) | piece 3/3 | [glass.down_wood.piece3](audio/sfx/source/glass.down_wood.piece3.wav) | 11 |
| 155 | 02 02:11:46 | [pour.end](audio/records/pour.end.md) | piece 1/2 | [pour.end.piece1](audio/sfx/source/pour.end.piece1.wav) | 17 |
| 156 | 02 02:12:03 | [pour.end](audio/records/pour.end.md) | piece 2/2 | [pour.end.piece2](audio/sfx/source/pour.end.piece2.wav) | 17 |
| 157 | 02 02:20:44 | [bottle.down](audio/records/bottle.down.md) | piece 1/3 | [bottle.down.piece1](audio/sfx/source/bottle.down.piece1.wav) | 17 |
| 158 | 02 02:20:53 | [bottle.down](audio/records/bottle.down.md) | piece 2/3 | [bottle.down.piece2](audio/sfx/source/bottle.down.piece2.wav) | 17 |
| 159 | 02 02:21:01 | [bottle.down](audio/records/bottle.down.md) | piece 3/3 | [bottle.down.piece3](audio/sfx/source/bottle.down.piece3.wav) | 17 |
| 160 | 02 02:21:10 | [beer.down](audio/records/beer.down.md) | piece 1/3 | [beer.down.piece1](audio/sfx/source/beer.down.piece1.wav) | 11 |
| 161 | 02 02:21:17 | [beer.down](audio/records/beer.down.md) | piece 2/3 | [beer.down.piece2](audio/sfx/source/beer.down.piece2.wav) | 11 |
| 162 | 02 02:21:26 | [beer.down](audio/records/beer.down.md) | piece 3/3 | [beer.down.piece3](audio/sfx/source/beer.down.piece3.wav) | 11 |
| 163 | 02 02:21:36 | [glass.bounce](audio/records/glass.bounce.md) | piece 1/2 | [glass.bounce.piece1](audio/sfx/source/glass.bounce.piece1.wav) | 17 |
| 164 | 02 02:21:43 | [glass.bounce](audio/records/glass.bounce.md) | piece 2/2 | [glass.bounce.piece2](audio/sfx/source/glass.bounce.piece2.wav) | 17 |
| 165 | 02 02:21:52 | [lighter.miss](audio/records/lighter.miss.md) | piece 1/2 | [lighter.miss.piece1](audio/sfx/source/lighter.miss.piece1.wav) | 11 |
| 166 | 02 02:21:59 | [lighter.miss](audio/records/lighter.miss.md) | piece 2/2 | [lighter.miss.piece2](audio/sfx/source/lighter.miss.piece2.wav) | 11 |
| 167 | 02 02:22:07 | [cigar.ash](audio/records/cigar.ash.md) | piece 1/3 | [cigar.ash.piece1](audio/sfx/source/cigar.ash.piece1.wav) | 11 |
| 168 | 02 02:22:16 | [cigar.ash](audio/records/cigar.ash.md) | piece 2/3 | [cigar.ash.piece2](audio/sfx/source/cigar.ash.piece2.wav) | 11 |
| 169 | 02 02:22:24 | [cigar.ash](audio/records/cigar.ash.md) | piece 3/3 | [cigar.ash.piece3](audio/sfx/source/cigar.ash.piece3.wav) | 11 |
| 170 | 02 02:22:33 | [cigar.cut](audio/records/cigar.cut.md) | piece 1/2 | [cigar.cut.piece1](audio/sfx/source/cigar.cut.piece1.wav) | 11 |
| 171 | 02 02:22:40 | [cigar.cut](audio/records/cigar.cut.md) | piece 2/2 | [cigar.cut.piece2](audio/sfx/source/cigar.cut.piece2.wav) | 11 |
| 172 | 02 02:22:48 | [peanut.bowl](audio/records/peanut.bowl.md) | piece 1/3 | [peanut.bowl.piece1](audio/sfx/source/peanut.bowl.piece1.wav) | 11 |
| 173 | 02 02:23:01 | [peanut.bowl](audio/records/peanut.bowl.md) | piece 2/3 | [peanut.bowl.piece2](audio/sfx/source/peanut.bowl.piece2.wav) | 11 |
| 174 | 02 02:23:14 | [peanut.bowl](audio/records/peanut.bowl.md) | piece 3/3 | [peanut.bowl.piece3](audio/sfx/source/peanut.bowl.piece3.wav) | 11 |
| 175 | 02 02:23:23 | [peanut.crunch](audio/records/peanut.crunch.md) | piece 1/3 | [peanut.crunch.piece1](audio/sfx/source/peanut.crunch.piece1.wav) | 11 |
| 176 | 02 02:23:29 | [peanut.crunch](audio/records/peanut.crunch.md) | piece 2/3 | [peanut.crunch.piece2](audio/sfx/source/peanut.crunch.piece2.wav) | 11 |
| 177 | 02 02:23:35 | [peanut.crunch](audio/records/peanut.crunch.md) | piece 3/3 | [peanut.crunch.piece3](audio/sfx/source/peanut.crunch.piece3.wav) | 11 |
| 178 | 02 02:23:42 | [peanut.leather](audio/records/peanut.leather.md) | piece 1/3 | [peanut.leather.piece1](audio/sfx/source/peanut.leather.piece1.wav) | 11 |
| 179 | 02 02:23:56 | [peanut.leather](audio/records/peanut.leather.md) | piece 2/3 | [peanut.leather.piece2](audio/sfx/source/peanut.leather.piece2.wav) | 11 |
| 180 | 02 02:24:04 | [peanut.leather](audio/records/peanut.leather.md) | piece 3/3 | [peanut.leather.piece3](audio/sfx/source/peanut.leather.piece3.wav) | 11 |
| 181 | 02 02:24:12 | [peanut.ashtray](audio/records/peanut.ashtray.md) | piece 1/2 | [peanut.ashtray.piece1](audio/sfx/source/peanut.ashtray.piece1.wav) | 11 |
| 182 | 02 02:24:26 | [peanut.ashtray](audio/records/peanut.ashtray.md) | piece 2/2 | [peanut.ashtray.piece2](audio/sfx/source/peanut.ashtray.piece2.wav) | 11 |
| 183 | 02 02:24:34 | [peanut.land](audio/records/peanut.land.md) | piece 1/3 | [peanut.land.piece1](audio/sfx/source/peanut.land.piece1.wav) | 11 |
| 184 | 02 02:24:41 | [peanut.land](audio/records/peanut.land.md) | piece 2/3 | [peanut.land.piece2](audio/sfx/source/peanut.land.piece2.wav) | 11 |
| 185 | 02 02:24:47 | [peanut.land](audio/records/peanut.land.md) | piece 3/3 | [peanut.land.piece3](audio/sfx/source/peanut.land.piece3.wav) | 11 |
| 186 | 02 02:24:54 | [dice.shake](audio/records/dice.shake.md) | piece 1/2 | [dice.shake.piece1](audio/sfx/source/dice.shake.piece1.wav) | 17 |
| 187 | 02 02:25:03 | [dice.shake](audio/records/dice.shake.md) | piece 2/2 | [dice.shake.piece2](audio/sfx/source/dice.shake.piece2.wav) | 17 |
| 188 | 02 02:25:12 | [chair.scrape](audio/records/chair.scrape.md) | piece 1/2 | [chair.scrape.piece1](audio/sfx/source/chair.scrape.piece1.wav) | 11 |
| 189 | 02 02:25:21 | [chair.scrape](audio/records/chair.scrape.md) | piece 2/2 | [chair.scrape.piece2](audio/sfx/source/chair.scrape.piece2.wav) | 11 |
| 190 | 02 02:25:29 | [cloth.leather](audio/records/cloth.leather.md) | piece 1/4 | [cloth.leather.piece1](audio/sfx/source/cloth.leather.piece1.wav) | 11 |
| 191 | 02 02:25:37 | [cloth.leather](audio/records/cloth.leather.md) | piece 2/4 | [cloth.leather.piece2](audio/sfx/source/cloth.leather.piece2.wav) | 11 |
| 192 | 02 02:25:45 | [cloth.leather](audio/records/cloth.leather.md) | piece 3/4 | [cloth.leather.piece3](audio/sfx/source/cloth.leather.piece3.wav) | 11 |
| 193 | 02 02:25:53 | [cloth.leather](audio/records/cloth.leather.md) | piece 4/4 | [cloth.leather.piece4](audio/sfx/source/cloth.leather.piece4.wav) | 11 |
| 194 | 02 02:26:06 | [cloth.wool](audio/records/cloth.wool.md) | piece 1/4 | [cloth.wool.piece1](audio/sfx/source/cloth.wool.piece1.wav) | 11 |
| 195 | 02 02:26:20 | [cloth.wool](audio/records/cloth.wool.md) | piece 2/4 | [cloth.wool.piece2](audio/sfx/source/cloth.wool.piece2.wav) | 11 |
| 196 | 02 02:26:27 | [cloth.wool](audio/records/cloth.wool.md) | piece 3/4 | [cloth.wool.piece3](audio/sfx/source/cloth.wool.piece3.wav) | 11 |
| 197 | 02 02:26:33 | [cloth.wool](audio/records/cloth.wool.md) | piece 4/4 | [cloth.wool.piece4](audio/sfx/source/cloth.wool.piece4.wav) | 11 |
| 198 | 02 02:26:41 | [cloth.satin](audio/records/cloth.satin.md) | piece 1/4 | [cloth.satin.piece1](audio/sfx/source/cloth.satin.piece1.wav) | 11 |
| 199 | 02 02:26:55 | [cloth.satin](audio/records/cloth.satin.md) | piece 2/4 | [cloth.satin.piece2](audio/sfx/source/cloth.satin.piece2.wav) | 11 |
| 200 | 02 02:27:04 | [cloth.satin](audio/records/cloth.satin.md) | piece 3/4 | [cloth.satin.piece3](audio/sfx/source/cloth.satin.piece3.wav) | 11 |
| 201 | 02 02:27:10 | [cloth.satin](audio/records/cloth.satin.md) | piece 4/4 | [cloth.satin.piece4](audio/sfx/source/cloth.satin.piece4.wav) | 11 |
| 202 | 02 02:27:18 | [beads.click](audio/records/beads.click.md) | piece 1/4 | [beads.click.piece1](audio/sfx/source/beads.click.piece1.wav) | 11 |
| 203 | 02 02:27:32 | [beads.click](audio/records/beads.click.md) | piece 2/4 | [beads.click.piece2](audio/sfx/source/beads.click.piece2.wav) | 11 |
| 204 | 02 02:27:40 | [beads.click](audio/records/beads.click.md) | piece 3/4 | [beads.click.piece3](audio/sfx/source/beads.click.piece3.wav) | 11 |
| 205 | 02 02:27:46 | [beads.click](audio/records/beads.click.md) | piece 4/4 | [beads.click.piece4](audio/sfx/source/beads.click.piece4.wav) | 11 |
| 206 | 02 02:27:54 | [felt.brush](audio/records/felt.brush.md) | piece 1/3 | [felt.brush.piece1](audio/sfx/source/felt.brush.piece1.wav) | 11 |
| 207 | 02 02:28:09 | [felt.brush](audio/records/felt.brush.md) | piece 2/3 | [felt.brush.piece2](audio/sfx/source/felt.brush.piece2.wav) | 11 |
| 208 | 02 02:28:16 | [felt.brush](audio/records/felt.brush.md) | piece 3/3 | [felt.brush.piece3](audio/sfx/source/felt.brush.piece3.wav) | 11 |
| 209 | 02 02:28:23 | [drop.plastic_floor](audio/records/drop.plastic_floor.md) | piece 1/2 | [drop.plastic_floor.piece1](audio/sfx/source/drop.plastic_floor.piece1.wav) | 11 |
| 210 | 02 02:28:37 | [drop.plastic_floor](audio/records/drop.plastic_floor.md) | piece 2/2 | [drop.plastic_floor.piece2](audio/sfx/source/drop.plastic_floor.piece2.wav) | 11 |
| 211 | 02 02:28:44 | [drop.wall](audio/records/drop.wall.md) | piece 1/3 | [drop.wall.piece1](audio/sfx/source/drop.wall.piece1.wav) | 11 |
| 212 | 02 02:28:50 | [drop.wall](audio/records/drop.wall.md) | piece 2/3 | [drop.wall.piece2](audio/sfx/source/drop.wall.piece2.wav) | 11 |
| 213 | 02 02:28:56 | [drop.wall](audio/records/drop.wall.md) | piece 3/3 | [drop.wall.piece3](audio/sfx/source/drop.wall.piece3.wav) | 11 |
| 214 | 02 02:29:03 | [hair.ruffle](audio/records/hair.ruffle.md) | piece 1/2 | [hair.ruffle.piece1](audio/sfx/source/hair.ruffle.piece1.wav) | 17 |
| 215 | 02 02:29:10 | [hair.ruffle](audio/records/hair.ruffle.md) | piece 2/2 | [hair.ruffle.piece2](audio/sfx/source/hair.ruffle.piece2.wav) | 17 |
| 216 | 02 02:29:17 | [catch.palm](audio/records/catch.palm.md) | piece 1/2 | [catch.palm.piece1](audio/sfx/source/catch.palm.piece1.wav) | 11 |
| 217 | 02 02:29:23 | [catch.palm](audio/records/catch.palm.md) | piece 2/2 | [catch.palm.piece2](audio/sfx/source/catch.palm.piece2.wav) | 11 |
| 224 | 02 02:36:25 | [beer.cap](audio/records/beer.cap.md) | remake of take 1/2 | [beer.cap.take1.remake](audio/sfx/source/beer.cap.take1.remake.wav) | 22 |
| 225 | 02 02:36:34 | [cards.deal](audio/records/cards.deal.md) | piece 1/5 | [cards.deal.piece1](audio/sfx/source/cards.deal.piece1.wav) | 11 |
| 226 | 02 02:36:42 | [cards.deal](audio/records/cards.deal.md) | piece 2/5 | [cards.deal.piece2](audio/sfx/source/cards.deal.piece2.wav) | 11 |
| 227 | 02 02:36:50 | [cards.deal](audio/records/cards.deal.md) | piece 3/5 | [cards.deal.piece3](audio/sfx/source/cards.deal.piece3.wav) | 11 |
| 228 | 02 02:36:57 | [cards.deal](audio/records/cards.deal.md) | piece 4/5 | [cards.deal.piece4](audio/sfx/source/cards.deal.piece4.wav) | 11 |
| 229 | 02 02:37:04 | [cards.deal](audio/records/cards.deal.md) | piece 5/5 | [cards.deal.piece5](audio/sfx/source/cards.deal.piece5.wav) | 11 |
| 230 | 02 02:37:14 | [cards.toss](audio/records/cards.toss.md) | piece 1/3 | [cards.toss.piece1](audio/sfx/source/cards.toss.piece1.wav) | 17 |
| 231 | 02 02:37:22 | [cards.toss](audio/records/cards.toss.md) | piece 2/3 | [cards.toss.piece2](audio/sfx/source/cards.toss.piece2.wav) | 17 |
| 232 | 02 02:37:29 | [cards.toss](audio/records/cards.toss.md) | piece 3/3 | [cards.toss.piece3](audio/sfx/source/cards.toss.piece3.wav) | 17 |
| 233 | 02 02:37:38 | [cards.flip](audio/records/cards.flip.md) | piece 1/4 | [cards.flip.piece1](audio/sfx/source/cards.flip.piece1.wav) | 11 |
| 234 | 02 02:37:46 | [cards.flip](audio/records/cards.flip.md) | piece 2/4 | [cards.flip.piece2](audio/sfx/source/cards.flip.piece2.wav) | 11 |
| 235 | 02 02:37:54 | [cards.flip](audio/records/cards.flip.md) | piece 3/4 | [cards.flip.piece3](audio/sfx/source/cards.flip.piece3.wav) | 11 |
| 236 | 02 02:38:01 | [cards.flip](audio/records/cards.flip.md) | piece 4/4 | [cards.flip.piece4](audio/sfx/source/cards.flip.piece4.wav) | 11 |
| 237 | 02 02:38:09 | [cards.pickup](audio/records/cards.pickup.md) | piece 1/3 | [cards.pickup.piece1](audio/sfx/source/cards.pickup.piece1.wav) | 17 |
| 238 | 02 02:38:16 | [cards.pickup](audio/records/cards.pickup.md) | piece 2/3 | [cards.pickup.piece2](audio/sfx/source/cards.pickup.piece2.wav) | 17 |
| 239 | 02 02:38:23 | [cards.pickup](audio/records/cards.pickup.md) | piece 3/3 | [cards.pickup.piece3](audio/sfx/source/cards.pickup.piece3.wav) | 17 |
| 240 | 02 02:38:30 | [cards.slide](audio/records/cards.slide.md) | piece 1/4 | [cards.slide.piece1](audio/sfx/source/cards.slide.piece1.wav) | 11 |
| 241 | 02 02:38:38 | [cards.slide](audio/records/cards.slide.md) | piece 2/4 | [cards.slide.piece2](audio/sfx/source/cards.slide.piece2.wav) | 11 |
| 242 | 02 02:38:44 | [cards.slide](audio/records/cards.slide.md) | piece 3/4 | [cards.slide.piece3](audio/sfx/source/cards.slide.piece3.wav) | 11 |
| 243 | 02 02:38:50 | [cards.slide](audio/records/cards.slide.md) | piece 4/4 | [cards.slide.piece4](audio/sfx/source/cards.slide.piece4.wav) | 11 |
| 244 | 02 02:38:57 | [money.push](audio/records/money.push.md) | piece 1/4 | [money.push.piece1](audio/sfx/source/money.push.piece1.wav) | 11 |
| 245 | 02 02:39:04 | [money.push](audio/records/money.push.md) | piece 2/4 | [money.push.piece2](audio/sfx/source/money.push.piece2.wav) | 11 |
| 246 | 02 02:39:10 | [money.push](audio/records/money.push.md) | piece 3/4 | [money.push.piece3](audio/sfx/source/money.push.piece3.wav) | 11 |
| 247 | 02 02:39:16 | [money.push](audio/records/money.push.md) | piece 4/4 | [money.push.piece4](audio/sfx/source/money.push.piece4.wav) | 11 |
| 272 | 02 04:00:55 | [glass.tip](audio/records/glass.tip.md) | remake of take 1/2 | [glass.tip.take1.remake](audio/sfx/source/glass.tip.take1.remake.wav) | 44 |
| 273 | 02 04:01:46 | [glass.tip](audio/records/glass.tip.md) | remake of take 2/2 | [glass.tip.take2.remake](audio/sfx/source/glass.tip.take2.remake.wav) | 44 |
| 275 | 02 06:22:53 | [money.drop](audio/records/money.drop.md) | remake of take 1/1 | [money.drop.take1.remake](audio/sfx/source/money.drop.take1.remake.wav) | 55 |
| 276 | 02 10:13:36 | [menu.pick](audio/records/menu.pick.md) | piece 1/2 | [menu.pick.piece1](audio/sfx/source/menu.pick.piece1.wav) | 17 |
| 277 | 02 10:16:48 | [menu.pick](audio/records/menu.pick.md) | piece 2/2 | [menu.pick.piece2](audio/sfx/source/menu.pick.piece2.wav) | 17 |
| 278 | 02 10:16:57 | [menu.tap](audio/records/menu.tap.md) | piece 1/4 | [menu.tap.piece1](audio/sfx/source/menu.tap.piece1.wav) | 6 |
| 279 | 02 10:17:06 | [menu.tap](audio/records/menu.tap.md) | piece 2/4 | [menu.tap.piece2](audio/sfx/source/menu.tap.piece2.wav) | 6 |
| 280 | 02 10:17:14 | [menu.tap](audio/records/menu.tap.md) | piece 3/4 | [menu.tap.piece3](audio/sfx/source/menu.tap.piece3.wav) | 6 |
| 281 | 02 10:17:21 | [menu.tap](audio/records/menu.tap.md) | piece 4/4 | [menu.tap.piece4](audio/sfx/source/menu.tap.piece4.wav) | 6 |
| 282 | 02 10:17:31 | [shop.under](audio/records/shop.under.md) | take 1/2 | [shop.under.take1](audio/sfx/source/shop.under.take1.wav) | 28 |
| 283 | 02 10:17:44 | [shop.under](audio/records/shop.under.md) | take 2/2 | [shop.under.take2](audio/sfx/source/shop.under.take2.wav) | 28 |
| 284 | 02 10:17:54 | [shop.slide](audio/records/shop.slide.md) | piece 1/3 | [shop.slide.piece1](audio/sfx/source/shop.slide.piece1.wav) | 17 |
| 285 | 02 10:18:03 | [shop.slide](audio/records/shop.slide.md) | piece 2/3 | [shop.slide.piece2](audio/sfx/source/shop.slide.piece2.wav) | 17 |
| 286 | 02 10:18:11 | [shop.slide](audio/records/shop.slide.md) | piece 3/3 | [shop.slide.piece3](audio/sfx/source/shop.slide.piece3.wav) | 17 |
| 287 | 02 10:18:21 | [darts.board](audio/records/darts.board.md) | piece 1/4 | [darts.board.piece1](audio/sfx/source/darts.board.piece1.wav) | 11 |
| 288 | 02 10:18:30 | [darts.board](audio/records/darts.board.md) | piece 2/4 | [darts.board.piece2](audio/sfx/source/darts.board.piece2.wav) | 11 |
| 289 | 02 10:18:39 | [darts.board](audio/records/darts.board.md) | piece 3/4 | [darts.board.piece3](audio/sfx/source/darts.board.piece3.wav) | 11 |
| 290 | 02 10:18:47 | [darts.board](audio/records/darts.board.md) | piece 4/4 | [darts.board.piece4](audio/sfx/source/darts.board.piece4.wav) | 11 |
| 291 | 02 10:18:57 | [darts.wall](audio/records/darts.wall.md) | piece 1/3 | [darts.wall.piece1](audio/sfx/source/darts.wall.piece1.wav) | 11 |
| 292 | 02 10:19:52 | [darts.wall](audio/records/darts.wall.md) | piece 2/3 | [darts.wall.piece2](audio/sfx/source/darts.wall.piece2.wav) | 11 |
| 293 | 02 10:20:01 | [darts.wall](audio/records/darts.wall.md) | piece 3/3 | [darts.wall.piece3](audio/sfx/source/darts.wall.piece3.wav) | 11 |
| 294 | 02 10:20:11 | [darts.bounce](audio/records/darts.bounce.md) | piece 1/2 | [darts.bounce.piece1](audio/sfx/source/darts.bounce.piece1.wav) | 17 |
| 295 | 02 10:20:20 | [darts.bounce](audio/records/darts.bounce.md) | piece 2/2 | [darts.bounce.piece2](audio/sfx/source/darts.bounce.piece2.wav) | 17 |
| 296 | 02 10:20:29 | [ball.floor](audio/records/ball.floor.md) | piece 1/4 | [ball.floor.piece1](audio/sfx/source/ball.floor.piece1.wav) | 11 |
| 297 | 02 10:20:38 | [ball.floor](audio/records/ball.floor.md) | piece 2/4 | [ball.floor.piece2](audio/sfx/source/ball.floor.piece2.wav) | 11 |
| 298 | 02 10:20:46 | [ball.floor](audio/records/ball.floor.md) | piece 3/4 | [ball.floor.piece3](audio/sfx/source/ball.floor.piece3.wav) | 11 |
| 299 | 02 10:20:55 | [ball.floor](audio/records/ball.floor.md) | piece 4/4 | [ball.floor.piece4](audio/sfx/source/ball.floor.piece4.wav) | 11 |
| 300 | 02 10:21:06 | [ball.table](audio/records/ball.table.md) | piece 1/3 | [ball.table.piece1](audio/sfx/source/ball.table.piece1.wav) | 11 |
| 301 | 02 10:21:14 | [ball.table](audio/records/ball.table.md) | piece 2/3 | [ball.table.piece2](audio/sfx/source/ball.table.piece2.wav) | 11 |
| 302 | 02 10:21:23 | [ball.table](audio/records/ball.table.md) | piece 3/3 | [ball.table.piece3](audio/sfx/source/ball.table.piece3.wav) | 11 |
| 303 | 02 10:21:32 | [ball.wall](audio/records/ball.wall.md) | piece 1/3 | [ball.wall.piece1](audio/sfx/source/ball.wall.piece1.wav) | 11 |
| 304 | 02 10:21:41 | [ball.wall](audio/records/ball.wall.md) | piece 2/3 | [ball.wall.piece2](audio/sfx/source/ball.wall.piece2.wav) | 11 |
| 305 | 02 10:21:48 | [ball.wall](audio/records/ball.wall.md) | piece 3/3 | [ball.wall.piece3](audio/sfx/source/ball.wall.piece3.wav) | 11 |
| 306 | 02 10:21:57 | [ball.head](audio/records/ball.head.md) | piece 1/2 | [ball.head.piece1](audio/sfx/source/ball.head.piece1.wav) | 11 |
| 307 | 02 10:22:45 | [ball.head](audio/records/ball.head.md) | piece 2/2 | [ball.head.piece2](audio/sfx/source/ball.head.piece2.wav) | 11 |
| 308 | 02 10:22:54 | [coins.break](audio/records/coins.break.md) | take 1/1 | [coins.break.take1](audio/sfx/source/coins.break.take1.wav) | 33 |
| 309 | 02 10:23:03 | [coins.scatter](audio/records/coins.scatter.md) | take 1/2 | [coins.scatter.take1](audio/sfx/source/coins.scatter.take1.wav) | 44 |
| 310 | 02 10:23:14 | [coins.scatter](audio/records/coins.scatter.md) | take 2/2 | [coins.scatter.take2](audio/sfx/source/coins.scatter.take2.wav) | 44 |
| 311 | 02 10:23:26 | [coins.single](audio/records/coins.single.md) | piece 1/3 | [coins.single.piece1](audio/sfx/source/coins.single.piece1.wav) | 11 |
| 312 | 02 10:23:34 | [coins.single](audio/records/coins.single.md) | piece 2/3 | [coins.single.piece2](audio/sfx/source/coins.single.piece2.wav) | 11 |
| 313 | 02 10:23:42 | [coins.single](audio/records/coins.single.md) | piece 3/3 | [coins.single.piece3](audio/sfx/source/coins.single.piece3.wav) | 11 |
| 314 | 02 10:23:53 | [camera.shot](audio/records/camera.shot.md) | take 1/2 | [camera.shot.take1](audio/sfx/source/camera.shot.take1.wav) | 33 |
| 315 | 02 10:24:03 | [camera.shot](audio/records/camera.shot.md) | take 2/2 | [camera.shot.take2](audio/sfx/source/camera.shot.take2.wav) | 33 |
| 316 | 02 10:24:13 | [camera.charge](audio/records/camera.charge.md) | take 1/1 | [camera.charge.take1](audio/sfx/source/camera.charge.take1.wav) | 33 |
| 317 | 02 10:24:23 | [camera.print](audio/records/camera.print.md) | piece 1/2 | [camera.print.piece1](audio/sfx/source/camera.print.piece1.wav) | 17 |
| 318 | 02 10:24:32 | [camera.print](audio/records/camera.print.md) | piece 2/2 | [camera.print.piece2](audio/sfx/source/camera.print.piece2.wav) | 17 |
| 319 | 02 10:24:41 | [tape.buttons](audio/records/tape.buttons.md) | piece 1/4 | [tape.buttons.piece1](audio/sfx/source/tape.buttons.piece1.wav) | 11 |
| 320 | 02 10:24:52 | [tape.buttons](audio/records/tape.buttons.md) | piece 2/4 | [tape.buttons.piece2](audio/sfx/source/tape.buttons.piece2.wav) | 11 |
| 321 | 02 10:25:00 | [tape.buttons](audio/records/tape.buttons.md) | piece 3/4 | [tape.buttons.piece3](audio/sfx/source/tape.buttons.piece3.wav) | 11 |
| 322 | 02 10:27:50 | [camera.shot](audio/records/camera.shot.md) | remake of take 1/2 | [camera.shot.take1.remake](audio/sfx/source/camera.shot.take1.remake.wav) | 33 |
| 323 | 02 10:28:01 | [tape.buttons](audio/records/tape.buttons.md) | piece 4/4 | [tape.buttons.piece4](audio/sfx/source/tape.buttons.piece4.wav) | 11 |
| 324 | 02 10:28:11 | [tape.load](audio/records/tape.load.md) | take 1/1 | [tape.load.take1](audio/sfx/source/tape.load.take1.wav) | 33 |
| 325 | 02 10:28:26 | [tape.hiss](audio/records/tape.hiss.md) | take 1/1 | [tape.hiss.take1](audio/sfx/source/tape.hiss.take1.wav) | 110 |
| 326 | 02 10:28:41 | [spray.burst](audio/records/spray.burst.md) | piece 1/3 | [spray.burst.piece1](audio/sfx/source/spray.burst.piece1.wav) | 17 |
| 327 | 02 10:28:51 | [spray.burst](audio/records/spray.burst.md) | piece 2/3 | [spray.burst.piece2](audio/sfx/source/spray.burst.piece2.wav) | 17 |
| 328 | 02 10:28:58 | [spray.burst](audio/records/spray.burst.md) | piece 3/3 | [spray.burst.piece3](audio/sfx/source/spray.burst.piece3.wav) | 17 |
| 329 | 02 10:29:08 | [spray.stream](audio/records/spray.stream.md) | take 1/1 | [spray.stream.take1](audio/sfx/source/spray.stream.take1.wav) | 44 |
| 330 | 02 10:29:19 | [spray.shake](audio/records/spray.shake.md) | piece 1/2 | [spray.shake.piece1](audio/sfx/source/spray.shake.piece1.wav) | 17 |
| 331 | 02 10:29:27 | [spray.shake](audio/records/spray.shake.md) | piece 2/2 | [spray.shake.piece2](audio/sfx/source/spray.shake.piece2.wav) | 17 |
| 332 | 02 10:29:37 | [fire.ball](audio/records/fire.ball.md) | take 1/2 | [fire.ball.take1](audio/sfx/source/fire.ball.take1.wav) | 22 |
| 333 | 02 10:29:47 | [fire.ball](audio/records/fire.ball.md) | take 2/2 | [fire.ball.take2](audio/sfx/source/fire.ball.take2.wav) | 22 |
| 334 | 02 10:29:59 | [flare.strike](audio/records/flare.strike.md) | take 1/1 | [flare.strike.take1](audio/sfx/source/flare.strike.take1.wav) | 33 |
| 335 | 02 10:30:09 | [flare.burn](audio/records/flare.burn.md) | take 1/1 | [flare.burn.take1](audio/sfx/source/flare.burn.take1.wav) | 110 |
| 336 | 02 10:30:21 | [crackers.fuse](audio/records/crackers.fuse.md) | take 1/1 | [crackers.fuse.take1](audio/sfx/source/crackers.fuse.take1.wav) | 22 |
| 337 | 02 10:31:14 | [tape.load](audio/records/tape.load.md) | remake of take 1/1 | [tape.load.take1.remake](audio/sfx/source/tape.load.take1.remake.wav) | 33 |
| 338 | 02 10:31:24 | [crackers.string](audio/records/crackers.string.md) | take 1/2 | [crackers.string.take1](audio/sfx/source/crackers.string.take1.wav) | 44 |
| 339 | 02 10:31:35 | [crackers.string](audio/records/crackers.string.md) | take 2/2 | [crackers.string.take2](audio/sfx/source/crackers.string.take2.wav) | 44 |
| 340 | 02 10:31:45 | [crackers.single](audio/records/crackers.single.md) | piece 1/3 | [crackers.single.piece1](audio/sfx/source/crackers.single.piece1.wav) | 11 |
| 341 | 02 10:31:54 | [crackers.single](audio/records/crackers.single.md) | piece 2/3 | [crackers.single.piece2](audio/sfx/source/crackers.single.piece2.wav) | 11 |
| 342 | 02 10:32:02 | [crackers.single](audio/records/crackers.single.md) | piece 3/3 | [crackers.single.piece3](audio/sfx/source/crackers.single.piece3.wav) | 11 |
| 343 | 02 10:32:12 | [rocket.launch](audio/records/rocket.launch.md) | take 1/2 | [rocket.launch.take1](audio/sfx/source/rocket.launch.take1.wav) | 33 |
| 344 | 02 10:32:23 | [rocket.launch](audio/records/rocket.launch.md) | take 2/2 | [rocket.launch.take2](audio/sfx/source/rocket.launch.take2.wav) | 33 |
| 345 | 02 10:32:35 | [rocket.skitter](audio/records/rocket.skitter.md) | take 1/1 | [rocket.skitter.take1](audio/sfx/source/rocket.skitter.take1.wav) | 33 |
| 346 | 02 10:32:46 | [ext.pin](audio/records/ext.pin.md) | piece 1/2 | [ext.pin.piece1](audio/sfx/source/ext.pin.piece1.wav) | 17 |
| 347 | 02 10:32:55 | [ext.pin](audio/records/ext.pin.md) | piece 2/2 | [ext.pin.piece2](audio/sfx/source/ext.pin.piece2.wav) | 17 |
| 348 | 02 10:33:06 | [ext.start](audio/records/ext.start.md) | take 1/1 | [ext.start.take1](audio/sfx/source/ext.start.take1.wav) | 17 |
| 349 | 02 10:33:15 | [ext.blast](audio/records/ext.blast.md) | take 1/1 | [ext.blast.take1](audio/sfx/source/ext.blast.take1.wav) | 88 |
| 350 | 02 10:33:27 | [ext.end](audio/records/ext.end.md) | take 1/1 | [ext.end.take1](audio/sfx/source/ext.end.take1.wav) | 17 |
| 351 | 02 10:33:36 | [ext.down](audio/records/ext.down.md) | piece 1/2 | [ext.down.piece1](audio/sfx/source/ext.down.piece1.wav) | 11 |
| 352 | 02 10:34:57 | [rocket.launch](audio/records/rocket.launch.md) | remake of take 1/2 | [rocket.launch.take1.remake](audio/sfx/source/rocket.launch.take1.remake.wav) | 33 |
| 353 | 02 10:35:08 | [rocket.launch](audio/records/rocket.launch.md) | remake of take 2/2 | [rocket.launch.take2.remake](audio/sfx/source/rocket.launch.take2.remake.wav) | 33 |
| 354 | 02 10:35:17 | [ext.down](audio/records/ext.down.md) | piece 2/2 | [ext.down.piece2](audio/sfx/source/ext.down.piece2.wav) | 11 |
| 355 | 02 10:35:26 | [clip.on](audio/records/clip.on.md) | take 1/1 | [clip.on.take1](audio/sfx/source/clip.on.take1.wav) | 17 |
| 356 | 02 10:35:35 | [clip.buzz](audio/records/clip.buzz.md) | take 1/1 | [clip.buzz.take1](audio/sfx/source/clip.buzz.take1.wav) | 88 |
| 357 | 02 10:35:46 | [clip.cut](audio/records/clip.cut.md) | take 1/1 | [clip.cut.take1](audio/sfx/source/clip.cut.take1.wav) | 66 |
| 358 | 02 10:35:58 | [clip.off](audio/records/clip.off.md) | take 1/1 | [clip.off.take1](audio/sfx/source/clip.off.take1.wav) | 11 |
| 359 | 02 10:36:09 | [tonic.open](audio/records/tonic.open.md) | piece 1/2 | [tonic.open.piece1](audio/sfx/source/tonic.open.piece1.wav) | 17 |
| 360 | 02 10:36:18 | [tonic.open](audio/records/tonic.open.md) | piece 2/2 | [tonic.open.piece2](audio/sfx/source/tonic.open.piece2.wav) | 17 |
| 361 | 02 10:36:27 | [tonic.splash](audio/records/tonic.splash.md) | take 1/2 | [tonic.splash.take1](audio/sfx/source/tonic.splash.take1.wav) | 33 |
| 362 | 02 10:36:36 | [tonic.splash](audio/records/tonic.splash.md) | take 2/2 | [tonic.splash.take2](audio/sfx/source/tonic.splash.take2.wav) | 33 |
| 363 | 02 10:36:47 | [tonic.grow](audio/records/tonic.grow.md) | take 1/2 | [tonic.grow.take1](audio/sfx/source/tonic.grow.take1.wav) | 33 |
| 364 | 02 10:36:57 | [tonic.grow](audio/records/tonic.grow.md) | take 2/2 | [tonic.grow.take2](audio/sfx/source/tonic.grow.take2.wav) | 33 |
| 365 | 02 10:37:07 | [drop.can_floor](audio/records/drop.can_floor.md) | piece 1/2 | [drop.can_floor.piece1](audio/sfx/source/drop.can_floor.piece1.wav) | 17 |
| 366 | 02 10:37:16 | [drop.can_floor](audio/records/drop.can_floor.md) | piece 2/2 | [drop.can_floor.piece2](audio/sfx/source/drop.can_floor.piece2.wav) | 17 |
| 367 | 02 13:24:53 | [cigar.ash](audio/records/cigar.ash.md) | revision piece 1 | [cigar.ash.piece1.note](audio/sfx/source/cigar.ash.piece1.note.wav) | 11 |
| 368 | 02 13:28:43 | [cigar.ash](audio/records/cigar.ash.md) | remake piece 1 | [cigar.ash.piece1.note.remake](audio/sfx/source/cigar.ash.piece1.note.remake.wav) | 11 |
| 369 | 02 13:30:15 | [cigar.ash](audio/records/cigar.ash.md) | revision piece 2 | [cigar.ash.piece2.note](audio/sfx/source/cigar.ash.piece2.note.wav) | 11 |
| 370 | 02 13:31:07 | [cigar.ash](audio/records/cigar.ash.md) | remake piece 2 | [cigar.ash.piece2.note.remake](audio/sfx/source/cigar.ash.piece2.note.remake.wav) | 11 |
| 371 | 02 13:32:07 | [cigar.ash](audio/records/cigar.ash.md) | revision piece 3 | [cigar.ash.piece3.note](audio/sfx/source/cigar.ash.piece3.note.wav) | 11 |
| 372 | 02 13:33:04 | [watch.button](audio/records/watch.button.md) | revision piece 1 | [watch.button.piece1.note](audio/sfx/source/watch.button.piece1.note.wav) | 6 |
| 373 | 02 13:34:02 | [watch.button](audio/records/watch.button.md) | remake piece 1 | [watch.button.piece1.note.remake](audio/sfx/source/watch.button.piece1.note.remake.wav) | 6 |
| 374 | 02 13:36:05 | [peanut.ashtray](audio/records/peanut.ashtray.md) | revision piece 1 | [peanut.ashtray.piece1.note](audio/sfx/source/peanut.ashtray.piece1.note.wav) | 11 |
| 375 | 02 13:37:00 | [peanut.ashtray](audio/records/peanut.ashtray.md) | remake piece 1 | [peanut.ashtray.piece1.note.remake](audio/sfx/source/peanut.ashtray.piece1.note.remake.wav) | 11 |
| 825 | 08 05:53:46 | [rocket.launch](audio/records/rocket.launch.md) | third take | [rocket.launch.take1.third](audio/sfx/source/rocket.launch.take1.third.wav) | 33 |
| 835 | 08 18:02:21 | [table.fingertap](audio/records/table.fingertap.md) | take 1/1 | [table.fingertap.take1](audio/sfx/source/table.fingertap.take1.wav) | 6 |

### Voice cuts

MEASURED from the [script](script/lines.json) and the cut receipts: 598 lines, 12 cues and 25 wordless sounds. These are script categories, not listening judgments. The manifest calls all 635 entries “line”. The WAV link points to the source it selected, including levelled versions. A JSON link opens that entry’s cut receipt.

The source take is the receipt’s `take` value. Its `scene.file` path matches the named WAV in exactly one voice request. The 635 cuts use 424 different requests, of which 75 supply more than one shipped cut. For example, [G4.01 and G4.02](audio/records/talk.rest.G4.m01.md) share CSV line 665. The [C6.21 laugh](audio/voice/cuts/C6.21.json) uses CSV line 380, not the later trial on 609. A shared request has one charge, not one per cut.

| ID | Speaker | Script kind | Source take | CSV line | Selected WAV · Git ID | Cut receipt · Git ID |
|---|---|---|---|---:|---|---|
| A1.01 | Sal | line | A1.01.take1 | 392 | [WAV 54738c1f906b](audio/voice/cuts/A1.01.wav) | [JSON dc0914bac2dc](audio/voice/cuts/A1.01.json) |
| A1.02 | Sal | line | A1.02.take1 | 248 | [WAV eb4d57231e72](audio/voice/cuts/A1.02.wav) | [JSON bf239746d10a](audio/voice/cuts/A1.02.json) |
| A1.06 | Sal | line | A1.06.take1 | 478 | [WAV c52bde42c8db](audio/voice/cuts/A1.06.wav) | [JSON 108b756f68c4](audio/voice/cuts/A1.06.json) |
| A1.10 | Sal | line | A1.10.take1 | 416 | [WAV e95475d68091](audio/voice/cuts/A1.10.wav) | [JSON 047939bded61](audio/voice/cuts/A1.10.json) |
| A1.11 | Sal | line | A1.11.take1 | 453 | [WAV 86d13df15dcd](audio/voice/cuts/A1.11.wav) | [JSON 9344574dfb8d](audio/voice/cuts/A1.11.json) |
| A10.01 | Sal | line | A10.01.take1 | 575 | [WAV 365fd3bc6652](audio/voice/cuts/A10.01.wav) | [JSON 4d334b119e9f](audio/voice/cuts/A10.01.json) |
| A10.06 | Vince | line | A10.06.take1 | 530 | [WAV 09e012a5ad28](audio/voice/cuts/A10.06.wav) | [JSON e89de81e0689](audio/voice/cuts/A10.06.json) |
| A10.08 | Donnie | line | A10.08.take1 | 452 | [WAV 9bc55afcb349](audio/voice/cuts/A10.08.wav) | [JSON bef858f6bb55](audio/voice/cuts/A10.08.json) |
| A10.13 | Sal | line | A10.13.take1 | 504 | [WAV 7060ffda3016](audio/voice/cuts/A10.13.wav) | [JSON df8d13236cd1](audio/voice/cuts/A10.13.json) |
| A10.18 | Vince | line | A10.18.take1 | 270 | [WAV e0811e1c82b1](audio/voice/cuts/A10.18.wav) | [JSON 69557d3a851a](audio/voice/cuts/A10.18.json) |
| A10.20 | Donnie | line | A10.20.take1 | 451 | [WAV 3bc706fb8615](audio/voice/cuts/A10.20.wav) | [JSON 8070616ee220](audio/voice/cuts/A10.20.json) |
| A10.22 | Donnie | line | rest.A10.m03.take1 | 472 | [WAV 220bce94c2cb](audio/voice/cuts/A10.22.wav) | [JSON 3585302ae3fd](audio/voice/cuts/A10.22.json) |
| A10.22a | Vince | line | rest.A10.m03.take1 | 472 | [WAV afd14ed724a8](audio/voice/cuts/A10.22a.wav) | [JSON 435d51bd4177](audio/voice/cuts/A10.22a.json) |
| A10.23 | Sal | line | A10.23.take1.remake | 673 | [WAV 82910aad8df2](audio/voice/cuts/A10.23.wav) | [JSON 69ce830f6907](audio/voice/cuts/A10.23.json) |
| A10.27 | Vince | line | A10.27.take1 | 515 | [WAV 9dae792ec914](audio/voice/cuts/A10.27.wav) | [JSON 97e32a4ec271](audio/voice/cuts/A10.27.json) |
| A10.30 | Donnie | line | A10.30.take1 | 469 | [WAV ece30b662638](audio/voice/cuts/A10.30.wav) | [JSON 422ab5fbaa96](audio/voice/cuts/A10.30.json) |
| A10.34 | Sal | line | A10.34.take1 | 525 | [WAV c66bfe3a5d22](audio/voice/cuts/A10.34.wav) | [JSON b684b8500565](audio/voice/cuts/A10.34.json) |
| A10.35 | Sal | line | A10.35.take1 | 661 | [WAV 650da3215b2d](audio/voice/cuts/A10.35.wav) | [JSON 0f53ba656e8e](audio/voice/cuts/A10.35.json) |
| A10.37 | Sal | line | A10.37.take1 | 646 | [WAV 7e1c7bb91e46](audio/voice/cuts/A10.37.wav) | [JSON f5473218f246](audio/voice/cuts/A10.37.json) |
| A10.38 | Vince | line | A10.38.take1 | 442 | [WAV 0352aab4a612](audio/voice/cuts/A10.38.wav) | [JSON bcdd7b011384](audio/voice/cuts/A10.38.json) |
| A10.39 | Vince | line | A10.39.take1 | 454 | [WAV 139d72c2e17d](audio/voice/cuts/A10.39.wav) | [JSON 85655a80c97d](audio/voice/cuts/A10.39.json) |
| A10.41 | Donnie | line | A10.41.take1 | 271 | [WAV 2234e4e46db3](audio/voice/cuts/A10.41.wav) | [JSON 514f98525d7b](audio/voice/cuts/A10.41.json) |
| A11.01 | Sal | line | A11.01.take1 | 762 | [WAV fce03af7a671](audio/voice/cuts/A11.01.wav) | [JSON ada4f2462da6](audio/voice/cuts/A11.01.json) |
| A11.04 | Donnie | line | A11.04.take1 | 759 | [WAV 163b47e3f4a7](audio/voice/cuts/A11.04.wav) | [JSON cdbe64b6170f](audio/voice/cuts/A11.04.json) |
| A11.05 | Vince | line | A11.05.take1 | 554 | [WAV 5f9409018846](audio/voice/cuts/A11.05.wav) | [JSON 65b5b3588c0b](audio/voice/cuts/A11.05.json) |
| A11.07 | Sal | line | A11.07.take1 | 502 | [WAV 07b6c7326ef0](audio/voice/cuts/A11.07.wav) | [JSON ab5eb90990a5](audio/voice/cuts/A11.07.json) |
| A11.11 | Donnie | line | A11.11.take1 | 477 | [WAV 58e40ad1cf14](audio/voice/cuts/A11.11.wav) | [JSON a5f92ae52e51](audio/voice/cuts/A11.11.json) |
| A12.02 | Sal | line | A12.02.take1 | 570 | [WAV 069caf210f0b](audio/voice/cuts/A12.02.wav) | [JSON f3da56fa5d07](audio/voice/cuts/A12.02.json) |
| A12.04 | Vince | line | A12.04.take1 | 476 | [WAV 71e17433e86f](audio/voice/cuts/A12.04.wav) | [JSON 43c457465ad8](audio/voice/cuts/A12.04.json) |
| A12.09 | Donnie | line | rest.A12.m02.take1 | 551 | [WAV e45311f919d4](audio/voice/cuts/A12.09.wav) | [JSON 7c9c4abbb7d3](audio/voice/cuts/A12.09.json) |
| A12.10 | Vince | line | rest.A12.m02.take1 | 551 | [WAV faf99ce6abee](audio/voice/cuts/A12.10.wav) | [JSON 180a341fe43c](audio/voice/cuts/A12.10.json) |
| A13.01 | Sal | line | rest.A13.m02.take1 | 418 | [WAV da0748e6910a](audio/voice/cuts/A13.01.wav) | [JSON f149629a969c](audio/voice/cuts/A13.01.json) |
| A13.04 | Vince | line | rest.A13.m02.take1 | 418 | [WAV f59463fb07e5](audio/voice/cuts/A13.04.wav) | [JSON b773b2723ece](audio/voice/cuts/A13.04.json) |
| A13.06 | Vince | line | rest.A13.m02.take1 | 418 | [WAV bbee33cbf006](audio/voice/cuts/A13.06.wav) | [JSON b79349330517](audio/voice/cuts/A13.06.json) |
| A13.08 | Donnie | line | rest.A13.m02.take1 | 418 | [WAV 7ad8fbf9a808](audio/voice/cuts/A13.08.wav) | [JSON 041d0c9f86b0](audio/voice/cuts/A13.08.json) |
| A13.08a | Sal | line | rest.A13.m03.take1 | 473 | [WAV 0a6f58e9e195](audio/voice/cuts/A13.08a.wav) | [JSON 70b922c232fe](audio/voice/cuts/A13.08a.json) |
| A13.08b | Vince | line | rest.A13.m03.take1 | 473 | [Levelled d6d9d67c0271](audio/voice/cuts/levelled/A13.08b.wav) | [JSON f4d64663b594](audio/voice/cuts/A13.08b.json) |
| A2.01 | Sal | line | A2.01.take1 | 249 | [Levelled c1f3a1a9ef16](audio/voice/cuts/levelled/A2.01.wav) | [JSON 761091db8c93](audio/voice/cuts/A2.01.json) |
| A2.03 | Sal | line | A2.03.take1.remake | 594 | [WAV 881c2cd0c77b](audio/voice/cuts/A2.03.wav) | [JSON e8b56309f11f](audio/voice/cuts/A2.03.json) |
| A2.07 | Sal | line | A2.07.take1 | 464 | [WAV 5c2f9a245ec0](audio/voice/cuts/A2.07.wav) | [JSON 978742053336](audio/voice/cuts/A2.07.json) |
| A3.01 | Sal | line | A3.01.take1.remake | 591 | [WAV 6f3c64f6c91e](audio/voice/cuts/A3.01.wav) | [JSON 7705726f9964](audio/voice/cuts/A3.01.json) |
| A3.02 | Sal | line | A3.02.take1 | 399 | [WAV a6ebfb35ad88](audio/voice/cuts/A3.02.wav) | [JSON b72c5cef0824](audio/voice/cuts/A3.02.json) |
| A3.07 | Sal | line | A3.07.take1 | 251 | [WAV 761129a8be23](audio/voice/cuts/A3.07.wav) | [JSON d9ad1d32812e](audio/voice/cuts/A3.07.json) |
| A3.10 | Sal | line | A3.10.take1 | 386 | [WAV df4686b6b99c](audio/voice/cuts/A3.10.wav) | [JSON c833b41e7aef](audio/voice/cuts/A3.10.json) |
| A3.13 | Sal | line | A3.13.take1 | 698 | [WAV 20e0786971a7](audio/voice/cuts/A3.13.wav) | [JSON 8f26abfc2a09](audio/voice/cuts/A3.13.json) |
| A3.16 | Sal | line | A3.16.take1 | 444 | [WAV 5562033f20ec](audio/voice/cuts/A3.16.wav) | [JSON be0fec682e46](audio/voice/cuts/A3.16.json) |
| A3.19 | Sal | line | A3.19.take1 | 757 | [WAV 4b8b2027c5cc](audio/voice/cuts/A3.19.wav) | [JSON 08dc42ad4b78](audio/voice/cuts/A3.19.json) |
| A4.03 | Sal | line | A4.03.take1 | 415 | [WAV dee4f544f002](audio/voice/cuts/A4.03.wav) | [JSON 3eef90cd3a47](audio/voice/cuts/A4.03.json) |
| A4.07 | Vince | line | rest.A4.m03.take1 | 429 | [WAV 746426ecc690](audio/voice/cuts/A4.07.wav) | [JSON 3c9c2720c6ee](audio/voice/cuts/A4.07.json) |
| A4.09 | Sal | line | rest.A4.m03.take1 | 429 | [WAV fb1100cf2973](audio/voice/cuts/A4.09.wav) | [JSON 461e923e9bff](audio/voice/cuts/A4.09.json) |
| A5.01 | Sal | line | A5.01.take1 | 255 | [WAV 889e015789ab](audio/voice/cuts/A5.01.wav) | [JSON 092e8802c344](audio/voice/cuts/A5.01.json) |
| A5.05 | Sal | line | A5.05.take1 | 389 | [WAV 01d2aa02b44a](audio/voice/cuts/A5.05.wav) | [JSON 8964e0a603d8](audio/voice/cuts/A5.05.json) |
| A5.07 | Vince | line | A5.07.take1.remake | 260 | [WAV 81f24fa2a199](audio/voice/cuts/A5.07.wav) | [JSON 1779d56aa84c](audio/voice/cuts/A5.07.json) |
| A5.08 | Vince | line | A5.08.take1 | 417 | [WAV fac9da4b018d](audio/voice/cuts/A5.08.wav) | [JSON ca8167df5550](audio/voice/cuts/A5.08.json) |
| A5.09 | Vince | line | A5.09.take1 | 388 | [WAV 8372726c0a5d](audio/voice/cuts/A5.09.wav) | [JSON 3166db29e770](audio/voice/cuts/A5.09.json) |
| A5.11 | Vince | line | A5.11.take1 | 431 | [WAV 7e8d13e8df5a](audio/voice/cuts/A5.11.wav) | [JSON 35b5758d2370](audio/voice/cuts/A5.11.json) |
| A5.13 | Donnie | line | A5.13.take1 | 403 | [WAV c3034abe5e9e](audio/voice/cuts/A5.13.wav) | [JSON 2dbccc2b0045](audio/voice/cuts/A5.13.json) |
| A5.14 | Donnie | line | A5.14.take1 | 404 | [Levelled c61d38c76342](audio/voice/cuts/levelled/A5.14.wav) | [JSON 02daf5a8e521](audio/voice/cuts/A5.14.json) |
| A5.15 | Donnie | line | A5.15.take1 | 387 | [WAV 1fb33f15d17b](audio/voice/cuts/A5.15.wav) | [JSON 9fdda709d8e7](audio/voice/cuts/A5.15.json) |
| A5.16 | Donnie | line | A5.16.take1 | 256 | [WAV a908aafa2cac](audio/voice/cuts/A5.16.wav) | [JSON fc511040eaa3](audio/voice/cuts/A5.16.json) |
| A5.18 | Donnie | line | A5.18.take1 | 441 | [WAV 7be630e3cdfe](audio/voice/cuts/A5.18.wav) | [JSON aeb948ca906f](audio/voice/cuts/A5.18.json) |
| A5.20 | Sal | line | A5.20.take1 | 261 | [WAV f710f0a29323](audio/voice/cuts/A5.20.wav) | [JSON e3c2d52c62bb](audio/voice/cuts/A5.20.json) |
| A5.21 | Sal | line | A5.21.take1 | 435 | [WAV 6388b2cb56cb](audio/voice/cuts/A5.21.wav) | [JSON d02f88bc1a59](audio/voice/cuts/A5.21.json) |
| A5.22 | Sal | line | A5.22.take1 | 396 | [WAV a6fa09d4d1b6](audio/voice/cuts/A5.22.wav) | [JSON a89c4b5c49a9](audio/voice/cuts/A5.22.json) |
| A5.24 | Sal | line | A5.24.take1.remake | 595 | [WAV c55aa107383f](audio/voice/cuts/A5.24.wav) | [JSON b0a7842bcc76](audio/voice/cuts/A5.24.json) |
| A5.26 | Sal | line | A5.26.take1 | 428 | [WAV 6e60ddadd5d7](audio/voice/cuts/A5.26.wav) | [JSON dae8793fc172](audio/voice/cuts/A5.26.json) |
| A5.27 | Sal | line | A5.27.take1 | 258 | [WAV 1319b394b18f](audio/voice/cuts/A5.27.wav) | [JSON 6c44324fc20e](audio/voice/cuts/A5.27.json) |
| A5.28 | Sal | line | A5.28.take1 | 397 | [WAV b64667881fe3](audio/voice/cuts/A5.28.wav) | [JSON 11ea91a1f210](audio/voice/cuts/A5.28.json) |
| A5.31 | Sal | line | A5.31.take1 | 456 | [WAV fd833800750a](audio/voice/cuts/A5.31.wav) | [JSON 1bf2cb2ad619](audio/voice/cuts/A5.31.json) |
| A5.32 | Sal | line | A5.32.take1 | 496 | [WAV 0c2c46645101](audio/voice/cuts/A5.32.wav) | [JSON 20f0df7cfca2](audio/voice/cuts/A5.32.json) |
| A5.33 | Sal | line | A5.33.take1.remake | 274 | [WAV f2363084e532](audio/voice/cuts/A5.33.wav) | [JSON 3cf81b5e0128](audio/voice/cuts/A5.33.json) |
| A6.01 | Sal | line | A6.01.take1 | 420 | [WAV 2649673281f7](audio/voice/cuts/A6.01.wav) | [JSON 0c8623edbba5](audio/voice/cuts/A6.01.json) |
| A6.04 | Sal | line | A6.04.take1 | 460 | [WAV c445be4450a9](audio/voice/cuts/A6.04.wav) | [JSON 0f0e9d8cc541](audio/voice/cuts/A6.04.json) |
| A6.05 | Vince | line | A6.05.take1 | 437 | [WAV 4cef6f2134b3](audio/voice/cuts/A6.05.wav) | [JSON dd7593a7d316](audio/voice/cuts/A6.05.json) |
| A6.07 | Vince | line | A6.07.take1 | 447 | [WAV b46581dc7f84](audio/voice/cuts/A6.07.wav) | [JSON 0b623cfc92ea](audio/voice/cuts/A6.07.json) |
| A6.08 | Donnie | line | A6.08.take1 | 385 | [WAV 70b1a956f652](audio/voice/cuts/A6.08.wav) | [JSON 36d6238dcec7](audio/voice/cuts/A6.08.json) |
| A6.11 | Donnie | line | A6.11.take1 | 263 | [WAV f8ede93ae63e](audio/voice/cuts/A6.11.wav) | [JSON 51dab4b289a7](audio/voice/cuts/A6.11.json) |
| A6.12 | Sal | line | A6.12.take1 | 414 | [WAV d0817533e841](audio/voice/cuts/A6.12.wav) | [JSON bb0b764e67f2](audio/voice/cuts/A6.12.json) |
| A6.15 | Sal | line | A6.15.take1 | 566 | [WAV 835bb909dafd](audio/voice/cuts/A6.15.wav) | [JSON 5e8cd0f8883d](audio/voice/cuts/A6.15.json) |
| A6.16 | Sal | line | A6.16.take1 | 702 | [WAV a667c292f4a6](audio/voice/cuts/A6.16.wav) | [JSON 4fa2e276c808](audio/voice/cuts/A6.16.json) |
| A6.18 | Vince | line | A6.18.take1.remake | 512 | [WAV 715093e21d65](audio/voice/cuts/A6.18.wav) | [JSON 3cdd99909826](audio/voice/cuts/A6.18.json) |
| A6.22 | Vince | line | A6.22.take1 | 264 | [WAV b925aecbc658](audio/voice/cuts/A6.22.wav) | [JSON 399faabbcc28](audio/voice/cuts/A6.22.json) |
| A6.23 | Donnie | line | A6.23.take1 | 382 | [WAV 5465fb7ed2c5](audio/voice/cuts/A6.23.wav) | [JSON cc25d58f831b](audio/voice/cuts/A6.23.json) |
| A6.27 | Donnie | line | A6.27.take1 | 250 | [WAV 3ea66bb4c84b](audio/voice/cuts/A6.27.wav) | [JSON f2a9f4386b54](audio/voice/cuts/A6.27.json) |
| A6.29 | Sal | line | A6.29.take1 | 383 | [WAV 20c6168019ac](audio/voice/cuts/A6.29.wav) | [JSON 490befb02575](audio/voice/cuts/A6.29.json) |
| A6.33 | Sal | line | A6.33.take1 | 482 | [WAV 116438d237b6](audio/voice/cuts/A6.33.wav) | [JSON e2921a1a414c](audio/voice/cuts/A6.33.json) |
| A6.34 | Vince | line | A6.34.take1 | 218 | [WAV 78b1886391e8](audio/voice/cuts/A6.34.wav) | [JSON 95a4e1d2d860](audio/voice/cuts/A6.34.json) |
| A6.38 | Vince | line | A6.38.take1 | 252 | [WAV ac67c640827a](audio/voice/cuts/A6.38.wav) | [JSON d0dda0a0fb0f](audio/voice/cuts/A6.38.json) |
| A6.39 | Donnie | line | A6.39.take1 | 384 | [WAV c4a98509f398](audio/voice/cuts/A6.39.wav) | [JSON 68611285938d](audio/voice/cuts/A6.39.json) |
| A6.43 | Donnie | line | A6.43.take1 | 254 | [WAV b40b15d66fb8](audio/voice/cuts/A6.43.wav) | [JSON 061af42b40bb](audio/voice/cuts/A6.43.json) |
| A6.45 | Sal | line | A6.45.take1 | 398 | [WAV 6af2c5db5fa8](audio/voice/cuts/A6.45.wav) | [JSON dc2d0e0404e9](audio/voice/cuts/A6.45.json) |
| A6.48 | Sal | line | A6.48.take1 | 253 | [WAV 719a4339784d](audio/voice/cuts/A6.48.wav) | [JSON b8bcf1cc5206](audio/voice/cuts/A6.48.json) |
| A6.50 | Vince | line | A6.50.take1 | 423 | [WAV e96847e87852](audio/voice/cuts/A6.50.wav) | [JSON 011bbcac30b7](audio/voice/cuts/A6.50.json) |
| A6.53 | Vince | line | A6.53.take1.remake | 597 | [WAV 28eb2bc97d4e](audio/voice/cuts/A6.53.wav) | [JSON 2625fdbf5b0e](audio/voice/cuts/A6.53.json) |
| A6.54 | Donnie | line | A6.54.take1 | 413 | [WAV e2fe56bdcce0](audio/voice/cuts/A6.54.wav) | [JSON 150b1a4f1824](audio/voice/cuts/A6.54.json) |
| A6.56 | Donnie | line | A6.56.take1 | 585 | [WAV d658e2db9eb7](audio/voice/cuts/A6.56.wav) | [JSON 8947f3afcb37](audio/voice/cuts/A6.56.json) |
| A6.58 | Sal | line | A6.58.take1 | 433 | [WAV 97b7febccebf](audio/voice/cuts/A6.58.wav) | [JSON a4028a8a2330](audio/voice/cuts/A6.58.json) |
| A6.60 | Vince | line | A6.60.take1.remake | 598 | [WAV 235ddfe06931](audio/voice/cuts/A6.60.wav) | [JSON ab7c5837925e](audio/voice/cuts/A6.60.json) |
| A6.63 | Donnie | line | A6.63.take1 | 527 | [WAV 831016956939](audio/voice/cuts/A6.63.wav) | [JSON 8dd064382341](audio/voice/cuts/A6.63.json) |
| A6.64 | Sal | line | A6.64.take1 | 391 | [WAV 712ba31216e5](audio/voice/cuts/A6.64.wav) | [JSON 8c166387ca4f](audio/voice/cuts/A6.64.json) |
| A6.66 | Sal | line | A6.66.take1 | 265 | [WAV e24a3537071e](audio/voice/cuts/A6.66.wav) | [JSON fc40ae22e551](audio/voice/cuts/A6.66.json) |
| A6.70 | Vince | line | A6.70.take1 | 405 | [WAV d8a6a6f8a40e](audio/voice/cuts/A6.70.wav) | [JSON 743f2f44ee60](audio/voice/cuts/A6.70.json) |
| A6.73 | Vince | line | A6.73.take1 | 410 | [WAV 80c33e16662c](audio/voice/cuts/A6.73.wav) | [JSON efb58fdc6cfd](audio/voice/cuts/A6.73.json) |
| A6.76 | Donnie | line | A6.76.take1 | 426 | [WAV b8befb4fac7e](audio/voice/cuts/A6.76.wav) | [JSON 5df9c7ca0e16](audio/voice/cuts/A6.76.json) |
| A6.79 | Donnie | line | A6.79.take1 | 266 | [WAV 2c2fc802f1c0](audio/voice/cuts/A6.79.wav) | [JSON e5bfb43e3a56](audio/voice/cuts/A6.79.json) |
| A6.82 | Donnie | line | A6.82.take1 | 471 | [WAV b7ece1e81f14](audio/voice/cuts/A6.82.wav) | [JSON 9f80ace1e9db](audio/voice/cuts/A6.82.json) |
| A7.01 | Sal | line | A7.01.take1 | 267 | [WAV a75bf50ff31d](audio/voice/cuts/A7.01.wav) | [JSON 35fbad01da0d](audio/voice/cuts/A7.01.json) |
| A7.05 | Sal | line | A7.05.take1 | 393 | [WAV fa0789e642ed](audio/voice/cuts/A7.05.wav) | [JSON ed02beee560b](audio/voice/cuts/A7.05.json) |
| A7.06 | Sal | line | A7.06.take1 | 411 | [WAV 87694c67fc70](audio/voice/cuts/A7.06.wav) | [JSON 481e351f047b](audio/voice/cuts/A7.06.json) |
| A7.07 | Sal | line | A7.07.take1 | 463 | [WAV 542bfa75e3a8](audio/voice/cuts/A7.07.wav) | [JSON 587b67207e1b](audio/voice/cuts/A7.07.json) |
| A7.08 | Sal | line | A7.08.take1 | 424 | [WAV b261312d4d40](audio/voice/cuts/A7.08.wav) | [JSON f3300fcb7bb5](audio/voice/cuts/A7.08.json) |
| A7.09 | Sal | line | A7.09.take1 | 269 | [WAV d2a9f8b85402](audio/voice/cuts/A7.09.wav) | [JSON 78f920361ecc](audio/voice/cuts/A7.09.json) |
| A7.10 | Sal | line | A7.10.take1 | 430 | [WAV 99622bbd105b](audio/voice/cuts/A7.10.wav) | [JSON efb6404d98de](audio/voice/cuts/A7.10.json) |
| A7.11 | Sal | line | A7.11.take1 | 440 | [WAV 77c7edc99ea0](audio/voice/cuts/A7.11.wav) | [JSON aaeb5ba42ce7](audio/voice/cuts/A7.11.json) |
| A7.12 | Sal | line | A7.12.take1 | 419 | [WAV dfbcd9cee6a6](audio/voice/cuts/A7.12.wav) | [JSON c2a0c45cface](audio/voice/cuts/A7.12.json) |
| A7.13 | Sal | line | A7.13.take1 | 475 | [Levelled 574bb20c6f13](audio/voice/cuts/levelled/A7.13.wav) | [JSON 5a4f99be8a81](audio/voice/cuts/A7.13.json) |
| A7.14 | Sal | line | A7.14.take1 | 576 | [Levelled 4064a9ac7f93](audio/voice/cuts/levelled/A7.14.wav) | [JSON 8c5010319f32](audio/voice/cuts/A7.14.json) |
| A7.19 | Sal | line | A7.19.take1 | 455 | [WAV 917c5db0f32a](audio/voice/cuts/A7.19.wav) | [JSON d0489ba4420b](audio/voice/cuts/A7.19.json) |
| A7.21 | Sal | line | A7.21.take1 | 658 | [WAV aa504c130573](audio/voice/cuts/A7.21.wav) | [JSON b8e351e3e954](audio/voice/cuts/A7.21.json) |
| A8.01 | Sal | line | A8.01.take1 | 448 | [WAV 0cb57d2b4584](audio/voice/cuts/A8.01.wav) | [JSON 1eca19a727b1](audio/voice/cuts/A8.01.json) |
| A8.03 | Sal | line | A8.03.take1 | 409 | [WAV f50e7200bcb5](audio/voice/cuts/A8.03.wav) | [JSON 3b404718adfa](audio/voice/cuts/A8.03.json) |
| A8.05 | Sal | line | A8.05.take1 | 432 | [WAV 06ff48c3b32b](audio/voice/cuts/A8.05.wav) | [JSON 13d63cfdfd75](audio/voice/cuts/A8.05.json) |
| A8.07 | Sal | line | A8.07.take1 | 466 | [Levelled fb8a12b4ea72](audio/voice/cuts/levelled/A8.07.wav) | [JSON 75ffd35066d4](audio/voice/cuts/A8.07.json) |
| A8.09 | Sal | line | A8.09.take1 | 567 | [WAV 13d01123dcee](audio/voice/cuts/A8.09.wav) | [JSON 530b0db1e6e3](audio/voice/cuts/A8.09.json) |
| A8.10 | Sal | line | A8.10.take1 | 573 | [Levelled 64b3df55d802](audio/voice/cuts/levelled/A8.10.wav) | [JSON d6dbef64dfd2](audio/voice/cuts/A8.10.json) |
| A8.11 | Sal | line | A8.11.take1 | 559 | [WAV 89fb2a6eb803](audio/voice/cuts/A8.11.wav) | [JSON 1ab7121dfb0e](audio/voice/cuts/A8.11.json) |
| A8.12 | Sal | line | A8.12.take1 | 685 | [WAV 972998583711](audio/voice/cuts/A8.12.wav) | [JSON 6a61aff6f85f](audio/voice/cuts/A8.12.json) |
| A8.13 | Sal | line | A8.13.take1 | 701 | [WAV d634adc877fd](audio/voice/cuts/A8.13.wav) | [JSON 53800d0832dd](audio/voice/cuts/A8.13.json) |
| A9.01 | Sal | line | A9.01.take1 | 506 | [WAV 6e5ea0af6bf9](audio/voice/cuts/A9.01.wav) | [JSON 50bbc7300d96](audio/voice/cuts/A9.01.json) |
| A9.03 | Vince | line | A9.03.take1 | 434 | [WAV 0f750cfb90b5](audio/voice/cuts/A9.03.wav) | [JSON 99693ffd3e22](audio/voice/cuts/A9.03.json) |
| A9.05 | Donnie | line | A9.05.take1 | 508 | [WAV 091203322290](audio/voice/cuts/A9.05.wav) | [JSON 1d5d3f0efcbb](audio/voice/cuts/A9.05.json) |
| A9.07 | Sal | line | A9.07.take1.remake | 602 | [WAV bf8d660be57f](audio/voice/cuts/A9.07.wav) | [JSON e7611a2084a3](audio/voice/cuts/A9.07.json) |
| A9.09 | Vince | line | A9.09.take1 | 401 | [WAV 81e475ad1ecd](audio/voice/cuts/A9.09.wav) | [JSON 73931abf2679](audio/voice/cuts/A9.09.json) |
| A9.11 | Donnie | line | A9.11.take1 | 395 | [WAV 335577ebabb3](audio/voice/cuts/A9.11.wav) | [JSON bec49c1ee430](audio/voice/cuts/A9.11.json) |
| A9.13 | Sal | line | A9.13.take1 | 425 | [WAV cbfe7d0a09d9](audio/voice/cuts/A9.13.wav) | [JSON 8f1bb8423a6d](audio/voice/cuts/A9.13.json) |
| A9.16 | Vince | line | A9.16.take1 | 268 | [WAV 8bf7c74ff7f3](audio/voice/cuts/A9.16.wav) | [JSON 26a5c3e55246](audio/voice/cuts/A9.16.json) |
| A9.17 | Donnie | line | A9.17.take1 | 421 | [WAV 5f728885ad73](audio/voice/cuts/A9.17.wav) | [JSON 23567bd575b2](audio/voice/cuts/A9.17.json) |
| A9.20 | Sal | line | A9.20.take1 | 443 | [Levelled f658cbfb2be1](audio/voice/cuts/levelled/A9.20.wav) | [JSON b6ef0e213b1c](audio/voice/cuts/A9.20.json) |
| A9.22 | Vince | line | A9.22.take1 | 436 | [WAV 33b15df8ab0f](audio/voice/cuts/A9.22.wav) | [JSON ac218bc9b07e](audio/voice/cuts/A9.22.json) |
| A9.24 | Donnie | line | A9.24.take1 | 470 | [Levelled d0bc40e9b712](audio/voice/cuts/levelled/A9.24.wav) | [JSON b91c2bba6ef8](audio/voice/cuts/A9.24.json) |
| A9.25 | Sal | line | A9.25.take1 | 643 | [WAV dc9a12228a92](audio/voice/cuts/A9.25.wav) | [JSON d9f18bc53401](audio/voice/cuts/A9.25.json) |
| A9.26 | Vince | line | A9.26.take1 | 526 | [WAV ef280c7aca2e](audio/voice/cuts/A9.26.wav) | [JSON 97aae0a5782d](audio/voice/cuts/A9.26.json) |
| A9.27 | Donnie | line | A9.27.take1 | 574 | [Levelled 8358c3b55db6](audio/voice/cuts/levelled/A9.27.wav) | [JSON 11032beaaed3](audio/voice/cuts/A9.27.json) |
| A9.28 | Sal | line | A9.28.take1 | 548 | [WAV 07194ac62075](audio/voice/cuts/A9.28.wav) | [JSON ed181eda1f0f](audio/voice/cuts/A9.28.json) |
| A9.29 | Vince | line | A9.29.take1.remake | 599 | [WAV 6557e45e03f0](audio/voice/cuts/A9.29.wav) | [JSON da82a6e483f9](audio/voice/cuts/A9.29.json) |
| A9.30 | Donnie | line | A9.30.take1 | 505 | [Levelled 70378e050e55](audio/voice/cuts/levelled/A9.30.wav) | [JSON 0bcb78e7761e](audio/voice/cuts/A9.30.json) |
| A9.31 | Sal | line | A9.31.take1 | 571 | [WAV 1e528642cf6f](audio/voice/cuts/A9.31.wav) | [JSON d4908ea35928](audio/voice/cuts/A9.31.json) |
| A9.32 | Vince | line | A9.32.take1 | 507 | [WAV 109aafe2af7e](audio/voice/cuts/A9.32.wav) | [JSON f4f370ec099b](audio/voice/cuts/A9.32.json) |
| A9.33 | Donnie | line | A9.33.take1 | 588 | [WAV 47b09fd0ee99](audio/voice/cuts/A9.33.wav) | [JSON 6678bfd66ed4](audio/voice/cuts/A9.33.json) |
| A9.34 | Sal | line | A9.34.take1 | 586 | [WAV 1018b83a52fa](audio/voice/cuts/A9.34.wav) | [JSON f0da4bd73280](audio/voice/cuts/A9.34.json) |
| A9.35 | Vince | line | A9.35.take1 | 549 | [WAV 608a3be0dc35](audio/voice/cuts/A9.35.wav) | [JSON afdc97c697f8](audio/voice/cuts/A9.35.json) |
| A9.36 | Donnie | line | A9.36.take1 | 635 | [WAV 91e869249bc4](audio/voice/cuts/A9.36.wav) | [JSON 08f78e0204b7](audio/voice/cuts/A9.36.json) |
| B1.01 | Sal | line | B1.01.take1 | 402 | [WAV e5f1d583aade](audio/voice/cuts/B1.01.wav) | [JSON 505efa3834d7](audio/voice/cuts/B1.01.json) |
| B1.03 | Sal | line | B1.03.take1 | 465 | [WAV 573ba01d1c60](audio/voice/cuts/B1.03.wav) | [JSON 8b69523d0787](audio/voice/cuts/B1.03.json) |
| B1.04 | Sal | line | B1.04.take1.remake | 593 | [WAV 2c83aaab3fbf](audio/voice/cuts/B1.04.wav) | [JSON 158f0bfd026b](audio/voice/cuts/B1.04.json) |
| B1.06 | Sal | line | B1.06.take1 | 480 | [WAV b07a292030b1](audio/voice/cuts/B1.06.wav) | [JSON 69e9fee96d5c](audio/voice/cuts/B1.06.json) |
| B1.07 | Sal | line | B1.07.take1 | 390 | [WAV 528e1eed8d17](audio/voice/cuts/B1.07.wav) | [JSON 038185fe20dd](audio/voice/cuts/B1.07.json) |
| B1.09 | Sal | line | B1.09.take1 | 394 | [WAV de7e4ce90059](audio/voice/cuts/B1.09.wav) | [JSON ebb7bf3d61b4](audio/voice/cuts/B1.09.json) |
| B1.10 | Sal | line | B1.10.take1 | 427 | [WAV a65dff69b60f](audio/voice/cuts/B1.10.wav) | [JSON c91986b74ee7](audio/voice/cuts/B1.10.json) |
| B1.11 | Sal | line | B1.11.take1 | 422 | [WAV b862d4763470](audio/voice/cuts/B1.11.wav) | [JSON 9a4a6137d44a](audio/voice/cuts/B1.11.json) |
| B1.13 | Sal | line | B1.13.take1 | 408 | [WAV cf5dfa2b9322](audio/voice/cuts/B1.13.wav) | [JSON 7551229d23e8](audio/voice/cuts/B1.13.json) |
| B1.15 | Sal | line | B1.15.take1 | 484 | [WAV ccc320b88e1a](audio/voice/cuts/B1.15.wav) | [JSON 120f65320a33](audio/voice/cuts/B1.15.json) |
| B10.01 | Sal | line | B10.01.take1 | 450 | [WAV bc2ce97e3332](audio/voice/cuts/B10.01.wav) | [JSON 32b1479009b1](audio/voice/cuts/B10.01.json) |
| B11.02 | Vince | line | B11.02.take1 | 640 | [WAV 86969f7c5a89](audio/voice/cuts/B11.02.wav) | [JSON 49f3ca236066](audio/voice/cuts/B11.02.json) |
| B11.05 | Sal | line | B11.05.take1 | 569 | [WAV f6368e3d7529](audio/voice/cuts/B11.05.wav) | [JSON 38cb962c8d3b](audio/voice/cuts/B11.05.json) |
| B12.04 | Sal | line | rest.B12.m01.take1 | 518 | [WAV 1ecd8f7c4298](audio/voice/cuts/B12.04.wav) | [JSON 485eee159e1b](audio/voice/cuts/B12.04.json) |
| B12.05 | Sal | line | rest.B12.m01.take1 | 518 | [WAV feb3996bb7b5](audio/voice/cuts/B12.05.wav) | [JSON 1ed36911d310](audio/voice/cuts/B12.05.json) |
| B12.06 | Donnie | line | rest.B12.m01.take1 | 518 | [WAV be237a9bf6ff](audio/voice/cuts/B12.06.wav) | [JSON fb8f86322fba](audio/voice/cuts/B12.06.json) |
| B12.07 | Vince | line | rest.B12.m01.take1 | 518 | [Levelled 44490bc51095](audio/voice/cuts/levelled/B12.07.wav) | [JSON 1e8034f2140d](audio/voice/cuts/B12.07.json) |
| B12.08 | Donnie | line | rest.B12.m01.take1 | 518 | [WAV 87c703565ff4](audio/voice/cuts/B12.08.wav) | [JSON 1109ea0cd64c](audio/voice/cuts/B12.08.json) |
| B12.09 | Sal | line | rest.B12.m02.take1 | 537 | [WAV 6ab89e39f246](audio/voice/cuts/B12.09.wav) | [JSON 8b9626f7d765](audio/voice/cuts/B12.09.json) |
| B12.10 | Vince | line | rest.B12.m02.take1 | 537 | [WAV c0d9e55d7afd](audio/voice/cuts/B12.10.wav) | [JSON aeb4b395e2a2](audio/voice/cuts/B12.10.json) |
| B12.12 | Sal | line | rest.B12.m03.take1 | 733 | [WAV f29b17b76522](audio/voice/cuts/B12.12.wav) | [JSON 184d52a9a8f9](audio/voice/cuts/B12.12.json) |
| B12.13 | Donnie | line | rest.B12.m03.take1 | 733 | [Levelled 4c5d6b783836](audio/voice/cuts/levelled/B12.13.wav) | [JSON 77cc5d0af606](audio/voice/cuts/B12.13.json) |
| B12.14 | Vince | line | rest.B12.m03.take1 | 733 | [WAV 7c1dc075cb6e](audio/voice/cuts/B12.14.wav) | [JSON e1ce50adda19](audio/voice/cuts/B12.14.json) |
| B12.15 | Sal | line | rest.B12.m04.take1 | 660 | [WAV d61d6232b8fd](audio/voice/cuts/B12.15.wav) | [JSON 935507c809ed](audio/voice/cuts/B12.15.json) |
| B12.16 | Donnie | line | rest.B12.m04.take1 | 660 | [WAV 71e2b805a56d](audio/voice/cuts/B12.16.wav) | [JSON 5780af1582ef](audio/voice/cuts/B12.16.json) |
| B12.17 | Vince | line | rest.B12.m04.take1 | 660 | [WAV ed2043ca24ee](audio/voice/cuts/B12.17.wav) | [JSON 6be9a461df04](audio/voice/cuts/B12.17.json) |
| B12.19 | Sal | line | B12.19.take1 | 674 | [WAV c3e6eb4a6b12](audio/voice/cuts/B12.19.wav) | [JSON 24a3d858be1a](audio/voice/cuts/B12.19.json) |
| B12.22 | Sal | line | B12.22.take1 | 679 | [WAV 9034e6eb39f0](audio/voice/cuts/B12.22.wav) | [JSON acb0d052145f](audio/voice/cuts/B12.22.json) |
| B13.01 | Sal | line | rest.B13.m01.take1 | 763 | [WAV 923a4f399493](audio/voice/cuts/B13.01.wav) | [JSON 52bf593ae011](audio/voice/cuts/B13.01.json) |
| B13.02 | Donnie | line | rest.B13.m01.take1 | 763 | [WAV 6b64ca2e0ad6](audio/voice/cuts/B13.02.wav) | [JSON 64a0aa9a50d4](audio/voice/cuts/B13.02.json) |
| B13.05 | Sal | line | rest.B13.m02.take1 | 552 | [WAV bcb3b61ee814](audio/voice/cuts/B13.05.wav) | [JSON b5f10b19b57d](audio/voice/cuts/B13.05.json) |
| B13.06 | Donnie | line | rest.B13.m02.take1 | 552 | [WAV 99199ddb5d6d](audio/voice/cuts/B13.06.wav) | [JSON 9ccfa12f795e](audio/voice/cuts/B13.06.json) |
| B2.01 | Sal | line | rest.B2.m01.take1 | 467 | [WAV 229f17d8e5be](audio/voice/cuts/B2.01.wav) | [JSON 4f18363b4bbc](audio/voice/cuts/B2.01.json) |
| B2.02 | Donnie | line | rest.B2.m01.take1 | 467 | [WAV e4195fa2e7c9](audio/voice/cuts/B2.02.wav) | [JSON 1e1b266f6793](audio/voice/cuts/B2.02.json) |
| B2.03 | Vince | line | rest.B2.m01.take1 | 467 | [Levelled 336a3e022dd7](audio/voice/cuts/levelled/B2.03.wav) | [JSON 428699437a39](audio/voice/cuts/B2.03.json) |
| B2.04 | Donnie | line | B2.04.take1 | 532 | [WAV 525bd1e25a48](audio/voice/cuts/B2.04.wav) | [JSON 905e2a0ac73e](audio/voice/cuts/B2.04.json) |
| B2.12 | Sal | line | rest.B2.m03.take1 | 520 | [WAV b10000c2143c](audio/voice/cuts/B2.12.wav) | [JSON 818c76fc4ee4](audio/voice/cuts/B2.12.json) |
| B2.13 | Donnie | line | rest.B2.m03.take1 | 520 | [WAV 1770b5b4ab3a](audio/voice/cuts/B2.13.wav) | [JSON 7478d6a23922](audio/voice/cuts/B2.13.json) |
| B2.14 | Vince | line | rest.B2.m03.take1 | 520 | [WAV 49ccb4bff0aa](audio/voice/cuts/B2.14.wav) | [JSON d6d417297db8](audio/voice/cuts/B2.14.json) |
| B2.15 | Sal | line | B2.15.take1 | 684 | [Levelled fb2b1253682e](audio/voice/cuts/levelled/B2.15.wav) | [JSON f90937ad249d](audio/voice/cuts/B2.15.json) |
| B2.r01 | Sal | cue | B2.r01.take1.remake | 649 | [WAV f8b0be9c5a71](audio/voice/cuts/B2.r01.wav) | [JSON e2883ef0f6bc](audio/voice/cuts/B2.r01.json) |
| B3.01 | Donnie | line | B3.01.take1 | 519 | [WAV b097c89aa82e](audio/voice/cuts/B3.01.wav) | [JSON 7666ec3f9228](audio/voice/cuts/B3.01.json) |
| B3.05 | Sal | line | rest.B3.m02.take1 | 487 | [WAV 422808c5faa9](audio/voice/cuts/B3.05.wav) | [JSON e2e36118baac](audio/voice/cuts/B3.05.json) |
| B3.07 | Vince | line | rest.B3.m02.take1 | 487 | [WAV b025e9ff211d](audio/voice/cuts/B3.07.wav) | [JSON b278e9913b50](audio/voice/cuts/B3.07.json) |
| B3.09 | Donnie | line | B3.09.take1 | 457 | [WAV 6719bdd37d96](audio/voice/cuts/B3.09.wav) | [JSON 99ead099a56c](audio/voice/cuts/B3.09.json) |
| B4.01 | Sal | line | B4.01.take1 | 760 | [WAV dc26c035031b](audio/voice/cuts/B4.01.wav) | [JSON dc1a4a192ef3](audio/voice/cuts/B4.01.json) |
| B4.04 | Sal | line | B4.04.take1 | 764 | [WAV 07b3f55bd603](audio/voice/cuts/B4.04.wav) | [JSON 910637ad3a36](audio/voice/cuts/B4.04.json) |
| B4.07 | Sal | line | B4.07.take1 | 695 | [WAV 151c087f8eb2](audio/voice/cuts/B4.07.wav) | [JSON 4604a6ed1708](audio/voice/cuts/B4.07.json) |
| B5.01 | Sal | line | B5.01.take1 | 729 | [WAV 6679fa951515](audio/voice/cuts/B5.01.wav) | [JSON 1728159795ea](audio/voice/cuts/B5.01.json) |
| B5.02 | Sal | line | B5.02.take1 | 704 | [WAV dbf333fd2954](audio/voice/cuts/B5.02.wav) | [JSON e0686f6728d8](audio/voice/cuts/B5.02.json) |
| B5.04 | Vince | line | B5.04.take1 | 462 | [WAV acbbfe9d466f](audio/voice/cuts/B5.04.wav) | [JSON 032537ff0665](audio/voice/cuts/B5.04.json) |
| B5.07 | Donnie | line | B5.07.take1 | 524 | [Levelled e3b1515fde9b](audio/voice/cuts/levelled/B5.07.wav) | [JSON 0f4bb0e9426d](audio/voice/cuts/B5.07.json) |
| B5.09 | Sal | line | B5.09.take1 | 645 | [WAV 238b39057b88](audio/voice/cuts/B5.09.wav) | [JSON af42f5c24dea](audio/voice/cuts/B5.09.json) |
| B6.01 | Sal | line | B6.01.take1 | 445 | [Levelled fc18982564dc](audio/voice/cuts/levelled/B6.01.wav) | [JSON 45a44fa0b84d](audio/voice/cuts/B6.01.json) |
| B6.04 | Sal | line | B6.04.take1 | 474 | [WAV 3c06cce083dd](audio/voice/cuts/B6.04.wav) | [JSON 2a6d684a91ce](audio/voice/cuts/B6.04.json) |
| B6.06 | Vince | line | B6.06.take1 | 509 | [WAV 546e4c11ac36](audio/voice/cuts/B6.06.wav) | [JSON 6b8855c8d099](audio/voice/cuts/B6.06.json) |
| B6.08 | Sal | line | rest.B6.m03.take1 | 553 | [WAV ad1f336eb4f6](audio/voice/cuts/B6.08.wav) | [JSON 8e4c9ca98650](audio/voice/cuts/B6.08.json) |
| B6.r01 | Donnie | cue | rest.B6.m03.take1 | 553 | [WAV 05ebd336764b](audio/voice/cuts/B6.r01.wav) | [JSON 682549900939](audio/voice/cuts/B6.r01.json) |
| B7.01 | Vince | line | B7.01.take1 | 503 | [WAV 6cdd82ccb6cd](audio/voice/cuts/B7.01.wav) | [JSON bac598e8db9f](audio/voice/cuts/B7.01.json) |
| B7.02 | Vince | line | B7.02.take1 | 761 | [WAV 01debfbbcfe2](audio/voice/cuts/B7.02.wav) | [JSON 77df37976931](audio/voice/cuts/B7.02.json) |
| B7.03 | Vince | line | B7.03.take1 | 659 | [WAV 96b8815d853a](audio/voice/cuts/B7.03.wav) | [JSON a1008f3bf0ba](audio/voice/cuts/B7.03.json) |
| B7.07 | Donnie | line | B7.07.take1 | 755 | [Levelled 0c686650b3ac](audio/voice/cuts/levelled/B7.07.wav) | [JSON 2fd5a916b0fc](audio/voice/cuts/B7.07.json) |
| B7.11 | Sal | line | B7.11.take1 | 667 | [WAV 776990d705f6](audio/voice/cuts/B7.11.wav) | [JSON a7cc835349ca](audio/voice/cuts/B7.11.json) |
| B7.16 | Vince | line | B7.16.take1 | 707 | [WAV d28522a48897](audio/voice/cuts/B7.16.wav) | [JSON c4c3702d7eb6](audio/voice/cuts/B7.16.json) |
| B7.17 | Vince | line | B7.17.take1 | 606 | [Levelled 00fa68ce5b0c](audio/voice/cuts/levelled/B7.17.wav) | [JSON 66532864cecb](audio/voice/cuts/B7.17.json) |
| B8.01 | Vince | line | B8.01.take1 | 542 | [WAV 7745610ff27a](audio/voice/cuts/B8.01.wav) | [JSON cfe71a283767](audio/voice/cuts/B8.01.json) |
| B8.03 | Vince | line | B8.03.take1 | 680 | [WAV 1fb375112497](audio/voice/cuts/B8.03.wav) | [JSON 2667015b264c](audio/voice/cuts/B8.03.json) |
| B8.06 | Donnie | line | B8.06.take1 | 564 | [WAV c2214b33dca2](audio/voice/cuts/B8.06.wav) | [JSON bd83170ee68e](audio/voice/cuts/B8.06.json) |
| B8.10 | Sal | line | B8.10.take1 | 634 | [WAV 0877ec92fb3a](audio/voice/cuts/B8.10.wav) | [JSON 2147712f27b6](audio/voice/cuts/B8.10.json) |
| B8.11 | Sal | line | B8.11.take1 | 681 | [Levelled 96c4f9ec5c8d](audio/voice/cuts/levelled/B8.11.wav) | [JSON 91d9678bad10](audio/voice/cuts/B8.11.json) |
| B9.01 | Sal | line | B9.01.take1 | 631 | [WAV 461761d66248](audio/voice/cuts/B9.01.wav) | [JSON 7d230a8cc7c0](audio/voice/cuts/B9.01.json) |
| B9.04 | Sal | line | B9.04.take1 | 688 | [WAV 8f776ab07c0f](audio/voice/cuts/B9.04.wav) | [JSON e8673f738efd](audio/voice/cuts/B9.04.json) |
| B9.05 | Vince | line | B9.05.take1 | 687 | [WAV 791f8a9dc3d4](audio/voice/cuts/B9.05.wav) | [JSON 4a46788b2020](audio/voice/cuts/B9.05.json) |
| B9.06 | Sal | line | B9.06.take1 | 712 | [WAV d83e29cc2fa5](audio/voice/cuts/B9.06.wav) | [JSON 53675286dd0e](audio/voice/cuts/B9.06.json) |
| B9.07 | Vince | line | B9.07.take1 | 693 | [WAV 01acde266faa](audio/voice/cuts/B9.07.wav) | [JSON c86b86ab4e9c](audio/voice/cuts/B9.07.json) |
| B9.09 | Sal | line | B9.09.take1 | 787 | [WAV b55a03f8155d](audio/voice/cuts/B9.09.wav) | [JSON 5bf67aecd971](audio/voice/cuts/B9.09.json) |
| B9.11 | Donnie | line | B9.11.take1 | 747 | [WAV 27d41021e335](audio/voice/cuts/B9.11.wav) | [JSON 82271be742e6](audio/voice/cuts/B9.11.json) |
| C1.01 | Sal | line | C1.01.take1 | 637 | [WAV bace3bf753bc](audio/voice/cuts/C1.01.wav) | [JSON 8247203bd417](audio/voice/cuts/C1.01.json) |
| C1.03 | Vince | line | C1.03.take1 | 802 | [WAV b11c2eb481a5](audio/voice/cuts/C1.03.wav) | [JSON 51d29bf670e7](audio/voice/cuts/C1.03.json) |
| C1.07 | Sal | line | C1.07.take1 | 647 | [WAV e966b9a4f2db](audio/voice/cuts/C1.07.wav) | [JSON 7ae2f5e330f7](audio/voice/cuts/C1.07.json) |
| C10.01 | Sal | line | C10.01.take1 | 691 | [WAV 642ec6f394f6](audio/voice/cuts/C10.01.wav) | [JSON 9c2ec87d972d](audio/voice/cuts/C10.01.json) |
| C10.05 | Vince | line | rest.C10.m02.take1 | 692 | [WAV db01c43bd749](audio/voice/cuts/C10.05.wav) | [JSON 0473aedeb1c4](audio/voice/cuts/C10.05.json) |
| C10.06 | Donnie | line | rest.C10.m02.take1 | 692 | [WAV 4b588efdd702](audio/voice/cuts/C10.06.wav) | [JSON be78639c967f](audio/voice/cuts/C10.06.json) |
| C10.06a | Vince | line | rest.C10.m02.take1 | 692 | [WAV 2103da885872](audio/voice/cuts/C10.06a.wav) | [JSON 18c5bf603002](audio/voice/cuts/C10.06a.json) |
| C10.07 | Sal | line | C10.07.take1 | 572 | [WAV f4953eb58cb6](audio/voice/cuts/C10.07.wav) | [JSON 420ca306f5c4](audio/voice/cuts/C10.07.json) |
| C10.10 | Sal | line | rest.C10.m04.take1.remake | 601 | [WAV 23cbd7396655](audio/voice/cuts/C10.10.wav) | [JSON ada87e6259db](audio/voice/cuts/C10.10.json) |
| C10.11 | Donnie | line | rest.C10.m04.take1.remake | 601 | [WAV 86bb5f92c275](audio/voice/cuts/C10.11.wav) | [JSON 63420cedfe27](audio/voice/cuts/C10.11.json) |
| C10.12 | Sal | line | rest.C10.m04.take1.remake | 601 | [WAV a05db5be6454](audio/voice/cuts/C10.12.wav) | [JSON 058e2c03408e](audio/voice/cuts/C10.12.json) |
| C10.13 | Vince | line | rest.C10.m04.take1.remake | 601 | [WAV dadb319a3a22](audio/voice/cuts/C10.13.wav) | [JSON a64c890a306e](audio/voice/cuts/C10.13.json) |
| C10.r01 | Donnie | cue | C10.r01.take1 | 629 | [Levelled 75ce85504791](audio/voice/cuts/levelled/C10.r01.wav) | [JSON 0692fcd4c7b5](audio/voice/cuts/C10.r01.json) |
| C11.01 | Sal | line | C11.01.take1 | 513 | [WAV 4c3ba6fbc003](audio/voice/cuts/C11.01.wav) | [JSON d1abfa77bb3e](audio/voice/cuts/C11.01.json) |
| C11.04 | Sal | line | C11.04.take1 | 638 | [WAV 5eaacc9d6f3d](audio/voice/cuts/C11.04.wav) | [JSON a913d20eabdd](audio/voice/cuts/C11.04.json) |
| C11.05 | Sal | line | C11.05.take1 | 550 | [WAV 471c1a19f338](audio/voice/cuts/C11.05.wav) | [JSON 1eca008f38da](audio/voice/cuts/C11.05.json) |
| C11.06 | Vince | line | C11.06.take1 | 500 | [WAV 533e01bcf6e5](audio/voice/cuts/C11.06.wav) | [JSON fcce0a203869](audio/voice/cuts/C11.06.json) |
| C11.08 | Vince | line | C11.08.take1 | 516 | [WAV 16bc04a825f9](audio/voice/cuts/C11.08.wav) | [JSON 5f737724d026](audio/voice/cuts/C11.08.json) |
| C11.10 | Donnie | line | C11.10.take1 | 652 | [WAV 45db30183717](audio/voice/cuts/C11.10.wav) | [JSON f3e4918222f7](audio/voice/cuts/C11.10.json) |
| C11.13 | Donnie | line | C11.13.take1 | 795 | [Levelled 7e485d8a4ea2](audio/voice/cuts/levelled/C11.13.wav) | [JSON a3214635f769](audio/voice/cuts/C11.13.json) |
| C11.14 | Donnie | line | C11.14.take1 | 580 | [WAV 7edb6016200a](audio/voice/cuts/C11.14.wav) | [JSON 8a2152d78fb2](audio/voice/cuts/C11.14.json) |
| C11.15 | Sal | line | C11.15.take1 | 536 | [WAV 15247d50d818](audio/voice/cuts/C11.15.wav) | [JSON b98704334a17](audio/voice/cuts/C11.15.json) |
| C12.01 | Sal | line | C12.01.take1 | 533 | [WAV 4b789e567d72](audio/voice/cuts/C12.01.wav) | [JSON f2e1bc7e7d1c](audio/voice/cuts/C12.01.json) |
| C12.04 | Sal | line | rest.C12.m02.take1 | 578 | [WAV 6d66723d2bd9](audio/voice/cuts/C12.04.wav) | [JSON 5d2c8eaa8340](audio/voice/cuts/C12.04.json) |
| C12.05 | Donnie | line | rest.C12.m02.take1 | 578 | [WAV decfe449380c](audio/voice/cuts/C12.05.wav) | [JSON dcf524bf062c](audio/voice/cuts/C12.05.json) |
| C14.01 | Sal | line | head.take1 | 223 | [WAV fbd44e105e4a](audio/voice/cuts/C14.01.wav) | [JSON 4a43d057c344](audio/voice/cuts/C14.01.json) |
| C14.02 | Donnie | line | head.take1 | 223 | [WAV 073b5bb72550](audio/voice/cuts/C14.02.wav) | [JSON 7172578d30e0](audio/voice/cuts/C14.02.json) |
| C14.03 | Vince | line | head.take1 | 223 | [WAV a6f81ff22e34](audio/voice/cuts/C14.03.wav) | [JSON 687da322b29e](audio/voice/cuts/C14.03.json) |
| C14.04 | Sal | line | head.take1 | 223 | [WAV bfe589fee018](audio/voice/cuts/C14.04.wav) | [JSON 9b3a18c9c102](audio/voice/cuts/C14.04.json) |
| C14.07 | Vince | line | C14.07.take1 | 655 | [WAV cdc87d6687e6](audio/voice/cuts/C14.07.wav) | [JSON a974a7e63470](audio/voice/cuts/C14.07.json) |
| C15.03 | Sal | line | rest.C15.m01.take1 | 630 | [WAV cd744fdd20ee](audio/voice/cuts/C15.03.wav) | [JSON 00d98cb7472e](audio/voice/cuts/C15.03.json) |
| C15.04 | Donnie | line | rest.C15.m01.take1 | 630 | [WAV f9c7dcbdf2cf](audio/voice/cuts/C15.04.wav) | [JSON 3182e88e8db6](audio/voice/cuts/C15.04.json) |
| C15.05 | Sal | line | rest.C15.m01.take1 | 630 | [WAV 968655570dcb](audio/voice/cuts/C15.05.wav) | [JSON b766ea17ef49](audio/voice/cuts/C15.05.json) |
| C2.01 | Sal | line | C2.01.take1 | 669 | [WAV a426ac61d427](audio/voice/cuts/C2.01.wav) | [JSON a0ec5a1deebe](audio/voice/cuts/C2.01.json) |
| C2.03 | Sal | line | rest.C2.m02.take1 | 605 | [WAV a55b700f12cb](audio/voice/cuts/C2.03.wav) | [JSON 44586e1bdec0](audio/voice/cuts/C2.03.json) |
| C2.04 | Vince | line | rest.C2.m02.take1 | 605 | [WAV ac1aec89e7e5](audio/voice/cuts/C2.04.wav) | [JSON 0828e915fa70](audio/voice/cuts/C2.04.json) |
| C2.05 | Sal | line | rest.C2.m02.take1 | 605 | [WAV 7b5d6e2d80c5](audio/voice/cuts/C2.05.wav) | [JSON 7e79740b5a3c](audio/voice/cuts/C2.05.json) |
| C2.09 | Sal | line | C2.09.take1 | 654 | [WAV 82df70a9a9f2](audio/voice/cuts/C2.09.wav) | [JSON 8dd11ccdad52](audio/voice/cuts/C2.09.json) |
| C2.10 | Vince | line | C2.10.take1 | 501 | [WAV a202ca69da19](audio/voice/cuts/C2.10.wav) | [JSON 0fb3f622816c](audio/voice/cuts/C2.10.json) |
| C2.12 | Donnie | line | C2.12.take1 | 584 | [WAV 195a1d539cb0](audio/voice/cuts/C2.12.wav) | [JSON 5afca94d0810](audio/voice/cuts/C2.12.json) |
| C3.06 | Vince | line | C3.06.take1 | 736 | [WAV 93cef6c9e6ea](audio/voice/cuts/C3.06.wav) | [JSON c2df6aa3607e](audio/voice/cuts/C3.06.json) |
| C3.07 | Sal | line | rest.C3.m02.take1 | 540 | [WAV c6dcb2e3b0e8](audio/voice/cuts/C3.07.wav) | [JSON 4bd18273a056](audio/voice/cuts/C3.07.json) |
| C3.08 | Donnie | line | rest.C3.m02.take1 | 540 | [WAV ca84c24cf31e](audio/voice/cuts/C3.08.wav) | [JSON 6a01adb60261](audio/voice/cuts/C3.08.json) |
| C3.09 | Vince | line | rest.C3.m02.take1 | 540 | [WAV 85414286b259](audio/voice/cuts/C3.09.wav) | [JSON e680733965a1](audio/voice/cuts/C3.09.json) |
| C4.03 | Sal | line | C4.03.take1 | 641 | [WAV b80d3a7ee6be](audio/voice/cuts/C4.03.wav) | [JSON ab63efe22f3b](audio/voice/cuts/C4.03.json) |
| C4.04 | Vince | line | C4.04.take1 | 565 | [WAV b412b0e95f70](audio/voice/cuts/C4.04.wav) | [JSON 63b5043f62e2](audio/voice/cuts/C4.04.json) |
| C4.05 | Donnie | line | C4.05.take1 | 568 | [WAV e828bb5d6245](audio/voice/cuts/C4.05.wav) | [JSON 42e788426851](audio/voice/cuts/C4.05.json) |
| C5.02 | Donnie | line | C5.02.take1 | 607 | [WAV 7777e0837e8c](audio/voice/cuts/C5.02.wav) | [JSON b3ed029be98e](audio/voice/cuts/C5.02.json) |
| C5.04 | Sal | line | C5.04.take1 | 716 | [WAV 58678f51e426](audio/voice/cuts/C5.04.wav) | [JSON 2798de504407](audio/voice/cuts/C5.04.json) |
| C5.05 | Vince | line | C5.05.take1 | 706 | [WAV 2eae5fed9c44](audio/voice/cuts/C5.05.wav) | [JSON fae5448b9b42](audio/voice/cuts/C5.05.json) |
| C5.06 | Donnie | line | C5.06.take1.third | 791 | [WAV 54139a143f11](audio/voice/cuts/C5.06.wav) | [JSON c7bfdbf401b1](audio/voice/cuts/C5.06.json) |
| C6.01 | Donnie | line | rest.C6.m01.take1 | 582 | [WAV 38fee92688e6](audio/voice/cuts/C6.01.wav) | [JSON a0a6784e3dc1](audio/voice/cuts/C6.01.json) |
| C6.02 | Sal | line | rest.C6.m01.take1 | 582 | [WAV a1af4aefa7e1](audio/voice/cuts/C6.02.wav) | [JSON cfd47c31f33a](audio/voice/cuts/C6.02.json) |
| C6.03 | Sal | line | rest.C6.m02.take1 | 730 | [WAV 476a0a75fdb8](audio/voice/cuts/C6.03.wav) | [JSON 792a53afa721](audio/voice/cuts/C6.03.json) |
| C6.04 | Donnie | line | rest.C6.m02.take1 | 730 | [Levelled 40b232330adf](audio/voice/cuts/levelled/C6.04.wav) | [JSON 57657d5c8c1b](audio/voice/cuts/C6.04.json) |
| C6.07 | Vince | line | C6.07.take1 | 676 | [WAV 7b7880646b3a](audio/voice/cuts/C6.07.wav) | [JSON 81922436f428](audio/voice/cuts/C6.07.json) |
| C6.09 | Vince | line | C6.09.take1 | 800 | [WAV c572d581cd6c](audio/voice/cuts/C6.09.wav) | [JSON b0b527bdb9f2](audio/voice/cuts/C6.09.json) |
| C6.10 | Vince | line | C6.10.take1 | 758 | [WAV 98aa9ba88631](audio/voice/cuts/C6.10.wav) | [JSON e760eb765e2b](audio/voice/cuts/C6.10.json) |
| C6.11 | Donnie | line | C6.11.take1 | 723 | [WAV 8e914db0e9d3](audio/voice/cuts/C6.11.wav) | [JSON 6252a53d509d](audio/voice/cuts/C6.11.json) |
| C6.19 | Donnie | line | peanut.take1 | 222 | [Levelled 73dfaf8a97d4](audio/voice/cuts/levelled/C6.19.wav) | [JSON 148a6c37a418](audio/voice/cuts/C6.19.json) |
| C6.20 | Sal | line | peanut.take1 | 222 | [Levelled 9de2799761f1](audio/voice/cuts/levelled/C6.20.wav) | [JSON 42ff2b758ec8](audio/voice/cuts/C6.20.json) |
| C6.21 | Vince | line | peanut.note.laugh2 | 380 | [Levelled b94571f2bfb0](audio/voice/cuts/levelled/C6.21.wav) | [JSON 857c878d107b](audio/voice/cuts/C6.21.json) |
| C6.22 | Sal | line | peanut.take1 | 222 | [WAV cd0f21f324c2](audio/voice/cuts/C6.22.wav) | [JSON d7d91bafe59c](audio/voice/cuts/C6.22.json) |
| C6.23 | Donnie | line | peanut.take1 | 222 | [Levelled f84e7c22cfc9](audio/voice/cuts/levelled/C6.23.wav) | [JSON 729bac9b0d0c](audio/voice/cuts/C6.23.json) |
| C6.24 | Vince | line | peanut.take1 | 222 | [Levelled 53cb77014091](audio/voice/cuts/levelled/C6.24.wav) | [JSON aaff20827299](audio/voice/cuts/C6.24.json) |
| C7.02 | Sal | line | C7.02.take1 | 531 | [WAV a5f7ff318bd3](audio/voice/cuts/C7.02.wav) | [JSON 4e22f9709a59](audio/voice/cuts/C7.02.json) |
| C7.05 | Donnie | line | C7.05.take1 | 577 | [WAV c89efb9cde94](audio/voice/cuts/C7.05.wav) | [JSON 46818fa843e9](audio/voice/cuts/C7.05.json) |
| C7.09 | Donnie | line | C7.09.take1 | 583 | [WAV a8d00716d986](audio/voice/cuts/C7.09.wav) | [JSON f0d5be0fc29e](audio/voice/cuts/C7.09.json) |
| C8.01 | Donnie | line | rest.C8.m01.take1 | 579 | [WAV 0f5aaa5f03e4](audio/voice/cuts/C8.01.wav) | [JSON 131700b20071](audio/voice/cuts/C8.01.json) |
| C8.02 | Sal | line | rest.C8.m01.take1 | 579 | [WAV 0b8e29d3faf0](audio/voice/cuts/C8.02.wav) | [JSON bcaf959b6d3e](audio/voice/cuts/C8.02.json) |
| C8.03 | Vince | line | rest.C8.m01.take1 | 579 | [Levelled b9836bf2947b](audio/voice/cuts/levelled/C8.03.wav) | [JSON be519a3ad823](audio/voice/cuts/C8.03.json) |
| C8.04 | Sal | line | rest.C8.m02.take1 | 581 | [WAV dbb75418ca23](audio/voice/cuts/C8.04.wav) | [JSON e0463f17a2a9](audio/voice/cuts/C8.04.json) |
| C8.05 | Donnie | line | rest.C8.m02.take1 | 581 | [Levelled ebc263578eb5](audio/voice/cuts/levelled/C8.05.wav) | [JSON aa4b3ff2899b](audio/voice/cuts/C8.05.json) |
| C8.07 | Sal | line | C8.07.take1 | 648 | [WAV c39b46c63179](audio/voice/cuts/C8.07.wav) | [JSON a8c2f77df663](audio/voice/cuts/C8.07.json) |
| C8.r01 | Vince | cue | rest.C8.m02.take1 | 581 | [WAV a8b2ca66444d](audio/voice/cuts/C8.r01.wav) | [JSON 54324a3d68e4](audio/voice/cuts/C8.r01.json) |
| C9.01 | Donnie | line | C9.01.take1 | 670 | [WAV 1a8556fdb84f](audio/voice/cuts/C9.01.wav) | [JSON d92736b4f0e4](audio/voice/cuts/C9.01.json) |
| C9.03 | Sal | line | C9.03.take1 | 788 | [WAV d8fc85ef3083](audio/voice/cuts/C9.03.wav) | [JSON d203dc958355](audio/voice/cuts/C9.03.json) |
| C9.04 | Vince | line | C9.04.take1.remake | 663 | [WAV d485105d83b5](audio/voice/cuts/C9.04.wav) | [JSON 04c80e411629](audio/voice/cuts/C9.04.json) |
| D1.01 | Donnie | line | debt.take1 | 219 | [WAV 2d7abca48ffb](audio/voice/cuts/D1.01.wav) | [JSON 6c8f724e09d0](audio/voice/cuts/D1.01.json) |
| D1.02 | Vince | line | debt.take1 | 219 | [WAV 0c4fcda2f6be](audio/voice/cuts/D1.02.wav) | [JSON c7d223fdaebb](audio/voice/cuts/D1.02.json) |
| D1.03 | Donnie | line | debt.take1 | 219 | [Levelled f28945143946](audio/voice/cuts/levelled/D1.03.wav) | [JSON 6c39f190a26f](audio/voice/cuts/D1.03.json) |
| D1.04 | Vince | line | debt.take1 | 219 | [WAV 3bedd389ae56](audio/voice/cuts/D1.04.wav) | [JSON a0523dbc8432](audio/voice/cuts/D1.04.json) |
| D1.05 | Sal | line | rest.D1.m02.take1 | 636 | [WAV 7b5e6a7c0d3c](audio/voice/cuts/D1.05.wav) | [JSON 951b98e5d1f3](audio/voice/cuts/D1.05.json) |
| D1.06 | Vince | line | rest.D1.m02.take1 | 636 | [WAV 2ebf73ab1d04](audio/voice/cuts/D1.06.wav) | [JSON 107e19443c69](audio/voice/cuts/D1.06.json) |
| D1.07 | Sal | line | rest.D1.m02.take1 | 636 | [WAV 0c1637984b3e](audio/voice/cuts/D1.07.wav) | [JSON 8720141d48c6](audio/voice/cuts/D1.07.json) |
| D1.08 | Sal | line | rest.D1.m03.take1 | 633 | [WAV 1a23995428f7](audio/voice/cuts/D1.08.wav) | [JSON a4eb9ff1911b](audio/voice/cuts/D1.08.json) |
| D1.09 | Donnie | line | rest.D1.m03.take1 | 633 | [WAV 6a337b8f8b07](audio/voice/cuts/D1.09.wav) | [JSON 71ee832ae345](audio/voice/cuts/D1.09.json) |
| D1.10 | Vince | line | rest.D1.m03.take1 | 633 | [WAV cbe66df34203](audio/voice/cuts/D1.10.wav) | [JSON cedbfd33229f](audio/voice/cuts/D1.10.json) |
| D1.100 | Sal | line | rest.D1.m10.take1 | 461 | [WAV 2e862b3515bf](audio/voice/cuts/D1.100.wav) | [JSON be721dbb89f1](audio/voice/cuts/D1.100.json) |
| D1.105 | Sal | line | rest.D1.m11.take1 | 514 | [WAV 19f15b3dd5b5](audio/voice/cuts/D1.105.wav) | [JSON 43ddf821caba](audio/voice/cuts/D1.105.json) |
| D1.106 | Vince | line | rest.D1.m11.take1 | 514 | [WAV 55a630eaffd2](audio/voice/cuts/D1.106.wav) | [JSON f9bd8777ddd7](audio/voice/cuts/D1.106.json) |
| D1.107 | Sal | line | rest.D1.m11.take1 | 514 | [WAV 7f7b653fd2cd](audio/voice/cuts/D1.107.wav) | [JSON 04027be22a14](audio/voice/cuts/D1.107.json) |
| D1.11 | Donnie | line | mustache.take1 | 6 | [WAV fba493555d83](audio/voice/cuts/D1.11.wav) | [JSON b5452c156384](audio/voice/cuts/D1.11.json) |
| D1.12 | Vince | line | mustache.take1 | 6 | [WAV 030d224faa3c](audio/voice/cuts/D1.12.wav) | [JSON 7c7a76728ba4](audio/voice/cuts/D1.12.json) |
| D1.124 | Donnie | line | rest.D1.m12.take1 | 497 | [WAV 9a8ee0a30f55](audio/voice/cuts/D1.124.wav) | [JSON 2cae8611f24e](audio/voice/cuts/D1.124.json) |
| D1.125 | Vince | line | rest.D1.m12.take1 | 497 | [WAV c1a3360b7804](audio/voice/cuts/D1.125.wav) | [JSON dfecf6b35c40](audio/voice/cuts/D1.125.json) |
| D1.126 | Donnie | line | rest.D1.m12.take1 | 497 | [WAV f37ae0e992bb](audio/voice/cuts/D1.126.wav) | [JSON 979e98fba772](audio/voice/cuts/D1.126.json) |
| D1.127 | Vince | line | rest.D1.m12.take1 | 497 | [WAV 4615b1b5dabf](audio/voice/cuts/D1.127.wav) | [JSON 4edc511e306e](audio/voice/cuts/D1.127.json) |
| D1.13 | Donnie | line | mustache.take1 | 6 | [WAV f17e65afd653](audio/voice/cuts/D1.13.wav) | [JSON 0042d71827aa](audio/voice/cuts/D1.13.json) |
| D1.14 | Sal | line | mustache.take1 | 6 | [WAV d02b495c735f](audio/voice/cuts/D1.14.wav) | [JSON a266022511ef](audio/voice/cuts/D1.14.json) |
| D1.149 | Donnie | line | rest.D1.m13.take1 | 498 | [WAV 94e6cbac5961](audio/voice/cuts/D1.149.wav) | [JSON 20f18589350f](audio/voice/cuts/D1.149.json) |
| D1.15 | Donnie | line | rest.D1.m05.take1 | 639 | [WAV 1f8d9d7f8e52](audio/voice/cuts/D1.15.wav) | [JSON 47a5ece388a0](audio/voice/cuts/D1.15.json) |
| D1.150 | Vince | line | rest.D1.m13.take1 | 498 | [Levelled c88f925a703d](audio/voice/cuts/levelled/D1.150.wav) | [JSON 33304e43e28b](audio/voice/cuts/D1.150.json) |
| D1.154 | Donnie | line | rest.D1.m14.take1 | 632 | [WAV c01a1613a309](audio/voice/cuts/D1.154.wav) | [JSON f14b1da4f020](audio/voice/cuts/D1.154.json) |
| D1.155 | Sal | line | rest.D1.m14.take1 | 632 | [Levelled 17e018c7fab4](audio/voice/cuts/levelled/D1.155.wav) | [JSON 53f86646abd2](audio/voice/cuts/D1.155.json) |
| D1.156 | Donnie | line | rest.D1.m14.take1 | 632 | [Levelled 851a25bc8be1](audio/voice/cuts/levelled/D1.156.wav) | [JSON 1eee57877193](audio/voice/cuts/D1.156.json) |
| D1.157 | Vince | line | rest.D1.m14.take1 | 632 | [WAV 425af1e2a8f0](audio/voice/cuts/D1.157.wav) | [JSON 6c3142c5044e](audio/voice/cuts/D1.157.json) |
| D1.158 | Sal | line | rest.D1.m14.take1 | 632 | [WAV 2af51d0500fa](audio/voice/cuts/D1.158.wav) | [JSON 7b5c8fd483c1](audio/voice/cuts/D1.158.json) |
| D1.159 | Vince | line | rest.D1.m14.take1 | 632 | [WAV c5f63825f2d4](audio/voice/cuts/D1.159.wav) | [JSON 378420e7785d](audio/voice/cuts/D1.159.json) |
| D1.16 | Vince | line | rest.D1.m05.take1 | 639 | [WAV 45c76a1775a9](audio/voice/cuts/D1.16.wav) | [JSON cb41ed9784f2](audio/voice/cuts/D1.16.json) |
| D1.164 | Donnie | line | rest.D1.m15.take1 | 811 | [WAV 172d4223d559](audio/voice/cuts/D1.164.wav) | [JSON 48313f76857c](audio/voice/cuts/D1.164.json) |
| D1.165 | Sal | line | rest.D1.m15.take1 | 811 | [WAV b004263ee41e](audio/voice/cuts/D1.165.wav) | [JSON 423794238a7b](audio/voice/cuts/D1.165.json) |
| D1.166 | Vince | line | rest.D1.m15.take1 | 811 | [WAV c1a24e44a749](audio/voice/cuts/D1.166.wav) | [JSON 01fde7325d7e](audio/voice/cuts/D1.166.json) |
| D1.17 | Donnie | line | rest.D1.m05.take1 | 639 | [WAV 1310ef1cb3c9](audio/voice/cuts/D1.17.wav) | [JSON ba89d5d95a07](audio/voice/cuts/D1.17.json) |
| D1.18 | Vince | line | rest.D1.m05.take1 | 639 | [WAV e3a4251f3be9](audio/voice/cuts/D1.18.wav) | [JSON f7cd36193c8a](audio/voice/cuts/D1.18.json) |
| D1.19 | Donnie | line | rest.D1.m06.take1 | 644 | [WAV bc37d2a20dd9](audio/voice/cuts/D1.19.wav) | [JSON c0c2b1f1af2f](audio/voice/cuts/D1.19.json) |
| D1.20 | Sal | line | rest.D1.m06.take1 | 644 | [WAV d0b0d082aaa6](audio/voice/cuts/D1.20.wav) | [JSON 897ada586d01](audio/voice/cuts/D1.20.json) |
| D1.21 | Vince | line | rest.D1.m06.take1 | 644 | [WAV 69632d06b958](audio/voice/cuts/D1.21.wav) | [JSON 37c1bb02119a](audio/voice/cuts/D1.21.json) |
| D1.22 | Sal | line | rest.D1.m06.take1 | 644 | [WAV 0bbe426d8582](audio/voice/cuts/D1.22.wav) | [JSON 7f71e3447c03](audio/voice/cuts/D1.22.json) |
| D1.42 | Sal | line | rest.D1.m07.take1 | 468 | [WAV 9a4990b8ae19](audio/voice/cuts/D1.42.wav) | [JSON 7c5378a80541](audio/voice/cuts/D1.42.json) |
| D1.43 | Vince | line | rest.D1.m07.take1 | 468 | [Levelled 8cd55bb5ed1d](audio/voice/cuts/levelled/D1.43.wav) | [JSON e11e1b860dbf](audio/voice/cuts/D1.43.json) |
| D1.44 | Sal | line | rest.D1.m07.take1 | 468 | [WAV 65214fe4ef4d](audio/voice/cuts/D1.44.wav) | [JSON 6f863d6e176b](audio/voice/cuts/D1.44.json) |
| D1.45 | Vince | line | rest.D1.m07.take1 | 468 | [WAV 70ad93aa6a4c](audio/voice/cuts/D1.45.wav) | [JSON e6b059c271a0](audio/voice/cuts/D1.45.json) |
| D1.46 | Donnie | line | rest.D1.m07.take1 | 468 | [WAV bf351ed17459](audio/voice/cuts/D1.46.wav) | [JSON 1ff37c9bc5b3](audio/voice/cuts/D1.46.json) |
| D1.47 | Sal | line | rest.D1.m07.take1 | 468 | [Levelled cb41145d2788](audio/voice/cuts/levelled/D1.47.wav) | [JSON 3eaa8c5770a6](audio/voice/cuts/D1.47.json) |
| D1.56 | Sal | line | rest.D1.m08.take1 | 522 | [WAV bcfba1fe36a1](audio/voice/cuts/D1.56.wav) | [JSON 58258b6215d7](audio/voice/cuts/D1.56.json) |
| D1.57 | Donnie | line | rest.D1.m08.take1 | 522 | [WAV a5394a6f6a44](audio/voice/cuts/D1.57.wav) | [JSON 70ed12210f45](audio/voice/cuts/D1.57.json) |
| D1.58 | Sal | line | rest.D1.m08.take1 | 522 | [WAV b0744080dcbf](audio/voice/cuts/D1.58.wav) | [JSON ba4c7546105d](audio/voice/cuts/D1.58.json) |
| D1.59 | Vince | line | rest.D1.m08.take1 | 522 | [WAV e23c82e48288](audio/voice/cuts/D1.59.wav) | [JSON 6c8a3ff76744](audio/voice/cuts/D1.59.json) |
| D1.60 | Sal | line | rest.D1.m08.take1 | 522 | [WAV b23550165d73](audio/voice/cuts/D1.60.wav) | [JSON d56d17391945](audio/voice/cuts/D1.60.json) |
| D1.79 | Sal | line | bottle.take1 | 4 | [WAV 55e2fe97601c](audio/voice/cuts/D1.79.wav) | [JSON f098039a5f8c](audio/voice/cuts/D1.79.json) |
| D1.80 | Vince | line | bottle.take1 | 4 | [WAV e3726f7f64ba](audio/voice/cuts/D1.80.wav) | [JSON 8f9be6d36d44](audio/voice/cuts/D1.80.json) |
| D1.81 | Sal | line | bottle.take1 | 4 | [WAV a717282a61ba](audio/voice/cuts/D1.81.wav) | [JSON ecd55c5e545e](audio/voice/cuts/D1.81.json) |
| D1.82 | Sal | line | bottle.take1 | 4 | [WAV 900611815f9b](audio/voice/cuts/D1.82.wav) | [JSON 65b14395967d](audio/voice/cuts/D1.82.json) |
| D1.99 | Donnie | line | rest.D1.m10.take1 | 461 | [WAV ac193a078922](audio/voice/cuts/D1.99.wav) | [JSON 161ea8f4ffb9](audio/voice/cuts/D1.99.json) |
| D1.r01 | Sal | cue | debt.take1 | 219 | [WAV 1f41092e9799](audio/voice/cuts/D1.r01.wav) | [JSON e9a06bcb4144](audio/voice/cuts/D1.r01.json) |
| D1.r02 | Donnie | cue | rest.D1.m02.take1 | 636 | [WAV 5b2257874db0](audio/voice/cuts/D1.r02.wav) | [JSON 73d310e62381](audio/voice/cuts/D1.r02.json) |
| D1.r03 | Sal | cue | mustache.take1 | 6 | [WAV 175227cd9bfc](audio/voice/cuts/D1.r03.wav) | [JSON ee09d143fe3b](audio/voice/cuts/D1.r03.json) |
| D2.01 | Donnie | line | weather.take1 | 221 | [WAV 188413d3e2d5](audio/voice/cuts/D2.01.wav) | [JSON d84ea9f0c363](audio/voice/cuts/D2.01.json) |
| D2.02 | Sal | line | weather.take1 | 221 | [WAV b2222be9b242](audio/voice/cuts/D2.02.wav) | [JSON 2a3a941a34d9](audio/voice/cuts/D2.02.json) |
| D2.03 | Donnie | line | weather.take1 | 221 | [WAV 12b7c3af3c1c](audio/voice/cuts/D2.03.wav) | [JSON 7d8355bf690f](audio/voice/cuts/D2.03.json) |
| D2.04 | Vince | line | weather.take1 | 221 | [WAV 4d68f8e9c237](audio/voice/cuts/D2.04.wav) | [JSON 832778f8da9e](audio/voice/cuts/D2.04.json) |
| D2.05 | Donnie | line | weather.take1 | 221 | [WAV 9f36ec7b51c3](audio/voice/cuts/D2.05.wav) | [JSON c01302a74af4](audio/voice/cuts/D2.05.json) |
| D2.06 | Sal | line | weather.take1 | 221 | [WAV adf9d8c55c09](audio/voice/cuts/D2.06.wav) | [JSON 6e53976cc2bb](audio/voice/cuts/D2.06.json) |
| D2.07 | Donnie | line | weather.take1 | 221 | [WAV 6e6a0fcc351d](audio/voice/cuts/D2.07.wav) | [JSON e62a5981c972](audio/voice/cuts/D2.07.json) |
| D2.08 | Vince | line | weather.take1 | 221 | [WAV 7cb6c28d4a06](audio/voice/cuts/D2.08.wav) | [JSON d2310ebad6f9](audio/voice/cuts/D2.08.json) |
| D2.09 | Donnie | line | weather.take1 | 221 | [WAV dbede139c63a](audio/voice/cuts/D2.09.wav) | [JSON 791992d28dc6](audio/voice/cuts/D2.09.json) |
| D2.10 | Sal | line | weather.take1 | 221 | [WAV 9c6e0ee51341](audio/voice/cuts/D2.10.wav) | [JSON 5dd589c74347](audio/voice/cuts/D2.10.json) |
| D2.100 | Donnie | line | rest.D2.m05.take1.remake | 600 | [WAV 498c772671d6](audio/voice/cuts/D2.100.wav) | [JSON af868885486a](audio/voice/cuts/D2.100.json) |
| D2.101 | Vince | line | rest.D2.m05.take1.remake | 600 | [WAV aa2875c65e9d](audio/voice/cuts/D2.101.wav) | [JSON 8e632094bb6d](audio/voice/cuts/D2.101.json) |
| D2.102 | Sal | line | rest.D2.m05.take1.remake | 600 | [Levelled 4aa331f38ad2](audio/voice/cuts/levelled/D2.102.wav) | [JSON 17d81ba0b76d](audio/voice/cuts/D2.102.json) |
| D2.103 | Vince | line | rest.D2.m05.take1.remake | 600 | [WAV 8cc40b6d7ce9](audio/voice/cuts/D2.103.wav) | [JSON 038acd9f87ae](audio/voice/cuts/D2.103.json) |
| D2.104 | Donnie | line | rest.D2.m05.take1.remake | 600 | [WAV 44def28de25b](audio/voice/cuts/D2.104.wav) | [JSON a3a262661211](audio/voice/cuts/D2.104.json) |
| D2.105 | Vince | line | rest.D2.m05.take1.remake | 600 | [WAV 84b72243b08b](audio/voice/cuts/D2.105.wav) | [JSON 840b461a8d88](audio/voice/cuts/D2.105.json) |
| D2.106 | Sal | sound | rest.D2.m05.take1.remake | 600 | [Levelled 4bc83b007942](audio/voice/cuts/levelled/D2.106.wav) | [JSON 9a14c98b2f67](audio/voice/cuts/D2.106.json) |
| D2.107 | Donnie | line | rest.D2.m05.take1.remake | 600 | [Levelled ec7757231b60](audio/voice/cuts/levelled/D2.107.wav) | [JSON 95da6f3736eb](audio/voice/cuts/D2.107.json) |
| D2.108 | Vince | line | rest.D2.m05.take1.remake | 600 | [WAV c335dac5122f](audio/voice/cuts/D2.108.wav) | [JSON 9af5c7b8193a](audio/voice/cuts/D2.108.json) |
| D2.109 | Donnie | line | rest.D2.m06.take1 | 529 | [WAV c5cd6f6125b3](audio/voice/cuts/D2.109.wav) | [JSON fc3575c69094](audio/voice/cuts/D2.109.json) |
| D2.11 | Vince | line | weather.take1 | 221 | [WAV b7b272775485](audio/voice/cuts/D2.11.wav) | [JSON 623ae628634f](audio/voice/cuts/D2.11.json) |
| D2.110 | Vince | line | rest.D2.m06.take1 | 529 | [WAV ac75729cddc9](audio/voice/cuts/D2.110.wav) | [JSON 1c1bef8c48a0](audio/voice/cuts/D2.110.json) |
| D2.111 | Donnie | line | rest.D2.m06.take1 | 529 | [WAV a9a540df8f7b](audio/voice/cuts/D2.111.wav) | [JSON b858585de460](audio/voice/cuts/D2.111.json) |
| D2.112 | Vince | line | rest.D2.m06.take1 | 529 | [WAV 902fa9b976b5](audio/voice/cuts/D2.112.wav) | [JSON d5f9f94c9923](audio/voice/cuts/D2.112.json) |
| D2.113 | Donnie | line | rest.D2.m06.take1 | 529 | [Levelled 134c472fae75](audio/voice/cuts/levelled/D2.113.wav) | [JSON c0f21601f12d](audio/voice/cuts/D2.113.json) |
| D2.114 | Sal | line | rest.D2.m06.take1 | 529 | [WAV 55e3236e80ef](audio/voice/cuts/D2.114.wav) | [JSON 18384e0e402d](audio/voice/cuts/D2.114.json) |
| D2.12 | Donnie | line | weather.take1 | 221 | [WAV a2181b9bde62](audio/voice/cuts/D2.12.wav) | [JSON 94fa847169a9](audio/voice/cuts/D2.12.json) |
| D2.29 | Donnie | line | rest.D2.m02.take1 | 590 | [WAV b25aa9a92c6e](audio/voice/cuts/D2.29.wav) | [JSON a3a45acbc20e](audio/voice/cuts/D2.29.json) |
| D2.30 | Sal | line | rest.D2.m02.take1 | 590 | [WAV 9e29f1aea81c](audio/voice/cuts/D2.30.wav) | [JSON 43b5d4b6de62](audio/voice/cuts/D2.30.json) |
| D2.31 | Donnie | line | rest.D2.m02.take1 | 590 | [WAV a81c235cbb93](audio/voice/cuts/D2.31.wav) | [JSON 29e1078cfe99](audio/voice/cuts/D2.31.json) |
| D2.32 | Vince | line | rest.D2.m02.take1 | 590 | [WAV e198007be7a0](audio/voice/cuts/D2.32.wav) | [JSON 2dff7c8afc80](audio/voice/cuts/D2.32.json) |
| D2.33 | Donnie | line | rest.D2.m02.take1 | 590 | [WAV d23cdc26708f](audio/voice/cuts/D2.33.wav) | [JSON d965a72e8658](audio/voice/cuts/D2.33.json) |
| D2.34 | Sal | line | rest.D2.m02.take1 | 590 | [WAV 60e7a7173ea1](audio/voice/cuts/D2.34.wav) | [JSON 0f3a9b8c74b4](audio/voice/cuts/D2.34.json) |
| D2.35 | Donnie | line | rest.D2.m02.take1 | 590 | [WAV 421cac71ab71](audio/voice/cuts/D2.35.wav) | [JSON af8437e9b089](audio/voice/cuts/D2.35.json) |
| D2.36 | Vince | line | rest.D2.m02.take1 | 590 | [WAV 408ba637df01](audio/voice/cuts/D2.36.wav) | [JSON e601b393c94b](audio/voice/cuts/D2.36.json) |
| D2.37 | Donnie | line | rest.D2.m02.take1 | 590 | [WAV ac38fd5e4586](audio/voice/cuts/D2.37.wav) | [JSON 1028e4342ce0](audio/voice/cuts/D2.37.json) |
| D2.38 | Sal | line | rest.D2.m02.take1 | 590 | [WAV 2fabec7b5a1f](audio/voice/cuts/D2.38.wav) | [JSON 987399d29aa1](audio/voice/cuts/D2.38.json) |
| D2.39 | Donnie | line | rest.D2.m02.take1 | 590 | [WAV e3d75736d48a](audio/voice/cuts/D2.39.wav) | [JSON 7d6e1a85afa8](audio/voice/cuts/D2.39.json) |
| D2.40 | Vince | line | rest.D2.m02.take1 | 590 | [WAV 75bb43601ddf](audio/voice/cuts/D2.40.wav) | [JSON 9e23ba281d26](audio/voice/cuts/D2.40.json) |
| D2.41 | Sal | line | rest.D2.m02.take1 | 590 | [WAV bec7e36cffba](audio/voice/cuts/D2.41.wav) | [JSON aebab7b67adc](audio/voice/cuts/D2.41.json) |
| D2.57 | Sal | line | rest.D2.m03.take1 | 589 | [WAV b9dcd08f136e](audio/voice/cuts/D2.57.wav) | [JSON 09e5cf023f13](audio/voice/cuts/D2.57.json) |
| D2.58 | Vince | line | rest.D2.m03.take1 | 589 | [WAV 0f542f9a901c](audio/voice/cuts/D2.58.wav) | [JSON 711ab4172c96](audio/voice/cuts/D2.58.json) |
| D2.59 | Sal | line | rest.D2.m03.take1 | 589 | [WAV 25542e8d1167](audio/voice/cuts/D2.59.wav) | [JSON dcaf9d8ab48b](audio/voice/cuts/D2.59.json) |
| D2.60 | Donnie | line | rest.D2.m03.take1 | 589 | [WAV a8515c7b4cfe](audio/voice/cuts/D2.60.wav) | [JSON 631f89545431](audio/voice/cuts/D2.60.json) |
| D2.61 | Sal | line | rest.D2.m03.take1 | 589 | [Levelled 862f4ef334f6](audio/voice/cuts/levelled/D2.61.wav) | [JSON 7de4dd8666b9](audio/voice/cuts/D2.61.json) |
| D2.62 | Vince | line | rest.D2.m03.take1 | 589 | [WAV c51f1d4e9009](audio/voice/cuts/D2.62.wav) | [JSON e12835ba66ef](audio/voice/cuts/D2.62.json) |
| D2.63 | Vince | line | rest.D2.m03.take1 | 589 | [WAV 5dea9c7f8c86](audio/voice/cuts/D2.63.wav) | [JSON b49ee6cb0925](audio/voice/cuts/D2.63.json) |
| D2.64 | Sal | line | rest.D2.m03.take1 | 589 | [WAV c402bbf3abb9](audio/voice/cuts/D2.64.wav) | [JSON dcdd6a93a6ea](audio/voice/cuts/D2.64.json) |
| D2.65 | Vince | line | rest.D2.m03.take1 | 589 | [WAV e560a1cceb00](audio/voice/cuts/D2.65.wav) | [JSON c7126bdf58e1](audio/voice/cuts/D2.65.json) |
| D2.66 | Donnie | line | rest.D2.m03.take1 | 589 | [WAV e7b37d5f35b2](audio/voice/cuts/D2.66.wav) | [JSON 4d6dbd3afe13](audio/voice/cuts/D2.66.json) |
| D2.67 | Sal | line | rest.D2.m03.take1 | 589 | [WAV a2727e75da7e](audio/voice/cuts/D2.67.wav) | [JSON 759ac93b0e33](audio/voice/cuts/D2.67.json) |
| D2.68 | Vince | line | rest.D2.m03.take1 | 589 | [WAV 78c9d317b65d](audio/voice/cuts/D2.68.wav) | [JSON 7163f0a1c699](audio/voice/cuts/D2.68.json) |
| D2.69 | Sal | line | rest.D2.m03.take1 | 589 | [WAV 21dddc5d190f](audio/voice/cuts/D2.69.wav) | [JSON e615e75384b8](audio/voice/cuts/D2.69.json) |
| D2.70 | Sal | line | pride.take1 | 220 | [WAV 0e45d8211fe0](audio/voice/cuts/D2.70.wav) | [JSON 8cf7692af580](audio/voice/cuts/D2.70.json) |
| D2.71 | Donnie | line | pride.take1 | 220 | [WAV 02d475795c60](audio/voice/cuts/D2.71.wav) | [JSON 303835c7ee66](audio/voice/cuts/D2.71.json) |
| D2.72 | Sal | line | pride.take1 | 220 | [Levelled 5ece9082005f](audio/voice/cuts/levelled/D2.72.wav) | [JSON ed3810b0785d](audio/voice/cuts/D2.72.json) |
| D2.73 | Vince | line | pride.take1 | 220 | [WAV 8c00284e28fa](audio/voice/cuts/D2.73.wav) | [JSON 1816b04ae316](audio/voice/cuts/D2.73.json) |
| D2.74 | Sal | line | pride.take1 | 220 | [WAV 4fd3231f8601](audio/voice/cuts/D2.74.wav) | [JSON fee9d749dbdf](audio/voice/cuts/D2.74.json) |
| D2.75 | Sal | line | pride.take1 | 220 | [WAV 9c8a3a22fc8c](audio/voice/cuts/D2.75.wav) | [JSON a5fc87f4d743](audio/voice/cuts/D2.75.json) |
| D2.76 | Donnie | line | pride.take1 | 220 | [WAV 1f3be5bbc69b](audio/voice/cuts/D2.76.wav) | [JSON 17c006a56c85](audio/voice/cuts/D2.76.json) |
| D2.77 | Sal | line | pride.take1 | 220 | [WAV 591fa2657189](audio/voice/cuts/D2.77.wav) | [JSON e51fbdb967be](audio/voice/cuts/D2.77.json) |
| D2.78 | Donnie | line | pride.take1 | 220 | [WAV a45bfef9312f](audio/voice/cuts/D2.78.wav) | [JSON 32b2e30c741a](audio/voice/cuts/D2.78.json) |
| D2.79 | Sal | line | pride.take1 | 220 | [WAV 2aab436c6e44](audio/voice/cuts/D2.79.wav) | [JSON 598251ac903b](audio/voice/cuts/D2.79.json) |
| D2.80 | Vince | line | pride.take1 | 220 | [WAV dcb02f370bf0](audio/voice/cuts/D2.80.wav) | [JSON 8305f4ad9340](audio/voice/cuts/D2.80.json) |
| D2.81 | Sal | line | pride.take1 | 220 | [WAV 1d372df007e7](audio/voice/cuts/D2.81.wav) | [JSON 1cc8729af00a](audio/voice/cuts/D2.81.json) |
| D2.82 | Vince | line | pride.take1 | 220 | [WAV 3def2b379244](audio/voice/cuts/D2.82.wav) | [JSON d7d7471f8d82](audio/voice/cuts/D2.82.json) |
| D2.83 | Donnie | line | pride.take1 | 220 | [WAV 8031d3f81682](audio/voice/cuts/D2.83.wav) | [JSON 0afbb13d4849](audio/voice/cuts/D2.83.json) |
| D2.84 | Sal | line | pride.take1 | 220 | [WAV 9692827837c8](audio/voice/cuts/D2.84.wav) | [JSON 671605dc25ef](audio/voice/cuts/D2.84.json) |
| D2.97 | Vince | line | rest.D2.m05.take1.remake | 600 | [WAV fe0d30536e45](audio/voice/cuts/D2.97.wav) | [JSON 3307dea62bd8](audio/voice/cuts/D2.97.json) |
| D2.98 | Donnie | line | rest.D2.m05.take1.remake | 600 | [WAV 66b57fda20a4](audio/voice/cuts/D2.98.wav) | [JSON f09b8a1fcb97](audio/voice/cuts/D2.98.json) |
| D2.99 | Vince | line | rest.D2.m05.take1.remake | 600 | [WAV 6ec3bfac1ac6](audio/voice/cuts/D2.99.wav) | [JSON 6d6db2e6a31c](audio/voice/cuts/D2.99.json) |
| D2.r01 | Vince | cue | weather.take1 | 221 | [WAV ea688ad8066a](audio/voice/cuts/D2.r01.wav) | [JSON 3b7a37c91c62](audio/voice/cuts/D2.r01.json) |
| D2.r02 | Sal | cue | D2.r02.take1.fifth | 826 | [WAV e4115f633c37](audio/voice/cuts/D2.r02.wav) | [JSON 357547d873e6](audio/voice/cuts/D2.r02.json) |
| D2.r04 | Vince | cue | pride.take1 | 220 | [WAV 9c0459dd91fe](audio/voice/cuts/D2.r04.wav) | [JSON 6507f1e53acb](audio/voice/cuts/D2.r04.json) |
| D3.01 | Donnie | line | D3.01.take1 | 458 | [WAV 7b149f7740f5](audio/voice/cuts/D3.01.wav) | [JSON f04132d4469d](audio/voice/cuts/D3.01.json) |
| D3.04 | Sal | line | D3.04.take1 | 459 | [WAV 42b00d21ac9e](audio/voice/cuts/D3.04.wav) | [JSON 8b6e33a0775b](audio/voice/cuts/D3.04.json) |
| D3.07 | Vince | line | D3.07.take1 | 449 | [WAV 9a49dc47d1bd](audio/voice/cuts/D3.07.wav) | [JSON 11f98ecf8cd3](audio/voice/cuts/D3.07.json) |
| D3.08 | Donnie | line | rest.D3.m02.take1 | 517 | [WAV 854b1a010cdb](audio/voice/cuts/D3.08.wav) | [JSON 34bcb194bc69](audio/voice/cuts/D3.08.json) |
| D3.09 | Vince | line | rest.D3.m02.take1 | 517 | [Levelled 5ac05697266f](audio/voice/cuts/levelled/D3.09.wav) | [JSON bbdcfb2a2c4d](audio/voice/cuts/D3.09.json) |
| D3.10 | Sal | line | D3.10.take1 | 521 | [WAV 0d9fcb48449f](audio/voice/cuts/D3.10.wav) | [JSON 8f22a6972a0a](audio/voice/cuts/D3.10.json) |
| D3.14 | Donnie | line | rest.D3.m04.take1 | 545 | [WAV b3e8d7f87e07](audio/voice/cuts/D3.14.wav) | [JSON f3189c7e280a](audio/voice/cuts/D3.14.json) |
| D3.14a | Vince | line | rest.D3.m04.take1 | 545 | [Levelled b77c81425c88](audio/voice/cuts/levelled/D3.14a.wav) | [JSON ffb046c27c51](audio/voice/cuts/D3.14a.json) |
| D3.23 | Donnie | line | D3.23.take1.remake | 797 | [WAV 96fa8e3a2a75](audio/voice/cuts/D3.23.wav) | [JSON 5e47838430f7](audio/voice/cuts/D3.23.json) |
| D3.24 | Sal | line | D3.24.take1 | 798 | [WAV 7ed9340f2577](audio/voice/cuts/D3.24.wav) | [JSON cdd6056abd59](audio/voice/cuts/D3.24.json) |
| D3.27 | Donnie | line | rest.D3.m06.take1 | 485 | [WAV 430b78213b7d](audio/voice/cuts/D3.27.wav) | [JSON 9f42f63c3b46](audio/voice/cuts/D3.27.json) |
| D3.30 | Donnie | line | rest.D3.m06.take1 | 485 | [WAV dbd349fd86d3](audio/voice/cuts/D3.30.wav) | [JSON 6b049c587e3b](audio/voice/cuts/D3.30.json) |
| D4.02 | Sal | line | D4.02.take1 | 563 | [WAV d9258fe8a3b0](audio/voice/cuts/D4.02.wav) | [JSON 0201522a6a27](audio/voice/cuts/D4.02.json) |
| D4.03 | Vince | line | D4.03.take1 | 561 | [WAV bc073333aa7f](audio/voice/cuts/D4.03.wav) | [JSON aff41df3d82e](audio/voice/cuts/D4.03.json) |
| D4.05 | Donnie | line | D4.05.take1 | 555 | [WAV e8f6b03637a0](audio/voice/cuts/D4.05.wav) | [JSON b56746b08f39](audio/voice/cuts/D4.05.json) |
| D5.01 | Sal | line | D5.01.take1 | 535 | [WAV 54c99dbd7c31](audio/voice/cuts/D5.01.wav) | [JSON f66ae64ffb91](audio/voice/cuts/D5.01.json) |
| D5.05 | Sal | line | D5.05.take1 | 666 | [WAV 6f06df002f95](audio/voice/cuts/D5.05.wav) | [JSON d7eae597a003](audio/voice/cuts/D5.05.json) |
| D5.05a | Vince | line | D5.05a.take1 | 718 | [WAV 6d745df18266](audio/voice/cuts/D5.05a.wav) | [JSON f9c9ef135953](audio/voice/cuts/D5.05a.json) |
| D5.08 | Vince | line | D5.08.take1 | 538 | [WAV afc0bb7d8a92](audio/voice/cuts/D5.08.wav) | [JSON 47f4551df3c5](audio/voice/cuts/D5.08.json) |
| D5.08a | Donnie | line | D5.08a.take1 | 558 | [WAV 940d5e3c3133](audio/voice/cuts/D5.08a.wav) | [JSON fbf67af065b2](audio/voice/cuts/D5.08a.json) |
| E1.01 | Donnie | line | rest.E1.m01.take1 | 541 | [WAV 76a8c2a3ff56](audio/voice/cuts/E1.01.wav) | [JSON 7c3c2be78749](audio/voice/cuts/E1.01.json) |
| E1.02 | Sal | line | rest.E1.m01.take1 | 541 | [WAV 7df8d52c106e](audio/voice/cuts/E1.02.wav) | [JSON 81b06d42fc19](audio/voice/cuts/E1.02.json) |
| E1.03 | Donnie | line | rest.E1.m01.take1 | 541 | [WAV 2373b8354ef1](audio/voice/cuts/E1.03.wav) | [JSON 145814e0d76b](audio/voice/cuts/E1.03.json) |
| E1.04 | Sal | line | rest.E1.m01.take1 | 541 | [WAV bcca9aceab15](audio/voice/cuts/E1.04.wav) | [JSON a4db3362330a](audio/voice/cuts/E1.04.json) |
| E1.05 | Sal | line | rest.E1.m01.take1 | 541 | [WAV 0b2788027d60](audio/voice/cuts/E1.05.wav) | [JSON 603062130856](audio/voice/cuts/E1.05.json) |
| E1.06 | Vince | line | rest.E1.m01.take1 | 541 | [Levelled d79089fc6265](audio/voice/cuts/levelled/E1.06.wav) | [JSON 94c37a7e8571](audio/voice/cuts/E1.06.json) |
| E1.07 | Sal | line | rest.E1.m01.take1 | 541 | [WAV 29c7207606bf](audio/voice/cuts/E1.07.wav) | [JSON 803b1eae86e6](audio/voice/cuts/E1.07.json) |
| E1.08 | Donnie | line | rest.E1.m01.take1 | 541 | [WAV d87ee7051832](audio/voice/cuts/E1.08.wav) | [JSON 8a567edceae0](audio/voice/cuts/E1.08.json) |
| E1.09 | Sal | line | rest.E1.m01.take1 | 541 | [Levelled 4c2781641da4](audio/voice/cuts/levelled/E1.09.wav) | [JSON 9e90391e00d6](audio/voice/cuts/E1.09.json) |
| E1.10 | Donnie | line | rest.E1.m01.take1 | 541 | [WAV 9783186c5a38](audio/voice/cuts/E1.10.wav) | [JSON 02c735909da5](audio/voice/cuts/E1.10.json) |
| E1.11 | Vince | line | rest.E1.m01.take1 | 541 | [WAV 54f2ba27b791](audio/voice/cuts/E1.11.wav) | [JSON cf7fa371ba40](audio/voice/cuts/E1.11.json) |
| E1.12 | Donnie | line | rest.E1.m01.take1 | 541 | [WAV 3fc879d586ab](audio/voice/cuts/E1.12.wav) | [JSON 2ddf5f4a2f7c](audio/voice/cuts/E1.12.json) |
| E1.13 | Sal | line | rest.E1.m01.take1 | 541 | [WAV c8b1fc8d69bb](audio/voice/cuts/E1.13.wav) | [JSON 95062219d0a5](audio/voice/cuts/E1.13.json) |
| E1.14 | Sal | line | rest.E1.m02.take1 | 556 | [WAV 09405e756618](audio/voice/cuts/E1.14.wav) | [JSON d2e1b9203623](audio/voice/cuts/E1.14.json) |
| E1.19 | Vince | line | rest.E1.m02.take1 | 556 | [Levelled b6a350ca5def](audio/voice/cuts/levelled/E1.19.wav) | [JSON db928bc1a8cc](audio/voice/cuts/E1.19.json) |
| E1.20 | Donnie | line | rest.E1.m02.take1 | 556 | [WAV f3e5ef8b7023](audio/voice/cuts/E1.20.wav) | [JSON bfd9365f2b78](audio/voice/cuts/E1.20.json) |
| E1.21 | Sal | line | rest.E1.m02.take1 | 556 | [Levelled 48579b1d320d](audio/voice/cuts/levelled/E1.21.wav) | [JSON 7b04e34cb5c5](audio/voice/cuts/E1.21.json) |
| E1.22 | Sal | line | rest.E1.m02.take1 | 556 | [WAV d81662f1174a](audio/voice/cuts/E1.22.wav) | [JSON 2e45b94ebf76](audio/voice/cuts/E1.22.json) |
| E1.23 | Sal | line | rest.E1.m02.take1 | 556 | [WAV 25d3a2eb2796](audio/voice/cuts/E1.23.wav) | [JSON 65421de8d3e5](audio/voice/cuts/E1.23.json) |
| E2.01 | Sal | line | E2.01.take1 | 534 | [WAV e1047d06c05b](audio/voice/cuts/E2.01.wav) | [JSON 06a3874c78e2](audio/voice/cuts/E2.01.json) |
| E2.02 | Sal | line | E2.02.take1 | 539 | [WAV f73005fb9dc0](audio/voice/cuts/E2.02.wav) | [JSON bbc7b748055e](audio/voice/cuts/E2.02.json) |
| E2.03 | Sal | line | E2.03.take1.remake | 596 | [WAV b7c7c5e1c861](audio/voice/cuts/E2.03.wav) | [JSON 60b514fe539a](audio/voice/cuts/E2.03.json) |
| E2.04 | Sal | line | E2.04.take1 | 562 | [WAV 6c2356f29840](audio/voice/cuts/E2.04.wav) | [JSON 99976c44f3cf](audio/voice/cuts/E2.04.json) |
| E2.05 | Sal | line | E2.05.take1 | 546 | [WAV 2820a0c41ca9](audio/voice/cuts/E2.05.wav) | [JSON 914b3b7f1786](audio/voice/cuts/E2.05.json) |
| E3.02 | Sal | line | rest.E3.m01.take1 | 717 | [WAV ba570cc79668](audio/voice/cuts/E3.02.wav) | [JSON 96cee27f4733](audio/voice/cuts/E3.02.json) |
| E3.04 | Donnie | line | rest.E3.m01.take1 | 717 | [WAV 087146570065](audio/voice/cuts/E3.04.wav) | [JSON 42aa3b6a5b03](audio/voice/cuts/E3.04.json) |
| E3.07 | Vince | line | rest.E3.m01.take1 | 717 | [WAV 85d826f4ef0b](audio/voice/cuts/E3.07.wav) | [JSON 39d3f245d2e7](audio/voice/cuts/E3.07.json) |
| E4.04 | Sal | line | rest.E4.m01.take1 | 479 | [WAV 62e37ea6ce66](audio/voice/cuts/E4.04.wav) | [JSON 8e3ee714a194](audio/voice/cuts/E4.04.json) |
| E4.05 | Vince | line | rest.E4.m01.take1 | 479 | [WAV f620fdc32c9a](audio/voice/cuts/E4.05.wav) | [JSON abbb1f8f0a65](audio/voice/cuts/E4.05.json) |
| E4.06 | Donnie | line | rest.E4.m01.take1 | 479 | [WAV 6b85227cac53](audio/voice/cuts/E4.06.wav) | [JSON f22cb71f7bef](audio/voice/cuts/E4.06.json) |
| E4.07 | Sal | line | E4.07.take1 | 523 | [WAV e5771f5febc8](audio/voice/cuts/E4.07.wav) | [JSON 66eed101a415](audio/voice/cuts/E4.07.json) |
| E4.08 | Vince | line | E4.08.take1 | 446 | [WAV c7a6d12ac35d](audio/voice/cuts/E4.08.wav) | [JSON 8d688e806753](audio/voice/cuts/E4.08.json) |
| E4.09 | Donnie | line | E4.09.take1 | 543 | [WAV ea4bf5a9f028](audio/voice/cuts/E4.09.wav) | [JSON fef875d111d1](audio/voice/cuts/E4.09.json) |
| E5.01 | Sal | line | rest.E5.m01.take1 | 697 | [WAV f6beea381941](audio/voice/cuts/E5.01.wav) | [JSON f2b3bcf59a2a](audio/voice/cuts/E5.01.json) |
| E5.02 | Donnie | line | rest.E5.m01.take1 | 697 | [WAV 559bf8710aed](audio/voice/cuts/E5.02.wav) | [JSON f52c648e39d1](audio/voice/cuts/E5.02.json) |
| E5.04 | Sal | line | E5.04.take1 | 686 | [WAV 53c38b1b2d32](audio/voice/cuts/E5.04.wav) | [JSON d85f199add2e](audio/voice/cuts/E5.04.json) |
| E5.08 | Donnie | line | rest.E5.m03.take1 | 642 | [WAV 376f536030df](audio/voice/cuts/E5.08.wav) | [JSON 0cd5b87ec192](audio/voice/cuts/E5.08.json) |
| E5.09 | Vince | line | rest.E5.m03.take1 | 642 | [WAV 310c6f844c17](audio/voice/cuts/E5.09.wav) | [JSON 20b07e8f6376](audio/voice/cuts/E5.09.json) |
| E8.01 | Donnie | line | E8.01.take1 | 690 | [WAV 1024e6e35cba](audio/voice/cuts/E8.01.wav) | [JSON 307c9f97dc8b](audio/voice/cuts/E8.01.json) |
| E8.02 | Donnie | line | E8.02.take1 | 547 | [WAV 9954a844d994](audio/voice/cuts/E8.02.wav) | [JSON db69b1fffc98](audio/voice/cuts/E8.02.json) |
| E8.05 | Vince | line | rest.E8.m03.take1 | 699 | [WAV dac809b567f3](audio/voice/cuts/E8.05.wav) | [JSON e19ac4d0d09a](audio/voice/cuts/E8.05.json) |
| E8.06 | Sal | line | rest.E8.m03.take1 | 699 | [WAV 319769962cf2](audio/voice/cuts/E8.06.wav) | [JSON 1884b3290283](audio/voice/cuts/E8.06.json) |
| E8.07 | Sal | line | rest.E8.m04.take1 | 765 | [WAV 9f15c6f9559a](audio/voice/cuts/E8.07.wav) | [JSON 568915ee16ed](audio/voice/cuts/E8.07.json) |
| E8.08 | Vince | line | rest.E8.m04.take1 | 765 | [WAV ae490f0c80dc](audio/voice/cuts/E8.08.wav) | [JSON 846789ee61ec](audio/voice/cuts/E8.08.json) |
| E9.01 | Sal | line | E9.01.take1 | 528 | [WAV 4c0507066a5a](audio/voice/cuts/E9.01.wav) | [JSON ffbeb52e05e8](audio/voice/cuts/E9.01.json) |
| E9.03 | Sal | line | rest.E9.m02.take1 | 557 | [WAV 92e96eeca45d](audio/voice/cuts/E9.03.wav) | [JSON ae2e64221634](audio/voice/cuts/E9.03.json) |
| E9.04 | Donnie | line | rest.E9.m02.take1 | 557 | [Levelled 66df2cb7750d](audio/voice/cuts/levelled/E9.04.wav) | [JSON be96ae70cfd6](audio/voice/cuts/E9.04.json) |
| E9.05 | Vince | line | rest.E9.m02.take1 | 557 | [WAV f06ccda1657c](audio/voice/cuts/E9.05.wav) | [JSON 343b69fa0782](audio/voice/cuts/E9.05.json) |
| F1.01 | Sal | sound | F1.01.take1.sixth | 843 | [WAV b71fc1d89545](audio/voice/cuts/F1.01.wav) | [JSON a0b2f1533512](audio/voice/cuts/F1.01.json) |
| F1.02 | Sal | sound | F1.02.take1.fourth | 840 | [WAV 8a5e767de266](audio/voice/cuts/F1.02.wav) | [JSON b79333c7a066](audio/voice/cuts/F1.02.json) |
| F1.03 | Sal | sound | F1.03.take1 | 493 | [WAV 6dfcc647b558](audio/voice/cuts/F1.03.wav) | [JSON a57cbff96fa0](audio/voice/cuts/F1.03.json) |
| F1.04 | Sal | sound | F1.04.take1 | 494 | [WAV 11b3e08f68f1](audio/voice/cuts/F1.04.wav) | [JSON 10a9c461d035](audio/voice/cuts/F1.04.json) |
| F1.05 | Sal | sound | F1.05.take1.sixth | 832 | [WAV 49d63d5170b9](audio/voice/cuts/F1.05.wav) | [JSON f2196671d444](audio/voice/cuts/F1.05.json) |
| F1.06 | Sal | sound | F1.06.take1 | 828 | [WAV a977303a9e8f](audio/voice/cuts/F1.06.wav) | [JSON e5d6ffcf3e9e](audio/voice/cuts/F1.06.json) |
| F1.08 | Sal | sound | F1.08.take1 | 829 | [WAV e65c00b01d71](audio/voice/cuts/F1.08.wav) | [JSON 2eaf83a78fc2](audio/voice/cuts/F1.08.json) |
| F1.16 | Sal | sound | F1.16.take1 | 830 | [WAV 1c603d9172a7](audio/voice/cuts/F1.16.wav) | [JSON 28397957863a](audio/voice/cuts/F1.16.json) |
| F1.18 | Vince | sound | F1.18.take1 | 611 | [WAV 4e22caea99dc](audio/voice/cuts/F1.18.wav) | [JSON 27c4f4fef354](audio/voice/cuts/F1.18.json) |
| F1.19 | Vince | sound | F1.19.take1 | 612 | [WAV bc7bf4188000](audio/voice/cuts/F1.19.wav) | [JSON 4f35106c5b7a](audio/voice/cuts/F1.19.json) |
| F1.20 | Vince | sound | F1.20.take1.remake | 614 | [WAV e3a5027fbd6a](audio/voice/cuts/F1.20.wav) | [JSON 4e5a063a75c7](audio/voice/cuts/F1.20.json) |
| F1.22 | Vince | sound | F1.22.take1 | 615 | [WAV 6f5b2735c8e8](audio/voice/cuts/F1.22.wav) | [JSON 6296ef8fa7b0](audio/voice/cuts/F1.22.json) |
| F1.23 | Vince | sound | F1.23.take1 | 617 | [WAV 963c3e03c5ab](audio/voice/cuts/F1.23.wav) | [JSON 346f2b0168c0](audio/voice/cuts/F1.23.json) |
| F1.24 | Vince | sound | F1.24.take1 | 618 | [WAV 3324112d5fdb](audio/voice/cuts/F1.24.wav) | [JSON 4e91a545cd51](audio/voice/cuts/F1.24.json) |
| F1.25 | Vince | sound | F1.25.take1 | 619 | [WAV 4f71edf14a99](audio/voice/cuts/F1.25.wav) | [JSON d7fa829a68a5](audio/voice/cuts/F1.25.json) |
| F1.26 | Vince | sound | F1.26.take1.third | 694 | [Levelled 3b162f004cb8](audio/voice/cuts/levelled/F1.26.wav) | [JSON 6cdbd0500aa4](audio/voice/cuts/F1.26.json) |
| F1.27 | Vince | sound | F1.27.take1 | 623 | [WAV eb34e6bdf9f2](audio/voice/cuts/F1.27.wav) | [JSON cda94324f9b0](audio/voice/cuts/F1.27.json) |
| F1.29 | Vince | sound | F1.29.take1 | 625 | [Levelled 66926412c8b3](audio/voice/cuts/levelled/F1.29.wav) | [JSON bf77fa8db263](audio/voice/cuts/F1.29.json) |
| F1.31 | Donnie | sound | F1.31.take1.remake | 510 | [WAV 983eb6ee805c](audio/voice/cuts/F1.31.wav) | [JSON 6a9829756687](audio/voice/cuts/F1.31.json) |
| F1.32 | Donnie | sound | F1.32.take1 | 489 | [Levelled 97b1ba05ca23](audio/voice/cuts/levelled/F1.32.wav) | [JSON 16f6fa921c55](audio/voice/cuts/F1.32.json) |
| F1.33 | Donnie | sound | F1.33.take1 | 490 | [Levelled 0abc3b9df674](audio/voice/cuts/levelled/F1.33.wav) | [JSON efa0301c1a09](audio/voice/cuts/F1.33.json) |
| F1.34 | Donnie | sound | F1.34.take1 | 491 | [WAV 22cc9d92e16f](audio/voice/cuts/F1.34.wav) | [JSON d4fef3e04772](audio/voice/cuts/F1.34.json) |
| F1.35 | Donnie | sound | F1.35.take1 | 492 | [Levelled 5677152cfb38](audio/voice/cuts/levelled/F1.35.wav) | [JSON 934307f8b0fd](audio/voice/cuts/F1.35.json) |
| F1.45 | Donnie | sound | F1.45.take1 | 831 | [WAV a02aff3fcc9e](audio/voice/cuts/F1.45.wav) | [JSON b45d325754e4](audio/voice/cuts/F1.45.json) |
| G1.01 | Sal | line | G1.01.take1 | 779 | [WAV cebc61e2b059](audio/voice/cuts/G1.01.wav) | [JSON 00aebe19dfec](audio/voice/cuts/G1.01.json) |
| G1.02 | Sal | line | G1.02.take1 | 720 | [WAV 81d411350a3c](audio/voice/cuts/G1.02.wav) | [JSON 6362b11e6948](audio/voice/cuts/G1.02.json) |
| G1.03 | Sal | line | G1.03.take1 | 781 | [WAV f48ad84af49c](audio/voice/cuts/G1.03.wav) | [JSON 32d89fe0b2f6](audio/voice/cuts/G1.03.json) |
| G2.01 | Sal | line | G2.01.take1 | 778 | [WAV 8abae5d3a66c](audio/voice/cuts/G2.01.wav) | [JSON 7c7d1f089612](audio/voice/cuts/G2.01.json) |
| G2.02 | Sal | line | G2.02.take1 | 793 | [WAV 2f3823357cb9](audio/voice/cuts/G2.02.wav) | [JSON 0ebc9e432260](audio/voice/cuts/G2.02.json) |
| G2.03 | Sal | line | G2.03.take1 | 776 | [Levelled 08e92b09216a](audio/voice/cuts/levelled/G2.03.wav) | [JSON 0945ed6a2fec](audio/voice/cuts/G2.03.json) |
| G2.04 | Donnie | line | rest.G2.m04.take1 | 745 | [WAV 12532607be4f](audio/voice/cuts/G2.04.wav) | [JSON 4ca6b1377b00](audio/voice/cuts/G2.04.json) |
| G2.05 | Sal | line | rest.G2.m04.take1 | 745 | [WAV affa80fca778](audio/voice/cuts/G2.05.wav) | [JSON d35587e09f94](audio/voice/cuts/G2.05.json) |
| G2.06 | Sal | line | G2.06.take1 | 750 | [Levelled 8316676cab35](audio/voice/cuts/levelled/G2.06.wav) | [JSON ad0257fc9e70](audio/voice/cuts/G2.06.json) |
| G2.07 | Donnie | line | rest.G2.m06.take1 | 735 | [WAV be7fb54c00d4](audio/voice/cuts/G2.07.wav) | [JSON bdadf333aaa5](audio/voice/cuts/G2.07.json) |
| G2.08 | Sal | line | rest.G2.m06.take1 | 735 | [WAV 8cf5e85938a9](audio/voice/cuts/G2.08.wav) | [JSON 01dfcf9875ea](audio/voice/cuts/G2.08.json) |
| G3.01 | Sal | line | G3.01.take1 | 744 | [WAV d4e8beb4b6d0](audio/voice/cuts/G3.01.wav) | [JSON 36f0bd26ff64](audio/voice/cuts/G3.01.json) |
| G3.02 | Vince | line | rest.G3.m02.take1 | 689 | [WAV c90060a20cac](audio/voice/cuts/G3.02.wav) | [JSON 2e3f202cd9af](audio/voice/cuts/G3.02.json) |
| G3.03 | Donnie | line | rest.G3.m02.take1 | 689 | [WAV 58ba98f5b707](audio/voice/cuts/G3.03.wav) | [JSON 865cef655dcf](audio/voice/cuts/G3.03.json) |
| G3.04 | Sal | line | G3.04.take1 | 799 | [WAV fa584f4d9fdc](audio/voice/cuts/G3.04.wav) | [JSON fe2da67a3897](audio/voice/cuts/G3.04.json) |
| G3.05 | Vince | line | G3.05.take1 | 657 | [WAV fff22a773142](audio/voice/cuts/G3.05.wav) | [JSON 6abf90f17c9d](audio/voice/cuts/G3.05.json) |
| G3.06 | Donnie | line | G3.06.take1 | 756 | [WAV 60694e02c1a6](audio/voice/cuts/G3.06.wav) | [JSON 66e563eeedaa](audio/voice/cuts/G3.06.json) |
| G3.07 | Donnie | line | G3.07.take1 | 741 | [WAV 29731e2bba00](audio/voice/cuts/G3.07.wav) | [JSON 4728638b84a5](audio/voice/cuts/G3.07.json) |
| G3.08 | Donnie | line | G3.08.take1 | 774 | [Levelled 42a9e483e533](audio/voice/cuts/levelled/G3.08.wav) | [JSON 8ed7fae61138](audio/voice/cuts/G3.08.json) |
| G3.09 | Sal | line | G3.09.take1 | 708 | [WAV dd742a04ae39](audio/voice/cuts/G3.09.wav) | [JSON 17ef15a1c908](audio/voice/cuts/G3.09.json) |
| G3.10 | Vince | line | G3.10.take1 | 653 | [WAV 2d1e78f1b4ad](audio/voice/cuts/G3.10.wav) | [JSON adb01c6a9789](audio/voice/cuts/G3.10.json) |
| G3.11 | Sal | line | G3.11.take1 | 711 | [WAV 8cc851ae7ac7](audio/voice/cuts/G3.11.wav) | [JSON 950e7915d1a8](audio/voice/cuts/G3.11.json) |
| G3.12 | Donnie | line | G3.12.take1 | 742 | [WAV 47c04f5e9e46](audio/voice/cuts/G3.12.wav) | [JSON eb4992418c60](audio/voice/cuts/G3.12.json) |
| G3.13 | Sal | line | G3.13.take1 | 777 | [WAV 821b7a9ecf5b](audio/voice/cuts/G3.13.wav) | [JSON 4c17cec676bd](audio/voice/cuts/G3.13.json) |
| G3.14 | Sal | line | G3.14.take1 | 775 | [Levelled 642990f7e6aa](audio/voice/cuts/levelled/G3.14.wav) | [JSON 5aaa9b9d8b0b](audio/voice/cuts/G3.14.json) |
| G3.15 | Vince | line | G3.15.take1 | 683 | [WAV 7e861f00f489](audio/voice/cuts/G3.15.wav) | [JSON 76e9abf46ba0](audio/voice/cuts/G3.15.json) |
| G3.16 | Donnie | line | G3.16.take1 | 752 | [Levelled 0f63879c52fd](audio/voice/cuts/levelled/G3.16.wav) | [JSON 2919a8edae0b](audio/voice/cuts/G3.16.json) |
| G3.17 | Donnie | line | rest.G3.m16.take1 | 731 | [WAV 7ea642aa2218](audio/voice/cuts/G3.17.wav) | [JSON 84a55839e95e](audio/voice/cuts/G3.17.json) |
| G3.18 | Sal | line | rest.G3.m16.take1 | 731 | [WAV 9af39d4dd1cf](audio/voice/cuts/G3.18.wav) | [JSON fe8003db88c0](audio/voice/cuts/G3.18.json) |
| G3.19 | Donnie | line | rest.G3.m17.take1 | 700 | [WAV bd858c0fa501](audio/voice/cuts/G3.19.wav) | [JSON cf9990ef3659](audio/voice/cuts/G3.19.json) |
| G3.20 | Sal | line | rest.G3.m17.take1 | 700 | [WAV 05e499588998](audio/voice/cuts/G3.20.wav) | [JSON c6a5e6506fb1](audio/voice/cuts/G3.20.json) |
| G3.21 | Vince | line | rest.G3.m17.take1 | 700 | [WAV f4803268985e](audio/voice/cuts/G3.21.wav) | [JSON 6c4d0d99207d](audio/voice/cuts/G3.21.json) |
| G3.22 | Donnie | line | rest.G3.m18.take1 | 722 | [WAV d7d3920879ff](audio/voice/cuts/G3.22.wav) | [JSON 331388835ebd](audio/voice/cuts/G3.22.json) |
| G3.23 | Vince | line | rest.G3.m18.take1 | 722 | [WAV d28a9095a3b4](audio/voice/cuts/G3.23.wav) | [JSON 1fdd8602ae44](audio/voice/cuts/G3.23.json) |
| G4.01 | Donnie | line | rest.G4.m01.take1 | 665 | [WAV 08f0eb1e019b](audio/voice/cuts/G4.01.wav) | [JSON 5d1f36b44d55](audio/voice/cuts/G4.01.json) |
| G4.02 | Sal | line | rest.G4.m01.take1 | 665 | [WAV afcd8b15f25a](audio/voice/cuts/G4.02.wav) | [JSON 8aa45a6e5947](audio/voice/cuts/G4.02.json) |
| G4.03 | Donnie | line | G4.03.take1 | 782 | [WAV c268740c44bd](audio/voice/cuts/G4.03.wav) | [JSON 6ec4b4f6446b](audio/voice/cuts/G4.03.json) |
| G4.04 | Sal | line | G4.04.take1 | 721 | [WAV 7b10d96cedd5](audio/voice/cuts/G4.04.wav) | [JSON c34df2494a77](audio/voice/cuts/G4.04.json) |
| G4.05 | Donnie | line | rest.G4.m04.take1 | 725 | [WAV 6d7530f1f34f](audio/voice/cuts/G4.05.wav) | [JSON 15b88e9aae8a](audio/voice/cuts/G4.05.json) |
| G4.06 | Sal | line | rest.G4.m04.take1 | 725 | [WAV d25143d7d492](audio/voice/cuts/G4.06.wav) | [JSON 20904cbb04cd](audio/voice/cuts/G4.06.json) |
| G4.07 | Vince | line | rest.G4.m04.take1 | 725 | [WAV d0610991c2c3](audio/voice/cuts/G4.07.wav) | [JSON 7afb710bdb52](audio/voice/cuts/G4.07.json) |
| G4.08 | Sal | line | G4.08.take1 | 724 | [WAV 0aa51fd701c6](audio/voice/cuts/G4.08.wav) | [JSON 064ad00c9585](audio/voice/cuts/G4.08.json) |
| G4.09 | Vince | line | G4.09.take1 | 664 | [WAV 7f06e7f91115](audio/voice/cuts/G4.09.wav) | [JSON 514266970d8c](audio/voice/cuts/G4.09.json) |
| G4.10 | Donnie | line | rest.G4.m07.take1 | 740 | [WAV d0795c8e1cf3](audio/voice/cuts/G4.10.wav) | [JSON 4d4a614f43f9](audio/voice/cuts/G4.10.json) |
| G4.11 | Vince | line | rest.G4.m07.take1 | 740 | [WAV 917706859c8b](audio/voice/cuts/G4.11.wav) | [JSON 70231f25b6c0](audio/voice/cuts/G4.11.json) |
| G4.12 | Sal | line | rest.G4.m08.take1 | 719 | [WAV df1a08950fe6](audio/voice/cuts/G4.12.wav) | [JSON 02155cfc0d3a](audio/voice/cuts/G4.12.json) |
| G4.13 | Donnie | line | rest.G4.m08.take1 | 719 | [WAV 0e73eeaa3062](audio/voice/cuts/G4.13.wav) | [JSON fa77aa8901d9](audio/voice/cuts/G4.13.json) |
| G4.14 | Vince | line | rest.G4.m08.take1 | 719 | [Levelled 93c8fae26ce0](audio/voice/cuts/levelled/G4.14.wav) | [JSON 19431a73a754](audio/voice/cuts/G4.14.json) |
| G4.15 | Sal | line | G4.15.take1 | 696 | [WAV 8fe1f4f918b6](audio/voice/cuts/G4.15.wav) | [JSON ebe8d1488d76](audio/voice/cuts/G4.15.json) |
| G4.16 | Donnie | line | rest.G4.m10.take1 | 703 | [WAV 9953e8b09988](audio/voice/cuts/G4.16.wav) | [JSON 4291ab9815de](audio/voice/cuts/G4.16.json) |
| G4.17 | Vince | line | rest.G4.m10.take1 | 703 | [WAV b6e0be74e7cc](audio/voice/cuts/G4.17.wav) | [JSON 4c43fd9d88af](audio/voice/cuts/G4.17.json) |
| G4.18 | Donnie | line | rest.G4.m11.take1 | 768 | [WAV feb112f6658f](audio/voice/cuts/G4.18.wav) | [JSON bff4bb988020](audio/voice/cuts/G4.18.json) |
| G4.19 | Sal | line | rest.G4.m11.take1 | 768 | [Levelled 286fce2b4d18](audio/voice/cuts/levelled/G4.19.wav) | [JSON 19fd840c422c](audio/voice/cuts/G4.19.json) |
| G4.20 | Vince | line | G4.20.take1 | 677 | [WAV 980b91673b95](audio/voice/cuts/G4.20.wav) | [JSON 0cf9fe0280c3](audio/voice/cuts/G4.20.json) |
| G4.21 | Sal | line | G4.21.take1 | 784 | [WAV 8bb72fa8d835](audio/voice/cuts/G4.21.wav) | [JSON 99f1ed99ef96](audio/voice/cuts/G4.21.json) |
| G4.22 | Sal | line | G4.22.take1 | 710 | [WAV eb9e392543c0](audio/voice/cuts/G4.22.wav) | [JSON 2730da16d824](audio/voice/cuts/G4.22.json) |
| G4.23 | Vince | line | G4.23.take1 | 587 | [WAV 30e69c9bdac2](audio/voice/cuts/G4.23.wav) | [JSON c79fb7f4a9dc](audio/voice/cuts/G4.23.json) |
| G4.24 | Donnie | line | G4.24.take1.remake | 738 | [WAV d8de607b8c4b](audio/voice/cuts/G4.24.wav) | [JSON 7c52adba54a2](audio/voice/cuts/G4.24.json) |
| G5.01 | Sal | line | rest.G5.m01.take1.fourth | 792 | [WAV e3a130d48aa2](audio/voice/cuts/G5.01.wav) | [JSON 53fe1bcfc969](audio/voice/cuts/G5.01.json) |
| G5.02 | Donnie | line | rest.G5.m01.take1.fourth | 792 | [WAV 69219747c9ba](audio/voice/cuts/G5.02.wav) | [JSON 60db690f17d7](audio/voice/cuts/G5.02.json) |
| G5.03 | Donnie | line | rest.G5.m02.take1 | 748 | [WAV 0b4c0ff093dc](audio/voice/cuts/G5.03.wav) | [JSON 76aa4ff677ca](audio/voice/cuts/G5.03.json) |
| G5.04 | Sal | line | rest.G5.m02.take1 | 748 | [WAV b6bb1084d900](audio/voice/cuts/G5.04.wav) | [JSON 977b97423970](audio/voice/cuts/G5.04.json) |
| G5.05 | Donnie | line | G5.05.take1 | 728 | [WAV 338aa923376e](audio/voice/cuts/G5.05.wav) | [JSON c1b6a98bd0e0](audio/voice/cuts/G5.05.json) |
| G5.06 | Vince | line | G5.06.take1 | 656 | [WAV 5fa91cfc05da](audio/voice/cuts/G5.06.wav) | [JSON c68910eb0a2e](audio/voice/cuts/G5.06.json) |
| G5.07 | Sal | line | G5.07.take1 | 751 | [WAV 5465cebb12f0](audio/voice/cuts/G5.07.wav) | [JSON cd90705ca141](audio/voice/cuts/G5.07.json) |
| G5.08 | Sal | line | G5.08.take1 | 732 | [WAV 4226434f4db7](audio/voice/cuts/G5.08.wav) | [JSON 9a4b6eca939f](audio/voice/cuts/G5.08.json) |
| G5.09 | Sal | line | G5.09.take1 | 789 | [WAV f6ecc65f2cad](audio/voice/cuts/G5.09.wav) | [JSON c4edd2f2f05c](audio/voice/cuts/G5.09.json) |
| G5.10 | Sal | line | G5.10.take1 | 785 | [WAV e9926599ede5](audio/voice/cuts/G5.10.wav) | [JSON 0c3f6f7d913d](audio/voice/cuts/G5.10.json) |
| G5.11 | Donnie | line | G5.11.take1 | 783 | [WAV 80a14f1e44e2](audio/voice/cuts/G5.11.wav) | [JSON 50835b3d375f](audio/voice/cuts/G5.11.json) |
| G5.12 | Vince | line | G5.12.take1 | 608 | [WAV 9406216c3ded](audio/voice/cuts/G5.12.wav) | [JSON 5f763034549b](audio/voice/cuts/G5.12.json) |
| G5.13 | Sal | line | rest.G5.m11.take1.remake | 715 | [WAV 586ed2a301f5](audio/voice/cuts/G5.13.wav) | [JSON 089e32fcd370](audio/voice/cuts/G5.13.json) |
| G5.14 | Donnie | line | rest.G5.m11.take1.remake | 715 | [WAV d9df47697ce3](audio/voice/cuts/G5.14.wav) | [JSON 3e83a70df33f](audio/voice/cuts/G5.14.json) |
| G5.15 | Sal | line | G5.15.take1 | 808 | [WAV a06b017cb9a6](audio/voice/cuts/G5.15.wav) | [JSON 68d6e0b299ed](audio/voice/cuts/G5.15.json) |
| G5.16 | Donnie | line | G5.16.take1 | 794 | [WAV 1286ecae047c](audio/voice/cuts/G5.16.wav) | [JSON 8360e3805302](audio/voice/cuts/G5.16.json) |
| G5.17 | Vince | line | G5.17.take1 | 671 | [WAV e41577dc5272](audio/voice/cuts/G5.17.wav) | [JSON 1483d1137dd6](audio/voice/cuts/G5.17.json) |
| G5.r01 | Sal | cue | rest.G5.m02.take1 | 748 | [WAV 9fe4f3fcf311](audio/voice/cuts/G5.r01.wav) | [JSON 822e96f9c342](audio/voice/cuts/G5.r01.json) |
| G5.r02 | Vince | cue | rest.G5.m11.take1.remake | 715 | [WAV 8271075eb1e0](audio/voice/cuts/G5.r02.wav) | [JSON 2e08ab89c819](audio/voice/cuts/G5.r02.json) |
| H1.01 | Sal | line | H1.01.take1 | 734 | [WAV db5c373313b6](audio/voice/cuts/H1.01.wav) | [JSON 71b10e969f73](audio/voice/cuts/H1.01.json) |
| H1.02 | Vince | line | H1.02.take1 | 668 | [WAV 699f3f25f9c9](audio/voice/cuts/H1.02.wav) | [JSON 99e35ae015a0](audio/voice/cuts/H1.02.json) |
| H1.03 | Donnie | line | H1.03.take1 | 739 | [WAV ec2d29414c54](audio/voice/cuts/H1.03.wav) | [JSON e814b0fd253c](audio/voice/cuts/H1.03.json) |
| H1.04 | Sal | line | H1.04.take1 | 769 | [WAV a78af794e67e](audio/voice/cuts/H1.04.wav) | [JSON 319bf65c232c](audio/voice/cuts/H1.04.json) |
| H1.05 | Vince | line | H1.05.take1 | 651 | [WAV 2c1d60ad9ed5](audio/voice/cuts/H1.05.wav) | [JSON 0b97dfa937a1](audio/voice/cuts/H1.05.json) |
| H1.06 | Donnie | line | H1.06.take1 | 780 | [Levelled 458486105b3f](audio/voice/cuts/levelled/H1.06.wav) | [JSON 511c06c1fc1d](audio/voice/cuts/H1.06.json) |
| H1.07 | Sal | line | H1.07.take1 | 749 | [WAV 90905696de98](audio/voice/cuts/H1.07.wav) | [JSON e97bcb13c405](audio/voice/cuts/H1.07.json) |
| H1.08 | Vince | line | H1.08.take1 | 678 | [WAV df2c26122072](audio/voice/cuts/H1.08.wav) | [JSON 0aa70ce2539c](audio/voice/cuts/H1.08.json) |
| H1.09 | Donnie | line | H1.09.take1 | 709 | [WAV 2202e91112ba](audio/voice/cuts/H1.09.wav) | [JSON 78b5afb7e388](audio/voice/cuts/H1.09.json) |
| H1.10 | Sal | line | H1.10.take1.third | 814 | [WAV 18d2dd1643bb](audio/voice/cuts/H1.10.wav) | [JSON 472a4871f602](audio/voice/cuts/H1.10.json) |
| H1.11 | Vince | line | H1.11.take1 | 675 | [WAV cf32cd93b1a0](audio/voice/cuts/H1.11.wav) | [JSON 11b6bcb4bcbb](audio/voice/cuts/H1.11.json) |
| H1.12 | Donnie | line | H1.12.take1.remake | 754 | [Levelled 09b87c58831f](audio/voice/cuts/levelled/H1.12.wav) | [JSON fe4db25854c4](audio/voice/cuts/H1.12.json) |
| H1.13 | Donnie | line | H1.13.take1 | 746 | [Levelled 6f2338165fdf](audio/voice/cuts/levelled/H1.13.wav) | [JSON ac870a191d7e](audio/voice/cuts/H1.13.json) |
| H1.14 | Vince | line | H1.14.take1 | 682 | [WAV aac7100c7c13](audio/voice/cuts/H1.14.wav) | [JSON ef1243423268](audio/voice/cuts/H1.14.json) |
| H1.15 | Sal | line | H1.15.take1.remake | 727 | [WAV 8cdd786d511c](audio/voice/cuts/H1.15.wav) | [JSON 914367a7e318](audio/voice/cuts/H1.15.json) |
| H1.16 | Sal | line | H1.16.take1 | 743 | [WAV 6b32abc368e4](audio/voice/cuts/H1.16.wav) | [JSON f2a3c1a0eeea](audio/voice/cuts/H1.16.json) |
| H1.17 | Donnie | line | H1.17.take1 | 786 | [WAV a1b530ae51ff](audio/voice/cuts/H1.17.wav) | [JSON c1d6019f504a](audio/voice/cuts/H1.17.json) |
| H2.01 | Sal | line | H2.01.take1 | 806 | [WAV a0a8100cae2d](audio/voice/cuts/H2.01.wav) | [JSON ec91bbdee50e](audio/voice/cuts/H2.01.json) |
| H2.02 | Sal | line | H2.02.take1 | 809 | [WAV 1e1284aef064](audio/voice/cuts/H2.02.wav) | [JSON bf751e75fee9](audio/voice/cuts/H2.02.json) |
| H2.03 | Sal | line | H2.03.take1 | 810 | [WAV e84e0d460572](audio/voice/cuts/H2.03.wav) | [JSON 3f2dd26afe2d](audio/voice/cuts/H2.03.json) |
| H2.04 | Vince | line | H2.04.take1 | 801 | [WAV 4f15b6e91f95](audio/voice/cuts/H2.04.wav) | [JSON cb09aa1b65d3](audio/voice/cuts/H2.04.json) |
| H2.05 | Vince | line | H2.05.take1 | 803 | [WAV f6762aefa5a0](audio/voice/cuts/H2.05.wav) | [JSON 86f3a0d6d4ea](audio/voice/cuts/H2.05.json) |
| H2.06 | Donnie | line | H2.06.take1 | 807 | [Levelled 5773c70b2b2a](audio/voice/cuts/levelled/H2.06.wav) | [JSON 51468d2fa6fd](audio/voice/cuts/H2.06.json) |
| H2.07 | Donnie | line | H2.07.take1.third | 813 | [Levelled 4e123d6746ad](audio/voice/cuts/levelled/H2.07.wav) | [JSON 9468c398bc45](audio/voice/cuts/H2.07.json) |
| H2.08 | Donnie | line | H2.08.take1 | 805 | [WAV ecb2e9b74eb2](audio/voice/cuts/H2.08.wav) | [JSON 034690597626](audio/voice/cuts/H2.08.json) |

### Effects and loops

One row per shipped piece. CSV numbers refer to all requests under the same sound ID, including rejected takes. They are not a claim that every listed request contributed to this piece. See the production record for cuts and remakes. No costs are counted here.

| Piece | Kind | Selected WAV · Git ID | Production record | CSV lines for this sound |
|---|---|---|---|---|
| ball.floor.1 | effect | [9c047840461e](audio/sfx/cuts/ball.floor.piece1.wav) | [ball.floor](audio/records/ball.floor.md) | 296, 297, 298, 299 |
| ball.floor.2 | effect | [a35ab59a614b](audio/sfx/cuts/ball.floor.piece2.wav) | [ball.floor](audio/records/ball.floor.md) | 296, 297, 298, 299 |
| ball.floor.3 | effect | [ca43c2ae7d82](audio/sfx/cuts/ball.floor.piece3.wav) | [ball.floor](audio/records/ball.floor.md) | 296, 297, 298, 299 |
| ball.floor.4 | effect | [1f1fc9637a3c](audio/sfx/cuts/ball.floor.piece4.wav) | [ball.floor](audio/records/ball.floor.md) | 296, 297, 298, 299 |
| ball.head.1 | effect | [38eb16c2246d](audio/sfx/cuts/ball.head.piece1.wav) | [ball.head](audio/records/ball.head.md) | 306, 307 |
| ball.head.2 | effect | [9e9522f197ec](audio/sfx/cuts/ball.head.piece2.wav) | [ball.head](audio/records/ball.head.md) | 306, 307 |
| ball.table.1 | effect | [e4451b19beeb](audio/sfx/cuts/ball.table.piece1.wav) | [ball.table](audio/records/ball.table.md) | 300, 301, 302 |
| ball.table.2 | effect | [b3c4c2862ba7](audio/sfx/cuts/ball.table.piece2.wav) | [ball.table](audio/records/ball.table.md) | 300, 301, 302 |
| ball.table.3 | effect | [5cc2af60f52a](audio/sfx/cuts/ball.table.piece3.wav) | [ball.table](audio/records/ball.table.md) | 300, 301, 302 |
| ball.wall.1 | effect | [67109b4cc7fa](audio/sfx/cuts/ball.wall.piece1.wav) | [ball.wall](audio/records/ball.wall.md) | 303, 304, 305 |
| ball.wall.2 | effect | [22aa1de8773d](audio/sfx/cuts/ball.wall.piece2.wav) | [ball.wall](audio/records/ball.wall.md) | 303, 304, 305 |
| ball.wall.3 | effect | [78cd8ea6bbd6](audio/sfx/cuts/ball.wall.piece3.wav) | [ball.wall](audio/records/ball.wall.md) | 303, 304, 305 |
| beads.click.1 | effect | [2509e4854ac9](audio/sfx/cuts/beads.click.piece1.wav) | [beads.click](audio/records/beads.click.md) | 202, 203, 204, 205 |
| beads.click.2 | effect | [4bd388e7d019](audio/sfx/cuts/beads.click.piece2.wav) | [beads.click](audio/records/beads.click.md) | 202, 203, 204, 205 |
| beads.click.3 | effect | [d4ed0c4a0aa8](audio/sfx/cuts/beads.click.piece3.wav) | [beads.click](audio/records/beads.click.md) | 202, 203, 204, 205 |
| beads.click.4 | effect | [03694f183e3e](audio/sfx/cuts/beads.click.piece4.wav) | [beads.click](audio/records/beads.click.md) | 202, 203, 204, 205 |
| bed.fan_motor | loop | [0d0c790505da](audio/sfx/cuts/bed.fan_motor.piece1.wav) | [bed.fan_motor](audio/records/bed.fan_motor.md) | 8 |
| bed.neon | loop | [25b2446e5f96](audio/sfx/cuts/bed.neon.piece1.wav) | [bed.neon](audio/records/bed.neon.md) | 9, 10 |
| bed.radio_static | loop | [265003ecc0c3](audio/sfx/cuts/bed.radio_static.piece1.wav) | [bed.radio_static](audio/records/bed.radio_static.md) | 12, 13 |
| bed.room_tone | loop | [119d0aa7631b](audio/sfx/cuts/bed.room_tone.piece1.wav) | [bed.room_tone](audio/records/bed.room_tone.md) | 7 |
| bed.street | loop | [2a4bf4dc7380](audio/sfx/cuts/bed.street.piece1.wav) | [bed.street](audio/records/bed.street.md) | 11 |
| beer.cap.1 | effect | [22551a14da30](audio/sfx/cuts/beer.cap.piece1.wav) | [beer.cap](audio/records/beer.cap.md) | 38, 39, 40, 224 |
| beer.crate.1 | effect | [9b5e5012057e](audio/sfx/cuts/beer.crate.piece1.wav) | [beer.crate](audio/records/beer.crate.md) | 41, 42 |
| beer.crate.2 | effect | [3d92c3327a86](audio/sfx/cuts/beer.crate.piece2.wav) | [beer.crate](audio/records/beer.crate.md) | 41, 42 |
| beer.down.1 | effect | [9f14cd3953e5](audio/sfx/cuts/beer.down.piece1.wav) | [beer.down](audio/records/beer.down.md) | 160, 161, 162 |
| beer.down.2 | effect | [00011ac1046a](audio/sfx/cuts/beer.down.piece2.wav) | [beer.down](audio/records/beer.down.md) | 160, 161, 162 |
| beer.down.3 | effect | [26839040f0a5](audio/sfx/cuts/beer.down.piece3.wav) | [beer.down](audio/records/beer.down.md) | 160, 161, 162 |
| beer.smash | effect | [3dc2c10dc153](audio/sfx/cuts/beer.smash.piece1.wav) | [beer.smash](audio/records/beer.smash.md) | 58 |
| bottle.down.1 | effect | [4539917b7b25](audio/sfx/cuts/bottle.down.piece1.wav) | [bottle.down](audio/records/bottle.down.md) | 157, 158, 159 |
| bottle.down.2 | effect | [e3b0e9511706](audio/sfx/cuts/bottle.down.piece2.wav) | [bottle.down](audio/records/bottle.down.md) | 157, 158, 159 |
| bottle.down.3 | effect | [97c87e9045ae](audio/sfx/cuts/bottle.down.piece3.wav) | [bottle.down](audio/records/bottle.down.md) | 157, 158, 159 |
| bottle.smash.1 | effect | [181cd79ccdb5](audio/sfx/cuts/bottle.smash.piece1.wav) | [bottle.smash](audio/records/bottle.smash.md) | 43, 44 |
| bottle.smash.2 | effect | [1346aa79af5c](audio/sfx/cuts/bottle.smash.piece2.wav) | [bottle.smash](audio/records/bottle.smash.md) | 43, 44 |
| camera.charge | effect | [b243abc6b209](audio/sfx/cuts/camera.charge.piece1.wav) | [camera.charge](audio/records/camera.charge.md) | 316 |
| camera.print.1 | effect | [f733b804c977](audio/sfx/cuts/camera.print.piece1.wav) | [camera.print](audio/records/camera.print.md) | 317, 318 |
| camera.print.2 | effect | [6209d69e7655](audio/sfx/cuts/camera.print.piece2.wav) | [camera.print](audio/records/camera.print.md) | 317, 318 |
| camera.shot.1 | effect | [d544174959b8](audio/sfx/cuts/camera.shot.piece1.wav) | [camera.shot](audio/records/camera.shot.md) | 314, 315, 322 |
| camera.shot.2 | effect | [44cce8b0e4cf](audio/sfx/cuts/camera.shot.piece2.wav) | [camera.shot](audio/records/camera.shot.md) | 314, 315, 322 |
| card.ranking.1 | effect | [71b9529d553c](audio/sfx/cuts/card.ranking.piece1.wav) | [card.ranking](audio/records/card.ranking.md) | 150, 151 |
| card.ranking.2 | effect | [53716fa7830b](audio/sfx/cuts/card.ranking.piece2.wav) | [card.ranking](audio/records/card.ranking.md) | 150, 151 |
| cards.deal.1 | effect | [8cd7340e6279](audio/sfx/cuts/cards.deal.piece1.wav) | [cards.deal](audio/records/cards.deal.md) | 16, 17, 225, 226, 227, 228, 229 |
| cards.deal.2 | effect | [bbbbd9be9ba8](audio/sfx/cuts/cards.deal.piece2.wav) | [cards.deal](audio/records/cards.deal.md) | 16, 17, 225, 226, 227, 228, 229 |
| cards.deal.3 | effect | [cdf00aabd4ae](audio/sfx/cuts/cards.deal.piece3.wav) | [cards.deal](audio/records/cards.deal.md) | 16, 17, 225, 226, 227, 228, 229 |
| cards.deal.4 | effect | [265235520e1c](audio/sfx/cuts/cards.deal.piece4.wav) | [cards.deal](audio/records/cards.deal.md) | 16, 17, 225, 226, 227, 228, 229 |
| cards.deal.5 | effect | [d25e5adcda01](audio/sfx/cuts/cards.deal.piece5.wav) | [cards.deal](audio/records/cards.deal.md) | 16, 17, 225, 226, 227, 228, 229 |
| cards.flip.1 | effect | [3025ee6c8380](audio/sfx/cuts/cards.flip.piece1.wav) | [cards.flip](audio/records/cards.flip.md) | 20, 21, 233, 234, 235, 236 |
| cards.flip.2 | effect | [332e46f0a682](audio/sfx/cuts/cards.flip.piece2.wav) | [cards.flip](audio/records/cards.flip.md) | 20, 21, 233, 234, 235, 236 |
| cards.flip.3 | effect | [87c0b24c357d](audio/sfx/cuts/cards.flip.piece3.wav) | [cards.flip](audio/records/cards.flip.md) | 20, 21, 233, 234, 235, 236 |
| cards.flip.4 | effect | [e9d5b7597e15](audio/sfx/cuts/cards.flip.piece4.wav) | [cards.flip](audio/records/cards.flip.md) | 20, 21, 233, 234, 235, 236 |
| cards.floor | effect | [e37300939f84](audio/sfx/cuts/cards.floor.piece1.wav) | [cards.floor](audio/records/cards.floor.md) | 57 |
| cards.overhand | effect | [cc20fc5c9e27](audio/sfx/cuts/cards.overhand.piece1.wav) | [cards.overhand](audio/records/cards.overhand.md) | 56 |
| cards.pickup.1 | effect | [bd33b973f734](audio/sfx/cuts/cards.pickup.piece1.wav) | [cards.pickup](audio/records/cards.pickup.md) | 22, 23, 237, 238, 239 |
| cards.pickup.2 | effect | [dcb8b96b0b6c](audio/sfx/cuts/cards.pickup.piece2.wav) | [cards.pickup](audio/records/cards.pickup.md) | 22, 23, 237, 238, 239 |
| cards.pickup.3 | effect | [6b3c25ed7231](audio/sfx/cuts/cards.pickup.piece3.wav) | [cards.pickup](audio/records/cards.pickup.md) | 22, 23, 237, 238, 239 |
| cards.riffle.1 | effect | [1532042ab61b](audio/sfx/cuts/cards.riffle.piece1.wav) | [cards.riffle](audio/records/cards.riffle.md) | 14, 15 |
| cards.riffle.2 | effect | [5818b9aad68e](audio/sfx/cuts/cards.riffle.piece2.wav) | [cards.riffle](audio/records/cards.riffle.md) | 14, 15 |
| cards.slide.1 | effect | [0e73ffa27b3c](audio/sfx/cuts/cards.slide.piece1.wav) | [cards.slide](audio/records/cards.slide.md) | 24, 25, 240, 241, 242, 243 |
| cards.slide.2 | effect | [bbc123cfb575](audio/sfx/cuts/cards.slide.piece2.wav) | [cards.slide](audio/records/cards.slide.md) | 24, 25, 240, 241, 242, 243 |
| cards.slide.3 | effect | [61270561e5b6](audio/sfx/cuts/cards.slide.piece3.wav) | [cards.slide](audio/records/cards.slide.md) | 24, 25, 240, 241, 242, 243 |
| cards.slide.4 | effect | [3bddb20a221a](audio/sfx/cuts/cards.slide.piece4.wav) | [cards.slide](audio/records/cards.slide.md) | 24, 25, 240, 241, 242, 243 |
| cards.toss.1 | effect | [7fb54bd089cf](audio/sfx/cuts/cards.toss.piece1.wav) | [cards.toss](audio/records/cards.toss.md) | 18, 19, 230, 231, 232 |
| cards.toss.2 | effect | [8f4657706cc9](audio/sfx/cuts/cards.toss.piece2.wav) | [cards.toss](audio/records/cards.toss.md) | 18, 19, 230, 231, 232 |
| cards.toss.3 | effect | [af73d071ab80](audio/sfx/cuts/cards.toss.piece3.wav) | [cards.toss](audio/records/cards.toss.md) | 18, 19, 230, 231, 232 |
| catch.palm.1 | effect | [dfcfe621a93c](audio/sfx/cuts/catch.palm.piece1.wav) | [catch.palm](audio/records/catch.palm.md) | 216, 217 |
| catch.palm.2 | effect | [eb62fed54c94](audio/sfx/cuts/catch.palm.piece2.wav) | [catch.palm](audio/records/catch.palm.md) | 216, 217 |
| chair.creak.1 | effect | [09dc9be203dd](audio/sfx/cuts/chair.creak.piece1.wav) | [chair.creak](audio/records/chair.creak.md) | 113, 114, 115, 116 |
| chair.creak.2 | effect | [b46760758822](audio/sfx/cuts/chair.creak.piece2.wav) | [chair.creak](audio/records/chair.creak.md) | 113, 114, 115, 116 |
| chair.creak.3 | effect | [a2c10c096a89](audio/sfx/cuts/chair.creak.piece3.wav) | [chair.creak](audio/records/chair.creak.md) | 113, 114, 115, 116 |
| chair.creak.4 | effect | [1cd945d93940](audio/sfx/cuts/chair.creak.piece4.wav) | [chair.creak](audio/records/chair.creak.md) | 113, 114, 115, 116 |
| chair.scrape.1 | effect | [9701406691f9](audio/sfx/cuts/chair.scrape.piece1.wav) | [chair.scrape](audio/records/chair.scrape.md) | 188, 189 |
| chair.scrape.2 | effect | [378be15ee9cb](audio/sfx/cuts/chair.scrape.piece2.wav) | [chair.scrape](audio/records/chair.scrape.md) | 188, 189 |
| cigar.ash.1 | effect | [af96d05925e7](audio/sfx/cuts/cigar.ash.piece1.wav) | [cigar.ash](audio/records/cigar.ash.md) | 167, 168, 169, 367, 368, 369, 370, 371 |
| cigar.ash.2 | effect | [a27307e1d37a](audio/sfx/cuts/cigar.ash.piece2.wav) | [cigar.ash](audio/records/cigar.ash.md) | 167, 168, 169, 367, 368, 369, 370, 371 |
| cigar.ash.3 | effect | [63e66ad96b28](audio/sfx/cuts/cigar.ash.piece3.wav) | [cigar.ash](audio/records/cigar.ash.md) | 167, 168, 169, 367, 368, 369, 370, 371 |
| cigar.cut.1 | effect | [a9a2e671f778](audio/sfx/cuts/cigar.cut.piece1.wav) | [cigar.cut](audio/records/cigar.cut.md) | 170, 171 |
| cigar.cut.2 | effect | [78a3f6ea4c37](audio/sfx/cuts/cigar.cut.piece2.wav) | [cigar.cut](audio/records/cigar.cut.md) | 170, 171 |
| cigar.draw.1 | effect | [b2ab60802f85](audio/sfx/cuts/cigar.draw.piece1.wav) | [cigar.draw](audio/records/cigar.draw.md) | 92, 93, 94 |
| cigar.draw.2 | effect | [f30d0a1848c6](audio/sfx/cuts/cigar.draw.piece2.wav) | [cigar.draw](audio/records/cigar.draw.md) | 92, 93, 94 |
| cigar.draw.3 | effect | [54c87439ec93](audio/sfx/cuts/cigar.draw.piece3.wav) | [cigar.draw](audio/records/cigar.draw.md) | 92, 93, 94 |
| cigar.light | effect | [ce6e3d335641](audio/sfx/cuts/cigar.light.piece1.wav) | [cigar.light](audio/records/cigar.light.md) | 59 |
| clip.buzz | loop | [8ef163368667](audio/sfx/cuts/clip.buzz.piece1.wav) | [clip.buzz](audio/records/clip.buzz.md) | 356 |
| clip.cut | loop | [f3fdde7a6504](audio/sfx/cuts/clip.cut.piece1.wav) | [clip.cut](audio/records/clip.cut.md) | 357 |
| clip.off | effect | [2ef722758fee](audio/sfx/cuts/clip.off.piece1.wav) | [clip.off](audio/records/clip.off.md) | 358 |
| clip.on | effect | [7032119f9544](audio/sfx/cuts/clip.on.piece1.wav) | [clip.on](audio/records/clip.on.md) | 355 |
| cloth.leather.1 | effect | [7081458b2b8c](audio/sfx/cuts/cloth.leather.piece1.wav) | [cloth.leather](audio/records/cloth.leather.md) | 190, 191, 192, 193 |
| cloth.leather.2 | effect | [8bb5169a4c11](audio/sfx/cuts/cloth.leather.piece2.wav) | [cloth.leather](audio/records/cloth.leather.md) | 190, 191, 192, 193 |
| cloth.leather.3 | effect | [4df9a99e1cc2](audio/sfx/cuts/cloth.leather.piece3.wav) | [cloth.leather](audio/records/cloth.leather.md) | 190, 191, 192, 193 |
| cloth.leather.4 | effect | [c3c99fc65635](audio/sfx/cuts/cloth.leather.piece4.wav) | [cloth.leather](audio/records/cloth.leather.md) | 190, 191, 192, 193 |
| cloth.satin.1 | effect | [0486546e9f65](audio/sfx/cuts/cloth.satin.piece1.wav) | [cloth.satin](audio/records/cloth.satin.md) | 198, 199, 200, 201 |
| cloth.satin.2 | effect | [307359cc6ab3](audio/sfx/cuts/cloth.satin.piece2.wav) | [cloth.satin](audio/records/cloth.satin.md) | 198, 199, 200, 201 |
| cloth.satin.3 | effect | [1c6268473cdc](audio/sfx/cuts/cloth.satin.piece3.wav) | [cloth.satin](audio/records/cloth.satin.md) | 198, 199, 200, 201 |
| cloth.satin.4 | effect | [c06c77db8687](audio/sfx/cuts/cloth.satin.piece4.wav) | [cloth.satin](audio/records/cloth.satin.md) | 198, 199, 200, 201 |
| cloth.wool.1 | effect | [4112c739314d](audio/sfx/cuts/cloth.wool.piece1.wav) | [cloth.wool](audio/records/cloth.wool.md) | 194, 195, 196, 197 |
| cloth.wool.2 | effect | [9b57126fe33e](audio/sfx/cuts/cloth.wool.piece2.wav) | [cloth.wool](audio/records/cloth.wool.md) | 194, 195, 196, 197 |
| cloth.wool.3 | effect | [1c74708ef162](audio/sfx/cuts/cloth.wool.piece3.wav) | [cloth.wool](audio/records/cloth.wool.md) | 194, 195, 196, 197 |
| cloth.wool.4 | effect | [b6b58da1f4bd](audio/sfx/cuts/cloth.wool.piece4.wav) | [cloth.wool](audio/records/cloth.wool.md) | 194, 195, 196, 197 |
| coins.break | effect | [8ada7cc86f5f](audio/sfx/cuts/coins.break.piece1.wav) | [coins.break](audio/records/coins.break.md) | 308 |
| coins.scatter.1 | effect | [606db84a5ad5](audio/sfx/cuts/coins.scatter.piece1.wav) | [coins.scatter](audio/records/coins.scatter.md) | 309, 310 |
| coins.scatter.2 | effect | [b0ea907a0385](audio/sfx/cuts/coins.scatter.piece2.wav) | [coins.scatter](audio/records/coins.scatter.md) | 309, 310 |
| coins.single.1 | effect | [d40c876c6c2a](audio/sfx/cuts/coins.single.piece1.wav) | [coins.single](audio/records/coins.single.md) | 311, 312, 313 |
| coins.single.2 | effect | [18c20d660272](audio/sfx/cuts/coins.single.piece2.wav) | [coins.single](audio/records/coins.single.md) | 311, 312, 313 |
| coins.single.3 | effect | [4dd328bb1e45](audio/sfx/cuts/coins.single.piece3.wav) | [coins.single](audio/records/coins.single.md) | 311, 312, 313 |
| crackers.fuse | effect | [0d0ac8d765f9](audio/sfx/cuts/crackers.fuse.piece1.wav) | [crackers.fuse](audio/records/crackers.fuse.md) | 336 |
| crackers.single.1 | effect | [a644821381cb](audio/sfx/cuts/crackers.single.piece1.wav) | [crackers.single](audio/records/crackers.single.md) | 340, 341, 342 |
| crackers.single.2 | effect | [d58edc0f267d](audio/sfx/cuts/crackers.single.piece2.wav) | [crackers.single](audio/records/crackers.single.md) | 340, 341, 342 |
| crackers.single.3 | effect | [0791ea99a2c3](audio/sfx/cuts/crackers.single.piece3.wav) | [crackers.single](audio/records/crackers.single.md) | 340, 341, 342 |
| crackers.string.1 | effect | [70eda0416900](audio/sfx/cuts/crackers.string.piece1.wav) | [crackers.string](audio/records/crackers.string.md) | 338, 339 |
| crackers.string.2 | effect | [fd6f85625f89](audio/sfx/cuts/crackers.string.piece2.wav) | [crackers.string](audio/records/crackers.string.md) | 338, 339 |
| darts.board.1 | effect | [4270385e70cf](audio/sfx/cuts/darts.board.piece1.wav) | [darts.board](audio/records/darts.board.md) | 287, 288, 289, 290 |
| darts.board.2 | effect | [d1f1562066ff](audio/sfx/cuts/darts.board.piece2.wav) | [darts.board](audio/records/darts.board.md) | 287, 288, 289, 290 |
| darts.board.3 | effect | [2dc1a6a9b9b5](audio/sfx/cuts/darts.board.piece3.wav) | [darts.board](audio/records/darts.board.md) | 287, 288, 289, 290 |
| darts.board.4 | effect | [54daef3a4b60](audio/sfx/cuts/darts.board.piece4.wav) | [darts.board](audio/records/darts.board.md) | 287, 288, 289, 290 |
| darts.bounce.1 | effect | [8ec7f4e700a9](audio/sfx/cuts/darts.bounce.piece1.wav) | [darts.bounce](audio/records/darts.bounce.md) | 294, 295 |
| darts.bounce.2 | effect | [148d3824b358](audio/sfx/cuts/darts.bounce.piece2.wav) | [darts.bounce](audio/records/darts.bounce.md) | 294, 295 |
| darts.wall.1 | effect | [e04bf92782a3](audio/sfx/cuts/darts.wall.piece1.wav) | [darts.wall](audio/records/darts.wall.md) | 291, 292, 293 |
| darts.wall.2 | effect | [15f1c1ccfd90](audio/sfx/cuts/darts.wall.piece2.wav) | [darts.wall](audio/records/darts.wall.md) | 291, 292, 293 |
| darts.wall.3 | effect | [5844858bb4f7](audio/sfx/cuts/darts.wall.piece3.wav) | [darts.wall](audio/records/darts.wall.md) | 291, 292, 293 |
| dice.floor.1 | effect | [952d7d3a7571](audio/sfx/cuts/dice.floor.piece1.wav) | [dice.floor](audio/records/dice.floor.md) | 60, 61, 62, 63 |
| dice.floor.2 | effect | [5c0176b3c4c6](audio/sfx/cuts/dice.floor.piece2.wav) | [dice.floor](audio/records/dice.floor.md) | 60, 61, 62, 63 |
| dice.roll.1 | effect | [f69b43898a30](audio/sfx/cuts/dice.roll.piece1.wav) | [dice.roll](audio/records/dice.roll.md) | 104, 105, 106 |
| dice.roll.2 | effect | [ff2f28173137](audio/sfx/cuts/dice.roll.piece2.wav) | [dice.roll](audio/records/dice.roll.md) | 104, 105, 106 |
| dice.roll.3 | effect | [e8e449ad279e](audio/sfx/cuts/dice.roll.piece3.wav) | [dice.roll](audio/records/dice.roll.md) | 104, 105, 106 |
| dice.shake.1 | effect | [672c0e54a507](audio/sfx/cuts/dice.shake.piece1.wav) | [dice.shake](audio/records/dice.shake.md) | 186, 187 |
| dice.shake.2 | effect | [ffe6d2f974e4](audio/sfx/cuts/dice.shake.piece2.wav) | [dice.shake](audio/records/dice.shake.md) | 186, 187 |
| drop.can_floor.1 | effect | [1864c6653d7a](audio/sfx/cuts/drop.can_floor.piece1.wav) | [drop.can_floor](audio/records/drop.can_floor.md) | 365, 366 |
| drop.can_floor.2 | effect | [57bfa0f4627b](audio/sfx/cuts/drop.can_floor.piece2.wav) | [drop.can_floor](audio/records/drop.can_floor.md) | 365, 366 |
| drop.felt.1 | effect | [af3ed8e2845f](audio/sfx/cuts/drop.felt.piece1.wav) | [drop.felt](audio/records/drop.felt.md) | 117, 118, 119 |
| drop.felt.2 | effect | [4c1c05418474](audio/sfx/cuts/drop.felt.piece2.wav) | [drop.felt](audio/records/drop.felt.md) | 117, 118, 119 |
| drop.felt.3 | effect | [337367edcd9a](audio/sfx/cuts/drop.felt.piece3.wav) | [drop.felt](audio/records/drop.felt.md) | 117, 118, 119 |
| drop.metal_floor.1 | effect | [4d3a7b2c0765](audio/sfx/cuts/drop.metal_floor.piece1.wav) | [drop.metal_floor](audio/records/drop.metal_floor.md) | 120, 121, 122 |
| drop.metal_floor.2 | effect | [d0fc6f008e9a](audio/sfx/cuts/drop.metal_floor.piece2.wav) | [drop.metal_floor](audio/records/drop.metal_floor.md) | 120, 121, 122 |
| drop.metal_floor.3 | effect | [580f881a1451](audio/sfx/cuts/drop.metal_floor.piece3.wav) | [drop.metal_floor](audio/records/drop.metal_floor.md) | 120, 121, 122 |
| drop.plastic_floor.1 | effect | [31a618dd5f22](audio/sfx/cuts/drop.plastic_floor.piece1.wav) | [drop.plastic_floor](audio/records/drop.plastic_floor.md) | 209, 210 |
| drop.plastic_floor.2 | effect | [7afcdfd2ae40](audio/sfx/cuts/drop.plastic_floor.piece2.wav) | [drop.plastic_floor](audio/records/drop.plastic_floor.md) | 209, 210 |
| drop.wall.1 | effect | [f440a0982124](audio/sfx/cuts/drop.wall.piece1.wav) | [drop.wall](audio/records/drop.wall.md) | 211, 212, 213 |
| drop.wall.2 | effect | [e53468a31330](audio/sfx/cuts/drop.wall.piece2.wav) | [drop.wall](audio/records/drop.wall.md) | 211, 212, 213 |
| drop.wall.3 | effect | [e65abba755c8](audio/sfx/cuts/drop.wall.piece3.wav) | [drop.wall](audio/records/drop.wall.md) | 211, 212, 213 |
| ext.blast | loop | [e24bd89b81f7](audio/sfx/cuts/ext.blast.piece1.wav) | [ext.blast](audio/records/ext.blast.md) | 349 |
| ext.down.1 | effect | [40ded19a486b](audio/sfx/cuts/ext.down.piece1.wav) | [ext.down](audio/records/ext.down.md) | 351, 354 |
| ext.down.2 | effect | [13ef6b30b6e5](audio/sfx/cuts/ext.down.piece2.wav) | [ext.down](audio/records/ext.down.md) | 351, 354 |
| ext.end | effect | [d0f3b035b11e](audio/sfx/cuts/ext.end.piece1.wav) | [ext.end](audio/records/ext.end.md) | 350 |
| ext.pin.1 | effect | [018c89784109](audio/sfx/cuts/ext.pin.piece1.wav) | [ext.pin](audio/records/ext.pin.md) | 346, 347 |
| ext.pin.2 | effect | [a1f254c9a916](audio/sfx/cuts/ext.pin.piece2.wav) | [ext.pin](audio/records/ext.pin.md) | 346, 347 |
| ext.start | effect | [361ddd1ae1cf](audio/sfx/cuts/ext.start.piece1.wav) | [ext.start](audio/records/ext.start.md) | 348 |
| fan.tick.1 | effect | [bcf2b03000db](audio/sfx/cuts/fan.tick.piece1.wav) | [fan.tick](audio/records/fan.tick.md) | 2, 3 |
| fan.tick.2 | effect | [6f3b762e451a](audio/sfx/cuts/fan.tick.piece2.wav) | [fan.tick](audio/records/fan.tick.md) | 2, 3 |
| fan.tick.3 | effect | [f94e9e42943b](audio/sfx/cuts/fan.tick.piece3.wav) | [fan.tick](audio/records/fan.tick.md) | 2, 3 |
| felt.brush.1 | effect | [ddc2a6a3ed6d](audio/sfx/cuts/felt.brush.piece1.wav) | [felt.brush](audio/records/felt.brush.md) | 206, 207, 208 |
| felt.brush.2 | effect | [3e85e0a09e79](audio/sfx/cuts/felt.brush.piece2.wav) | [felt.brush](audio/records/felt.brush.md) | 206, 207, 208 |
| felt.brush.3 | effect | [e8aa97ff0fbb](audio/sfx/cuts/felt.brush.piece3.wav) | [felt.brush](audio/records/felt.brush.md) | 206, 207, 208 |
| fire.ball.1 | effect | [298a97a11353](audio/sfx/cuts/fire.ball.piece1.wav) | [fire.ball](audio/records/fire.ball.md) | 332, 333 |
| fire.ball.2 | effect | [ace93c1f7b47](audio/sfx/cuts/fire.ball.piece2.wav) | [fire.ball](audio/records/fire.ball.md) | 332, 333 |
| flare.burn | loop | [5dfa580c4ae4](audio/sfx/cuts/flare.burn.piece1.wav) | [flare.burn](audio/records/flare.burn.md) | 335 |
| flare.strike | effect | [fcfdcdb00b4b](audio/sfx/cuts/flare.strike.piece1.wav) | [flare.strike](audio/records/flare.strike.md) | 334 |
| glass.bounce.1 | effect | [227b080fad6b](audio/sfx/cuts/glass.bounce.piece1.wav) | [glass.bounce](audio/records/glass.bounce.md) | 163, 164 |
| glass.bounce.2 | effect | [42f7673238ca](audio/sfx/cuts/glass.bounce.piece2.wav) | [glass.bounce](audio/records/glass.bounce.md) | 163, 164 |
| glass.clink.1 | effect | [5fbeba61febe](audio/sfx/cuts/glass.clink.piece1.wav) | [glass.clink](audio/records/glass.clink.md) | 76, 77, 78 |
| glass.clink.2 | effect | [3ede771ff6e3](audio/sfx/cuts/glass.clink.piece2.wav) | [glass.clink](audio/records/glass.clink.md) | 76, 77, 78 |
| glass.clink.3 | effect | [5f827eef6dd9](audio/sfx/cuts/glass.clink.piece3.wav) | [glass.clink](audio/records/glass.clink.md) | 76, 77, 78 |
| glass.down_felt.1 | effect | [82f2cce4c238](audio/sfx/cuts/glass.down_felt.piece1.wav) | [glass.down_felt](audio/records/glass.down_felt.md) | 72, 73, 74, 75 |
| glass.down_felt.2 | effect | [88866b16c0c5](audio/sfx/cuts/glass.down_felt.piece2.wav) | [glass.down_felt](audio/records/glass.down_felt.md) | 72, 73, 74, 75 |
| glass.down_felt.3 | effect | [9b1e8f8190a5](audio/sfx/cuts/glass.down_felt.piece3.wav) | [glass.down_felt](audio/records/glass.down_felt.md) | 72, 73, 74, 75 |
| glass.down_felt.4 | effect | [69d794b776d9](audio/sfx/cuts/glass.down_felt.piece4.wav) | [glass.down_felt](audio/records/glass.down_felt.md) | 72, 73, 74, 75 |
| glass.down_wood.1 | effect | [c99d9973c7d7](audio/sfx/cuts/glass.down_wood.piece1.wav) | [glass.down_wood](audio/records/glass.down_wood.md) | 152, 153, 154 |
| glass.down_wood.2 | effect | [c376bf9e8c9c](audio/sfx/cuts/glass.down_wood.piece2.wav) | [glass.down_wood](audio/records/glass.down_wood.md) | 152, 153, 154 |
| glass.down_wood.3 | effect | [0af87cc5fed0](audio/sfx/cuts/glass.down_wood.piece3.wav) | [glass.down_wood](audio/records/glass.down_wood.md) | 152, 153, 154 |
| glass.smash.1 | effect | [97d2ae1c862f](audio/sfx/cuts/glass.smash.piece1.wav) | [glass.smash](audio/records/glass.smash.md) | 45, 46, 47 |
| glass.smash.2 | effect | [4eb2c28463d9](audio/sfx/cuts/glass.smash.piece2.wav) | [glass.smash](audio/records/glass.smash.md) | 45, 46, 47 |
| glass.tip.1 | effect | [5ec333a690c3](audio/sfx/cuts/glass.tip.piece1.wav) | [glass.tip](audio/records/glass.tip.md) | 36, 37, 272, 273 |
| glass.tip.2 | effect | [ba79fe71c3a3](audio/sfx/cuts/glass.tip.piece2.wav) | [glass.tip](audio/records/glass.tip.md) | 36, 37, 272, 273 |
| hair.ruffle.1 | effect | [02375929853b](audio/sfx/cuts/hair.ruffle.piece1.wav) | [hair.ruffle](audio/records/hair.ruffle.md) | 214, 215 |
| hair.ruffle.2 | effect | [2db354b9a7a4](audio/sfx/cuts/hair.ruffle.piece2.wav) | [hair.ruffle](audio/records/hair.ruffle.md) | 214, 215 |
| hit.body.1 | effect | [f8df2a0bd808](audio/sfx/cuts/hit.body.piece1.wav) | [hit.body](audio/records/hit.body.md) | 132, 133, 134 |
| hit.body.2 | effect | [e90d67d42ee2](audio/sfx/cuts/hit.body.piece2.wav) | [hit.body](audio/records/hit.body.md) | 132, 133, 134 |
| hit.body.3 | effect | [d6c63e0372f8](audio/sfx/cuts/hit.body.piece3.wav) | [hit.body](audio/records/hit.body.md) | 132, 133, 134 |
| hit.head_pat.1 | effect | [7bb61cd03759](audio/sfx/cuts/hit.head_pat.piece1.wav) | [hit.head_pat](audio/records/hit.head_pat.md) | 129, 130, 131 |
| hit.head_pat.2 | effect | [52515d2c57d7](audio/sfx/cuts/hit.head_pat.piece2.wav) | [hit.head_pat](audio/records/hit.head_pat.md) | 129, 130, 131 |
| hit.head_pat.3 | effect | [1533e4b69af5](audio/sfx/cuts/hit.head_pat.piece3.wav) | [hit.head_pat](audio/records/hit.head_pat.md) | 129, 130, 131 |
| hit.pat.1 | effect | [4f1f1128b851](audio/sfx/cuts/hit.pat.piece1.wav) | [hit.pat](audio/records/hit.pat.md) | 126, 127, 128 |
| hit.pat.2 | effect | [082bd88e3f83](audio/sfx/cuts/hit.pat.piece2.wav) | [hit.pat](audio/records/hit.pat.md) | 126, 127, 128 |
| hit.pat.3 | effect | [fc22ce83adf7](audio/sfx/cuts/hit.pat.piece3.wav) | [hit.pat](audio/records/hit.pat.md) | 126, 127, 128 |
| hit.slap.1 | effect | [85f5da301524](audio/sfx/cuts/hit.slap.piece1.wav) | [hit.slap](audio/records/hit.slap.md) | 123, 124, 125 |
| hit.slap.2 | effect | [c25395edfef9](audio/sfx/cuts/hit.slap.piece2.wav) | [hit.slap](audio/records/hit.slap.md) | 123, 124, 125 |
| hit.slap.3 | effect | [4c98a1f2d4d2](audio/sfx/cuts/hit.slap.piece3.wav) | [hit.slap](audio/records/hit.slap.md) | 123, 124, 125 |
| keys.drop.1 | effect | [b312d506bc75](audio/sfx/cuts/keys.drop.piece1.wav) | [keys.drop](audio/records/keys.drop.md) | 70, 71 |
| keys.drop.2 | effect | [72c8d80f717d](audio/sfx/cuts/keys.drop.piece2.wav) | [keys.drop](audio/records/keys.drop.md) | 70, 71 |
| keys.handle.1 | effect | [ca9b0fb70565](audio/sfx/cuts/keys.handle.piece1.wav) | [keys.handle](audio/records/keys.handle.md) | 145, 146 |
| keys.handle.2 | effect | [1e192f8e3403](audio/sfx/cuts/keys.handle.piece2.wav) | [keys.handle](audio/records/keys.handle.md) | 145, 146 |
| lamp.chain.1 | effect | [a13b4ae53f42](audio/sfx/cuts/lamp.chain.piece1.wav) | [lamp.chain](audio/records/lamp.chain.md) | 107, 108, 109 |
| lamp.chain.2 | effect | [8dac68da7c32](audio/sfx/cuts/lamp.chain.piece2.wav) | [lamp.chain](audio/records/lamp.chain.md) | 107, 108, 109 |
| lamp.chain.3 | effect | [686db463c593](audio/sfx/cuts/lamp.chain.piece3.wav) | [lamp.chain](audio/records/lamp.chain.md) | 107, 108, 109 |
| lamp.swing | effect | [4c09c8466c58](audio/sfx/cuts/lamp.swing.piece1.wav) | [lamp.swing](audio/records/lamp.swing.md) | 64 |
| lighter.close.1 | effect | [d1a02dc7489c](audio/sfx/cuts/lighter.close.piece1.wav) | [lighter.close](audio/records/lighter.close.md) | 89, 90, 91 |
| lighter.close.2 | effect | [8b54779bf6aa](audio/sfx/cuts/lighter.close.piece2.wav) | [lighter.close](audio/records/lighter.close.md) | 89, 90, 91 |
| lighter.close.3 | effect | [76e5f0aa12dc](audio/sfx/cuts/lighter.close.piece3.wav) | [lighter.close](audio/records/lighter.close.md) | 89, 90, 91 |
| lighter.flame | loop | [0cad9fdb3fd3](audio/sfx/cuts/lighter.flame.piece1.wav) | [lighter.flame](audio/records/lighter.flame.md) | 51 |
| lighter.miss.1 | effect | [b223504c7aa0](audio/sfx/cuts/lighter.miss.piece1.wav) | [lighter.miss](audio/records/lighter.miss.md) | 165, 166 |
| lighter.miss.2 | effect | [8ebbec611462](audio/sfx/cuts/lighter.miss.piece2.wav) | [lighter.miss](audio/records/lighter.miss.md) | 165, 166 |
| lighter.open.1 | effect | [955ae6c06974](audio/sfx/cuts/lighter.open.piece1.wav) | [lighter.open](audio/records/lighter.open.md) | 83, 84, 85 |
| lighter.open.2 | effect | [f3c84ab4951b](audio/sfx/cuts/lighter.open.piece2.wav) | [lighter.open](audio/records/lighter.open.md) | 83, 84, 85 |
| lighter.open.3 | effect | [68301fa4667a](audio/sfx/cuts/lighter.open.piece3.wav) | [lighter.open](audio/records/lighter.open.md) | 83, 84, 85 |
| lighter.strike.1 | effect | [79bf046c4b7b](audio/sfx/cuts/lighter.strike.piece1.wav) | [lighter.strike](audio/records/lighter.strike.md) | 86, 87, 88 |
| lighter.strike.2 | effect | [4758237348cd](audio/sfx/cuts/lighter.strike.piece2.wav) | [lighter.strike](audio/records/lighter.strike.md) | 86, 87, 88 |
| lighter.strike.3 | effect | [2a59c0dbc41a](audio/sfx/cuts/lighter.strike.piece3.wav) | [lighter.strike](audio/records/lighter.strike.md) | 86, 87, 88 |
| liquid.poured | effect | [78872b8e8ec1](audio/sfx/cuts/liquid.poured.piece1.wav) | [liquid.poured](audio/records/liquid.poured.md) | 50 |
| liquid.thrown.1 | effect | [47bfa67334c6](audio/sfx/cuts/liquid.thrown.piece1.wav) | [liquid.thrown](audio/records/liquid.thrown.md) | 48, 49 |
| liquid.thrown.2 | effect | [fb0ebf8b9204](audio/sfx/cuts/liquid.thrown.piece2.wav) | [liquid.thrown](audio/records/liquid.thrown.md) | 48, 49 |
| menu.pick.1 | effect | [eabff266a9e3](audio/sfx/cuts/menu.pick.piece1.wav) | [menu.pick](audio/records/menu.pick.md) | 276, 277 |
| menu.pick.2 | effect | [8e62c13ff402](audio/sfx/cuts/menu.pick.piece2.wav) | [menu.pick](audio/records/menu.pick.md) | 276, 277 |
| menu.tap.1 | effect | [b03fef19db44](audio/sfx/cuts/menu.tap.piece1.wav) | [menu.tap](audio/records/menu.tap.md) | 278, 279, 280, 281 |
| menu.tap.2 | effect | [103f0316b5b2](audio/sfx/cuts/menu.tap.piece2.wav) | [menu.tap](audio/records/menu.tap.md) | 278, 279, 280, 281 |
| menu.tap.3 | effect | [38885d185650](audio/sfx/cuts/menu.tap.piece3.wav) | [menu.tap](audio/records/menu.tap.md) | 278, 279, 280, 281 |
| menu.tap.4 | effect | [d1e7f71ac4dc](audio/sfx/cuts/menu.tap.piece4.wav) | [menu.tap](audio/records/menu.tap.md) | 278, 279, 280, 281 |
| money.drop.1 | effect | [5abb26ab9079](audio/sfx/cuts/money.drop.piece1.wav) | [money.drop](audio/records/money.drop.md) | 28, 275 |
| money.drop.2 | effect | [e0a343c40679](audio/sfx/cuts/money.drop.piece2.wav) | [money.drop](audio/records/money.drop.md) | 28, 275 |
| money.drop.3 | effect | [ab96b463f991](audio/sfx/cuts/money.drop.piece3.wav) | [money.drop](audio/records/money.drop.md) | 28, 275 |
| money.drop.4 | effect | [fe8243e093bc](audio/sfx/cuts/money.drop.piece4.wav) | [money.drop](audio/records/money.drop.md) | 28, 275 |
| money.handle.1 | effect | [4e2053c7199c](audio/sfx/cuts/money.handle.piece1.wav) | [money.handle](audio/records/money.handle.md) | 140, 141, 142 |
| money.handle.2 | effect | [ca06b96e7113](audio/sfx/cuts/money.handle.piece2.wav) | [money.handle](audio/records/money.handle.md) | 140, 141, 142 |
| money.handle.3 | effect | [b75b9d5b9eaf](audio/sfx/cuts/money.handle.piece3.wav) | [money.handle](audio/records/money.handle.md) | 140, 141, 142 |
| money.jacket.1 | effect | [cd31b447c55b](audio/sfx/cuts/money.jacket.piece1.wav) | [money.jacket](audio/records/money.jacket.md) | 143, 144 |
| money.jacket.2 | effect | [83144b59b4bb](audio/sfx/cuts/money.jacket.piece2.wav) | [money.jacket](audio/records/money.jacket.md) | 143, 144 |
| money.push.1 | effect | [faff474366b2](audio/sfx/cuts/money.push.piece1.wav) | [money.push](audio/records/money.push.md) | 26, 27, 244, 245, 246, 247 |
| money.push.2 | effect | [58ee04b55e42](audio/sfx/cuts/money.push.piece2.wav) | [money.push](audio/records/money.push.md) | 26, 27, 244, 245, 246, 247 |
| money.push.3 | effect | [21b800572d8e](audio/sfx/cuts/money.push.piece3.wav) | [money.push](audio/records/money.push.md) | 26, 27, 244, 245, 246, 247 |
| money.push.4 | effect | [d89fed4cc14d](audio/sfx/cuts/money.push.piece4.wav) | [money.push](audio/records/money.push.md) | 26, 27, 244, 245, 246, 247 |
| money.rake.1 | effect | [1de6988e6948](audio/sfx/cuts/money.rake.piece1.wav) | [money.rake](audio/records/money.rake.md) | 29, 30 |
| money.rake.2 | effect | [b610a3938fca](audio/sfx/cuts/money.rake.piece2.wav) | [money.rake](audio/records/money.rake.md) | 29, 30 |
| money.roll.1 | effect | [3396eda96e3d](audio/sfx/cuts/money.roll.piece1.wav) | [money.roll](audio/records/money.roll.md) | 137, 138, 139 |
| money.roll.2 | effect | [7ed4071d22cb](audio/sfx/cuts/money.roll.piece2.wav) | [money.roll](audio/records/money.roll.md) | 137, 138, 139 |
| money.roll.3 | effect | [c734ef5c99cd](audio/sfx/cuts/money.roll.piece3.wav) | [money.roll](audio/records/money.roll.md) | 137, 138, 139 |
| neon.flicker.1 | effect | [8bff15c75fa0](audio/sfx/cuts/neon.flicker.piece1.wav) | [neon.flicker](audio/records/neon.flicker.md) | 135, 136 |
| neon.flicker.2 | effect | [035ec0e11586](audio/sfx/cuts/neon.flicker.piece2.wav) | [neon.flicker](audio/records/neon.flicker.md) | 135, 136 |
| peanut.ashtray.1 | effect | [1044f1632401](audio/sfx/cuts/peanut.ashtray.piece1.wav) | [peanut.ashtray](audio/records/peanut.ashtray.md) | 181, 182, 374, 375 |
| peanut.ashtray.2 | effect | [1bdbde05d2d8](audio/sfx/cuts/peanut.ashtray.piece2.wav) | [peanut.ashtray](audio/records/peanut.ashtray.md) | 181, 182, 374, 375 |
| peanut.bowl.1 | effect | [2356606dfd4b](audio/sfx/cuts/peanut.bowl.piece1.wav) | [peanut.bowl](audio/records/peanut.bowl.md) | 172, 173, 174 |
| peanut.bowl.2 | effect | [6424576a9173](audio/sfx/cuts/peanut.bowl.piece2.wav) | [peanut.bowl](audio/records/peanut.bowl.md) | 172, 173, 174 |
| peanut.bowl.3 | effect | [b15282743eae](audio/sfx/cuts/peanut.bowl.piece3.wav) | [peanut.bowl](audio/records/peanut.bowl.md) | 172, 173, 174 |
| peanut.crack.1 | effect | [0d4cc2ecc7e4](audio/sfx/cuts/peanut.crack.piece1.wav) | [peanut.crack](audio/records/peanut.crack.md) | 95, 96, 97, 98 |
| peanut.crack.2 | effect | [30f7ff8fc69b](audio/sfx/cuts/peanut.crack.piece2.wav) | [peanut.crack](audio/records/peanut.crack.md) | 95, 96, 97, 98 |
| peanut.crack.3 | effect | [6e02161ae49e](audio/sfx/cuts/peanut.crack.piece3.wav) | [peanut.crack](audio/records/peanut.crack.md) | 95, 96, 97, 98 |
| peanut.crack.4 | effect | [99fc7f928bd6](audio/sfx/cuts/peanut.crack.piece4.wav) | [peanut.crack](audio/records/peanut.crack.md) | 95, 96, 97, 98 |
| peanut.crunch.1 | effect | [c81f05f377a3](audio/sfx/cuts/peanut.crunch.piece1.wav) | [peanut.crunch](audio/records/peanut.crunch.md) | 175, 176, 177 |
| peanut.crunch.2 | effect | [259c4850dd6c](audio/sfx/cuts/peanut.crunch.piece2.wav) | [peanut.crunch](audio/records/peanut.crunch.md) | 175, 176, 177 |
| peanut.crunch.3 | effect | [84d3ecc572e8](audio/sfx/cuts/peanut.crunch.piece3.wav) | [peanut.crunch](audio/records/peanut.crunch.md) | 175, 176, 177 |
| peanut.head.1 | effect | [319a4fd5fcb5](audio/sfx/cuts/peanut.head.piece1.wav) | [peanut.head](audio/records/peanut.head.md) | 99, 100, 101 |
| peanut.head.2 | effect | [34dc2279c35b](audio/sfx/cuts/peanut.head.piece2.wav) | [peanut.head](audio/records/peanut.head.md) | 99, 100, 101 |
| peanut.head.3 | effect | [b844300d3f82](audio/sfx/cuts/peanut.head.piece3.wav) | [peanut.head](audio/records/peanut.head.md) | 99, 100, 101 |
| peanut.land.1 | effect | [1921c8585813](audio/sfx/cuts/peanut.land.piece1.wav) | [peanut.land](audio/records/peanut.land.md) | 183, 184, 185 |
| peanut.land.2 | effect | [ebeb457ee200](audio/sfx/cuts/peanut.land.piece2.wav) | [peanut.land](audio/records/peanut.land.md) | 183, 184, 185 |
| peanut.land.3 | effect | [98a3f5fac30d](audio/sfx/cuts/peanut.land.piece3.wav) | [peanut.land](audio/records/peanut.land.md) | 183, 184, 185 |
| peanut.leather.1 | effect | [75dc45fff601](audio/sfx/cuts/peanut.leather.piece1.wav) | [peanut.leather](audio/records/peanut.leather.md) | 178, 179, 180 |
| peanut.leather.2 | effect | [52af35105416](audio/sfx/cuts/peanut.leather.piece2.wav) | [peanut.leather](audio/records/peanut.leather.md) | 178, 179, 180 |
| peanut.leather.3 | effect | [5346b06ffd4f](audio/sfx/cuts/peanut.leather.piece3.wav) | [peanut.leather](audio/records/peanut.leather.md) | 178, 179, 180 |
| peanut.plop.1 | effect | [50b87af7fd11](audio/sfx/cuts/peanut.plop.piece1.wav) | [peanut.plop](audio/records/peanut.plop.md) | 102, 103 |
| peanut.plop.2 | effect | [9eb86b34fbc4](audio/sfx/cuts/peanut.plop.piece2.wav) | [peanut.plop](audio/records/peanut.plop.md) | 102, 103 |
| pour.end.1 | effect | [f06bc3b9d403](audio/sfx/cuts/pour.end.piece1.wav) | [pour.end](audio/records/pour.end.md) | 155, 156 |
| pour.end.2 | effect | [3388b22a8a6d](audio/sfx/cuts/pour.end.piece2.wav) | [pour.end](audio/records/pour.end.md) | 155, 156 |
| pour.glug.1 | effect | [5b96aacddc28](audio/sfx/cuts/pour.glug.piece1.wav) | [pour.glug](audio/records/pour.glug.md) | 79, 80, 81, 82 |
| pour.glug.2 | effect | [27dc1797db45](audio/sfx/cuts/pour.glug.piece2.wav) | [pour.glug](audio/records/pour.glug.md) | 79, 80, 81, 82 |
| pour.glug.3 | effect | [335e478bcbda](audio/sfx/cuts/pour.glug.piece3.wav) | [pour.glug](audio/records/pour.glug.md) | 79, 80, 81, 82 |
| pour.glug.4 | effect | [cc44f6a4bec2](audio/sfx/cuts/pour.glug.piece4.wav) | [pour.glug](audio/records/pour.glug.md) | 79, 80, 81, 82 |
| pour.overflow | effect | [5eb5745137a4](audio/sfx/cuts/pour.overflow.piece1.wav) | [pour.overflow](audio/records/pour.overflow.md) | 35 |
| pour.short.1 | effect | [4c0cfcd99e9a](audio/sfx/cuts/pour.short.piece1.wav) | [pour.short](audio/records/pour.short.md) | 31, 32 |
| pour.short.2 | effect | [83fb6a488e5e](audio/sfx/cuts/pour.short.piece2.wav) | [pour.short](audio/records/pour.short.md) | 31, 32 |
| pour.stream | loop | [9d305b24af3b](audio/sfx/cuts/pour.stream.piece1.wav) | [pour.stream](audio/records/pour.stream.md) | 33, 34 |
| rocket.launch.1 | effect | [ffc720adbe8c](audio/sfx/cuts/rocket.launch.piece1.wav) | [rocket.launch](audio/records/rocket.launch.md) | 343, 344, 352, 353, 825 |
| rocket.skitter | effect | [867a3be4ae48](audio/sfx/cuts/rocket.skitter.piece1.wav) | [rocket.skitter](audio/records/rocket.skitter.md) | 345 |
| shop.slide.1 | effect | [34ca0df6cc09](audio/sfx/cuts/shop.slide.piece1.wav) | [shop.slide](audio/records/shop.slide.md) | 284, 285, 286 |
| shop.slide.2 | effect | [d5a976ae5574](audio/sfx/cuts/shop.slide.piece2.wav) | [shop.slide](audio/records/shop.slide.md) | 284, 285, 286 |
| shop.slide.3 | effect | [1f94301df1d6](audio/sfx/cuts/shop.slide.piece3.wav) | [shop.slide](audio/records/shop.slide.md) | 284, 285, 286 |
| shop.under.1 | effect | [21f2fb8f388d](audio/sfx/cuts/shop.under.piece1.wav) | [shop.under](audio/records/shop.under.md) | 282, 283 |
| shop.under.2 | effect | [b0510a725888](audio/sfx/cuts/shop.under.piece2.wav) | [shop.under](audio/records/shop.under.md) | 282, 283 |
| spray.burst.1 | effect | [1c1d750047fb](audio/sfx/cuts/spray.burst.piece1.wav) | [spray.burst](audio/records/spray.burst.md) | 326, 327, 328 |
| spray.burst.2 | effect | [f49886edf384](audio/sfx/cuts/spray.burst.piece2.wav) | [spray.burst](audio/records/spray.burst.md) | 326, 327, 328 |
| spray.burst.3 | effect | [06ef3668759f](audio/sfx/cuts/spray.burst.piece3.wav) | [spray.burst](audio/records/spray.burst.md) | 326, 327, 328 |
| spray.shake.1 | effect | [08c84e675bd8](audio/sfx/cuts/spray.shake.piece1.wav) | [spray.shake](audio/records/spray.shake.md) | 330, 331 |
| spray.shake.2 | effect | [f762937b1929](audio/sfx/cuts/spray.shake.piece2.wav) | [spray.shake](audio/records/spray.shake.md) | 330, 331 |
| spray.stream | loop | [e8d8e677239f](audio/sfx/cuts/spray.stream.piece1.wav) | [spray.stream](audio/records/spray.stream.md) | 329 |
| street.car_pass.1 | effect | [f90966a69866](audio/sfx/cuts/street.car_pass.piece1.wav) | [street.car_pass](audio/records/street.car_pass.md) | 52, 53 |
| street.car_pass.2 | effect | [6277d625cd43](audio/sfx/cuts/street.car_pass.piece2.wav) | [street.car_pass](audio/records/street.car_pass.md) | 52, 53 |
| street.horn_far | effect | [beaf9cec8327](audio/sfx/cuts/street.horn_far.piece1.wav) | [street.horn_far](audio/records/street.horn_far.md) | 54 |
| street.siren_pass | effect | [390aee1ff96d](audio/sfx/cuts/street.siren_pass.piece1.wav) | [street.siren_pass](audio/records/street.siren_pass.md) | 55 |
| table.fingertap | effect | [aba1443f914f](audio/sfx/cuts/table.fingertap.piece1.wav) | [table.fingertap](audio/records/table.fingertap.md) | 835 |
| table.knock.1 | effect | [e99cde314446](audio/sfx/cuts/table.knock.piece1.wav) | [table.knock](audio/records/table.knock.md) | 66, 67, 68, 69 |
| table.knock.2 | effect | [7d7015056cf3](audio/sfx/cuts/table.knock.piece2.wav) | [table.knock](audio/records/table.knock.md) | 66, 67, 68, 69 |
| table.knock.3 | effect | [3efea0c07d42](audio/sfx/cuts/table.knock.piece3.wav) | [table.knock](audio/records/table.knock.md) | 66, 67, 68, 69 |
| table.knock.4 | effect | [21ea4e78ee16](audio/sfx/cuts/table.knock.piece4.wav) | [table.knock](audio/records/table.knock.md) | 66, 67, 68, 69 |
| table.slap.1 | effect | [90d4f671d2b9](audio/sfx/cuts/table.slap.piece1.wav) | [table.slap](audio/records/table.slap.md) | 147, 148, 149 |
| table.slap.2 | effect | [838008e6fadf](audio/sfx/cuts/table.slap.piece2.wav) | [table.slap](audio/records/table.slap.md) | 147, 148, 149 |
| table.slap.3 | effect | [775fa83bce6d](audio/sfx/cuts/table.slap.piece3.wav) | [table.slap](audio/records/table.slap.md) | 147, 148, 149 |
| tape.buttons.1 | effect | [b08e302d12c5](audio/sfx/cuts/tape.buttons.piece1.wav) | [tape.buttons](audio/records/tape.buttons.md) | 319, 320, 321, 323 |
| tape.buttons.2 | effect | [052c632f4678](audio/sfx/cuts/tape.buttons.piece2.wav) | [tape.buttons](audio/records/tape.buttons.md) | 319, 320, 321, 323 |
| tape.buttons.3 | effect | [a20e267fb721](audio/sfx/cuts/tape.buttons.piece3.wav) | [tape.buttons](audio/records/tape.buttons.md) | 319, 320, 321, 323 |
| tape.buttons.4 | effect | [96c16ee97915](audio/sfx/cuts/tape.buttons.piece4.wav) | [tape.buttons](audio/records/tape.buttons.md) | 319, 320, 321, 323 |
| tape.hiss | loop | [adbc25369515](audio/sfx/cuts/tape.hiss.piece1.wav) | [tape.hiss](audio/records/tape.hiss.md) | 325 |
| tonic.grow.1 | effect | [acc947740465](audio/sfx/cuts/tonic.grow.piece1.wav) | [tonic.grow](audio/records/tonic.grow.md) | 363, 364 |
| tonic.grow.2 | effect | [40ecda420642](audio/sfx/cuts/tonic.grow.piece2.wav) | [tonic.grow](audio/records/tonic.grow.md) | 363, 364 |
| tonic.open.1 | effect | [0526855ae406](audio/sfx/cuts/tonic.open.piece1.wav) | [tonic.open](audio/records/tonic.open.md) | 359, 360 |
| tonic.open.2 | effect | [17d08859bd82](audio/sfx/cuts/tonic.open.piece2.wav) | [tonic.open](audio/records/tonic.open.md) | 359, 360 |
| tonic.splash.1 | effect | [a28cecad97e7](audio/sfx/cuts/tonic.splash.piece1.wav) | [tonic.splash](audio/records/tonic.splash.md) | 361, 362 |
| tonic.splash.2 | effect | [ed024b38e8fc](audio/sfx/cuts/tonic.splash.piece2.wav) | [tonic.splash](audio/records/tonic.splash.md) | 361, 362 |
| watch.button.1 | effect | [23251b20999e](audio/sfx/cuts/watch.button.piece1.wav) | [watch.button](audio/records/watch.button.md) | 110, 111, 112, 372, 373 |
| watch.button.2 | effect | [ce60abda30bb](audio/sfx/cuts/watch.button.piece2.wav) | [watch.button](audio/records/watch.button.md) | 110, 111, 112, 372, 373 |
| watch.button.3 | effect | [717ee54199a4](audio/sfx/cuts/watch.button.piece3.wav) | [watch.button](audio/records/watch.button.md) | 110, 111, 112, 372, 373 |

### Other audio edits

These files remain under the two cut directories but are not the WAV paths selected by the manifest. Some are earlier versions of lines that ship as levelled edits. Neither storage here nor a matching name establishes that a particular version passed review. Source takes and separate audition files in [trials](audio/trials/) are not counted as shipped pieces.

Of the 84 edits below, 66 have corresponding levelled versions in the manifest, 13 are in the voice folder named `other`, and four are first cuts of money.drop. The remaining edit is [F1.17](audio/voice/cuts/F1.17.json), from `F1.17.take1.fourth` on CSV line 841. Its four requests are in the ledger but the [missing-takes register](src/sound/UNBUILT.md) still lists the sound as unavailable for playback.

| Stored edit | Git ID | Related record |
|---|---|---|
| [sfx/cuts/first-cut/money.drop.piece1.wav](audio/sfx/cuts/first-cut/money.drop.piece1.wav) | 5abb26ab9079 | [money.drop](audio/records/money.drop.md) |
| [sfx/cuts/first-cut/money.drop.piece2.wav](audio/sfx/cuts/first-cut/money.drop.piece2.wav) | e0a343c40679 | [money.drop](audio/records/money.drop.md) |
| [sfx/cuts/first-cut/money.drop.piece3.wav](audio/sfx/cuts/first-cut/money.drop.piece3.wav) | eac59f5e3977 | [money.drop](audio/records/money.drop.md) |
| [sfx/cuts/first-cut/money.drop.piece4.wav](audio/sfx/cuts/first-cut/money.drop.piece4.wav) | ab96b463f991 | [money.drop](audio/records/money.drop.md) |
| [voice/cuts/A13.08b.wav](audio/voice/cuts/A13.08b.wav) | 6e8eb6675232 | [A13.08b](audio/voice/cuts/A13.08b.json) |
| [voice/cuts/A2.01.wav](audio/voice/cuts/A2.01.wav) | 33f9c2c43560 | [A2.01](audio/voice/cuts/A2.01.json) |
| [voice/cuts/A5.14.wav](audio/voice/cuts/A5.14.wav) | a2cf20c4b0aa | [A5.14](audio/voice/cuts/A5.14.json) |
| [voice/cuts/A7.13.wav](audio/voice/cuts/A7.13.wav) | d13ec6e624e6 | [A7.13](audio/voice/cuts/A7.13.json) |
| [voice/cuts/A7.14.wav](audio/voice/cuts/A7.14.wav) | 2c71473cfe41 | [A7.14](audio/voice/cuts/A7.14.json) |
| [voice/cuts/A8.07.wav](audio/voice/cuts/A8.07.wav) | 9039533319a5 | [A8.07](audio/voice/cuts/A8.07.json) |
| [voice/cuts/A8.10.wav](audio/voice/cuts/A8.10.wav) | f01e501a7429 | [A8.10](audio/voice/cuts/A8.10.json) |
| [voice/cuts/A9.20.wav](audio/voice/cuts/A9.20.wav) | 5b0921f198d4 | [A9.20](audio/voice/cuts/A9.20.json) |
| [voice/cuts/A9.24.wav](audio/voice/cuts/A9.24.wav) | 2c690b65bb46 | [A9.24](audio/voice/cuts/A9.24.json) |
| [voice/cuts/A9.27.wav](audio/voice/cuts/A9.27.wav) | ddfa212f6f35 | [A9.27](audio/voice/cuts/A9.27.json) |
| [voice/cuts/A9.30.wav](audio/voice/cuts/A9.30.wav) | 26ad1774c18b | [A9.30](audio/voice/cuts/A9.30.json) |
| [voice/cuts/B12.07.wav](audio/voice/cuts/B12.07.wav) | 0d24c7343c78 | [B12.07](audio/voice/cuts/B12.07.json) |
| [voice/cuts/B12.13.wav](audio/voice/cuts/B12.13.wav) | 13d6e5b52f7b | [B12.13](audio/voice/cuts/B12.13.json) |
| [voice/cuts/B2.03.wav](audio/voice/cuts/B2.03.wav) | d034fe666f4c | [B2.03](audio/voice/cuts/B2.03.json) |
| [voice/cuts/B2.15.wav](audio/voice/cuts/B2.15.wav) | 2f5a5351fc49 | [B2.15](audio/voice/cuts/B2.15.json) |
| [voice/cuts/B5.07.wav](audio/voice/cuts/B5.07.wav) | ef7e91001c01 | [B5.07](audio/voice/cuts/B5.07.json) |
| [voice/cuts/B6.01.wav](audio/voice/cuts/B6.01.wav) | c0f6701f88e4 | [B6.01](audio/voice/cuts/B6.01.json) |
| [voice/cuts/B7.07.wav](audio/voice/cuts/B7.07.wav) | 3dd90a446d2b | [B7.07](audio/voice/cuts/B7.07.json) |
| [voice/cuts/B7.17.wav](audio/voice/cuts/B7.17.wav) | fcfef176a5f9 | [B7.17](audio/voice/cuts/B7.17.json) |
| [voice/cuts/B8.11.wav](audio/voice/cuts/B8.11.wav) | cfe5e29d7dc7 | [B8.11](audio/voice/cuts/B8.11.json) |
| [voice/cuts/C10.r01.wav](audio/voice/cuts/C10.r01.wav) | a95c71c83532 | [C10.r01](audio/voice/cuts/C10.r01.json) |
| [voice/cuts/C11.13.wav](audio/voice/cuts/C11.13.wav) | 381a4bc01b01 | [C11.13](audio/voice/cuts/C11.13.json) |
| [voice/cuts/C6.04.wav](audio/voice/cuts/C6.04.wav) | 70b43788a98e | [C6.04](audio/voice/cuts/C6.04.json) |
| [voice/cuts/C6.19.wav](audio/voice/cuts/C6.19.wav) | 937116605470 | [C6.19](audio/voice/cuts/C6.19.json) |
| [voice/cuts/C6.20.wav](audio/voice/cuts/C6.20.wav) | a47506d1dd82 | [C6.20](audio/voice/cuts/C6.20.json) |
| [voice/cuts/C6.21.wav](audio/voice/cuts/C6.21.wav) | eef82d4ae9d2 | [C6.21](audio/voice/cuts/C6.21.json) |
| [voice/cuts/C6.23.wav](audio/voice/cuts/C6.23.wav) | 4c98f041eae4 | [C6.23](audio/voice/cuts/C6.23.json) |
| [voice/cuts/C6.24.wav](audio/voice/cuts/C6.24.wav) | 2d2a54009f62 | [C6.24](audio/voice/cuts/C6.24.json) |
| [voice/cuts/C8.03.wav](audio/voice/cuts/C8.03.wav) | 4798907443df | [C8.03](audio/voice/cuts/C8.03.json) |
| [voice/cuts/C8.05.wav](audio/voice/cuts/C8.05.wav) | 92c86b1f7eef | [C8.05](audio/voice/cuts/C8.05.json) |
| [voice/cuts/D1.03.wav](audio/voice/cuts/D1.03.wav) | 26e06a33b4b3 | [D1.03](audio/voice/cuts/D1.03.json) |
| [voice/cuts/D1.150.wav](audio/voice/cuts/D1.150.wav) | ff393997c16c | [D1.150](audio/voice/cuts/D1.150.json) |
| [voice/cuts/D1.155.wav](audio/voice/cuts/D1.155.wav) | f08bbf836055 | [D1.155](audio/voice/cuts/D1.155.json) |
| [voice/cuts/D1.156.wav](audio/voice/cuts/D1.156.wav) | c0bcc248df6f | [D1.156](audio/voice/cuts/D1.156.json) |
| [voice/cuts/D1.43.wav](audio/voice/cuts/D1.43.wav) | 43c83cf052ee | [D1.43](audio/voice/cuts/D1.43.json) |
| [voice/cuts/D1.47.wav](audio/voice/cuts/D1.47.wav) | b7aab827c370 | [D1.47](audio/voice/cuts/D1.47.json) |
| [voice/cuts/D2.102.wav](audio/voice/cuts/D2.102.wav) | 49805a2da1be | [D2.102](audio/voice/cuts/D2.102.json) |
| [voice/cuts/D2.106.wav](audio/voice/cuts/D2.106.wav) | 74b9202278bd | [D2.106](audio/voice/cuts/D2.106.json) |
| [voice/cuts/D2.107.wav](audio/voice/cuts/D2.107.wav) | 111263275c42 | [D2.107](audio/voice/cuts/D2.107.json) |
| [voice/cuts/D2.113.wav](audio/voice/cuts/D2.113.wav) | 515351a44572 | [D2.113](audio/voice/cuts/D2.113.json) |
| [voice/cuts/D2.61.wav](audio/voice/cuts/D2.61.wav) | c0d967ff1038 | [D2.61](audio/voice/cuts/D2.61.json) |
| [voice/cuts/D2.72.wav](audio/voice/cuts/D2.72.wav) | f33cd631c730 | [D2.72](audio/voice/cuts/D2.72.json) |
| [voice/cuts/D3.09.wav](audio/voice/cuts/D3.09.wav) | b47ccd142763 | [D3.09](audio/voice/cuts/D3.09.json) |
| [voice/cuts/D3.14a.wav](audio/voice/cuts/D3.14a.wav) | e5e07468b748 | [D3.14a](audio/voice/cuts/D3.14a.json) |
| [voice/cuts/E1.06.wav](audio/voice/cuts/E1.06.wav) | 93df6018d814 | [E1.06](audio/voice/cuts/E1.06.json) |
| [voice/cuts/E1.09.wav](audio/voice/cuts/E1.09.wav) | fcd12a165c76 | [E1.09](audio/voice/cuts/E1.09.json) |
| [voice/cuts/E1.19.wav](audio/voice/cuts/E1.19.wav) | c5f790acd8ad | [E1.19](audio/voice/cuts/E1.19.json) |
| [voice/cuts/E1.21.wav](audio/voice/cuts/E1.21.wav) | 7aba89adb5eb | [E1.21](audio/voice/cuts/E1.21.json) |
| [voice/cuts/E9.04.wav](audio/voice/cuts/E9.04.wav) | 0fe659db513d | [E9.04](audio/voice/cuts/E9.04.json) |
| [voice/cuts/F1.17.wav](audio/voice/cuts/F1.17.wav) | 4b15a0902373 | [F1.17](audio/records/talk.F1.17.md) |
| [voice/cuts/F1.26.wav](audio/voice/cuts/F1.26.wav) | 5bbcc2c9e971 | [F1.26](audio/voice/cuts/F1.26.json) |
| [voice/cuts/F1.29.wav](audio/voice/cuts/F1.29.wav) | 58a62b09954d | [F1.29](audio/voice/cuts/F1.29.json) |
| [voice/cuts/F1.32.wav](audio/voice/cuts/F1.32.wav) | 2be2e4faa957 | [F1.32](audio/voice/cuts/F1.32.json) |
| [voice/cuts/F1.33.wav](audio/voice/cuts/F1.33.wav) | b25e4f6230fc | [F1.33](audio/voice/cuts/F1.33.json) |
| [voice/cuts/F1.35.wav](audio/voice/cuts/F1.35.wav) | 00cf147c899f | [F1.35](audio/voice/cuts/F1.35.json) |
| [voice/cuts/G2.03.wav](audio/voice/cuts/G2.03.wav) | 173079e359a6 | [G2.03](audio/voice/cuts/G2.03.json) |
| [voice/cuts/G2.06.wav](audio/voice/cuts/G2.06.wav) | 0dd36d0b5d40 | [G2.06](audio/voice/cuts/G2.06.json) |
| [voice/cuts/G3.08.wav](audio/voice/cuts/G3.08.wav) | 9862f869a194 | [G3.08](audio/voice/cuts/G3.08.json) |
| [voice/cuts/G3.14.wav](audio/voice/cuts/G3.14.wav) | 4fe25a85ac5c | [G3.14](audio/voice/cuts/G3.14.json) |
| [voice/cuts/G3.16.wav](audio/voice/cuts/G3.16.wav) | 043d655c9d6c | [G3.16](audio/voice/cuts/G3.16.json) |
| [voice/cuts/G4.14.wav](audio/voice/cuts/G4.14.wav) | 35c853db4fd4 | [G4.14](audio/voice/cuts/G4.14.json) |
| [voice/cuts/G4.19.wav](audio/voice/cuts/G4.19.wav) | 8573221353df | [G4.19](audio/voice/cuts/G4.19.json) |
| [voice/cuts/H1.06.wav](audio/voice/cuts/H1.06.wav) | ddc433335ed8 | [H1.06](audio/voice/cuts/H1.06.json) |
| [voice/cuts/H1.12.wav](audio/voice/cuts/H1.12.wav) | 31a883327f65 | [H1.12](audio/voice/cuts/H1.12.json) |
| [voice/cuts/H1.13.wav](audio/voice/cuts/H1.13.wav) | 5acbde9b0482 | [H1.13](audio/voice/cuts/H1.13.json) |
| [voice/cuts/H2.06.wav](audio/voice/cuts/H2.06.wav) | e2bdf5f85cae | [H2.06](audio/voice/cuts/H2.06.json) |
| [voice/cuts/H2.07.wav](audio/voice/cuts/H2.07.wav) | 67c7e54578a5 | [H2.07](audio/voice/cuts/H2.07.json) |
| [voice/cuts/other/A5.07.wav](audio/voice/cuts/other/A5.07.wav) | 4fa8f2428f26 | [A5.07](audio/voice/cuts/A5.07.json) |
| [voice/cuts/other/A5.08.wav](audio/voice/cuts/other/A5.08.wav) | e9388932c573 | [A5.08](audio/voice/cuts/A5.08.json) |
| [voice/cuts/other/A5.09.wav](audio/voice/cuts/other/A5.09.wav) | a3abe9bfdc7c | [A5.09](audio/voice/cuts/A5.09.json) |
| [voice/cuts/other/A6.05.wav](audio/voice/cuts/other/A6.05.wav) | 223588d39b5c | [A6.05](audio/voice/cuts/A6.05.json) |
| [voice/cuts/other/A6.12.wav](audio/voice/cuts/other/A6.12.wav) | ef929e12f5bc | [A6.12](audio/voice/cuts/A6.12.json) |
| [voice/cuts/other/A6.18.wav](audio/voice/cuts/other/A6.18.wav) | 2a151e1b691e | [A6.18](audio/voice/cuts/A6.18.json) |
| [voice/cuts/other/A6.60.wav](audio/voice/cuts/other/A6.60.wav) | 0d131c78c084 | [A6.60](audio/voice/cuts/A6.60.json) |
| [voice/cuts/other/A9.03.wav](audio/voice/cuts/other/A9.03.wav) | a7f932f05c32 | [A9.03](audio/voice/cuts/A9.03.json) |
| [voice/cuts/other/A9.07.wav](audio/voice/cuts/other/A9.07.wav) | af821d4b0a90 | [A9.07](audio/voice/cuts/A9.07.json) |
| [voice/cuts/other/A9.22.wav](audio/voice/cuts/other/A9.22.wav) | 4305460904ee | [A9.22](audio/voice/cuts/A9.22.json) |
| [voice/cuts/other/C9.04.wav](audio/voice/cuts/other/C9.04.wav) | 56b273d0e16f | [C9.04](audio/voice/cuts/C9.04.json) |
| [voice/cuts/other/D3.07.wav](audio/voice/cuts/other/D3.07.wav) | 2a09b1bf3412 | [D3.07](audio/voice/cuts/D3.07.json) |
| [voice/cuts/other/E4.08.wav](audio/voice/cuts/other/E4.08.wav) | 9e14f2ce2156 | [E4.08](audio/voice/cuts/E4.08.json) |

## Third-party files

One row per outside file (model, texture, font, code that ships), added before use: file, address, licence, credit, date.

| File | From | Licence | Credit | Date |
| --- | --- | --- | --- | --- |
| ICT-FaceKit, candidate starting head `ict_facekit`: `FaceXModel/generic_neutral_mesh.obj` and 53 of its 57 expression files. Kept in `.tools/templates/ICT-FaceKit/` (git-ignored), not in the repo; read by `pipeline/blender/look/templates.py` | [USC-ICT/ICT-FaceKit](https://github.com/USC-ICT/ICT-FaceKit) at commit `da5f95a607f5e6b37755b38d3385d7f2853732e5` | MIT (MEASURED: read in its `LICENSE` file, "MIT License, Copyright (c) 2020 USC Institute for Creative Technologies"). Allows commercial use; asks that the copyright and permission notice go with copies or substantial portions | "ICT-FaceKit, Copyright (c) 2020 USC Institute for Creative Technologies, MIT License": the line goes into `CREDITS.md` and the Credits page in the commit that first ships a head built from it (none ships yet) | Dec 2, 2026 |
| MPFB2 (MakeHuman's Blender add-on), candidate starting head `mpfb2`: the base mesh `src/mpfb/data/3dobjs/base.obj` and its vertex groups `src/mpfb/data/mesh_metadata/basemesh_vertex_groups.json`. Kept in `.tools/templates/mpfb2/` (git-ignored), not in the repo; read as data by `pipeline/blender/look/templates.py`. None of the add-on's code is run | [makehumancommunity/mpfb2](https://github.com/makehumancommunity/mpfb2) at commit `d9648f3257a0b9712281d466245f30d656250154` | Two licences (MEASURED: read in its `LICENSE.md`, `LICENSE.ASSETS.md`, `LICENSE.CODE.md`). Assets, among them "the base mesh and proxies" and "targets and modifiers": CC0 1.0 Universal. Source code: GPLv3; it stays under `.tools/` at build time and never ships | None asked (CC0) | Dec 2, 2026 |
| MPFB2 shape packs for `mpfb2`: `faceunits01.zip` (257,821 bytes, SHA-256 `d113107bd7eb59f3af4df6fc0ec29bfcc593f496d0b336aec14f086a80ce7146`), the 52 face-unit targets, and `visemes02.zip` (130,733 bytes, SHA-256 `a69ab6fb95ddd5f56f70acc7e859f5f9c6ae613c527d577ea1571eff2183d29e`), the 15 viseme targets. Kept in `.tools/templates/mpfb_packs/` (git-ignored), not in the repo | [faceunits01.zip](https://files.makehumancommunity.org/functional/faceunits01.zip), page [faceunits01](https://static.makehumancommunity.org/assets/assetpacks/faceunits01.html); [visemes02.zip](https://files.makehumancommunity.org/functional/visemes02.zip), page [visemes02](https://static.makehumancommunity.org/assets/assetpacks/visemes02.html) | CC0 (MEASURED: `"license": "CC0"` in `packs/faceunits01.json` and `packs/visemes02.json` inside the zips; author there: Mika Suominen) | None asked (CC0) | Dec 2, 2026 |
