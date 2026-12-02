# clip.buzz

- Row: `sound/sounds.json`, `clip.buzz` (group shop, order 2, kind loop, 8 s, takes 1, keep 1)
- Source: the clippers. When: while the clippers run
- Sounds like (the spec, not edited in the build): an electric barber clipper buzzing steadily in the hand
- Must not: an electric razor that is too quiet, a drill

## Take 1 (Dec 2, 2026, 10:35:39 AM MT)

- Why this call: take 1 of 1
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A 1980s electric barber hair clipper buzzing steadily, close, continuous. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 8, prompt_influence 0.5, loop true, output_format pcm_48000
- Credits: planned 89, charged 88 by the API's character-cost header; running total 10411 of 25000. The account read 90086 before and 90086 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 17:35:35 GMT; character-cost: 88; content-type: audio/pcm; content-length: 1536000
- File kept: `audio/sfx/source/clip.buzz.take1.wav` (1536044 bytes, sha256 ba0aeeebd49269f6); raw 16-bit PCM at 48000 Hz, read as 2 channels (8.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 1.00 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it)
- Measured: 8.000 s, 48000 Hz, 2 channels; loudest sample -27.9 dB; true peak -27.8 dB; loudness -37.9 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 8.000 s against the row's 8 s (off by 0.000 s; allowed 0.800 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -31.6 dB (silent is under -45 dB: kit/addenda/007, M13); QUIET: under -30 dB, so it is turned up at no cost when it is kept, not remade
  - PASS: the loop's join: the step from the last sample to the first is 0.00179; the largest step between neighbours within 0.05 s of the join is 0.01160 (allowed 1 times that)
  - PASS: the loop's two ends: the first second is -44.8 dB and the last -44.0 dB (0.77 dB apart; allowed 1 dB)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

<!-- shipped: written by `npm run sound -- ship`; made again each time -->
## What ships

- When: Dec 2, 2026, 10:35:41 AM MT. No call was made and no credits were spent: the kept take is encoded with ffmpeg into the two sets of `audio/FORMAT.json` (key `game`; road A of `kit/addenda/005`). The source WAV stays under `audio/` and does not ship
- Decoder used for every number here: ffmpeg (MEASURED). The same files in a browser: UNKNOWN beyond the measurement of `pipeline/format/` on other files
- `clip.buzz`: take 1, a loop of 8.000 s; TURNED UP 1.7 dB at no cost (a quiet take: its loudest sample is -31.6 dB, under -30 dB and not under -45 dB; kit/addenda/007, M13). The loop check on the source: PASS: the loop's join: the step from the last sample to the first is 0.00179; the largest step between neighbours within 0.05 s of the join is 0.01160 (allowed 1 times that); PASS: the loop's two ends: the first second is -44.8 dB and the last -44.0 dB (0.77 dB apart; allowed 1 dB)
  - Set `opus`: `public/audio/opus/sfx/clip.buzz.ogg` (140525 bytes, decodes to 9 s by ffmpeg), shipped WRAPPED: the game loops the stretch 0.5 to 8.5 s. The loop check on the decoded shipped file: PASS; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)
    - wrapped (the loop's last 0.5 s in front, its first 0.5 s behind; the check is run on the stretch between): PASS; decoded to 432000 samples; PASS: the loop's join: the step from the last sample to the first is 0.00311; the largest step between neighbours within 0.05 s of the join is 0.01488 (allowed 1 times that); PASS: the loop's two ends: the first second is -43.1 dB and the last -42.3 dB (0.77 dB apart; allowed 1 dB)
  - Set `mp3`: `public/audio/mp3/sfx/clip.buzz.mp3` (217172 bytes, decodes to 9 s by ffmpeg), shipped WRAPPED: the game loops the stretch 0.5 to 8.5 s. The loop check on the decoded shipped file: PASS; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)
    - wrapped (the loop's last 0.5 s in front, its first 0.5 s behind; the check is run on the stretch between): PASS; decoded to 432000 samples; PASS: the loop's join: the step from the last sample to the first is 0.00091; the largest step between neighbours within 0.05 s of the join is 0.01358 (allowed 1 times that); PASS: the loop's two ends: the first second is -43.3 dB and the last -42.6 dB (0.76 dB apart; allowed 1 dB)
- `clip.buzz`: its own lossless cut, holding what ships (the loop alone, 8 s, without the 0.5 s the shipped files carry in front and behind; the level): `audio/sfx/cuts/clip.buzz.piece1.wav` (1536044 bytes, sha256 e49dc638ab24738c); both sets are encoded from it with no filter added
- Listening: UNKNOWN (nobody in the build can hear)
<!-- end of shipped -->
