# flare.burn

- Row: `sound/sounds.json`, `flare.burn` (group shop, order 2, kind loop, 10 s, takes 1, keep 1)
- Source: the road flare. When: while the flare burns
- Sounds like (the spec, not edited in the build): a road flare burning: a fierce steady hiss with sputters
- Must not: a campfire, a sparkler

## Take 1 (Dec 2, 2026, 10:30:14 AM MT)

- Why this call: take 1 of 1
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A road flare burning, fierce steady hiss with small sputters, continuous. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 10, prompt_influence 0.5, loop true, output_format pcm_48000
- Credits: planned 111, charged 110 by the API's character-cost header; running total 9787 of 25000. The account read 90715 before and 90715 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 17:30:08 GMT; character-cost: 110; content-type: audio/pcm; content-length: 1920000
- File kept: `audio/sfx/source/flare.burn.take1.wav` (1920044 bytes, sha256 a7bb962ef1a41d0a); raw 16-bit PCM at 48000 Hz, read as 2 channels (10.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 1.00 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it)
- Measured: 10.000 s, 48000 Hz, 2 channels; loudest sample -23.8 dB; true peak -23.8 dB; loudness -38.1 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 10.000 s against the row's 10 s (off by 0.000 s; allowed 1.000 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -25.0 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: the loop's join: the step from the last sample to the first is 0.00302; the largest step between neighbours within 0.05 s of the join is 0.01625 (allowed 1 times that)
  - PASS: the loop's two ends: the first second is -41.6 dB and the last -42.0 dB (0.44 dB apart; allowed 1 dB)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

<!-- shipped: written by `npm run sound -- ship`; made again each time -->
## What ships

- When: Dec 2, 2026, 10:30:15 AM MT. No call was made and no credits were spent: the kept take is encoded with ffmpeg into the two sets of `audio/FORMAT.json` (key `game`; road A of `kit/addenda/005`). The source WAV stays under `audio/` and does not ship
- Decoder used for every number here: ffmpeg (MEASURED). The same files in a browser: UNKNOWN beyond the measurement of `pipeline/format/` on other files
- `flare.burn`: take 1, a loop of 10.000 s; not turned down or up (true peak -23.8 dB). The loop check on the source: PASS: the loop's join: the step from the last sample to the first is 0.00302; the largest step between neighbours within 0.05 s of the join is 0.01625 (allowed 1 times that); PASS: the loop's two ends: the first second is -41.6 dB and the last -42.0 dB (0.44 dB apart; allowed 1 dB)
  - Set `opus`: `public/audio/opus/sfx/flare.burn.ogg` (159484 bytes, decodes to 11 s by ffmpeg), shipped WRAPPED: the game loops the stretch 0.5 to 10.5 s. The loop check on the decoded shipped file: PASS; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)
    - wrapped (the loop's last 0.5 s in front, its first 0.5 s behind; the check is run on the stretch between): PASS; decoded to 528000 samples; PASS: the loop's join: the step from the last sample to the first is 0.00260; the largest step between neighbours within 0.05 s of the join is 0.01476 (allowed 1 times that); PASS: the loop's two ends: the first second is -41.6 dB and the last -42.0 dB (0.43 dB apart; allowed 1 dB)
  - Set `mp3`: `public/audio/mp3/sfx/flare.burn.mp3` (265556 bytes, decodes to 11 s by ffmpeg), shipped WRAPPED: the game loops the stretch 0.5 to 10.5 s. The loop check on the decoded shipped file: PASS; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)
    - wrapped (the loop's last 0.5 s in front, its first 0.5 s behind; the check is run on the stretch between): PASS; decoded to 528000 samples; PASS: the loop's join: the step from the last sample to the first is 0.00345; the largest step between neighbours within 0.05 s of the join is 0.01560 (allowed 1 times that); PASS: the loop's two ends: the first second is -41.8 dB and the last -42.3 dB (0.43 dB apart; allowed 1 dB)
- `flare.burn`: its own lossless cut, holding what ships (the loop alone, 10 s, without the 0.5 s the shipped files carry in front and behind; the level): `audio/sfx/cuts/flare.burn.piece1.wav` (1920044 bytes, sha256 a7bb962ef1a41d0a); both sets are encoded from it with no filter added
- Listening: UNKNOWN (nobody in the build can hear)
<!-- end of shipped -->
