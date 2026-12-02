# bed.fan_motor

- Row: `sound/sounds.json`, `bed.fan_motor` (group beds, order 1, kind loop, 20 s, takes 1, keep 1)
- Source: the ceiling fan. When: always, placed at the fan
- Sounds like (the spec, not edited in the build): an old ceiling fan turning slowly: a soft motor hum and the air it moves, slightly uneven
- Must not: a modern silent fan, helicopter chop, wind

## Take 1 (Dec 2, 2026, 1:05:24 AM MT)

- Why this call: take 1 of 1
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "An old 1970s ceiling fan turning slowly indoors, soft electric motor hum and gentle moving air, slightly uneven. Steady field recording, no music, no voices, no sudden events."
- Settings: duration_seconds 20, prompt_influence 0.5, loop true, output_format pcm_48000
- Credits: planned 220, charged 220 by the API's character-cost header; running total 873 of 25000. The account read 99992 before and 99992 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 08:05:18 GMT; character-cost: 220; content-type: audio/pcm; content-length: 3840000
- File kept: `audio/sfx/source/bed.fan_motor.take1.wav` (3840044 bytes, sha256 0a0ed92fb3dc48c5); raw 16-bit PCM at 48000 Hz, read as 2 channels (20.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 1.00 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it)
- Measured: 20.000 s, 48000 Hz, 2 channels; loudest sample -25.5 dB; true peak -25.5 dB; loudness -37.6 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 20.000 s against the row's 20 s (off by 0.000 s; allowed 2.000 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -28.5 dB (must be above -30 dB)
  - PASS: the loop's join: the step from the last sample to the first is 0.00006; the largest step between neighbours within 0.05 s of the join is 0.00356 (allowed 1 times that)
  - PASS: the loop's two ends: the first second is -42.5 dB and the last -42.6 dB (0.15 dB apart; allowed 1 dB)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

## `bed.fan_motor.take1.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "Airplane cabin noise." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "An electric motor running." (does not fail); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "A high-pitched motor winding up." (does not fail); asked Dec 2, 2026, 3:27 AM MT
- The row asks for: an old ceiling fan turning slowly: a soft motor hum and the air it moves, slightly uneven. It must not be: a modern silent fan, helicopter chop, wind.
- The buyer's reading of the texts side by side: not failed: one fail of three: descriptions 2 and 3 name the row's thing or its kind of sound and nothing the row must not be; description 1 names another thing and misses what the row asks for
- Listening: UNKNOWN (nobody in the build can hear).

<!-- shipped: written by `npm run sound -- ship`; made again each time -->
## What ships

- When: Dec 2, 2026, 6:29:35 AM MT. No call was made and no credits were spent: the kept take is encoded with ffmpeg into the two sets of `audio/FORMAT.json` (key `game`; road A of `kit/addenda/005`). The source WAV stays under `audio/` and does not ship
- Decoder used for every number here: ffmpeg (MEASURED). The same files in a browser: UNKNOWN beyond the measurement of `pipeline/format/` on other files
- `bed.fan_motor`: take 1, a loop of 20.000 s; not turned down or up (true peak -25.5 dB). The loop check on the source: PASS: the loop's join: the step from the last sample to the first is 0.00006; the largest step between neighbours within 0.05 s of the join is 0.00356 (allowed 1 times that); PASS: the loop's two ends: the first second is -42.5 dB and the last -42.6 dB (0.15 dB apart; allowed 1 dB)
  - Set `opus`: `public/audio/opus/sfx/bed.fan_motor.ogg` (309280 bytes, decodes to 21 s by ffmpeg), shipped WRAPPED: the game loops the stretch 0.5 to 20.5 s. The loop check on the decoded shipped file: PASS; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)
    - wrapped (the loop's last 0.5 s in front, its first 0.5 s behind; the check is run on the stretch between): PASS; decoded to 1008000 samples; PASS: the loop's join: the step from the last sample to the first is 0.00025; the largest step between neighbours within 0.05 s of the join is 0.00392 (allowed 1 times that); PASS: the loop's two ends: the first second is -42.5 dB and the last -42.9 dB (0.43 dB apart; allowed 1 dB)
  - Set `mp3`: `public/audio/mp3/sfx/bed.fan_motor.mp3` (505172 bytes, decodes to 21 s by ffmpeg), shipped WRAPPED: the game loops the stretch 0.5 to 20.5 s. The loop check on the decoded shipped file: PASS; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)
    - wrapped (the loop's last 0.5 s in front, its first 0.5 s behind; the check is run on the stretch between): PASS; decoded to 1008000 samples; PASS: the loop's join: the step from the last sample to the first is 0.00084; the largest step between neighbours within 0.05 s of the join is 0.00356 (allowed 1 times that); PASS: the loop's two ends: the first second is -42.7 dB and the last -42.9 dB (0.14 dB apart; allowed 1 dB)
- `bed.fan_motor`: its own lossless cut, holding what ships (the loop alone, 20 s, without the 0.5 s the shipped files carry in front and behind; the level): `audio/sfx/cuts/bed.fan_motor.piece1.wav` (3840044 bytes, sha256 0a0ed92fb3dc48c5); both sets are encoded from it with no filter added
- `bed.fan_motor`: its loudness as the mix measures it (M31; `levelLufs` of tools/lib/mixer.mjs on the shipped file, decoded to one channel at 48 kHz): opus -43.6 LUFS (integrated, gated (BS.1770)), mp3 -43.9 LUFS (integrated, gated (BS.1770)). The row is a bed by the mix's rule (order 1, a loop, or the group beds).
- Listening: UNKNOWN (nobody in the build can hear)
<!-- end of shipped -->
