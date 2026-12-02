# clip.cut

- Row: `sound/sounds.json`, `clip.cut` (group shop, order 2, kind loop, 6 s, takes 1, keep 1)
- Source: the clippers in the hair. When: while the clippers are in hair
- Sounds like (the spec, not edited in the build): the same clipper loading down as it cuts through thick hair, with a dry crackle
- Must not: sawing wood

## Take 1 (Dec 2, 2026, 10:35:52 AM MT)

- Why this call: take 1 of 1
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "An electric barber hair clipper cutting through thick hair, the buzz loading down with a dry crackle, continuous. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 6, prompt_influence 0.5, loop true, output_format pcm_48000
- Credits: planned 67, charged 66 by the API's character-cost header; running total 10477 of 25000. The account read 90086 before and 90086 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 17:35:46 GMT; character-cost: 66; content-type: audio/pcm; content-length: 1152000
- File kept: `audio/sfx/source/clip.cut.take1.wav` (1152044 bytes, sha256 52e30d6e1f901881); raw 16-bit PCM at 48000 Hz, read as 2 channels (6.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 1.00 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it)
- Measured: 6.000 s, 48000 Hz, 2 channels; loudest sample -26.1 dB; true peak -26.1 dB; loudness -37.1 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 6.000 s against the row's 6 s (off by 0.000 s; allowed 0.600 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -30.0 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: the loop's join: the step from the last sample to the first is 0.00002; the largest step between neighbours within 0.05 s of the join is 0.01546 (allowed 1 times that)
  - PASS: the loop's two ends: the first second is -43.5 dB and the last -43.5 dB (0.02 dB apart; allowed 1 dB)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

<!-- shipped: written by `npm run sound -- ship`; made again each time -->
## What ships

- When: Dec 2, 2026, 10:35:53 AM MT. No call was made and no credits were spent: the kept take is encoded with ffmpeg into the two sets of `audio/FORMAT.json` (key `game`; road A of `kit/addenda/005`). The source WAV stays under `audio/` and does not ship
- Decoder used for every number here: ffmpeg (MEASURED). The same files in a browser: UNKNOWN beyond the measurement of `pipeline/format/` on other files
- `clip.cut`: take 1, a loop of 6.000 s; not turned down or up (true peak -26.1 dB). The loop check on the source: PASS: the loop's join: the step from the last sample to the first is 0.00002; the largest step between neighbours within 0.05 s of the join is 0.01546 (allowed 1 times that); PASS: the loop's two ends: the first second is -43.5 dB and the last -43.5 dB (0.02 dB apart; allowed 1 dB)
  - Set `opus`: `public/audio/opus/sfx/clip.cut.ogg` (109316 bytes, decodes to 7 s by ffmpeg), shipped WRAPPED: the game loops the stretch 0.5 to 6.5 s. The loop check on the decoded shipped file: PASS; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)
    - wrapped (the loop's last 0.5 s in front, its first 0.5 s behind; the check is run on the stretch between): PASS; decoded to 336000 samples; PASS: the loop's join: the step from the last sample to the first is 0.00088; the largest step between neighbours within 0.05 s of the join is 0.01438 (allowed 1 times that); PASS: the loop's two ends: the first second is -43.5 dB and the last -43.5 dB (0.04 dB apart; allowed 1 dB)
  - Set `mp3`: `public/audio/mp3/sfx/clip.cut.mp3` (169364 bytes, decodes to 7 s by ffmpeg), shipped WRAPPED: the game loops the stretch 0.5 to 6.5 s. The loop check on the decoded shipped file: PASS; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)
    - wrapped (the loop's last 0.5 s in front, its first 0.5 s behind; the check is run on the stretch between): PASS; decoded to 336000 samples; PASS: the loop's join: the step from the last sample to the first is 0.00157; the largest step between neighbours within 0.05 s of the join is 0.01490 (allowed 1 times that); PASS: the loop's two ends: the first second is -43.7 dB and the last -43.7 dB (0.03 dB apart; allowed 1 dB)
- `clip.cut`: its own lossless cut, holding what ships (the loop alone, 6 s, without the 0.5 s the shipped files carry in front and behind; the level): `audio/sfx/cuts/clip.cut.piece1.wav` (1152044 bytes, sha256 52e30d6e1f901881); both sets are encoded from it with no filter added
- Listening: UNKNOWN (nobody in the build can hear)
<!-- end of shipped -->
