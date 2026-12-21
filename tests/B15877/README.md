# VR Poker · Listen to the BN recordings

Start with [the first glass tip](../../public/audio/mp3/sfx/glass.tip.1.mp3), [Donnie’s welcome](../../public/audio/mp3/voice/E1.01.mp3) or [the radio and tape](music.md). Choose **MP3** or **Opus** in a table and use **Download raw file** if the file page has no player. Open the downloaded file in a desktop audio player. These are individual game files before live mixing, not a recording of the room.

## Choose a collection

| Collection | Open the files | Recordings |
|---|---|---:|
| Review order | [Listen first](listen-first.md) · [Reasons](flags.tsv) | 510 of the 945 below |
| Atmosphere | [Beds](beds.md) | 14 |
| Table | [Cards and money](cards.md) | 55 |
| Bar | [Drinks and glass](drinks.md) | 41 |
| Fire | [Fire and smoke](fire.md) | 21 |
| Small objects | [Snacks, dice and small things](small.md) | 37 |
| Room | [Room and clothing](room.md) | 36 |
| Hands | [Hands on the men](hands.md) | 16 |
| Shop | [Buy menu and purchases](shop.md) | 85 |
| Music | [Four radio tracks and Donnie’s tape](music.md) | 5 |
| Voice | [Sal](Sal.md) · [Vince](Vince.md) · [Donnie](Donnie.md) | 286 + 170 + 179 |

Search a table for the piece ID or a phrase from the script. The [sortable file index](audio.tsv) has one row per recording: 305 effects including 13 loops, 5 music tracks and 635 character recordings (598 lines, 12 cues, 25 sounds). Both codecs are present for every recording: 1,890 files, excluding decoder tests, timing data and manifests. The [game](../../src/sound/PLAYED.md#L9) and [shop/music](../../src/sound/PLAYED-SHOP-MUSIC.md#L9) tables describe code paths, not proof that every piece played in a session.

## What to review first

The [production manifest](../../public/audio/manifest.json) has [424 review entries](../../audio/records/PHASE5-GATE.md#L83-L98). Of those, 68 list pieces together in `ids`. Expanding those lists adds 86 siblings: **184 effects and 326 character recordings** are flagged. Shared ranks are intentional. A flag is a reason to review, not a verdict on how it sounds.

1. Open [Listen first](listen-first.md). The first three pieces are the two glass tips and the thrown liquid.
2. For the later rocket recovery, jump to rank 62: [MP3](../../public/audio/mp3/sfx/rocket.launch.1.mp3) · [Opus](../../public/audio/opus/sfx/rocket.launch.1.ogg) · [cut record](../../audio/records/rocket.launch.md#L160-L165). The game ships **3.000 seconds** as `rocket.launch.1`, not a review comparison. The third purchase for take 1 failed as bought. The accepted cut removes 0.580 s of internal silence, fades across the join and restores that duration at the end. Take 2 does not ship. See the [ledger entry](../../audio/LEDGER.csv#L825).
3. For any piece, search [flags.tsv](flags.tsv) for its `id` with origin `record` (584 reasons). Also search its `rank_primary` with origin `manifest` (585 reasons). These are the two original lists, not 1,169 distinct problems. The file preserves the original wording and order within each list. [Notes for menu pickup](../../audio/records/menu.pick.md#L53) illustrate the difference between a sound row and its individual files: [piece 1](../../public/audio/mp3/sfx/menu.pick.1.mp3) and [piece 2](../../public/audio/mp3/sfx/menu.pick.2.mp3).

## Review films and missing takes

The earlier Sound Samplers 01–11 and Test Talk drafts are historical reviews, not additional game recordings. The [first review set](../../kit/PROGRESS.md#L1132), [Shop 09](../../kit/PROGRESS.md#L1729) and [follow-up films](../../kit/PROGRESS.md#L1125) reflect different dates. The [numbering table](../../tools/lib/samplers.mjs#L17-L31) separates the original radio 08 from the revised radio 10 and the remade pieces 11. [Shop’s original trial](../../kit/PROGRESS.md#L1694) had 84 sounds; the game now has 85, including the recovered rocket. Use the native files here for the current version.

The [no-spend queue](../../src/sound/UNBUILT.md#L19-L47) lists 22 wordless F1 rows and `tape.load` without recordings. This is not the music ID `tape.donnie`, which has a [playable tape track](../../public/audio/mp3/music/tape.donnie.mp3). The [gate exclusions](../../audio/records/PHASE5-GATE.md#L12-L18) include the withdrawn F1.17 and the failed original hand scene; they do not remove all the individually recorded hand lines. The [held takes](../../audio/records/PHASE5-GATE.md#L30-L35) include the second beer cap and second rocket launch. No substitute recordings are listed.

Paid generation is closed. The [ledger](../../audio/LEDGER.csv) and [gate reconciliation](../../audio/records/PHASE5-GATE.md#L72-L77) report 842 calls and 25,407 credits charged, including 4,162 on takes not kept. That is 407 over the 25,000 explicitly authorized. The [historical planning ceiling](../../src/sound/UNBUILT.md#L56-L60) is not spending authority.

## Music credits

The following lines match [CREDITS.md](../../CREDITS.md#L9-L13) and the shipped track metadata. See the [music record](../../audio/records/MUSIC.md#L5-L18) for source levels, gain and game encodes, and [ASSETS.md](../../ASSETS.md) for provenance.

- "Last Kiss Goodnight" Kevin MacLeod (incompetech.com). Licensed under Creative Commons: By Attribution 4.0. https://creativecommons.org/licenses/by/4.0/
- "In Your Arms" Kevin MacLeod (incompetech.com). Licensed under Creative Commons: By Attribution 4.0. https://creativecommons.org/licenses/by/4.0/
- "Apero Hour" Kevin MacLeod (incompetech.com). Licensed under Creative Commons: By Attribution 4.0. https://creativecommons.org/licenses/by/4.0/
- "Nile's Blues" Kevin MacLeod (incompetech.com). Licensed under Creative Commons: By Attribution 4.0. https://creativecommons.org/licenses/by/4.0/
- "Two Finger Johnny" Kevin MacLeod (incompetech.com). Licensed under Creative Commons: By Attribution 4.0. https://creativecommons.org/licenses/by/4.0/

## How to check the files

Download [audio.tsv](audio.tsv) and [flags.tsv](flags.tsv) as UTF-8 tab-separated text with double-quote escaping. Keep IDs as text. Filter by group (effect family, script block or music use), actor, type or review rank. A blank rank means no listen-first entry. Sort numerically by rank then `rank_member` to restore review order.

- **Recording:** `row` identifies the manifest item; `manifest_piece` is its zero-based piece index. `id` identifies the specific recording. `record_key` preserves the record’s piece field where present. `notes` points to the corresponding record. `production_input` identifies the cut or source track, not the delivered encode.
- **File:** The MP3 and Opus paths start at the repository root in `public/audio`. Each linked Git blob matches the associated packed bytes. SHA-256 covers just that file, not a surrounding pack. MP3 totals 48,844,884 bytes; Opus totals 39,914,996 bytes.
- **Pack:** The compact app stores the files in 21 binary packs, not at loose media URLs. Remove the leading `public/` from a native path for its key in `packs/audio-index.9d6773ca.json`. A codec’s pack path is relative to the site root. Read its byte count beginning at its zero-based offset. The source manifest includes production records and review flags; the emitted manifest omits those two fields.

BN input: [d8a7906](https://github.com/BrandonChurch93/VR-Poker/commit/d8a7906215f926f64056f2ef6f153a3d72aac60a). Compare the [sealed inventory](https://github.com/BrandonChurch93/VR-Poker/blob/7eec4de427731e985ef88908bf14a3d92ddad887/tests/B15862/site.tsv) and [audio audit](https://github.com/BrandonChurch93/VR-Poker/blob/7eec4de427731e985ef88908bf14a3d92ddad887/tests/B15862/audio.json). This index checks identity and inventory only. It makes no claim about perceived sound, browser decoding or guest access.
