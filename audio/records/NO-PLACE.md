# The rows the page plays with no place (M42)

Written Dec 2, 2026, 10:31:29 AM MT by `node pipeline/sound/sound.mjs ship`. No call was made and no sound file was changed. Nobody in the build can hear: these are numbers, not a claim about how anything sounds.

- The manager's call M42 (Dec 2, 2026, 7:53 AM MT): "For a row the page plays with no place and two channels (today `bed.room_tone`) the list's loudness is the two-channel one (BS.1770 over both channels)." A placed row keeps the one-channel number.
- Why: the page folds a placed row to one channel before it places it, and the list's `lufs` was read that way for every bed (the mean of the two channels). A row with no place is not folded: each channel plays at 1. So for such a row the one-channel number is not the loudness of what plays.
- Which rows have no place is read, not written here: the game's own sound system (`src/sound/system.ts`) is stepped for a few ticks on an empty world with the fan, the neon and the radio on, and its sound log is read (`pipeline/sound/lib/noplace.mjs`). The page gives a row a place only where the log's row has `at` (`src/sound/player.ts`). A row the log does not show in those ticks is not taken to have no place and keeps its number.
- In the list (the lead's ruling B115, Dec 2, 2026, 8:03 AM MT): such a piece carries `lufsChannels: 2` and `foldLufs`, the one-channel number, beside `lufs`. A piece without `lufsChannels` carries the fold's number in `lufs` and has no `foldLufs`. The live player reads `lufs` alone.
- The measure: `levelLufs` of `tools/lib/mixer.mjs` (integrated, gated, BS.1770) given both channels of the shipped file at 48 kHz, as ffmpeg decodes them. The list's `lufs` is that number to a tenth, as every `lufs` of the list; the hundredth is in the table.

The sound log's rows in the first ticks (MEASURED by stepping the game's code):

| Row | Kind | Source | Place (`at`) |
| --- | --- | --- | --- |
| `bed.room_tone` | sound | room | none |
| `bed.fan_motor` | sound | fan | -0.8, 2.1, -1.45 |
| `bed.neon` | sound | neon | 1.27, 1.83, -2.77 |
| `bed.street` | sound | street | 0, 1.2, 2.2 |
| `radio.apero_hour` | music | radio | -0.99, 0.98, -0.89 |
| `bed.radio_static` | sound | radio | -0.99, 0.98, -0.89 |

The rows that carry the two-channel number (MEASURED on the shipped files):

| Row | Set | File | Channels | Over both channels (LUFS) | Listed `lufs` | As one channel, the number before M42 (LUFS) |
| --- | --- | --- | --- | --- | --- | --- |
| `bed.room_tone` | opus | `public/audio/opus/sfx/bed.room_tone.ogg` | 2 | -37.23 | -37.2 | -40.4 |
| `bed.room_tone` | mp3 | `public/audio/mp3/sfx/bed.room_tone.mp3` | 2 | -37.5 | -37.5 | -40.6 |

Rows with no place in the log: 1. Rows of the list that carry the two-channel number: 1. The game reads the first set's number.
