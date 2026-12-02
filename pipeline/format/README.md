# pipeline/format: which sound format the game loads

Owner: the helper on branch `agent/format`. It answers the Phase 0 question of `kit/12-SOUND.md`, section 4: the format the game loads is chosen by measurement, so that the browsers the game runs in decode it, a test loop made at no cost still joins after decoding (section 6), and the files fit `budgets.site`.

It costs nothing. It calls no service, buys nothing, and publishes nothing. It needs `ffmpeg` and `ffprobe` on the path and the build's own browser (`tools/lib/browser.mjs`).

## Run it

From the top of the repo, after `npm ci`:

```
node pipeline/format/measure.mjs
```

About two and a half minutes on a 4-core machine. Set `VRPOKER_AGENT` to have the report name who ran it.

It writes only under `out/work/format/`, which is never committed:

| Path | What |
|---|---|
| `out/work/format/VR Poker - Sound Format Measured.md` | The report: the measured tables, then `conclusions.md` |
| `out/work/format/format.json` | Every number of the report, for a program to read |
| `out/work/format/sources/` | Copies of the two bought takes, the two made test loops, and the wrapped form of each |
| `out/work/format/encoded/` | Every candidate of every source |
| `out/work/format/wrapped/` | Every candidate of every wrapped source |

## What it does

1. Copies `audio/sfx/source/fan.tick.take1.remake.wav` and `fan.tick.take1.wav` to `out/work/format/sources/` and works on the copies. Makes two more sources at no cost: four seconds of steady noise built from sine waves that each fit the length a whole number of times, from the seed in the config, so its end runs into its start; once at a peak of -6 dB and once at -40 dB, as a quiet bed would be.
2. Encodes each source with ffmpeg as Ogg Opus, WebM Opus, M4A AAC and MP3, at three bit rates with two channels (for effects) and three with one channel (for talk), with 16-bit WAV as the control: 26 candidates a source, 104 files, and as many again for the wrapped form.
3. Starts the build's browser as the build does and decodes every file with `decodeAudioData`, in a context of 48,000 Hz and again in one of 44,100 Hz. The samples come back to Node as the browser decoded them.
4. For each decode: whether it worked, the rate, the length against the source, how many samples late the sound starts (found by lining it up with the source), how close it is to the source in the middle and at the two ends, and `checkLoop` of `tools/lib/audiochecks.mjs` with `elevenlabs.checks` from the config, on the channels averaged into one as `pipeline/sound/sound.mjs` does.
5. Tries three mends on the decoded samples: keeping the first N samples (N is the source's length); dropping the measured padding in front and keeping N; and the wrapped file, which is the loop with its own last half second in front and its own first half second behind, of which only the middle is kept (what `loopStart` and `loopEnd` do in the game).
6. Counts bytes a second for each candidate (the largest of the sources) and projects the whole list: every row of `sound/sounds.json`, every row of `script/lines.json` at `talk.silentCharactersPerSecond`, and the music files as they stand, against `budgets.site`.

## Files

| File | What |
|---|---|
| `measure.mjs` | The one command |
| `lib.mjs` | Pure helpers: WAV in and out, the lag finder, the made loop, the count of seconds |
| `lib.test.mjs` | Tests of the helpers: `npx vitest run pipeline/format` |
| `conclusions.md` | Written by hand: what could not be measured (STATED and UNKNOWN, with sources), what the tables say, and the recommendation. The command adds it to the end of the report. If a new run's tables differ from it, write it again |

## Limits

- The browser is the build's Chrome for Testing on a cloud machine. It is not a headset and not Safari; the report says so and marks those UNKNOWN or STATED.
- No one listened to anything. Closeness to the source is arithmetic.
- No voice exists yet, so the talk sizes are measured on a one-channel mix of effect sounds.
- The two bought takes are not clean loops as sources (the report's section 2), and their row `fan.tick` is not a loop row, so the two made loops are the plain test of a format's join.
