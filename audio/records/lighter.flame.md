# lighter.flame

- Row: `sound/sounds.json`, `lighter.flame` (group fire, order 2, kind loop, 6 s, takes 1, keep 1)
- Source: the flame. When: while the lighter burns; very quiet
- Sounds like (the spec, not edited in the build): a small naked flame fluttering close to the ear
- Must not: a blowtorch, a campfire

## Take 1 (Dec 2, 2026, 1:34:09 AM MT)

- Why this call: take 1 of 1
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A small lighter flame burning close to the microphone, very soft flutter. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 6, prompt_influence 0.5, loop true, output_format pcm_48000
- Credits: planned 67, charged 66 by the API's character-cost header; running total 3553 of 25000. The account read 96933 before and 96933 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 08:34:04 GMT; character-cost: 66; content-type: audio/pcm; content-length: 1152000
- File kept: `audio/sfx/source/lighter.flame.take1.wav` (1152044 bytes, sha256 860408c0dce1e848); raw 16-bit PCM at 48000 Hz, read as 2 channels (6.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.36 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 6.000 s, 48000 Hz, 2 channels; loudest sample -6.7 dB; true peak -5.6 dB; loudness -28.7 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 6.000 s against the row's 6 s (off by 0.000 s; allowed 0.600 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -6.9 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: the loop's join: the step from the last sample to the first is 0.00018; the largest step between neighbours within 0.05 s of the join is 0.00612 (allowed 1 times that)
  - PASS: the loop's two ends: the first second is -50.0 dB and the last -49.8 dB (0.22 dB apart; allowed 1 dB)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

## `lighter.flame.take1.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "Sizzling, bubbling, and a lighter clicking." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "Fire crackling and a lighter clicking." (does not fail); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "Fire crackling and striking a match." (does not fail); asked Dec 2, 2026, 3:27 AM MT
- The row asks for: a small naked flame fluttering close to the ear. It must not be: a blowtorch, a campfire.
- The buyer's reading of the texts side by side: not failed: one fail of three: descriptions 2 and 3 name the row's thing or its kind of sound and nothing the row must not be; description 1 names another thing and misses what the row asks for
- Listening: UNKNOWN (nobody in the build can hear).

<!-- shipped: written by `npm run sound -- ship`; made again each time -->
## What ships

- When: Dec 2, 2026, 6:12:31 AM MT. No call was made and no credits were spent: the kept take is encoded with ffmpeg into the two sets of `audio/FORMAT.json` (key `game`; road A of `kit/addenda/005`). The source WAV stays under `audio/` and does not ship
- Decoder used for every number here: ffmpeg (MEASURED). The same files in a browser: UNKNOWN beyond the measurement of `pipeline/format/` on other files
- `lighter.flame`: take 1, a loop of 6.000 s; not turned down or up (true peak -5.6 dB). The loop check on the source: PASS: the loop's join: the step from the last sample to the first is 0.00018; the largest step between neighbours within 0.05 s of the join is 0.00612 (allowed 1 times that); PASS: the loop's two ends: the first second is -50.0 dB and the last -49.8 dB (0.22 dB apart; allowed 1 dB)
  - Set `opus`: `public/audio/opus/sfx/lighter.flame.ogg` (81150 bytes, decodes to 7 s by ffmpeg), shipped WRAPPED: the game loops the stretch 0.5 to 6.5 s. The loop check on the decoded shipped file: PASS; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)
    - wrapped (the loop's last 0.5 s in front, its first 0.5 s behind; the check is run on the stretch between): PASS; decoded to 336000 samples; PASS: the loop's join: the step from the last sample to the first is 0.00049; the largest step between neighbours within 0.05 s of the join is 0.00545 (allowed 1 times that); PASS: the loop's two ends: the first second is -50.0 dB and the last -49.7 dB (0.31 dB apart; allowed 1 dB)
  - Set `mp3`: `public/audio/mp3/sfx/lighter.flame.mp3` (169364 bytes, decodes to 7 s by ffmpeg), shipped WRAPPED: the game loops the stretch 0.5 to 6.5 s. The loop check on the decoded shipped file: PASS; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)
    - wrapped (the loop's last 0.5 s in front, its first 0.5 s behind; the check is run on the stretch between): PASS; decoded to 336000 samples; PASS: the loop's join: the step from the last sample to the first is 0.00031; the largest step between neighbours within 0.05 s of the join is 0.00541 (allowed 1 times that); PASS: the loop's two ends: the first second is -50.3 dB and the last -50.0 dB (0.23 dB apart; allowed 1 dB)
- `lighter.flame`: its own lossless cut, holding what ships (the loop alone, 6 s, without the 0.5 s the shipped files carry in front and behind; the level): `audio/sfx/cuts/lighter.flame.piece1.wav` (1152044 bytes, sha256 860408c0dce1e848); both sets are encoded from it with no filter added
- `lighter.flame`: its loudness as the mix measures it (M31; `levelLufs` of tools/lib/mixer.mjs on the shipped file, decoded to one channel at 48 kHz): opus -35.1 LUFS (integrated, gated (BS.1770)), mp3 -35.1 LUFS (integrated, gated (BS.1770)). The row is a bed by the mix's rule (order 1, a loop, or the group beds).
- Listening: UNKNOWN (nobody in the build can hear)
<!-- end of shipped -->
