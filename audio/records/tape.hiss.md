# tape.hiss

- Row: `sound/sounds.json`, `tape.hiss` (group shop, order 3, kind loop, 10 s, takes 1, keep 1)
- Source: the tape player. When: under the tape's music while it plays
- Sounds like (the spec, not edited in the build): tape hiss and the faint turning of the motor
- Must not: vinyl crackle

## Take 1 (Dec 2, 2026, 10:28:33 AM MT)

- Why this call: take 1 of 1
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "Cassette tape hiss with the faint mechanical turning of a tape player motor, steady. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 10, prompt_influence 0.5, loop true, output_format pcm_48000
- Credits: planned 111, charged 110 by the API's character-cost header; running total 9471 of 25000. The account read 90954 before and 90954 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 17:28:26 GMT; character-cost: 110; content-type: audio/pcm; content-length: 1920000
- File kept: `audio/sfx/source/tape.hiss.take1.wav` (1920044 bytes, sha256 23eec8cc098748b6); raw 16-bit PCM at 48000 Hz, read as 2 channels (10.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.95 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it)
- Measured: 10.000 s, 48000 Hz, 2 channels; loudest sample -1.1 dB; true peak -1.1 dB; loudness -27.6 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 10.000 s against the row's 10 s (off by 0.000 s; allowed 1.000 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -2.7 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: the loop's join: the step from the last sample to the first is 0.00050; the largest step between neighbours within 0.05 s of the join is 0.00404 (allowed 1 times that)
  - PASS: the loop's two ends: the first second is -49.8 dB and the last -50.1 dB (0.37 dB apart; allowed 1 dB)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

<!-- shipped: written by `npm run sound -- ship`; made again each time -->
## What ships

- When: Dec 2, 2026, 3:07:16 PM MT. No call was made and no credits were spent: the kept take is encoded with ffmpeg into the two sets of `audio/FORMAT.json` (key `game`; road A of `kit/addenda/005`). The source WAV stays under `audio/` and does not ship
- Decoder used for every number here: ffmpeg (MEASURED). The same files in a browser: UNKNOWN beyond the measurement of `pipeline/format/` on other files
- `tape.hiss`: THE LOOP IS NOT CUT AGAIN (kit/addenda/013, section 3.4 (M64)), and the row keeps its whole take: the loop's two ends: the first second is -51.1 dB and the last -50.0 dB (1.11 dB apart; allowed 1 dB); the crossfade does not stand out: the level across the crossfade is -52.5 dB; stretches of the same length elsewhere in the loop run from -51.5 to -49.1 dB
- `tape.hiss`: take 1, a loop of 10.000 s; not turned down or up (true peak -1.1 dB). The loop check on the source: PASS: the loop's join: the step from the last sample to the first is 0.00050; the largest step between neighbours within 0.05 s of the join is 0.00404 (allowed 1 times that); PASS: the loop's two ends: the first second is -49.8 dB and the last -50.1 dB (0.37 dB apart; allowed 1 dB)
  - Set `opus`: `public/audio/opus/sfx/tape.hiss.ogg` (154904 bytes, decodes to 11 s by ffmpeg), shipped WRAPPED: the game loops the stretch 0.5 to 10.5 s. The loop check on the decoded shipped file: PASS; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)
    - wrapped (the loop's last 0.5 s in front, its first 0.5 s behind; the check is run on the stretch between): PASS; decoded to 528000 samples; PASS: the loop's join: the step from the last sample to the first is 0.00046; the largest step between neighbours within 0.05 s of the join is 0.00448 (allowed 1 times that); PASS: the loop's two ends: the first second is -49.7 dB and the last -50.1 dB (0.38 dB apart; allowed 1 dB)
  - Set `mp3`: `public/audio/mp3/sfx/tape.hiss.mp3` (265556 bytes, decodes to 11 s by ffmpeg), shipped WRAPPED: the game loops the stretch 0.5 to 10.5 s. The loop check on the decoded shipped file: PASS; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)
    - wrapped (the loop's last 0.5 s in front, its first 0.5 s behind; the check is run on the stretch between): PASS; decoded to 528000 samples; PASS: the loop's join: the step from the last sample to the first is 0.00039; the largest step between neighbours within 0.05 s of the join is 0.00400 (allowed 1 times that); PASS: the loop's two ends: the first second is -50.0 dB and the last -50.4 dB (0.37 dB apart; allowed 1 dB)
- `tape.hiss`: its own lossless cut, holding what ships (the loop alone, 10 s, without the 0.5 s the shipped files carry in front and behind; the level): `audio/sfx/cuts/tape.hiss.piece1.wav` (1920044 bytes, sha256 23eec8cc098748b6); both sets are encoded from it with no filter added
- `tape.hiss`: its loudness after its band (M39; the mixer's own `lufsAfterBand` of tools/lib/mixer.mjs on the whole shipped file, one channel; the band is 90 to 9000 Hz, by `speakerBand` of tools/mix.mjs): opus -37.71 LUFS after, -37.64 before (the band changes it by -0.07 dB); mp3 -37.21 LUFS after, -37.23 before (the band changes it by 0.01 dB). MEASURED; the list carries `lufsAfterBand`. No file was changed.
- Listening: UNKNOWN (nobody in the build can hear)
<!-- end of shipped -->
