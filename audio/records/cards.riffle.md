# cards.riffle

- Row: `sound/sounds.json`, `cards.riffle` (group cards, order 2, kind one, 4 s, takes 2, keep 1)
- Source: Sal's hands and the deck. When: Sal shuffles before every deal
- Sounds like (the spec, not edited in the build): a worn deck riffled on felt, then the bridge falling together, done by a man who has done it ten thousand times
- Must not: casino machine shuffler, plastic cards slapping, too fast to follow

## Take 1 (Dec 2, 2026, 1:06:30 AM MT)

- Why this call: take 1 of 2
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A worn deck of paper playing cards riffle shuffled on a felt table, then the bridge cascading together, unhurried. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 4, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 44, charged 44 by the API's character-cost header; running total 1907 of 25000. The account read 98617 before and 98617 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 08:06:27 GMT; character-cost: 44; content-type: audio/pcm; content-length: 768000
- File kept: `audio/sfx/source/cards.riffle.take1.wav` (768044 bytes, sha256 63c14a5964889ae2); raw 16-bit PCM at 48000 Hz, read as 2 channels (4.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.91 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it)
- Measured: 4.000 s, 48000 Hz, 2 channels; loudest sample -13.0 dB; true peak -12.6 dB; loudness -37.6 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 4.000 s against the row's 4 s (off by 0.000 s; allowed 0.400 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -15.0 dB (must be above -30 dB)
  - PASS: one sound, no hole: 19 sounding parts; the longest silence between two is 0.130 s (allowed 0.75 s)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Take 2 (Dec 2, 2026, 1:06:38 AM MT)

- Why this call: take 2 of 2
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A worn deck of paper playing cards riffle shuffled on a felt table, then the bridge cascading together, unhurried. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 4, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 44, charged 44 by the API's character-cost header; running total 1951 of 25000. The account read 98617 before and 98617 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 08:06:35 GMT; character-cost: 44; content-type: audio/pcm; content-length: 768000
- File kept: `audio/sfx/source/cards.riffle.take2.wav` (768044 bytes, sha256 cbfda004fc58950b); raw 16-bit PCM at 48000 Hz, read as 2 channels (4.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.97 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it)
- Measured: 4.000 s, 48000 Hz, 2 channels; loudest sample -9.5 dB; true peak -9.4 dB; loudness -37.6 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 4.000 s against the row's 4 s (off by 0.000 s; allowed 0.400 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -11.6 dB (must be above -30 dB)
  - PASS: one sound, no hole: 13 sounding parts; the longest silence between two is 0.190 s (allowed 0.75 s)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

## `cards.riffle.take2.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "Flipping pages of a book" (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "Flipping through a book." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "Flipping pages." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:27 AM MT
- The row asks for: a worn deck riffled on felt, then the bridge falling together, done by a man who has done it ten thousand times. It must not be: casino machine shuffler, plastic cards slapping, too fast to follow.
- The buyer's reading of the texts side by side: FAILED, two of three: descriptions 1, 2 and 3 name another thing and miss what the row asks for. The mark is HELD by Decision B34 (the lead, Dec 2, 2026, 3:22 AM MT): the ledger row is not marked, no remake is bought on this description, the take stays in the shipped sets and is named to listen to first, until the manager has seen `audio/records/DESCRIBED.md`. The letter of the rule is one command away: `node pipeline/sound/described.mjs --apply-held`
- Listening: UNKNOWN (nobody in the build can hear).

## `cards.riffle.take1.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "Shuffling cards." (does not fail); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: no description came back ("There is a block of text in the prompt showing ASCII/text art: `00:00` `[ ]` Wait, there's text! `TEAM WORK` -> no, it is `⠤⠤⠤⠤⠤⠤⠤⠤⠤⠤⠤⠤⠤⠤⠤⠤⠤⠤⠤⠤⠤⠤⠤⠤⠤⠤⠤⠤⠤⠤⠤⠤⠤⠤⠤⠤"): not run, the tool's fault, neither a pass nor a fail; asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "Shuffling cards." (does not fail); asked Dec 2, 2026, 3:37 AM MT
  - 4: "Shuffling cards." (does not fail); asked Dec 2, 2026, 3:27 AM MT
- The row asks for: a worn deck riffled on felt, then the bridge falling together, done by a man who has done it ten thousand times. It must not be: casino machine shuffler, plastic cards slapping, too fast to follow.
- The buyer's reading of the texts side by side: not failed: descriptions 1, 3 and 4 name the row's thing or its kind of sound and nothing the row must not be; ask 2 came back with no description and is written not run; the first description passes, which is all the rule asks; the others were asked beyond it and are on the record
- Listening: UNKNOWN (nobody in the build can hear).

<!-- shipped: written by `npm run sound -- ship`; made again each time -->
## What ships

- When: Dec 2, 2026, 1:57:59 PM MT. No call was made and no credits were spent: the kept take is encoded with ffmpeg into the two sets of `audio/FORMAT.json` (key `game`; road A of `kit/addenda/005`). The source WAV stays under `audio/` and does not ship
- Decoder used for every number here: ffmpeg (MEASURED). The same files in a browser: UNKNOWN beyond the measurement of `pipeline/format/` on other files
- `cards.riffle.1`: take 1, the whole take (4.000 s; its sound runs 0.09 to 3.66 s); not turned down or up (true peak -12.6 dB); `public/audio/opus/sfx/cards.riffle.1.ogg` (73935 bytes, decodes to 4 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/cards.riffle.1.mp3` (97364 bytes, decodes to 4 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `cards.riffle.1`: its own lossless cut, holding what ships (the whole take at the level that ships): `audio/sfx/cuts/cards.riffle.piece1.wav` (768044 bytes, sha256 63c14a5964889ae2); both sets are encoded from it with no filter added
- `cards.riffle.2`: take 2, the whole take (4.000 s; its sound runs 0.14 to 3.66 s); not turned down or up (true peak -9.4 dB); `public/audio/opus/sfx/cards.riffle.2.ogg` (81366 bytes, decodes to 4 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/cards.riffle.2.mp3` (97364 bytes, decodes to 4 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `cards.riffle.2`: its own lossless cut, holding what ships (the whole take at the level that ships): `audio/sfx/cuts/cards.riffle.piece2.wav` (768044 bytes, sha256 cbfda004fc58950b); both sets are encoded from it with no filter added
- Listening: UNKNOWN (nobody in the build can hear)
<!-- end of shipped -->
