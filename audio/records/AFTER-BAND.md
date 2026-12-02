# The loudness after the band (M39)

Written by `npm run sound -- ship` (Dec 2, 2026, 10:29:23 AM MT). No call was made, no credits were spent and no sound file was changed: the shipped files are read and measured.

- The manager's call M39 (Dec 2, 2026, 6:44 AM MT): "a piece that plays through a band is levelled by its loudness after that band." Each such piece carries a second loudness in the list, `lufsAfterBand`, beside `lufs`: of the whole piece after its own band, as the mixer runs it. It is measured once, here, and stored, so both players read one number and nothing is measured at run time.
- Which row takes which band: `speakerBand` of `tools/mix.mjs`. The band: `narrowBand` of `tools/lib/mixer.mjs` (one high-pass at the low number, then one low-pass at the high number), run by the mixer's own `lufsAfterBand`, which this command calls. The two bands' numbers: `TUNING.radioBandHz` and `TUNING.tapeBandHz` of `src/sound/tuning.ts`. All are imported and not copied.
- The measure is B64's: `levelLufs` of `tools/lib/mixer.mjs` on the shipped file as the mix decodes it (one channel at 48 kHz), the whole file. After the band it is the mixer's own export `lufsAfterBand` of that file, called and not built again here (the lead, Dec 2, 2026, 9:36 AM MT), so the list's number and the mixer's cannot drift apart. "Before" is the same measure with no band, to a hundredth; the list's `lufs` is that number to a tenth.
- Which file each number was read on: the shipped file named in its row of the table. The list (`public/audio/manifest.json`) carries the number of the first set's file, the same file its `lufs` is read on (the lead's word, Dec 2, 2026, 6:59 AM MT).
- How any of it sounds: UNKNOWN. Nobody in the build can hear.

| Row | Set | File | Band (Hz) | Before the band (LUFS) | After the band, `lufsAfterBand` (LUFS) | The band changes it by (dB) |
|---|---|---|---|---|---|---|
| `bed.radio_static` | opus | `public/audio/opus/sfx/bed.radio_static.ogg` | 300 to 3400 | -43.21 | -41.87 | 1.34 |
| `bed.radio_static` | mp3 | `public/audio/mp3/sfx/bed.radio_static.mp3` | 300 to 3400 | -43.53 | -42.19 | 1.34 |
| `tape.buttons.1` | opus | `public/audio/opus/sfx/tape.buttons.1.ogg` | 90 to 9000 | -26.34 | -26.11 | 0.23 |
| `tape.buttons.1` | mp3 | `public/audio/mp3/sfx/tape.buttons.1.mp3` | 90 to 9000 | -26.55 | -26.29 | 0.25 |
| `tape.buttons.2` | opus | `public/audio/opus/sfx/tape.buttons.2.ogg` | 90 to 9000 | -27.09 | -26.88 | 0.21 |
| `tape.buttons.2` | mp3 | `public/audio/mp3/sfx/tape.buttons.2.mp3` | 90 to 9000 | -27.36 | -27.1 | 0.25 |
| `tape.buttons.3` | opus | `public/audio/opus/sfx/tape.buttons.3.ogg` | 90 to 9000 | -26.43 | -26.49 | -0.06 |
| `tape.buttons.3` | mp3 | `public/audio/mp3/sfx/tape.buttons.3.mp3` | 90 to 9000 | -26.75 | -26.83 | -0.08 |
| `tape.buttons.4` | opus | `public/audio/opus/sfx/tape.buttons.4.ogg` | 90 to 9000 | -26.81 | -26.53 | 0.27 |
| `tape.buttons.4` | mp3 | `public/audio/mp3/sfx/tape.buttons.4.mp3` | 90 to 9000 | -27.07 | -26.78 | 0.28 |
| `tape.load` | opus | `public/audio/opus/sfx/tape.load.ogg` | 90 to 9000 | -26.66 | -26.29 | 0.37 |
| `tape.load` | mp3 | `public/audio/mp3/sfx/tape.load.mp3` | 90 to 9000 | -26.91 | -26.53 | 0.38 |
| `tape.hiss` | opus | `public/audio/opus/sfx/tape.hiss.ogg` | 90 to 9000 | -37.64 | -37.71 | -0.07 |
| `tape.hiss` | mp3 | `public/audio/mp3/sfx/tape.hiss.mp3` | 90 to 9000 | -37.23 | -37.21 | 0.01 |
| `radio.last_kiss_goodnight` | opus | `public/audio/opus/music/radio.last_kiss_goodnight.ogg` | 300 to 3400 | -22.07 | -24.71 | -2.64 |
| `radio.last_kiss_goodnight` | mp3 | `public/audio/mp3/music/radio.last_kiss_goodnight.mp3` | 300 to 3400 | -22.34 | -24.98 | -2.64 |
| `radio.in_your_arms` | opus | `public/audio/opus/music/radio.in_your_arms.ogg` | 300 to 3400 | -21.64 | -20.43 | 1.2 |
| `radio.in_your_arms` | mp3 | `public/audio/mp3/music/radio.in_your_arms.mp3` | 300 to 3400 | -21.91 | -20.71 | 1.2 |
| `radio.apero_hour` | opus | `public/audio/opus/music/radio.apero_hour.ogg` | 300 to 3400 | -21.98 | -27.59 | -5.61 |
| `radio.apero_hour` | mp3 | `public/audio/mp3/music/radio.apero_hour.mp3` | 300 to 3400 | -22.24 | -27.85 | -5.62 |
| `radio.niles_blues` | opus | `public/audio/opus/music/radio.niles_blues.ogg` | 300 to 3400 | -21.29 | -26.52 | -5.23 |
| `radio.niles_blues` | mp3 | `public/audio/mp3/music/radio.niles_blues.mp3` | 300 to 3400 | -21.56 | -26.79 | -5.24 |
| `tape.donnie` | opus | `public/audio/opus/music/tape.donnie.ogg` | 90 to 9000 | -23.44 | -22.85 | 0.59 |
| `tape.donnie` | mp3 | `public/audio/mp3/music/tape.donnie.mp3` | 90 to 9000 | -23.7 | -23.11 | 0.59 |

The offline mix plays `bed.radio_static` from its source cut, not from a shipped file (STATED by the tools' owner, Dec 2, 2026, 6:50 AM MT). The same measure read on that cut, `audio/sfx/cuts/bed.radio_static.piece1.wav`: -43.25 LUFS before the band, -41.91 after (the band changes it by 1.34 dB). MEASURED. Against the first set's shipped file that is -0.04 dB apart after the band. The list carries the shipped file's number.

The offline mix plays `tape.buttons.1` from its source cut, not from a shipped file (STATED by the tools' owner, Dec 2, 2026, 6:50 AM MT). The same measure read on that cut, `audio/sfx/cuts/tape.buttons.piece1.wav`: -26.34 LUFS before the band, -26.11 after (the band changes it by 0.24 dB). MEASURED. Against the first set's shipped file that is 0 dB apart after the band. The list carries the shipped file's number.

The offline mix plays `tape.buttons.2` from its source cut, not from a shipped file (STATED by the tools' owner, Dec 2, 2026, 6:50 AM MT). The same measure read on that cut, `audio/sfx/cuts/tape.buttons.piece2.wav`: -27.13 LUFS before the band, -26.89 after (the band changes it by 0.24 dB). MEASURED. Against the first set's shipped file that is -0.01 dB apart after the band. The list carries the shipped file's number.

The offline mix plays `tape.buttons.3` from its source cut, not from a shipped file (STATED by the tools' owner, Dec 2, 2026, 6:50 AM MT). The same measure read on that cut, `audio/sfx/cuts/tape.buttons.piece3.wav`: -26.49 LUFS before the band, -26.55 after (the band changes it by -0.06 dB). MEASURED. Against the first set's shipped file that is -0.06 dB apart after the band. The list carries the shipped file's number.

The offline mix plays `tape.buttons.4` from its source cut, not from a shipped file (STATED by the tools' owner, Dec 2, 2026, 6:50 AM MT). The same measure read on that cut, `audio/sfx/cuts/tape.buttons.piece4.wav`: -26.81 LUFS before the band, -26.53 after (the band changes it by 0.27 dB). MEASURED. Against the first set's shipped file that is 0 dB apart after the band. The list carries the shipped file's number.

The offline mix plays `tape.load` from its source cut, not from a shipped file (STATED by the tools' owner, Dec 2, 2026, 6:50 AM MT). The same measure read on that cut, `audio/sfx/cuts/tape.load.piece1.wav`: -26.71 LUFS before the band, -26.35 after (the band changes it by 0.37 dB). MEASURED. Against the first set's shipped file that is -0.06 dB apart after the band. The list carries the shipped file's number.

The offline mix plays `tape.hiss` from its source cut, not from a shipped file (STATED by the tools' owner, Dec 2, 2026, 6:50 AM MT). The same measure read on that cut, `audio/sfx/cuts/tape.hiss.piece1.wav`: -35.04 LUFS before the band, -35.49 after (the band changes it by -0.45 dB). MEASURED. Against the first set's shipped file that is 2.22 dB apart after the band. The list carries the shipped file's number.

Rows through a band: 12. With `lufsAfterBand` on every set's file: 12.
