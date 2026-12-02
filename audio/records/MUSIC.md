# The music that ships

Written by `npm run sound -- ship --music` (Dec 2, 2026, 5:18:33 AM MT). No call was made and nothing was bought: no music is made (`kit/12-SOUND.md`, section 7).

Each file of `audio/music/source/` was checked against its hash in the config, brought to `music.matchLufs` (-18 LUFS) before anything else, and encoded into both sets as the effects are (`audio/FORMAT.json`, `game`). The radio's treatment (one speaker, narrow band) is the game's and is not done here. Every number is MEASURED by ffmpeg on the file that ships; how any of it sounds is UNKNOWN (nobody listened). In the list `public/audio/manifest.json` each is an item of kind `music`, which the game's loader keeps out of its first load.

| id | title | source LUFS (config) | gain dB | set | file | MB | seconds | LUFS | true peak dB | read back |
|---|---|---|---|---|---|---|---|---|---|---|
| radio.last_kiss_goodnight | Last Kiss Goodnight | -15.4 (-15.4) | -2.6 | opus | `public/audio/opus/music/radio.last_kiss_goodnight.ogg` | 3.286 | 186.175 | -18 | -1.8 | PASS |
| radio.last_kiss_goodnight | Last Kiss Goodnight | -15.4 (-15.4) | -2.6 | mp3 | `public/audio/mp3/music/radio.last_kiss_goodnight.mp3` | 4.470 | 186.175 | -18.2 | -2.2 | PASS |
| radio.in_your_arms | In Your Arms | -13 (-13) | -5 | opus | `public/audio/opus/music/radio.in_your_arms.ogg` | 2.977 | 168.751 | -18 | -4.9 | PASS |
| radio.in_your_arms | In Your Arms | -13 (-13) | -5 | mp3 | `public/audio/mp3/music/radio.in_your_arms.mp3` | 4.052 | 168.751 | -18.3 | -5.2 | PASS |
| radio.apero_hour | Apero Hour | -18.1 (-18.1) | 0.1 | opus | `public/audio/opus/music/radio.apero_hour.ogg` | 4.619 | 283.037 | -18 | -2 | PASS |
| radio.apero_hour | Apero Hour | -18.1 (-18.1) | 0.1 | mp3 | `public/audio/mp3/music/radio.apero_hour.mp3` | 6.795 | 283.037 | -18.3 | -2.6 | PASS |
| radio.niles_blues | Nile's Blues | -10.2 (-10.2) | -7.8 | opus | `public/audio/opus/music/radio.niles_blues.ogg` | 2.570 | 153.469 | -18 | -6.7 | PASS |
| radio.niles_blues | Nile's Blues | -10.2 (-10.2) | -7.8 | mp3 | `public/audio/mp3/music/radio.niles_blues.mp3` | 3.685 | 153.469 | -18.2 | -7.3 | PASS |
| tape.donnie | Two Finger Johnny | -10.4 (-10.4) | -7.6 | opus | `public/audio/opus/music/tape.donnie.ogg` | 4.518 | 192.052 | -18 | -6.5 | PASS |
| tape.donnie | Two Finger Johnny | -10.4 (-10.4) | -7.6 | mp3 | `public/audio/mp3/music/tape.donnie.mp3` | 4.611 | 192.052 | -18.3 | -7.3 | PASS |

Largest file: 6.795 MB, against `budgets.site.largestFileMb` 10 MB. Set opus: 17.971 MB. Set mp3: 23.611 MB.

The credit lines (`music.creditPattern`), as the list carries them:

- radio.last_kiss_goodnight: "Last Kiss Goodnight" Kevin MacLeod (incompetech.com). Licensed under Creative Commons: By Attribution 4.0. https://creativecommons.org/licenses/by/4.0/
- radio.in_your_arms: "In Your Arms" Kevin MacLeod (incompetech.com). Licensed under Creative Commons: By Attribution 4.0. https://creativecommons.org/licenses/by/4.0/
- radio.apero_hour: "Apero Hour" Kevin MacLeod (incompetech.com). Licensed under Creative Commons: By Attribution 4.0. https://creativecommons.org/licenses/by/4.0/
- radio.niles_blues: "Nile's Blues" Kevin MacLeod (incompetech.com). Licensed under Creative Commons: By Attribution 4.0. https://creativecommons.org/licenses/by/4.0/
- tape.donnie: "Two Finger Johnny" Kevin MacLeod (incompetech.com). Licensed under Creative Commons: By Attribution 4.0. https://creativecommons.org/licenses/by/4.0/
