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

- When: Dec 2, 2026, 3:32:42 PM MT. No call was made and no credits were spent: the kept take is encoded with ffmpeg into the two sets of `audio/FORMAT.json` (key `game`; road A of `kit/addenda/005`). The source WAV stays under `audio/` and does not ship
- Decoder used for every number here: ffmpeg (MEASURED). The same files in a browser: UNKNOWN beyond the measurement of `pipeline/format/` on other files
- `tape.hiss`: THE LOOP IS CUT AGAIN at no cost for a fault inside the loop (kit/addenda/013, section 3.4 (M64), and the manager's call M74): from the take `audio/sfx/source/tape.hiss.take1.wav` (sha256 23eec8cc098748b6, 10.000 s), whose 10 ms slices stand up to 34.9 dB over the median slice (2.90 to 2.93 s, 19.6 dB; 3.23 to 3.25 s, 12.0 dB; 3.26 to 3.27 s, 7.1 dB; 4.83 to 4.89 s, 24.6 dB; 4.95 to 5.06 s, 34.9 dB; 5.35 to 5.41 s, 17.6 dB), a sound that would come round every 10 s; kept is the stretch from 5.5 s on through the take's own join (10.000 s is 0 s) to 2.05 s, 6.55 s in all; its two new ends are joined by a crossfade of 0.25 s made inside the stretch (equal power; fade laws tried: equal power; kit/addenda/008, section 3.3), so the loop is 6.300 s long and holds nothing of the take from 2.05 to 5.5 s; the level across the crossfade is -51.1 dB, and stretches of the same length elsewhere in the loop run from -51.5 to -49.6 dB
- `tape.hiss`: why this stretch and not the longest (kit/addenda/008, section 3.3, names "the longest stretch"): the manager's call M74 (Dec 2, 2026, 3:19 PM MT): the stretch M64 names, 5.45 to 2.85 s, gives a loop whose two ends are 1.40 dB apart (1 dB allowed); of the stretches inside it that pass every check, the longest (5.55 to 2.15 s) passes only with equal gain, so by his call the next longest is taken for this row, with equal power
- `tape.hiss`: the pass marks of M64 on the new loop (starting numbers; MEASURED on the mean of the two channels): PASS: an even loop: no slice stands out: the loudest 0.01 s slice stands 3.8 dB over the median slice (-50.5 dB); no more than 6 dB asked; PASS: an even loop: no window stands out: the 0.1 s windows lie between 0.87 dB over and 2.22 dB under their median (-50.2 dB); no more than 2 dB over asked; PASS: an even loop: its seconds are alike: the 6 windows of 1 s spread by 1.37 dB; within 2.5 dB asked
- `tape.hiss`: take 1, a loop of 6.300 s; not turned down or up (true peak -1.1 dB). The loop check on the source: PASS: the loop's join: the step from the last sample to the first is 0.00058; the largest step between neighbours within 0.05 s of the join is 0.00365 (allowed 1 times that); PASS: the loop's two ends: the first second is -51.0 dB and the last -50.1 dB (0.93 dB apart; allowed 1 dB)
  - Set `opus`: `public/audio/opus/sfx/tape.hiss.ogg` (107356 bytes, decodes to 7.3 s by ffmpeg), shipped WRAPPED: the game loops the stretch 0.5 to 6.8 s. The loop check on the decoded shipped file: PASS; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)
    - wrapped (the loop's last 0.5 s in front, its first 0.5 s behind; the check is run on the stretch between): PASS; decoded to 350400 samples; PASS: the loop's join: the step from the last sample to the first is 0.00135; the largest step between neighbours within 0.05 s of the join is 0.00358 (allowed 1 times that); PASS: the loop's two ends: the first second is -51.0 dB and the last -50.0 dB (0.93 dB apart; allowed 1 dB)
    - on the decoded shipped file, on the stretch the game loops: PASS: the crossfade does not stand out: the level across the crossfade is -51.1 dB, and stretches of the same length elsewhere in the loop run from -51.5 to -49.5 dB; the pass marks of M64: PASS: an even loop: no slice stands out: the loudest 0.01 s slice stands 3.7 dB over the median slice (-50.4 dB); no more than 6 dB asked; PASS: an even loop: no window stands out: the 0.1 s windows lie between 0.86 dB over and 2.19 dB under their median (-50.1 dB); no more than 2 dB over asked; PASS: an even loop: its seconds are alike: the 6 windows of 1 s spread by 1.41 dB; within 2.5 dB asked
  - Set `mp3`: `public/audio/mp3/sfx/tape.hiss.mp3` (176852 bytes, decodes to 7.3 s by ffmpeg), shipped WRAPPED: the game loops the stretch 0.5 to 6.8 s. The loop check on the decoded shipped file: PASS; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)
    - wrapped (the loop's last 0.5 s in front, its first 0.5 s behind; the check is run on the stretch between): PASS; decoded to 350400 samples; PASS: the loop's join: the step from the last sample to the first is 0.00061; the largest step between neighbours within 0.05 s of the join is 0.00349 (allowed 1 times that); PASS: the loop's two ends: the first second is -51.3 dB and the last -50.3 dB (0.95 dB apart; allowed 1 dB)
    - on the decoded shipped file, on the stretch the game loops: PASS: the crossfade does not stand out: the level across the crossfade is -51.4 dB, and stretches of the same length elsewhere in the loop run from -51.8 to -49.8 dB; the pass marks of M64: PASS: an even loop: no slice stands out: the loudest 0.01 s slice stands 3.8 dB over the median slice (-50.7 dB); no more than 6 dB asked; PASS: an even loop: no window stands out: the 0.1 s windows lie between 0.86 dB over and 2.23 dB under their median (-50.4 dB); no more than 2 dB over asked; PASS: an even loop: its seconds are alike: the 6 windows of 1 s spread by 1.38 dB; within 2.5 dB asked
- `tape.hiss`: its own lossless cut, holding what ships (the loop alone, 6.3 s, without the 0.5 s the shipped files carry in front and behind; the crossfade of its two ends; the level): `audio/sfx/cuts/tape.hiss.piece1.wav` (1209644 bytes, sha256 8bbf646c790f5145); both sets are encoded from it with no filter added
- `tape.hiss`: its loudness after its band (M39; the mixer's own `lufsAfterBand` of tools/lib/mixer.mjs on the whole shipped file, one channel; the band is 90 to 9000 Hz, by `speakerBand` of tools/mix.mjs): opus -49.89 LUFS after, -50.21 before (the band changes it by 0.33 dB); mp3 -50.19 LUFS after, -50.54 before (the band changes it by 0.35 dB). MEASURED; the list carries `lufsAfterBand`. No file was changed.
- Listening: UNKNOWN (nobody in the build can hear)
<!-- end of shipped -->
