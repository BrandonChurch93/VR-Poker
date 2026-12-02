# money.drop

- Row: `sound/sounds.json`, `money.drop` (group cards, order 2, kind perf, 5 s, takes 1, keep 4)
- Source: the pile in the middle. When: stacks dropped or tossed onto the pot
- Sounds like (the spec, not edited in the build): a banded stack of bills landing on other bills: a dull papery pat
- Must not: coins, chips clattering

## Take 1 (Dec 2, 2026, 1:08:41 AM MT)

- Why this call: take 1 of 1
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A banded stack of paper banknotes dropped onto a pile of banknotes on a felt table, dull papery pat, several separate drops. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 5, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 55, charged 55 by the API's character-cost header; running total 2710 of 25000. The account read 97726 before and 97726 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 08:08:36 GMT; character-cost: 55; content-type: audio/pcm; content-length: 960000
- File kept: `audio/sfx/source/money.drop.take1.wav` (960044 bytes, sha256 b0d25ce005a08d24); raw 16-bit PCM at 48000 Hz, read as 2 channels (5.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.48 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 5.000 s, 48000 Hz, 2 channels; loudest sample -1.1 dB; true peak -1.0 dB; loudness -25.4 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 5.000 s against the row's 5 s (off by 0.000 s; allowed 0.500 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -1.4 dB (must be above -30 dB)
  - PASS: separate pieces: 4 pieces found at silences of 0.3 s or longer (the row keeps 4): 0.24 to 0.81 s, 1.13 to 2.23 s, 2.90 to 3.27 s, 3.78 to 4.56 s
- Pieces (cut at silences of 0.3 s or longer): 1: 0.24 to 0.81 s; 2: 1.13 to 2.23 s; 3: 2.90 to 3.27 s; 4: 3.78 to 4.56 s
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

## `money.drop.take1.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "Paper tearing." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "Tearing paper." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "Paper tearing." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:27 AM MT
- The row asks for: a banded stack of bills landing on other bills: a dull papery pat. It must not be: coins, chips clattering.
- The buyer's reading of the texts side by side: FAILED, two of three: descriptions 1, 2 and 3 name another thing and miss what the row asks for. The mark is HELD by Decision B34 (the lead, Dec 2, 2026, 3:22 AM MT): the ledger row is not marked, no remake is bought on this description, the take stays in the shipped sets and is named to listen to first, until the manager has seen `audio/records/DESCRIBED.md`. The letter of the rule is one command away: `node pipeline/sound/described.mjs --apply-held`
- Listening: UNKNOWN (nobody in the build can hear).

<!-- shipped: written by `npm run sound -- ship`; made again each time -->
## What ships

- When: Dec 2, 2026, 6:09:08 AM MT. No call was made and no credits were spent: the kept take is encoded with ffmpeg into the two sets of `audio/FORMAT.json` (key `game`; road A of `kit/addenda/005`). The source WAV stays under `audio/` and does not ship
- Decoder used for every number here: ffmpeg (MEASURED). The same files in a browser: UNKNOWN beyond the measurement of `pipeline/format/` on other files
- `money.drop.1`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/money.drop.piece1.wav` (117164 bytes, sha256 14125fb244d56d3e); both sets are encoded from it with no filter added
- `money.drop.1`: take 1, piece 1, its sounding part 0.240 to 0.810 s; cut 0.230 to 0.840 s (0.610 s: 0.01 s of the silence before it and 0.03 s after), faded in over 0.005 s and out over 0.02 s; not turned down or up (true peak -1 dB); `public/audio/opus/sfx/money.drop.1.ogg` (9947 bytes, decodes to 0.61 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/money.drop.1.mp3` (16148 bytes, decodes to 0.61 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `money.drop.2`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/money.drop.piece2.wav` (218924 bytes, sha256 357f26727ce9bc24); both sets are encoded from it with no filter added
- `money.drop.2`: take 1, piece 2, its sounding part 1.130 to 2.230 s; cut 1.120 to 2.260 s (1.140 s: 0.01 s of the silence before it and 0.03 s after), faded in over 0.005 s and out over 0.02 s; not turned down or up (true peak -1 dB); `public/audio/opus/sfx/money.drop.2.ogg` (17316 bytes, decodes to 1.14 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/money.drop.2.mp3` (28820 bytes, decodes to 1.14 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- LISTEN TO FIRST at Review stop 2: `money.drop.3` a piece named by a measure (M32): MEASURED by the manager: 0.41 s, peak -25.9 dB, 0.27 s to its loudest point; the row's other three pieces peak at -5.5, -8.4 and -1.4 dB within 0.03 s of their start; 27 dB apart by RMS. MEASURED by the sound owner on the take (slices of 0.01 s, against the take's peak, Dec 2, 2026, 5:31 AM MT): it stands alone, 0.67 s after piece 2 and 0.51 s before piece 4, with the take at -53 dB or lower on both sides; it has no rise and fall as the other three have; its body lies at -35 to -49 dB, the level of the take between its events, with two spikes of one slice each (-24 and -26 dB). THE SECOND CUT (M32 of 5:50 AM MT; kit/addenda/007, section 3.3) was made on Dec 2, 2026, about 6:05 AM MT, at no cost, and DOES NOT PASS, so this piece ships as the first cut has it. MEASURED (`node pipeline/sound/second-cut.mjs --id money.drop`, record audio/records/money.drop.second-cut.json): at silences from 0.3 s down to 0.05 s the take holds no fourth whole event. The only other stretch of sound is 0.69 to 0.81 s (0.12 s, above the 0.05 s floor; peak 13.0 dB under the take's peak; the 0.09 s before it lie 44 to 59 dB under the peak, which is the take's floor). It lies inside piece 1 of the first cut, and it measures as a part of that event, which section 3.3 does not allow as a piece: its peak comes 0.35 s after piece 1's loudest point and 8.9 dB under it, and the other two loud events hold the same kind of second bump inside them (piece 2: 0.18 s after, 10.2 dB under; piece 4: 0.29 s after, 10.7 dB under). Taking it would also cut piece 1 short at 0.60 s. STATED by a tool (`evaluate_audio`, three asks each on nameless copies cut as they would ship, Dec 2, 2026, 6:03 to 6:06 AM MT; a model's text, not a hearing; evidence only, kit/addenda/009, section 6): the stretch 0.69 to 0.81 s: "A person speaking.", "Silence.", "Nothing."; this piece as it ships: "A crunching bite.", "A clicking sound.", "A lighter clicking." None names a stack of bills or a papery pat; none names coins or chips. Whether this piece, or the stretch, is a whole event to a listener: UNKNOWN (nobody in the build can hear). Not turned up, not replaced; the first cut stays on file
- `money.drop.3`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/money.drop.piece3.wav` (78764 bytes, sha256 2b40be8551d71a33); both sets are encoded from it with no filter added
- `money.drop.3`: take 1, piece 3, its sounding part 2.900 to 3.270 s; cut 2.890 to 3.300 s (0.410 s: 0.01 s of the silence before it and 0.03 s after), faded in over 0.005 s and out over 0.02 s; not turned down or up (true peak -1 dB); `public/audio/opus/sfx/money.drop.3.ogg` (7201 bytes, decodes to 0.41 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/money.drop.3.mp3` (11540 bytes, decodes to 0.41 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `money.drop.4`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/money.drop.piece4.wav` (157484 bytes, sha256 6b96ef02b4ec3314); both sets are encoded from it with no filter added
- `money.drop.4`: take 1, piece 4, its sounding part 3.780 to 4.560 s; cut 3.770 to 4.590 s (0.820 s: 0.01 s of the silence before it and 0.03 s after), faded in over 0.005 s and out over 0.02 s; not turned down or up (true peak -1 dB); `public/audio/opus/sfx/money.drop.4.ogg` (12936 bytes, decodes to 0.82 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/money.drop.4.mp3` (21332 bytes, decodes to 0.82 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- Listening: UNKNOWN (nobody in the build can hear)
<!-- end of shipped -->
