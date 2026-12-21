# VR Poker · Rail strike and Vince’s reply

These two stereo excerpts preserve the exact program levels of the [sealed U mixes](https://github.com/BrandonChurch93/VR-Poker/tree/e8f224d8bb71e05a732d44769c17180ce087eb6e/tests/B16045). The game events and listener positions came from scripted hand input into live-mode physics. The stock mixer rendered the sound offline from shipped files, not from a browser or headset recording.

## [Rail strike · 7.567 s](VR-Poker-U-Rail-Strike.wav)

At 1.550 s the roll strikes the rail during Sal’s reminder. The crack and scatter start together, lasting 3 and 4 seconds respectively. The preceding line ended at 17.533 s in the program, before the cut at 19.000 s.

| Clip seconds | Cue |
|---|---|
| 0.850–3.150 | [Sal · A1.11](https://github.com/BrandonChurch93/VR-Poker/blob/ba78d060fb91e3c572c35cbac211088c4c00a130/script/lines.json#L99-L106): “We're all waiting on your ten, new guy.” |
| 1.550 | coins.break and coins.scatter, original tick 1233 |

## [Vince slap · 10.467 s](VR-Poker-U-Vince-Slap.wav)

At 0.750 s the hand hits Vince. Donnie’s check follows four ticks later. Vince’s own reply starts 8.2 seconds after contact, after Sal finishes giving instructions. The prior line ended at 72.413 s in the program, before the cut at 79.500 s.

| Clip seconds | Cue |
|---|---|
| 0.750–0.870 | hit.slap, original tick 4815 |
| 0.817–3.937 | [Donnie · A6.11](https://github.com/BrandonChurch93/VR-Poker/blob/ba78d060fb91e3c572c35cbac211088c4c00a130/script/lines.json#L1059-L1066): “Check, I'm setting a trap — forget I said that.” |
| 3.933–8.953 | [Sal · E2.02](https://github.com/BrandonChurch93/VR-Poker/blob/ba78d060fb91e3c572c35cbac211088c4c00a130/script/lines.json#L11499-L11506): “On you. Knock on the table to check. Push a stack past the line to bet.” |
| 8.950–9.920 | [Vince · H1.02](https://github.com/BrandonChurch93/VR-Poker/blob/ba78d060fb91e3c572c35cbac211088c4c00a130/script/lines.json#L14679-L14686): “Feel better?” |

Times are relative to each excerpt and use the mixer’s line spans, rounded to milliseconds. Both clips end at the original program end, with at least 0.54 s after the last line. No spoken line is cut.

## Music and adaptation

Both clips include [“Apero Hour”](https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1700070) by Kevin MacLeod ([incompetech.com](https://incompetech.com/)), ISRC USUAN1700070. Licensed under [Creative Commons Attribution 4.0 International](https://creativecommons.org/licenses/by/4.0/). The game excerpts the track, adjusts its level, applies a radio filter and spatial placement, and mixes it with voices and effects. These clips only shorten the resulting programs. See the [game credits](https://github.com/BrandonChurch93/VR-Poker/blob/ba78d060fb91e3c572c35cbac211088c4c00a130/CREDITS.md#L11).

## Exact PCM ranges

48 kHz, two channels, signed 16-bit little-endian PCM. Ranges are half-open; one 60 Hz tick is 800 stereo frames. Only the WAV size fields changed around the copied bytes. No gain changes, fades, captions, remix, extra rendering or audio generation.

| Clip | Source ticks | Source frames | Frames | WAV bytes |
|---|---|---|---:|---:|
| Rail | [1140, 1594) | [912000, 1275200) | 363200 | 1452844 |
| Vince | [4770, 5398) | [3816000, 4318400) | 502400 | 2009644 |

SHA-256, with original full programs retained only in work storage:

| File | Original WAV | Excerpt WAV | Excerpt PCM only |
|---|---|---|---|
| Rail | `020d0de28a7c0b8d952a99c74efad357369f0e90e54722ff11fe96e164f800d2` | `a83bc3d93449bbfefd7b0d7b4860a088d255eb131002367a6a96fc3f98c7fe5f` | `afa43f6df38a2f6bf4ee3c58b5d3ce478d01cdc49f7b791723f344f0ea1e19b7` |
| Vince | `5d7aef3878b635c254ecad583ec286a011ffcb0931ef4d26b52404563c52d6dd` | `6b941a010588b44aac38424b8cea71a98b89fa74835d2db2ca48a3cc1ef89dae` | `4d0a43f6036407eaf44481ad18c473fddfbe0bca716057c4050f3124985867b7` |

Original digests matched before and after the cut. A separate byte comparison from each 44-byte header boundary to EOF matched the source beginning at byte 44 + 3200 × start tick. ffprobe confirmed both formats and frame counts. One extraction group (27770, 15/30 s) and one verification group (27796, 12/24 s), each under one second, with 15,782,313,984 and 15,778,848,768 bytes available respectively. No paid calls.
