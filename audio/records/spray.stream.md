# spray.stream

- Row: `sound/sounds.json`, `spray.stream` (group shop, order 2, kind loop, 4 s, takes 1, keep 1)
- Source: the hairspray can. When: while the nozzle is held down
- Sounds like (the spec, not edited in the build): a steady aerosol spray
- Must not: steam, air brakes

## Take 1 (Dec 2, 2026, 10:29:12 AM MT)

- Why this call: take 1 of 1
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "An aerosol hairspray can spraying steadily, continuous hiss. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 4, prompt_influence 0.5, loop true, output_format pcm_48000
- Credits: planned 45, charged 44 by the API's character-cost header; running total 9566 of 25000. The account read 90954 before and 90954 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 17:29:08 GMT; character-cost: 44; content-type: audio/pcm; content-length: 768000
- File kept: `audio/sfx/source/spray.stream.take1.wav` (768044 bytes, sha256 4ab3c30f2d995be5); raw 16-bit PCM at 48000 Hz, read as 2 channels (4.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 1.03 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it)
- Measured: 4.000 s, 48000 Hz, 2 channels; loudest sample -8.9 dB; true peak -8.9 dB; loudness -17.5 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 4.000 s against the row's 4 s (off by 0.000 s; allowed 0.400 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -13.7 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: the loop's join: the step from the last sample to the first is 0.04977; the largest step between neighbours within 0.05 s of the join is 0.20587 (allowed 1 times that)
  - PASS: the loop's two ends: the first second is -26.4 dB and the last -26.5 dB (0.09 dB apart; allowed 1 dB)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

<!-- shipped: written by `npm run sound -- ship`; made again each time -->
## What ships

- When: Dec 2, 2026, 10:29:14 AM MT. No call was made and no credits were spent: the kept take is encoded with ffmpeg into the two sets of `audio/FORMAT.json` (key `game`; road A of `kit/addenda/005`). The source WAV stays under `audio/` and does not ship
- Decoder used for every number here: ffmpeg (MEASURED). The same files in a browser: UNKNOWN beyond the measurement of `pipeline/format/` on other files
- `spray.stream`: take 1, a loop of 4.000 s; not turned down or up (true peak -8.9 dB). The loop check on the source: PASS: the loop's join: the step from the last sample to the first is 0.04977; the largest step between neighbours within 0.05 s of the join is 0.20587 (allowed 1 times that); PASS: the loop's two ends: the first second is -26.4 dB and the last -26.5 dB (0.09 dB apart; allowed 1 dB)
  - Set `opus`: `public/audio/opus/sfx/spray.stream.ogg` (75082 bytes, decodes to 5 s by ffmpeg), shipped WRAPPED: the game loops the stretch 0.5 to 4.5 s. The loop check on the decoded shipped file: PASS; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)
    - wrapped (the loop's last 0.5 s in front, its first 0.5 s behind; the check is run on the stretch between): PASS; decoded to 240000 samples; PASS: the loop's join: the step from the last sample to the first is 0.00602; the largest step between neighbours within 0.05 s of the join is 0.27315 (allowed 1 times that); PASS: the loop's two ends: the first second is -26.1 dB and the last -26.1 dB (0.05 dB apart; allowed 1 dB)
  - Set `mp3`: `public/audio/mp3/sfx/spray.stream.mp3` (121556 bytes, decodes to 5 s by ffmpeg), shipped WRAPPED: the game loops the stretch 0.5 to 4.5 s. The loop check on the decoded shipped file: PASS; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)
    - wrapped (the loop's last 0.5 s in front, its first 0.5 s behind; the check is run on the stretch between): PASS; decoded to 240000 samples; PASS: the loop's join: the step from the last sample to the first is 0.02017; the largest step between neighbours within 0.05 s of the join is 0.22071 (allowed 1 times that); PASS: the loop's two ends: the first second is -26.4 dB and the last -26.5 dB (0.11 dB apart; allowed 1 dB)
- `spray.stream`: its own lossless cut, holding what ships (the loop alone, 4 s, without the 0.5 s the shipped files carry in front and behind; the level): `audio/sfx/cuts/spray.stream.piece1.wav` (768044 bytes, sha256 4ab3c30f2d995be5); both sets are encoded from it with no filter added
- Listening: UNKNOWN (nobody in the build can hear)
<!-- end of shipped -->
