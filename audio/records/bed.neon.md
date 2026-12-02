# bed.neon

- Row: `sound/sounds.json`, `bed.neon` (group beds, order 1, kind loop, 15 s, takes 1, keep 1)
- Source: the pink neon behind the beads. When: always, placed at the neon; louder when the lamp is off
- Sounds like (the spec, not edited in the build): a neon sign transformer: a steady 60-cycle buzz with a faint glassy edge
- Must not: sci-fi hum, synth tone, crackling arcs

## Take 1 (Dec 2, 2026, 1:05:36 AM MT)

- Why this call: take 1 of 1
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A neon sign transformer buzzing steadily, close, 60 hertz hum with a faint glassy rattle. Steady field recording, no music, no voices, no sudden events."
- Settings: duration_seconds 15, prompt_influence 0.5, loop true, output_format pcm_48000
- Credits: planned 165, charged 165 by the API's character-cost header; running total 1038 of 25000. The account read 99992 before and 99992 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 08:05:31 GMT; character-cost: 165; content-type: audio/pcm; content-length: 2880000
- File kept: `audio/sfx/source/bed.neon.take1.wav` (2880044 bytes, sha256 4c22ff06198c73c3); raw 16-bit PCM at 48000 Hz, read as 2 channels (15.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.53 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 15.000 s, 48000 Hz, 2 channels; loudest sample -30.3 dB; true peak -30.3 dB; loudness -39.7 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 15.000 s against the row's 15 s (off by 0.000 s; allowed 1.500 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - FAIL: not silent: the loudest peak is -30.5 dB (must be above -30 dB)
  - PASS: the loop's join: the step from the last sample to the first is 0.00072; the largest step between neighbours within 0.05 s of the join is 0.01047 (allowed 1 times that)
  - PASS: the loop's two ends: the first second is -42.1 dB and the last -42.0 dB (0.17 dB apart; allowed 1 dB)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Take 1, the remake (Dec 2, 2026, 1:05:46 AM MT)

- Why this call: remake of take 1 of 1: failed check, not silent
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A neon sign transformer buzzing steadily, close, 60 hertz hum with a faint glassy rattle. Steady field recording, no music, no voices, no sudden events."
- Settings: duration_seconds 15, prompt_influence 0.5, loop true, output_format pcm_48000
- Credits: planned 165, charged 165 by the API's character-cost header; running total 1203 of 25000. The account read 99992 before and 99992 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 08:05:42 GMT; character-cost: 165; content-type: audio/pcm; content-length: 2880000
- File kept: `audio/sfx/source/bed.neon.take1.remake.wav` (2880044 bytes, sha256 2b58e0da874d5b4e); raw 16-bit PCM at 48000 Hz, read as 2 channels (15.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.87 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 15.000 s, 48000 Hz, 2 channels; loudest sample -29.2 dB; true peak -29.1 dB; loudness -37.4 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 15.000 s against the row's 15 s (off by 0.000 s; allowed 1.500 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -29.3 dB (must be above -30 dB)
  - PASS: the loop's join: the step from the last sample to the first is 0.00012; the largest step between neighbours within 0.05 s of the join is 0.00369 (allowed 1 times that)
  - PASS: the loop's two ends: the first second is -39.0 dB and the last -39.7 dB (0.69 dB apart; allowed 1 dB)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

## `bed.neon.take1.wav` checked again with no call (Dec 2, 2026, 1:21:01 AM MT)

- Why: kit/addenda/007: a take at or above -45 dB is not silent (M13); a stretch under 0.05 s is not a piece (M14)
- The ledger's row said the checks were not passed; they are now PASSED. No call was made and no credits were spent
  - PASS: length: 15.000 s against the row's 15 s (off by 0.000 s; allowed 1.500 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -30.5 dB (silent is under -45 dB: kit/addenda/007, M13); QUIET: under -30 dB, so it is turned up at no cost when it is kept, not remade
  - PASS: the loop's join: the step from the last sample to the first is 0.00072; the largest step between neighbours within 0.05 s of the join is 0.01047 (allowed 1 times that)
  - PASS: the loop's two ends: the first second is -42.1 dB and the last -42.0 dB (0.17 dB apart; allowed 1 dB)

## `bed.neon.take1.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "A continuous humming sound." (does not fail); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "A continuous buzzing sound" (does not fail); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "A steady buzzing sound." (does not fail); asked Dec 2, 2026, 3:27 AM MT
- The row asks for: a neon sign transformer: a steady 60-cycle buzz with a faint glassy edge. It must not be: sci-fi hum, synth tone, crackling arcs.
- The buyer's reading of the texts side by side: not failed: descriptions 1, 2 and 3 name the row's thing or its kind of sound and nothing the row must not be; the first description passes, which is all the rule asks; the others were asked beyond it and are on the record
- Listening: UNKNOWN (nobody in the build can hear).

## `bed.neon.take1.remake.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "A low, continuous humming sound." (does not fail); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "A continuous low humming noise." (does not fail); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "A steady, low-frequency hum." (does not fail); asked Dec 2, 2026, 3:27 AM MT
- The row asks for: a neon sign transformer: a steady 60-cycle buzz with a faint glassy edge. It must not be: sci-fi hum, synth tone, crackling arcs.
- The buyer's reading of the texts side by side: not failed: descriptions 1, 2 and 3 name the row's thing or its kind of sound and nothing the row must not be; the first description passes, which is all the rule asks; the others were asked beyond it and are on the record
- Listening: UNKNOWN (nobody in the build can hear).

<!-- shipped: written by `npm run sound -- ship`; made again each time -->
## What ships

- When: Dec 2, 2026, 5:22:25 AM MT. No call was made and no credits were spent: the kept take is encoded with ffmpeg into the two sets of `audio/FORMAT.json` (key `game`; road A of `kit/addenda/005`). The source WAV stays under `audio/` and does not ship
- Decoder used for every number here: ffmpeg (MEASURED). The same files in a browser: UNKNOWN beyond the measurement of `pipeline/format/` on other files
- `bed.neon`: take 1, a loop of 15.000 s; not turned down or up (true peak -29.1 dB). The loop check on the source: PASS: the loop's join: the step from the last sample to the first is 0.00012; the largest step between neighbours within 0.05 s of the join is 0.00369 (allowed 1 times that); PASS: the loop's two ends: the first second is -39.0 dB and the last -39.7 dB (0.69 dB apart; allowed 1 dB)
  - Set `opus`: `public/audio/opus/sfx/bed.neon.ogg` (236926 bytes, decodes to 16 s by ffmpeg), shipped WRAPPED: the game loops the stretch 0.5 to 15.5 s. The loop check on the decoded shipped file: PASS; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)
    - wrapped (the loop's last 0.5 s in front, its first 0.5 s behind; the check is run on the stretch between): PASS; decoded to 768000 samples; PASS: the loop's join: the step from the last sample to the first is 0.00022; the largest step between neighbours within 0.05 s of the join is 0.00375 (allowed 1 times that); PASS: the loop's two ends: the first second is -39.1 dB and the last -39.7 dB (0.64 dB apart; allowed 1 dB)
  - Set `mp3`: `public/audio/mp3/sfx/bed.neon.mp3` (385364 bytes, decodes to 16 s by ffmpeg), shipped WRAPPED: the game loops the stretch 0.5 to 15.5 s. The loop check on the decoded shipped file: PASS; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)
    - wrapped (the loop's last 0.5 s in front, its first 0.5 s behind; the check is run on the stretch between): PASS; decoded to 768000 samples; PASS: the loop's join: the step from the last sample to the first is 0.00011; the largest step between neighbours within 0.05 s of the join is 0.00359 (allowed 1 times that); PASS: the loop's two ends: the first second is -39.3 dB and the last -40.0 dB (0.69 dB apart; allowed 1 dB)
- `bed.neon`: its own lossless cut, holding what ships (the loop alone, 15 s, without the 0.5 s the shipped files carry in front and behind; the level): `audio/sfx/cuts/bed.neon.piece1.wav` (2880044 bytes, sha256 2b58e0da874d5b4e); both sets are encoded from it with no filter added
- `bed.neon`: its loudness as the mix measures it (M31; `levelLufs` of tools/lib/mixer.mjs on the shipped file, decoded to one channel at 48 kHz): opus -40.4 LUFS (integrated, gated (BS.1770)), mp3 -40.7 LUFS (integrated, gated (BS.1770)). The row is a bed by the mix's rule (order 1, a loop, or the group beds).
- Listening: UNKNOWN (nobody in the build can hear)
<!-- end of shipped -->
