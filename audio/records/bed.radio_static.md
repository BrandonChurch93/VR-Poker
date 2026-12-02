# bed.radio_static

- Row: `sound/sounds.json`, `bed.radio_static` (group beds, order 1, kind loop, 15 s, takes 1, keep 1)
- Source: the radio on the shelf. When: always under the radio music, placed at the radio
- Sounds like (the spec, not edited in the build): the soft hiss and faint crackle of an AM transistor radio between words
- Must not: white noise blast, tuning squeals, digital artefacts

## Take 1 (Dec 2, 2026, 1:06:10 AM MT)

- Why this call: take 1 of 1
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "Soft AM transistor radio static, gentle hiss with faint crackle, steady and quiet. Steady field recording, no music, no voices, no sudden events."
- Settings: duration_seconds 15, prompt_influence 0.5, loop true, output_format pcm_48000
- Credits: planned 165, charged 165 by the API's character-cost header; running total 1698 of 25000. The account read 99992 before and 99992 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 08:06:05 GMT; character-cost: 165; content-type: audio/pcm; content-length: 2880000
- File kept: `audio/sfx/source/bed.radio_static.take1.wav` (2880044 bytes, sha256 3e3eee47bab0874b); raw 16-bit PCM at 48000 Hz, read as 2 channels (15.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.99 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it)
- Measured: 15.000 s, 48000 Hz, 2 channels; loudest sample -30.6 dB; true peak -30.6 dB; loudness -46.7 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 15.000 s against the row's 15 s (off by 0.000 s; allowed 1.500 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - FAIL: not silent: the loudest peak is -32.3 dB (must be above -30 dB)
  - PASS: the loop's join: the step from the last sample to the first is 0.00040; the largest step between neighbours within 0.05 s of the join is 0.00224 (allowed 1 times that)
  - PASS: the loop's two ends: the first second is -51.6 dB and the last -52.0 dB (0.43 dB apart; allowed 1 dB)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Take 1, the remake (Dec 2, 2026, 1:06:20 AM MT)

- Why this call: remake of take 1 of 1: failed check, not silent
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "Soft AM transistor radio static, gentle hiss with faint crackle, steady and quiet. Steady field recording, no music, no voices, no sudden events."
- Settings: duration_seconds 15, prompt_influence 0.5, loop true, output_format pcm_48000
- Credits: planned 165, charged 165 by the API's character-cost header; running total 1863 of 25000. The account read 98617 before and 98617 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 08:06:16 GMT; character-cost: 165; content-type: audio/pcm; content-length: 2880000
- File kept: `audio/sfx/source/bed.radio_static.take1.remake.wav` (2880044 bytes, sha256 1c593b482641c1f2); raw 16-bit PCM at 48000 Hz, read as 2 channels (15.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.98 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it)
- Measured: 15.000 s, 48000 Hz, 2 channels; loudest sample -27.7 dB; true peak -27.7 dB; loudness -39.5 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 15.000 s against the row's 15 s (off by 0.000 s; allowed 1.500 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -29.0 dB (must be above -30 dB)
  - PASS: the loop's join: the step from the last sample to the first is 0.00008; the largest step between neighbours within 0.05 s of the join is 0.00612 (allowed 1 times that)
  - PASS: the loop's two ends: the first second is -44.5 dB and the last -45.1 dB (0.60 dB apart; allowed 1 dB)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

## `bed.radio_static.take1.wav` checked again with no call (Dec 2, 2026, 1:21:01 AM MT)

- Why: kit/addenda/007: a take at or above -45 dB is not silent (M13); a stretch under 0.05 s is not a piece (M14)
- The ledger's row said the checks were not passed; they are now PASSED. No call was made and no credits were spent
  - PASS: length: 15.000 s against the row's 15 s (off by 0.000 s; allowed 1.500 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -32.3 dB (silent is under -45 dB: kit/addenda/007, M13); QUIET: under -30 dB, so it is turned up at no cost when it is kept, not remade
  - PASS: the loop's join: the step from the last sample to the first is 0.00040; the largest step between neighbours within 0.05 s of the join is 0.00224 (allowed 1 times that)
  - PASS: the loop's two ends: the first second is -51.6 dB and the last -52.0 dB (0.43 dB apart; allowed 1 dB)

<!-- shipped: written by `npm run sound -- ship`; made again each time -->
## What ships

- When: Dec 2, 2026, 3:13:58 AM MT. No call was made and no credits were spent: the kept take is encoded with ffmpeg into the two sets of `audio/FORMAT.json` (key `game`; road A of `kit/addenda/005`). The source WAV stays under `audio/` and does not ship
- Decoder used for every number here: ffmpeg (MEASURED). The same files in a browser: UNKNOWN beyond the measurement of `pipeline/format/` on other files
- `bed.radio_static`: take 1, a loop of 15.000 s; not turned down or up (true peak -27.7 dB). The loop check on the source: PASS: the loop's join: the step from the last sample to the first is 0.00008; the largest step between neighbours within 0.05 s of the join is 0.00612 (allowed 1 times that); PASS: the loop's two ends: the first second is -44.5 dB and the last -45.1 dB (0.60 dB apart; allowed 1 dB)
  - Set `opus`: `public/audio/opus/sfx/bed.radio_static.ogg` (239178 bytes, decodes to 16 s by ffmpeg), shipped WRAPPED: the game loops the stretch 0.5 to 15.5 s. The loop check on the decoded shipped file: PASS; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)
    - wrapped (the loop's last 0.5 s in front, its first 0.5 s behind; the check is run on the stretch between): PASS; decoded to 768000 samples; PASS: the loop's join: the step from the last sample to the first is 0.00010; the largest step between neighbours within 0.05 s of the join is 0.00589 (allowed 1 times that); PASS: the loop's two ends: the first second is -44.4 dB and the last -45.1 dB (0.63 dB apart; allowed 1 dB)
  - Set `mp3`: `public/audio/mp3/sfx/bed.radio_static.mp3` (385364 bytes, decodes to 16 s by ffmpeg), shipped WRAPPED: the game loops the stretch 0.5 to 15.5 s. The loop check on the decoded shipped file: PASS; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)
    - wrapped (the loop's last 0.5 s in front, its first 0.5 s behind; the check is run on the stretch between): PASS; decoded to 768000 samples; PASS: the loop's join: the step from the last sample to the first is 0.00032; the largest step between neighbours within 0.05 s of the join is 0.00601 (allowed 1 times that); PASS: the loop's two ends: the first second is -44.7 dB and the last -45.3 dB (0.58 dB apart; allowed 1 dB)
- `bed.radio_static`: its own lossless cut, holding what ships (the loop alone, 15 s, without the 0.5 s the shipped files carry in front and behind; the level): `audio/sfx/cuts/bed.radio_static.piece1.wav` (2880044 bytes, sha256 1c593b482641c1f2); both sets are encoded from it with no filter added
- Listening: UNKNOWN (nobody in the build can hear)
<!-- end of shipped -->
