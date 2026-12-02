# cards.floor

- Row: `sound/sounds.json`, `cards.floor` (group cards, order 3, kind one, 2 s, takes 1, keep 1)
- Source: the cards on the floor. When: cards leave the table
- Sounds like (the spec, not edited in the build): a few cards slapping and skidding onto a wood floor
- Must not: a whole deck spraying

## Take 1 (Dec 2, 2026, 1:35:04 AM MT)

- Why this call: take 1 of 1
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A few paper playing cards falling and skidding onto a wooden floor. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 2, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 23, charged 22 by the API's character-cost header; running total 3949 of 25000. The account read 96553 before and 96553 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 08:35:00 GMT; character-cost: 22; content-type: audio/pcm; content-length: 384000
- File kept: `audio/sfx/source/cards.floor.take1.wav` (384044 bytes, sha256 622c970343103bb9); raw 16-bit PCM at 48000 Hz, read as 2 channels (2.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.94 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it)
- Measured: 2.000 s, 48000 Hz, 2 channels; loudest sample -1.0 dB; true peak -0.6 dB; loudness -20.6 LUFS; over mix.truePeakMaxDb (-1 dB), so it is turned down at no cost before it ships (not a failed take)
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 2.000 s against the row's 2 s (off by 0.000 s; allowed 0.200 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -1.0 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 14 sounding parts; the longest silence between two is 0.030 s (allowed 0.75 s)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

## `cards.floor.take1.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "A mechanical ratcheting sound." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "Crumpling and tearing paper" (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "Tearing paper" (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:27 AM MT
- The row asks for: a few cards slapping and skidding onto a wood floor. It must not be: a whole deck spraying.
- The buyer's reading of the texts side by side: FAILED, two of three: descriptions 1, 2 and 3 name another thing and miss what the row asks for. The mark is HELD by Decision B34 (the lead, Dec 2, 2026, 3:22 AM MT): the ledger row is not marked, no remake is bought on this description, the take stays in the shipped sets and is named to listen to first, until the manager has seen `audio/records/DESCRIBED.md`. The letter of the rule is one command away: `node pipeline/sound/described.mjs --apply-held`
- Listening: UNKNOWN (nobody in the build can hear).

<!-- shipped: written by `npm run sound -- ship`; made again each time -->
## What ships

- When: Dec 2, 2026, 1:58:11 PM MT. No call was made and no credits were spent: the kept take is encoded with ffmpeg into the two sets of `audio/FORMAT.json` (key `game`; road A of `kit/addenda/005`). The source WAV stays under `audio/` and does not ship
- Decoder used for every number here: ffmpeg (MEASURED). The same files in a browser: UNKNOWN beyond the measurement of `pipeline/format/` on other files
- `cards.floor`: take 1, the whole take (2.000 s; its sound runs 0.04 to 1.51 s); turned down 0.4 dB (true peak -0.6 dB, over -1 dB); `public/audio/opus/sfx/cards.floor.ogg` (35957 bytes, decodes to 2 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/cards.floor.mp3` (49556 bytes, decodes to 2 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `cards.floor`: its own lossless cut, holding what ships (the whole take at the level that ships): `audio/sfx/cuts/cards.floor.piece1.wav` (384044 bytes, sha256 34f8717b9afab60a); both sets are encoded from it with no filter added
- Listening: UNKNOWN (nobody in the build can hear)
<!-- end of shipped -->
