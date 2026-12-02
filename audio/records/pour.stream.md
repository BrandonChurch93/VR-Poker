# pour.stream

- Row: `sound/sounds.json`, `pour.stream` (group drinks, order 2, kind loop, 8 s, takes 1, keep 1)
- Source: the bottle mouth and the glass. When: while the player holds the bottle tipped; pitch rises a little as the glass fills
- Sounds like (the spec, not edited in the build): a steady thin stream of whiskey into a tumbler that already holds some
- Must not: a tap running, fizz

## Take 1 (Dec 2, 2026, 1:26:46 AM MT)

- Why this call: take 1 of 1
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A steady thin stream of whiskey pouring into a glass tumbler that already has liquid in it, continuous. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 8, prompt_influence 0.5, loop true, output_format pcm_48000
- Credits: planned 88, charged 88 by the API's character-cost header; running total 2908 of 25000. The account read 97495 before and 97495 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 08:26:42 GMT; character-cost: 88; content-type: audio/pcm; content-length: 1536000
- File kept: `audio/sfx/source/pour.stream.take1.wav` (1536044 bytes, sha256 a1f2252f3519b5cb); raw 16-bit PCM at 48000 Hz, read as 2 channels (8.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.98 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it)
- Measured: 8.000 s, 48000 Hz, 2 channels; loudest sample -8.9 dB; true peak -8.9 dB; loudness -31.6 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 8.000 s against the row's 8 s (off by 0.000 s; allowed 0.800 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -9.0 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: the loop's join: the step from the last sample to the first is 0.00159; the largest step between neighbours within 0.05 s of the join is 0.01668 (allowed 1 times that)
  - FAIL: the loop's two ends: the first second is -49.7 dB and the last -47.5 dB (2.24 dB apart; allowed 1 dB)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Take 1, the remake (Dec 2, 2026, 1:26:55 AM MT)

- Why this call: remake of take 1 of 1: failed check, the loop's two ends
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A steady thin stream of whiskey pouring into a glass tumbler that already has liquid in it, continuous. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 8, prompt_influence 0.5, loop true, output_format pcm_48000
- Credits: planned 88, charged 88 by the API's character-cost header; running total 2996 of 25000. The account read 97495 before and 97495 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 08:26:51 GMT; character-cost: 88; content-type: audio/pcm; content-length: 1536000
- File kept: `audio/sfx/source/pour.stream.take1.remake.wav` (1536044 bytes, sha256 602d9425d30d0b8f); raw 16-bit PCM at 48000 Hz, read as 2 channels (8.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.98 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it)
- Measured: 8.000 s, 48000 Hz, 2 channels; loudest sample -18.3 dB; true peak -18.3 dB; loudness -39.8 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 8.000 s against the row's 8 s (off by 0.000 s; allowed 0.800 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -19.1 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: the loop's join: the step from the last sample to the first is 0.00087; the largest step between neighbours within 0.05 s of the join is 0.03487 (allowed 1 times that)
  - FAIL: the loop's two ends: the first second is -47.2 dB and the last -44.2 dB (2.97 dB apart; allowed 1 dB)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

## `pour.stream.take1.remake.wav` checked again with no call (Dec 2, 2026, 2:14:31 AM MT)

- Why: cut again at no cost (B20): a loop that fails only its two ends is tried on its longest level stretch, crossfaded (kit/addenda/008, section 3.3)
- The ledger's row said the checks were not passed; they are now PASSED. No call was made and no credits were spent
  - PASS: length: 8.000 s against the row's 8 s (off by 0.000 s; allowed 0.800 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -19.1 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: the loop's join: on the stretch 0.50 to 8.00 s of the take, its ends joined by a crossfade of 0.25 s (equal power), a loop of 7.25 s: cut again at no cost (kit/addenda/008, section 3.3; Decision B20): the step from the last sample to the first is 0.00203; the largest step between neighbours within 0.05 s of the join is 0.00802 (allowed 1 times that)
  - PASS: the loop's two ends: on the stretch 0.50 to 8.00 s of the take, its ends joined by a crossfade of 0.25 s (equal power), a loop of 7.25 s: cut again at no cost (kit/addenda/008, section 3.3; Decision B20): the first second is -45.3 dB and the last -45.1 dB (0.24 dB apart; allowed 1 dB); the whole take: the first second is -47.2 dB and the last -44.2 dB (2.97 dB apart; allowed 1 dB)
  - PASS: the crossfade does not stand out: the level across the crossfade is -47.9 dB; stretches of the same length elsewhere in the loop run from -51.1 to -37.6 dB; fade laws tried: equal power; kept: equal power

## `pour.stream.take1.remake.wav` described blind by a tool (Dec 2, 2026, 2:42 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "Liquid pouring and splashing."
- The row asks for: a steady thin stream of whiskey into a tumbler that already holds some. It must not be: a tap running, fizz.
- The buyer's reading of the texts side by side: not failed: names liquid pouring and nothing the row must not be
- Listening: UNKNOWN (nobody in the build can hear).

<!-- shipped: written by `npm run sound -- ship`; made again each time -->
## What ships

- When: Dec 2, 2026, 5:34:41 AM MT. No call was made and no credits were spent: the kept take is encoded with ffmpeg into the two sets of `audio/FORMAT.json` (key `game`; road A of `kit/addenda/005`). The source WAV stays under `audio/` and does not ship
- Decoder used for every number here: ffmpeg (MEASURED). The same files in a browser: UNKNOWN beyond the measurement of `pipeline/format/` on other files
- LISTEN TO FIRST at Review stop 2: `pour.stream` cut again at no cost (kit/addenda/008, section 3.3; Decision B20): the whole take (`pour.stream.take1.remake.wav`, 8.000 s) failed only its two ends (the first second is -47.2 dB and the last -44.2 dB (2.97 dB apart; allowed 1 dB)); kept is its stretch 0.50 to 8.00 s, the first 0.50 s and the last 0.00 s cut away, the ends joined by a crossfade of 0.25 s (equal power; fade laws tried: equal power), a loop of 7.250 s; the level across the crossfade is -47.9 dB, and stretches of the same length elsewhere in the loop run from -51.1 to -37.6 dB
- `pour.stream`: take 1, a loop of 7.250 s; not turned down or up (true peak -18.3 dB). The loop check on the source: PASS: the loop's join: the step from the last sample to the first is 0.00203; the largest step between neighbours within 0.05 s of the join is 0.00803 (allowed 1 times that); PASS: the loop's two ends: the first second is -45.3 dB and the last -45.1 dB (0.24 dB apart; allowed 1 dB)
  - Set `opus`: `public/audio/opus/sfx/pour.stream.ogg` (193975 bytes, decodes to 8.25 s by ffmpeg), shipped WRAPPED: the game loops the stretch 0.5 to 7.75 s. The loop check on the decoded shipped file: PASS; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)
    - wrapped (the loop's last 0.5 s in front, its first 0.5 s behind; the check is run on the stretch between): PASS; decoded to 396000 samples; PASS: the loop's join: the step from the last sample to the first is 0.00240; the largest step between neighbours within 0.05 s of the join is 0.00802 (allowed 1 times that); PASS: the loop's two ends: the first second is -45.4 dB and the last -45.1 dB (0.30 dB apart; allowed 1 dB)
  - Set `mp3`: `public/audio/mp3/sfx/pour.stream.mp3` (199316 bytes, decodes to 8.25 s by ffmpeg), shipped WRAPPED: the game loops the stretch 0.5 to 7.75 s. The loop check on the decoded shipped file: PASS; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)
    - wrapped (the loop's last 0.5 s in front, its first 0.5 s behind; the check is run on the stretch between): PASS; decoded to 396000 samples; PASS: the loop's join: the step from the last sample to the first is 0.00176; the largest step between neighbours within 0.05 s of the join is 0.00768 (allowed 1 times that); PASS: the loop's two ends: the first second is -45.6 dB and the last -45.4 dB (0.28 dB apart; allowed 1 dB)
- `pour.stream`: its own lossless cut, holding what ships (the loop alone, 7.25 s, without the 0.5 s the shipped files carry in front and behind; the crossfade of its two ends; the level): `audio/sfx/cuts/pour.stream.piece1.wav` (1392044 bytes, sha256 10772239b62f6387); both sets are encoded from it with no filter added
- `pour.stream`: its loudness as the mix measures it (M31; `levelLufs` of tools/lib/mixer.mjs on the shipped file, decoded to one channel at 48 kHz): opus -43.3 LUFS (integrated, gated (BS.1770)), mp3 -43.6 LUFS (integrated, gated (BS.1770)). The row is a bed by the mix's rule (order 1, a loop, or the group beds).
- Listening: UNKNOWN (nobody in the build can hear)
<!-- end of shipped -->
