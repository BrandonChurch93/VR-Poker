# ext.blast

- Row: `sound/sounds.json`, `ext.blast` (group shop, order 2, kind loop, 8 s, takes 1, keep 1)
- Source: the nozzle. When: while the handle is held
- Sounds like (the spec, not edited in the build): a fire extinguisher discharging: a loud dense rushing hiss
- Must not: steam whistle, wind

## Take 1 (Dec 2, 2026, 10:33:20 AM MT)

- Why this call: take 1 of 1
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A fire extinguisher discharging continuously, loud dense rushing hiss. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 8, prompt_influence 0.5, loop true, output_format pcm_48000
- Credits: planned 89, charged 88 by the API's character-cost header; running total 10201 of 25000. The account read 90429 before and 90429 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 17:33:15 GMT; character-cost: 88; content-type: audio/pcm; content-length: 1536000
- File kept: `audio/sfx/source/ext.blast.take1.wav` (1536044 bytes, sha256 4e24d65b73e1276c); raw 16-bit PCM at 48000 Hz, read as 2 channels (8.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 1.00 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it)
- Measured: 8.000 s, 48000 Hz, 2 channels; loudest sample -0.3 dB; true peak -0.3 dB; loudness -7.8 LUFS; over mix.truePeakMaxDb (-1 dB), so it is turned down at no cost before it ships (not a failed take)
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 8.000 s against the row's 8 s (off by 0.000 s; allowed 0.800 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -1.3 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: the loop's join: the step from the last sample to the first is 0.05305; the largest step between neighbours within 0.05 s of the join is 0.32645 (allowed 1 times that)
  - PASS: the loop's two ends: the first second is -14.6 dB and the last -14.2 dB (0.41 dB apart; allowed 1 dB)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

<!-- shipped: written by `npm run sound -- ship`; made again each time -->
## What ships

- When: Dec 2, 2026, 3:32:58 PM MT. No call was made and no credits were spent: the kept take is encoded with ffmpeg into the two sets of `audio/FORMAT.json` (key `game`; road A of `kit/addenda/005`). The source WAV stays under `audio/` and does not ship
- Decoder used for every number here: ffmpeg (MEASURED). The same files in a browser: UNKNOWN beyond the measurement of `pipeline/format/` on other files
- `ext.blast`: take 1, a loop of 8.000 s; turned down 0.7 dB (true peak -0.3 dB, over -1 dB). The loop check on the source: PASS: the loop's join: the step from the last sample to the first is 0.05305; the largest step between neighbours within 0.05 s of the join is 0.32645 (allowed 1 times that); PASS: the loop's two ends: the first second is -14.6 dB and the last -14.2 dB (0.41 dB apart; allowed 1 dB)
  - Set `opus`: `public/audio/opus/sfx/ext.blast.ogg` (132663 bytes, decodes to 9 s by ffmpeg), shipped WRAPPED: the game loops the stretch 0.5 to 8.5 s. The loop check on the decoded shipped file: PASS; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)
    - wrapped (the loop's last 0.5 s in front, its first 0.5 s behind; the check is run on the stretch between): PASS; decoded to 432000 samples; PASS: the loop's join: the step from the last sample to the first is 0.05571; the largest step between neighbours within 0.05 s of the join is 0.29842 (allowed 1 times that); PASS: the loop's two ends: the first second is -15.2 dB and the last -14.8 dB (0.44 dB apart; allowed 1 dB)
  - Set `mp3`: `public/audio/mp3/sfx/ext.blast.mp3` (217172 bytes, decodes to 9 s by ffmpeg), shipped WRAPPED: the game loops the stretch 0.5 to 8.5 s. The loop check on the decoded shipped file: PASS; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)
    - wrapped (the loop's last 0.5 s in front, its first 0.5 s behind; the check is run on the stretch between): PASS; decoded to 432000 samples; PASS: the loop's join: the step from the last sample to the first is 0.01191; the largest step between neighbours within 0.05 s of the join is 0.31682 (allowed 1 times that); PASS: the loop's two ends: the first second is -15.5 dB and the last -15.1 dB (0.41 dB apart; allowed 1 dB)
- `ext.blast`: its own lossless cut, holding what ships (the loop alone, 8 s, without the 0.5 s the shipped files carry in front and behind; the level): `audio/sfx/cuts/ext.blast.piece1.wav` (1536044 bytes, sha256 47a816e0b0959dcb); both sets are encoded from it with no filter added
- Listening: UNKNOWN (nobody in the build can hear)
<!-- end of shipped -->

## Current shipment · Dec 21, 2026 · B16136

This supersedes the Dec 2 shipment above for this row only. On Y (`be61dcd31b388503a3d80c32b745618ba23bf5f3`), the loudest decoded native sample was −0.502337 dBFS (Opus R; MP3 maximum −1.110777). B59 uses the file peak rounded to tenths: 0.5 dB over −1 plus 0.1 dB margin. One uniform −0.6 dB step on the verified lossless cut brings total gain to −1.3 dB. The original take, timing and plain-sound level rules are unchanged. No generation or credits.

FFmpeg 8.0.1-3ubuntu2, `volume=-0.6dB` to stereo PCM16, 384000 frames at 48000 Hz. As in `pipeline/sound/lib/ship.mjs`, prepend the last 24000 frames and append the first 24000. Encode this wrap without further filtering to libopus in Ogg at 128 kb/s and libmp3lame at 192 kb/s, stereo 48000 Hz, metadata stripped and bitexact flags throughout. Each decoded to 432000 frames (9 s); loop frames [24000, 408000), 0.5 to 8.5 s. This is a row correction, not a change to the ship command: a fresh whole ship from the take would need the loop hold reapplied.

| File | Bytes | SHA-256 |
|---|---:|---|
| Y cut before correction | 1536044 | `47a816e0b0959dcb023e10bb02004ccb1ded201c7b08a427ec83a236990ce7ad` |
| [Corrected cut](../sfx/cuts/ext.blast.piece1.wav) | 1536044 | `444d708cac6519045bb9ccfc2ebae7141187d116cda96ba139ca0f37ef7f6da3` |
| [Opus](../../public/audio/opus/sfx/ext.blast.ogg) | 132682 | `21a7d065645128fa3408309804e61e265d0f07ab24095318436dde7d088e4441` |
| [MP3](../../public/audio/mp3/sfx/ext.blast.mp3) | 217172 | `5e417ab3dc5cdc08ae1b3b431cfe8ed52c2b8a9194ccb24aa2ed21a3af37e9c7` |

MEASURED with the stock `checkLoop` on the 8 s stretch and `checkReadBack` on each full decode. The cut reference was Y's cut at −0.6 dB; the codec reference was the corrected wrap at unity. All passed. Full and inner sample peaks matched in each column below. Manifest `peakDb` is the highest native channel sample in dBFS rounded to tenths, not the fold, intersample true peak or LUFS. The item reports the first set; the file records report both. No loudness normalization, listening or browser test.

| Decode | Peak dBFS | Join step / local max | First / last second RMS dB | Worst part loss dB |
|---|---:|---|---|---:|
| Cut L | −1.900311 | 0.11823 / 0.28775 | −14.2 / −13.8 | 0.0 |
| Cut R | −1.646408 | 0.02686 / 0.36740 | −14.7 / −14.4 | 0.0 |
| Cut fold | −2.590620 | 0.04568 / 0.28105 | −15.9 / −15.5 | 0.0 |
| Opus L | −1.198063 | 0.13626 / 0.30262 | −14.1 / −13.8 | 0.0 |
| Opus R | −1.328595 | 0.02585 / 0.33240 | −14.7 / −14.4 | 0.0 |
| Opus fold | −2.474488 | 0.05521 / 0.28693 | −15.8 / −15.4 | 0.0 |
| MP3 L | −1.901632 | 0.08808 / 0.27005 | −14.4 / −14.0 | 0.2 |
| MP3 R | −1.731326 | 0.01693 / 0.37070 | −14.9 / −14.6 | 0.2 |
| MP3 fold | −2.484165 | 0.03558 / 0.28956 | −16.1 / −15.7 | 0.3 |
