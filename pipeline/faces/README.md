# pipeline/faces — what Phase 0 measured for the mouth

**Dec 2, 2026: the bake is built.** For the commands, their times and what to run when the head, the
sound or the script changes, read `HANDOVER.md`. For the file the player reads, read `FORMAT.md`. The
measured choice of the mouth route is `records/choice.json`. What follows below is the Phase 0 record,
kept as it was.

Made Dec 1, 2026, between 9:29 PM and about 9:45 PM MT (America/Boise), by the faces helper, on branch `agent/pipeline-faces`. It covers the last two items of `kit/14-FACES.md`, section 8: the speed of the model candidate on this workspace's processor with its licence saved, and the pronouncing dictionary for the letters route with its licence.

**Updated Dec 1, 2026, about 10:53 PM MT**, after the manager's addendum 001 (`kit/addenda/001-shop-lines.md`, section 3, point 2; main at `6ab76ac`). `script/lines.json` grew from 555 rows to 657. The dictionary coverage below was measured again on the 657 rows, and a rule for stutters was added for row G4.24. The earlier coverage numbers, made at 9:37 PM MT from 555 rows, are kept beside the new ones and inside the record under `previous_record`. Job 1, the model, was not run again: nothing in it depends on the script.

Every claim is labelled. **MEASURED**: run here. **STATED**: read somewhere, address given. **UNKNOWN**: not found out.

No paid call was made. Nothing under `script/` or `references/approved/` was touched. The model, the dictionary and the speech are not in the repo; they sit under `.tools/` (git-ignored) and each script's header says how to fetch exactly the same files.

## What is here

| File | What it is |
| --- | --- |
| `measure_model.py` | Times the model and describes what goes in and comes out. Header says how to run it. |
| `records/model_speed.json` | Its result: every timing, the machine, the versions, the names. |
| `dict_coverage.py` | Counts which of the game's spoken words the dictionary has. Standard library only. |
| `records/dict_coverage.json` | Its result: counts, every missing word with its row ids, grouped. |
| `phoneme_to_viseme.json` | Starting table, 39 dictionary sounds to the 15 speech shapes, each row marked STATED or OWN. |
| `licences/wav2arkit_cpu/` | `NOTICE.md` (licence line quoted, revision, file sizes, sha256) and the standard Apache-2.0 text. |
| `licences/cmudict/` | The dictionary's own `LICENSE` file, unchanged, and `NOTICE.md` (address, commit, sha256). |

## The cigar in the stills (Dec 2, 2026, 8:20 AM MT)

EVERY REVIEW PAIR BEFORE THIS HOUR WAS DRAWN WITH THE CIGAR AT REST, WHICH THE GAME NEVER DRAWS.
The stills of `npm run faces -- sheet` (Blender, `sheet_frames.py`) set the head's shapes and nothing
else. The face player also moves Sal's cigar: the head file names, on the cigar's node, how far each
shape carries it (`extras.rideM`), and `applyFace` adds those moves up for the face it shows
(`src/faces/head.ts`). MEASURED on the head of `origin/agent/blender-look` 7e4cad5, row D1.79, frame 49:
the file's ride is 9.6 mm down and 7.5 mm back. On a still of 760 by 520 pixels at 8 pixels a
millimetre the mouth's inside shows on 16,606 pixels under the cigar when the cigar is left at rest,
and on 933 under it and 8,709 over it when the cigar is moved as the game moves it.

So what a reviewer named on those pairs under the cigar ("a dark hole under the cigar") was named on a
picture the game does not draw. It is in the record; it is not a finding about the game.

From this hour the stills move the cigar when nothing is asked:

- `sheet_frames.py` (and so `npm run faces -- sheet`): the cigar rides. A job with `"ride": false`
  draws the old way.
- `mouth_sheet.py render`: `--ride on` is what is done when nothing is asked; `--ride off` draws the
  old way and `--ride both` both.
- The player's sheet (`player_sheet.mjs`) always was the game's way: it is the face player itself.

## Headlines

| | Result | Label |
| --- | --- | --- |
| Model speed, warm, 30 s of speech | **0.033** seconds of computing per second of sound (median of 5) | MEASURED |
| Model speed, warm, 3 s line | **0.032** s per second of sound (median of 5) | MEASURED |
| Model speed, cold, 30 s of speech | **0.073** s per second of sound from an empty file cache; 0.052 in a new process with the files cached | MEASURED |
| Model speed, cold, 3 s line | **0.27** s per second of sound from an empty file cache (0.80 s in all); 0.21 with the files cached (0.63 s) | MEASURED |
| Output rate | 30 frames a second, any input length from 534 samples up | MEASURED |
| Output names against `faces.shapes.arkit` | Same 52 names, same spelling and capitals, none missing, none extra. **Order differs** in 45 of 52 places | MEASURED (names STATED in the model's `config.json`) |
| Values between 0 and 1 | Yes on everything tried; the largest seen was 0.69 | MEASURED |
| Model licence | Apache-2.0 on the card; the model repo has **no licence file** | STATED / MEASURED |
| Dictionary | CMU Pronouncing Dictionary, `cmusphinx/cmudict` at commit `7479086`, 135,166 entries, 3.6 MB | MEASURED |
| Dictionary licence | Carnegie Mellon's own two-clause BSD-style licence; use "completely unrestricted", credit asked for | MEASURED (text saved) / STATED (README) |
| Coverage (657 rows, measured again at 10:52 PM MT) | 598 rows with speech, 3,489 words, 790 distinct, **782 found, 8 missing** (6 rows). Before, from 555 rows: 498 rows with speech, 2,690 words, 692 distinct, 685 found, 7 missing (5 rows) | MEASURED |
| Stutters | 1 row, G4.24 ("W-w-what"): the sound W twice, then the word | MEASURED |

## Job 1. The model candidate, wav2arkit_cpu

### What was run

| | | Label |
| --- | --- | --- |
| Model | https://huggingface.co/myned-ai/wav2arkit_cpu at revision `48b7d27a147d4dfcce4c8225b11209ce4cd76e05` | MEASURED |
| Files | `wav2arkit_cpu.onnx` 1,862,753 bytes and `wav2arkit_cpu.onnx.data` 402,063,360 bytes (sha256 in the NOTICE) | MEASURED |
| Processor | Intel(R) Xeon(R) Processor @ 2.90GHz (family 6, model 106), a KVM virtual machine, x86_64, AVX-512 present | MEASURED |
| Cores | 4 logical cores, 1 thread a core, all 4 usable; 8 GB memory | MEASURED |
| Threads used | 4: onnxruntime's default (one per core, nothing set). The explicit 4-thread run gave the same speed | MEASURED |
| Runtime | onnxruntime 1.32.0 for Python, `CPUExecutionProvider` only. No graphics card was present or used | MEASURED |
| Python | 3.12.15 in `.tools/venv-faces` (made by uv 0.13.4), numpy 2.5.5 | MEASURED |
| System | Ubuntu 26.04.1, Linux 6.1.155, glibc 2.43 | MEASURED |
| Speech | LibriVox, "The Gettysburg Address", https://archive.org/details/gettysburg_address_librivox , file `gettysburg_address_lincoln.mp3` (sha256 `33e3cd5ac877db1cb08d1f4e2d75d120d7d1760a14da8c2c79435dc3383bd9b8`). Public domain: the item's licence link is `http://creativecommons.org/licenses/publicdomain/` | STATED |
| Clips | Seconds 20–50 of that file (30.0 s, about 5 s of pauses in it) and seconds 36.1–39.1 (3.0 s, speech throughout), cut to 16 kHz mono 16-bit WAV by ffmpeg 8.0.1 (sha256 of the clips made here: long `c86c1cf94791d9b179e289cce6d62bded0569117c0cfbb1cc7f611a321225af5`, short `631495f92f4d8d1191fca47954cfdd2b21607f402dc02f242d92fcee6c6f3b7f`). Kept in `.tools/speech/` | MEASURED |

Python 3.14.8, the machine's own, was expected to lack wheels. It does not: onnxruntime 1.32.0 and numpy 2.5.5 installed on it and gave the same output and the same speed on the short clip (0.033 warm). MEASURED. The record was made on 3.12.15 before that was known. Either works.

### Speed

Unit: seconds of computing for each second of sound. Lower is faster; 1.0 would be real time. All MEASURED, from `records/model_speed.json`.

"Cold" is a new process and counts loading: importing onnxruntime, loading the model, and the first run, added up. It was measured twice: once with the operating system's file cache emptied first (so the 402 MB are read from disk), once with the files already cached.

| Clip | Cold, empty file cache | Cold, files cached | Warm runs (each) | Warm median |
| --- | --- | --- | --- | --- |
| 30.0 s | 0.0733 (2.20 s: import 0.09, load 0.81, first run 1.29) | 0.0515 (1.55 s: import 0.07, load 0.39, first run 1.08) | 0.0444, 0.0327, 0.0330, 0.0334, 0.0377 | **0.0334** |
| 3.0 s | 0.2676 (0.80 s: import 0.09, load 0.57, first run 0.14) | 0.2101 (0.63 s: import 0.07, load 0.44, first run 0.12) | 0.0338, 0.0313, 0.0347, 0.0323, 0.0306 | **0.0323** |

- Loading costs about 0.5 to 0.9 s once. On a short line that is most of a cold run. A bake that loads the model once and then runs every line pays it once.
- Warm speed by thread count, 30 s clip, median of 3: 1 thread 0.1245, 2 threads 0.0629, 4 threads 0.0357.
- The script was run three times in all. Warm medians moved between 0.031 and 0.042 from run to run; the table is the last run, which is the committed record.
- Peak memory: 1,647 MB for the 30 s clip (after six runs in one process; 1,052 MB after a single run), 561 MB for the 3 s clip. Memory grows with the length of the clip, so long sounds should be cut into lines first, which the game does anyway.
- The model card says "~45ms per second of audio" and "22× faster than realtime" (STATED, https://huggingface.co/myned-ai/wav2arkit_cpu). Here it was 0.033, about 30 times faster than real time, on 4 threads.
- Arithmetic, not a measurement: if the 598 spoken rows (498 before addendum 001) average 3 s each (UNKNOWN; there are no voices yet), that is about 30 minutes of sound and about 60 seconds of computing.

### What goes in, what comes out

| | | Label |
| --- | --- | --- |
| Input | One tensor named `audio_waveform`, 32-bit floats, shape `[batch, samples]` | MEASURED |
| Sample rate | 16,000 a second. The graph's own output length divides the sample count by 16000 | STATED (`config.json`, card) and MEASURED (output length) |
| Channels | One. There is no channel axis; a stereo file must be mixed down first | MEASURED (shape) |
| Sample values | Plain −1 to 1 floats, no normalising asked for (`"normalize": false`) | STATED (`config.json`) |
| Does the level matter | Barely. The same 30 s at a tenth of the level changed the output by 0.002 on average (0.10 at worst); scaled to unit variance, by 0.0003 on average | MEASURED |
| Fixed-length chunks | **Not needed.** Any length from 534 samples (0.033 s) up ran: 534, 1,600, 8,000, 16,000, 16,001, 23,456, 48,000, 100,000, 480,000 | MEASURED |
| Too short | 533 samples or fewer fails with an error from inside the graph | MEASURED |
| Batch | **One clip at a time.** A batch of two fails ("MatMul dimension mismatch"), though the input shape says the batch size is free | MEASURED |
| Output | One tensor named `blendshapes`, 32-bit floats, shape `[1, frames, 52]` | MEASURED |
| Frames | 30 a second: frames = samples × 30 ÷ 16000, rounded up. Held for every length tried | MEASURED |
| Same input twice | Identical output | MEASURED |
| Context | A piece run alone is not identical to the same span inside a longer run: seconds 10–13 alone against the whole 30 s differed by 0.003 on average, 0.14 at worst (jaw 0.013 at worst). Run each line whole, never glued from chunks | MEASURED |
| Speaker | "This ONNX export uses identity 11 baked in" out of 12 the original supports | STATED (card) |

The plan bakes at `faces.bakeHz` 60 and steps at `faces.stepHz` 15. The model gives 30, so its curves must be resampled either way.

### The 52 names

The model file carries no names: the output is one block of 52 numbers a frame. The names and their order are STATED in the model repo's `config.json` (`blendshape_names`) and in the card's table, which agree with each other. In the model's order:

```
 0 browDownLeft        13 eyeLookInRight      26 mouthClose           39 mouthRollLower
 1 browDownRight       14 eyeLookOutLeft      27 mouthDimpleLeft      40 mouthRollUpper
 2 browInnerUp         15 eyeLookOutRight     28 mouthDimpleRight     41 mouthShrugLower
 3 browOuterUpLeft     16 eyeLookUpLeft       29 mouthFrownLeft       42 mouthShrugUpper
 4 browOuterUpRight    17 eyeLookUpRight      30 mouthFrownRight      43 mouthSmileLeft
 5 cheekPuff           18 eyeSquintLeft       31 mouthFunnel          44 mouthSmileRight
 6 cheekSquintLeft     19 eyeSquintRight      32 mouthLeft            45 mouthStretchLeft
 7 cheekSquintRight    20 eyeWideLeft         33 mouthLowerDownLeft   46 mouthStretchRight
 8 eyeBlinkLeft        21 eyeWideRight        34 mouthLowerDownRight  47 mouthUpperUpLeft
 9 eyeBlinkRight       22 jawForward          35 mouthPressLeft       48 mouthUpperUpRight
10 eyeLookDownLeft     23 jawLeft             36 mouthPressRight      49 noseSneerLeft
11 eyeLookDownRight    24 jawOpen             37 mouthPucker          50 noseSneerRight
12 eyeLookInLeft       25 jawRight            38 mouthRight           51 tongueOut
```

Against `faces.shapes.arkit` in `config/showcase.json` (MEASURED by the script):

- Missing from the model's output: none.
- Extra in the model's output: none.
- Differing only in spelling or capitals: none.
- Same set of 52: yes. **Same order: no.** The model's list is alphabetical; the config's is grouped by part of the face. 45 of the 52 positions differ. Anything that reads the model must map by name, never by position. `records/model_speed.json` holds the model's index for each config name.

### Values

- Between 0 and 1 on everything tried (MEASURED): the 30 s of speech (0.0001 to 0.689), the 3 s line (to 0.588), the speech four times louder and clipped (to 0.688), ten times quieter (to 0.680), 3 s of silence (to 0.094), 3 s of full-level noise (to 0.252). The card and `config.json` also state the range as 0 to 1.
- That is what was seen, not a proof. The build should still clamp to `faces.checks.maxShapeValue`.

### What the output looks like — a caution for the "model" and "hybrid" routes

MEASURED on the one 30 s clip, one reader, on the model's raw numbers. Not on a mesh, not the Phase 3 check, and not a judgment of how it looks. Per-shape numbers are in `records/model_speed.json`.

- **27 shapes move, 25 stay still** (still: max minus min under 0.02). All ten eye-look shapes, both blinks, squints and wides, all five brow shapes, both cheek squints, jaw forward, left and right, and the tongue never moved: the largest brow value in 30 s was 0.0016. The hybrid route as written takes "jaw, cheeks and brows" from the model. On this clip the model gives no brows and almost no cheeks (`cheekPuff` reached 0.11, the two cheek squints 0.014).
- **The jaw is small.** `jawOpen` reached 0.24 at most, 0.07 on average. Most of the opening is carried by `mouthLowerDownLeft` and `Right` (to 0.69), which also sit at 0.26 through a 2-second pause.
- **The jaw does not follow the loudness closely.** Correlation of `jawOpen` with the loudness of each frame: 0.03 with no shift, 0.23 at best (with the jaw 3 frames, 0.1 s, ahead of the sound). `faces.checks.jawLoudnessCorrelationMin` is 0.5. The plan already takes the jaw from the loudness of the voice (`kit/14-FACES.md`, section 5), which this supports.
- **Closures are weak.** `mouthClose` reached 0.16 at most; `mouthPressLeft` and `Right` 0.045. Whether the lips meet on M, B and P can only be told on the mesh in Phase 3, but nothing here suggests the model alone would reach `closuresHitShareMin` 0.98.
- **It ignores how loud the voice is** (see the level row above). A shout and a mumble of the same words give nearly the same curves, so loudness has to come from the plan's own jaw layer.

### Licence

- STATED on the card: `license: apache-2.0`, and "Apache 2.0 - Based on" LAM_audio2exp and wav2vec2-base-960h, both of which also state apache-2.0 on their cards.
- MEASURED: the model repo has no licence file at all (six files, none a licence; `LICENSE` returns 404). So the card and the files do not disagree; the files are silent. The standard Apache-2.0 text is saved in `licences/wav2arkit_cpu/APACHE-2.0.txt`, marked as not coming from the model repo.
- The card and the files do disagree on one other thing: the card says "Size 1.8 MB". The weights are a second file of 402 MB.
- UNKNOWN: what LAM_audio2exp was trained on and whether that carries terms.

## Job 2. The pronouncing dictionary

### The dictionary

| | | Label |
| --- | --- | --- |
| Current home | https://github.com/cmusphinx/cmudict , last commit 2025-10-24 | MEASURED |
| Pinned to | commit `74790861f652b15e4ac49015a90074ad62a27690`, file `cmudict.dict` | MEASURED |
| Fetch from | https://raw.githubusercontent.com/cmusphinx/cmudict/74790861f652b15e4ac49015a90074ad62a27690/cmudict.dict | MEASURED |
| sha256 | `81917843c7f44ce2b094ac63873c2c7a4cf802040792c455ba3ca406891c3d22` | MEASURED |
| Size | 3,618,488 bytes | MEASURED |
| Entries | 135,166 (one pronunciation a line); 126,052 distinct words; 8,447 with more than one pronunciation | MEASURED |
| Sounds | 39, ARPAbet, with a stress digit on vowels | MEASURED |
| Version | None in this repo (no tags, no releases). The last named version is 0.7b | MEASURED / STATED (http://www.speech.cs.cmu.edu/cgi-bin/cmudict) |
| Licence | The repo's `LICENSE`: "Copyright (C) 1993-2015 Carnegie Mellon University", two conditions (keep the notice in copies; reproduce it in the documentation of anything passed on in binary form). A BSD-style two-clause licence in CMU's own words; GitHub labels it "Other" | MEASURED (text saved unchanged) |
| Use | "Use of this dictionary for any research or commercial purpose is completely unrestricted. If you make use of or redistribute this material we request that you acknowledge its origin" | STATED (the repo's `README`) |

The dictionary is not committed. `dict_coverage.py` checks the sha256 and writes whether it matched.

Do not take it from the `cmudict` package on PyPI: that wrapper's own code is GPL-3.0-or-later (STATED on PyPI). The plain file is all the build needs.

### Coverage of the game's words (all MEASURED, `records/dict_coverage.json`)

The script grew on Dec 1, 2026 (addendum 001: 100 spoken lines and 2 cues, blocks G1 to G5, H1, H2). "Now" was measured at 10:52 PM MT on the 657 rows. "Before" was measured at 9:37 PM MT on the 555 rows the script had then. The older rows were not changed: counted alone with today's script, they still give 2,690 words and 692 distinct (MEASURED).

| | Now: 657 rows | Before: 555 rows |
| --- | --- | --- |
| Rows in `script/lines.json` | 657 | 555 |
| Rows with speech | 598 | 498 |
| Rows without speech (`spoken` empty or absent) | 59: 47 sounds, 12 cues | 57: 47 sounds, 10 cues |
| Total words | 3,489 | 2,690 |
| Distinct words | 790 | 692 |
| Distinct words found | 782 (99.0%) | 685 (99.0%) |
| Distinct words missing | 8, each used once, in 6 rows | 7, each used once, in 5 rows |
| Missing by exact entry alone (counting the Swedish `dig` as found) | 7 | 6 |
| Share of all word uses found | 99.77% | 99.74% |
| Rows with a stutter | 1 (G4.24) | 0 |

The 100 new lines hold 799 words and brought 98 new distinct words. One of them is missing: `flamethrower` (G4.06).

How words were split: lower case; dashes and "..." separate words; punctuation stripped; an apostrophe is kept inside a word, at its end, and at its start (`'em`, which the dictionary lists that way). A hyphenated word is looked up whole, then as its parts. A word counts as found only through an exact entry; no rule was applied, with one exception: a stutter (next heading) is counted as one use of its word.

The eight missing words. Seven are the same seven as before; `flamethrower` is new:

| Group | Word | Row | Why |
| --- | --- | --- | --- |
| Names | none | | `sal`, `sal's`, `vince`, `vince's`, `lou's` are all in the dictionary. "Donnie" is never spoken in the script (it is in the dictionary; `donnie's` is not) |
| Dropped g | none | | The spoken lines contain no word of the `talkin'` kind |
| Slang | `psst` | E8.01 | No entry |
| Numbers and money | `'74` | C2.05 | A number written in digits. `seventy` and `four` are both in the dictionary |
| Other | `felt's` | C2.04 | "The felt's ruined": `felt` is in, the form with `'s` is not |
| Other | `opener's` | C4.04 | "Opener's on the crate": `opener` is in, the form with `'s` is not |
| Other, **new with addendum 001** | `flamethrower` | G4.06 | Sal: "He made a flamethrower." No entry as one word; `flame` and `thrower` are both in the dictionary |
| Other | `jag`, `älskar`, `dig` | D1.157 | Vince's line "Jag älskar dig." is Swedish. `jag` and `älskar` have no entry. `dig` has an English entry, which is the wrong sound, so it is counted as missing. By exact entry alone the missing count would be 7 (6 before) |

Also worth knowing:

- Three hyphenated words have no entry as a whole but every part has one, so they count as found: `co-signed` (D2.65), `five-card` (A2.01, E1.14), `three-dollar` (C6.20).
- 148 of the found words have more than one pronunciation in the dictionary; for 135 the sounds differ, not only the stress (before, from 555 rows: 135 and 122) (`a`, `the`, `and`, `use`, `does`, …). The letters route must pick one. The list is in the record. Taking the first entry is the usual choice. Which is right in each line is UNKNOWN until heard.
- `spoken` holds the words only. Bracketed directions and wordless sounds are in other fields and were not counted.

### Stutters

Row G4.24, Donnie, teeth chattering: "W-w-what did I do? I didn't do anything!"

- **The form.** One or more single letters joined by hyphens to a word that starts with the same letter. `t-shirt` and `x-ray` are not stutters, because the word starts with another letter; `five-card` is not, because its first part is not a single letter.
- **What the mouth does.** It makes the word's first sound once for each single letter, then says the word. It never says the name of the letter. This is the manager's ruling (STATED, `kit/addenda/001-shop-lines.md`, section 3, point 2).
- **G4.24.** `what` is `W AH1 T` in the dictionary's main entry, so the mouth makes `W | W | W AH1 T`. In speech shapes by the starting table: `viseme_U`, `viseme_U`, then `viseme_U viseme_aa viseme_DD`. MEASURED from the dictionary; the W row of the table is OWN reading.
- **Why it needed a rule.** A plain split on hyphens looks up `w`, and the dictionary's entry for `w` is the letter's name, `D AH1 B AH0 L Y UW0` (MEASURED). The script as it stood at 9:37 PM MT would have counted the word as found through its parts and handed the letters route "double-u, double-u, what".
- **How many.** 1 row has a stutter, G4.24, out of 657 (MEASURED). The 555 older rows have none. The record lists each one under `stutters`, with the row, the word, the number of repeats and the sounds.
- **How it is counted.** As one use of the word (`what`). The single letters are not counted as words and are never looked up.
- **The first sound comes from the pronunciation, not the letter.** A stutter on `know` would repeat N, on `phone` F, on `who` HH. OWN reading of the rule; no such row exists.
- **For the letters route** (also written into `phoneme_to_viseme.json` under `stutters`; OWN reading, not tried on a head): each repeat reaches the first sound's shape briefly and eases part of the way back toward rest, not all the way to `viseme_sil`; the last repeat runs straight into the word.
- **Closures.** When the first sound is M, B or P, or F or V, every repeat is a closure or a lip-to-teeth contact of its own. Each counts toward `faces.checks` and each gets a whole step when the curves are stepped (`kit/14-FACES.md`, section 5). W is neither.
- **Timing.** With a voice, each single letter with its hyphen is a span of characters with its own timing, and that span is one repeat. Without a voice, the letters and hyphens are characters like any others and take their share of the line's silent length. How a voice will speak and time a written stutter is UNKNOWN. No voice call is made for the rows of the addendum (STATED, its section 3, point 8).

### What would fill the gaps

Not built, as asked. Licences are STATED from each project's GitHub licence field or PyPI page on Dec 1, 2026, unless marked.

| Option | Covers | Licence | Notes |
| --- | --- | --- | --- |
| **A hand-written exceptions file** in this repo, checked before the dictionary | All eight, and any later oddity | The repo's own; no outside terms, as long as entries are written by hand and not copied from the dictionary | Eight lines today (seven before addendum 001). The only option that gets the Swedish line right. Recommended as the base |
| A rule for `'s` | `felt's`, `opener's`, `donnie's` and any future one | Own rule, no licence | Look up the word without `'s`, then add one sound: S after P, T, K, F, TH; IH Z after S, Z, SH, ZH, CH, JH; Z otherwise |
| A rule for two words written as one | `flamethrower` | Own rule, no licence | When a word has no entry, try each split into two words that both have one (`flame` + `thrower`) and join their sounds. It can guess wrong on other words, so one exceptions line is safer |
| A rule for a dropped g | None needed today | Own rule, no licence | `talkin'` looked up as `talking`, with the final NG changed to N. Cheap to have ready if lines change |
| A rule for digits | `'74` | Own rule; or `inflect` (MIT, STATED on PyPI, version 7.6.0) | Simplest is one exceptions line: `'74` as `seventy four` |
| g2p-en, https://github.com/Kyubyong/g2p | Any English word, guessed | Apache-2.0 | A small neural guesser trained on this same dictionary; gives ARPAbet directly. Needs numpy, nltk, inflect, distance (STATED on PyPI, version 2.1.0). Last pushed Jan 2023 |
| Phonetisaurus, https://github.com/AdolfVonKleist/Phonetisaurus | Any English word, guessed | BSD-3-Clause | Must be trained on the dictionary first and needs OpenFst. Heavy for eight words |
| Flite, https://github.com/festvox/flite | Any English word, guessed | Carnegie Mellon's own BSD-like licence (STATED in its `COPYING`: free to use and distribute, keep the notice, mark changes) | A small C program with letter-to-sound rules built from this dictionary |
| eSpeak NG, https://github.com/espeak-ng/espeak-ng | Any word, many languages | GPL-3.0 | Its sound names are its own and need a table to ARPAbet. Copyleft: by `kit/14-FACES.md` section 7 it would stay in `pipeline/` and never ship. Whether its Swedish voice handles D1.157 well is UNKNOWN (not run) |
| CharsiuG2P, https://github.com/lingjzhu/CharsiuG2P | Many languages, guessed | MIT | A neural model; gives IPA, which needs a table to ARPAbet. Not run |
| misaki, https://github.com/hexgrad/misaki | English, guessed | Apache-2.0 | Not run; its sound names are not ARPAbet |
| Not suitable | | | gruut (MIT) is archived. Sequitur G2P is GPL-2.0, phonemizer GPL-3.0. DeepPhonemizer's licence was not confirmed (UNKNOWN) |

Suggested: the exceptions file plus the `'s` rule. With 8 missing words out of 790 (7 out of 692 before addendum 001), a guessing tool adds an install and a licence to track for no gain; it is worth having only if the script grows a lot. Any guessed pronunciation should be written into the exceptions file and read by a person, not trusted at bake time.

### The starting table, `phoneme_to_viseme.json`

- 39 sounds to the 15 names of `faces.shapes.visemes`; every one of the 15 is used; `viseme_sil` is for silence.
- **24 rows are STATED**: Meta's page (https://developers.meta.com/vr/documentation/native/audio-ovrlipsync-viseme-reference/ , read Dec 1, 2026) lists the sound in that viseme's row or gives an example word there, and the word's dictionary entry contains the sound (checked against the dictionary: MEASURED). These are P B M, F V, TH DH, T D, K G, CH JH SH, S Z, N L, R, AA, EH, IH, OW, UH.
- **15 rows are OWN reading**: Meta's page says "Only a subset of phonemes are shown for each viseme" and is silent on them. These are AE, AH, AO, AW, AY, ER, EY, HH, IY, NG, OY, UW, W, Y, ZH. Each has a note saying why. Five two-part vowels (AW, AY, EY, OW, OY) carry a second shape to glide to; the glide is OWN on all five.
- Marked for the build's checks: `lips_closed` on M, B, P; `lip_to_teeth` on F, V. These agree with `faces.checks.lipsClosedOn` and `lipToTeethOn`.
- Not yet tried on a head. Open points are listed in the file: HH is better as a rule; the unstressed "uh" needs less weight than a stressed vowel, so read the stress digit before stripping it; ER, NG, AE and AO each have a second defensible choice.
- Meta's page carries an end-of-life notice and says it may be removed. The 15 rows are quoted in the file's `meta_row` fields so the source survives.

## What failed, and what was tried

| What | What happened | What was done |
| --- | --- | --- |
| A batch of two clips | The model fails with "MatMul dimension mismatch" | Recorded. Run one clip at a time |
| Inputs under 534 samples | The model fails inside its first filters | Recorded the shortest length that runs. No game line is that short |
| First run of `measure_model.py` | Crashed taking the median of an empty list (a cold run asks for no warm runs) | Fixed; rerun |
| A run started in the background | The workspace stops background jobs when the command returns | Rerun in the foreground |
| Emptying the file cache | Worked here (password-less sudo). Where it is refused the script skips that run and says so | The second cold column needs no sudo |
| Python 3.14 | Expected to have no onnxruntime wheel; it has one | Noted above. 3.12 was already in use |
| First split of words | Broke `älskar` at the `ä` and counted `lskar` | Fixed to keep letters of any alphabet; the row is now grouped as foreign |
| A compiled Python file (`__pycache__`) | Was committed by mistake in one commit on this branch (29 kB) | Removed in the next commit; `pipeline/faces/.gitignore` now keeps them out. History was not rewritten |
| "W-w-what" (G4.24, added by addendum 001) | The first version of `dict_coverage.py` would have looked up the letter `w` and found its name, "double-u" | Stutter rule added on Dec 1 at about 10:53 PM MT; the row is listed in the record |
| Jaw against loudness | Low (0.03; 0.23 at best) | Checked a shift of up to 20 frames and a smoothed version (0.09): still low. Recorded as a caution, not a verdict; one clip only |

## Not done, and UNKNOWN

- The model was not run through onnxruntime-node or in the browser. The plan bakes ahead of time, so Python was enough.
- No ElevenLabs voice exists yet, so nothing here was run on one of the game's own lines. The speech used is one LibriVox reader. How the model behaves on Sal's growl is UNKNOWN.
- Whether the model's mouth reaches the closures on the mesh is UNKNOWN until Phase 3.
- `ASSETS.md` and `CREDITS.md` are outside this folder and were not edited. Both the model and the dictionary need a line there before use.
