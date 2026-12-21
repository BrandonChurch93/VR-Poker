# Decoded SFX sample peaks — 21 Dec 2026

All 610 files matched the corrected manifest at its 0.1 dB precision. **Five non-exempt files exceeded −1 dBFS before rounding**, all Opus, all unchanged from Y. No non-exempt rounded value exceeded −1.0. The corrected `ext.blast` pair cleared both comparisons.

This evidence branch starts from [Y](https://github.com/BrandonChurch93/VR-Poker/commit/be61dcd31b388503a3d80c32b745618ba23bf5f3), but the measured inputs represent [the correction](https://github.com/BrandonChurch93/VR-Poker/commit/9c3767e29f73209a76358de3317200ab35db2a4b), its direct child, tree `09d9af0a99d81cd8127ee0ca3bc97519145b9261`. Do not substitute Y's manifest or encodings for the three changed inputs. No checkout of a later join was measured.

## Results

Louder decoded channel in dBFS. Every raw exceedance appears here, plus both corrected files. The M30 flag marks both glass.tip.1 and glass.tip.2 in both sets, not just exceedances.

| ID | Set | Peak | Rounded | Interpretation |
| --- | --- | ---: | ---: | --- |
| ext.blast | Opus | −1.198063 | −1.2 | Below |
| ext.blast | MP3 | −1.731326 | −1.7 | Below |
| camera.shot.1 | Opus | −0.954362 | −1.0 | Raw over |
| money.drop.3 | Opus | −0.959198 | −1.0 | Raw over |
| money.rake.2 | Opus | −0.955882 | −1.0 | Raw over |
| peanut.crack.2 | Opus | −0.973446 | −1.0 | Raw over |
| rocket.launch.1 | Opus | −0.978997 | −1.0 | Raw over |
| glass.tip.1 | Opus | −0.914642 | −0.9 | M30, over both |

## Evidence and method

- Start 1: attempted Y archive, exit 128 with lazy fetch disabled (missing object `ba159dd6b928afa900be433c27a1d826f3c77886`). No archive was used or retried.
- Start 2: [setup log](setup.txt) and [inventory](inventory.tsv). Confirmed parent and public/audio change list via GitHub. Checked both 305-pair inventories against their exact ID paths, byte lengths, first 16 SHA-256 hex digits, and Git blob IDs. The GitHub Git blobs for the new manifest and ext.blast pair were staged outside tracked files. Corrected total 20,429,747 bytes; Y total 20,429,728.
- Start 3: [scan log](scan.txt) and [all measurements](peaks.csv). Rechecked corrected inputs before decoding. Each file went through a seekable memory descriptor, ffprobe (codec, 48 kHz, two channels), then FFmpeg with `-map 0:a:0 -c:a pcm_f32le -f f32le -`, serially. No channel folding, filtering, resampling or true-peak interpolation. Each decoded buffer was nonempty, finite, and stereo-aligned.
- Per channel: 20 log10 of maximum absolute sample. Compare the larger channel value to −1 before rounding and again after floor(10 × peak + 0.5) / 10. Compare that rounded value to record.sfx[].files[set].peakDb. CSV flags use strict greater-than, not greater-than-or-equal. Process exit 0 indicates measurement completion, not a blanket raw-threshold pass.

Each of starts 2 and 3 had a 120 s estimate, 240 s process-group kill limit and at least 5 GiB free. No listening, in-game playback, headset verification, product changes or new audio generation.
