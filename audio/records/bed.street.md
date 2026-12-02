# bed.street

- Row: `sound/sounds.json`, `bed.street` (group beds, order 1, kind loop, 30 s, takes 1, keep 1)
- Source: the street beyond the wall. When: always, placed at the outside wall, heavily muffled
- Sounds like (the spec, not edited in the build): a city street at night heard through a wall: a far wash of traffic, nothing close
- Must not: birds, rain, crowds, anything that sounds like daytime

## Take 1 (Dec 2, 2026, 1:05:58 AM MT)

- Why this call: take 1 of 1
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "City street at night heard from inside a building through a thick wall, distant muffled traffic wash, low and soft. Steady field recording, no music, no voices, no sudden events."
- Settings: duration_seconds 30, prompt_influence 0.5, loop true, output_format pcm_48000
- Credits: planned 330, charged 330 by the API's character-cost header; running total 1533 of 25000. The account read 99992 before and 99992 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 08:05:52 GMT; character-cost: 330; content-type: audio/pcm; content-length: 5760000
- File kept: `audio/sfx/source/bed.street.take1.wav` (5760044 bytes, sha256 138336bc4ac586b1); raw 16-bit PCM at 48000 Hz, read as 2 channels (30.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.81 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 30.000 s, 48000 Hz, 2 channels; loudest sample -24.0 dB; true peak -24.0 dB; loudness -37.5 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 30.000 s against the row's 30 s (off by 0.000 s; allowed 3.000 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -24.3 dB (must be above -30 dB)
  - PASS: the loop's join: the step from the last sample to the first is 0.00035; the largest step between neighbours within 0.05 s of the join is 0.00244 (allowed 1 times that)
  - PASS: the loop's two ends: the first second is -39.3 dB and the last -39.9 dB (0.58 dB apart; allowed 1 dB)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

<!-- shipped: written by `npm run sound -- ship`; made again each time -->
## What ships

- When: Dec 2, 2026, 3:13:52 AM MT. No call was made and no credits were spent: the kept take is encoded with ffmpeg into the two sets of `audio/FORMAT.json` (key `game`; road A of `kit/addenda/005`). The source WAV stays under `audio/` and does not ship
- Decoder used for every number here: ffmpeg (MEASURED). The same files in a browser: UNKNOWN beyond the measurement of `pipeline/format/` on other files
- `bed.street`: take 1, a loop of 30.000 s; not turned down or up (true peak -24 dB). The loop check on the source: PASS: the loop's join: the step from the last sample to the first is 0.00035; the largest step between neighbours within 0.05 s of the join is 0.00244 (allowed 1 times that); PASS: the loop's two ends: the first second is -39.3 dB and the last -39.9 dB (0.58 dB apart; allowed 1 dB)
  - Set `opus`: `public/audio/opus/sfx/bed.street.ogg` (354961 bytes, decodes to 31 s by ffmpeg), shipped WRAPPED: the game loops the stretch 0.5 to 30.5 s. The loop check on the decoded shipped file: PASS; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)
    - wrapped (the loop's last 0.5 s in front, its first 0.5 s behind; the check is run on the stretch between): PASS; decoded to 1488000 samples; PASS: the loop's join: the step from the last sample to the first is 0.00042; the largest step between neighbours within 0.05 s of the join is 0.00234 (allowed 1 times that); PASS: the loop's two ends: the first second is -39.3 dB and the last -39.9 dB (0.60 dB apart; allowed 1 dB)
  - Set `mp3`: `public/audio/mp3/sfx/bed.street.mp3` (745364 bytes, decodes to 31 s by ffmpeg), shipped WRAPPED: the game loops the stretch 0.5 to 30.5 s. The loop check on the decoded shipped file: PASS; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)
    - wrapped (the loop's last 0.5 s in front, its first 0.5 s behind; the check is run on the stretch between): PASS; decoded to 1488000 samples; PASS: the loop's join: the step from the last sample to the first is 0.00020; the largest step between neighbours within 0.05 s of the join is 0.00231 (allowed 1 times that); PASS: the loop's two ends: the first second is -39.5 dB and the last -40.1 dB (0.58 dB apart; allowed 1 dB)
- `bed.street`: its own lossless cut, holding what ships (the loop alone, 30 s, without the 0.5 s the shipped files carry in front and behind; the level): `audio/sfx/cuts/bed.street.piece1.wav` (5760044 bytes, sha256 138336bc4ac586b1); both sets are encoded from it with no filter added
- Listening: UNKNOWN (nobody in the build can hear)
<!-- end of shipped -->
