# The tool that times the voice rows again (kit/addenda/009, section 4; M23; Decisions B44 and B48)

Written Dec 2, 2026, 4:46 AM MT by the sound's owner. Nobody in the build can hear. Each claim is marked MEASURED (I ran it and read the number), STATED (a page or a tool says so) or UNKNOWN.

## What it is

- A forced aligner: it is given a sound file and the words said in it, and it says where each letter lies. It does not guess the words.
- `torchaudio.functional.forced_align` of torchaudio 2.9.1 on torch 2.9.1, with the model `WAV2VEC2_ASR_BASE_960H` that torchaudio hands out (`torchaudio.pipelines`). CPU only. No account, no key, no call to any service that asks for payment. MEASURED: it ran on this machine with no credential.
- Pinned in `pipeline/sound/align/requirements.txt` (torch 2.9.1, torchaudio 2.9.1, numpy 2.5.5; installed here on Python 3.14.8 from the CPU index of PyTorch). The script is `pipeline/sound/align/align.py`.
- Nothing of the tool ships: it lives in `out/work/align/venv` (git-ignored) and in `~/.cache/torch` (the model, fetched once from download.pytorch.org). What ships is numbers in JSON.
- Its answers are kept in `audio/records/aligned.json`, by the file's sha256, the model and the words. A machine without the tool reads them and still checks and ships. A file with no kept answer on such a machine ships marked `timing.passed: false`, "not checked".

## Licences, each read on its own page

| Part | Licence | Where read |
|---|---|---|
| Model `WAV2VEC2_ASR_BASE_960H` | MIT. STATED on the model's own page: "Originally published by the authors of wav2vec 2.0 under MIT License and redistributed with the same license." Trained on 960 hours of LibriSpeech (STATED, same page). | https://docs.pytorch.org/audio/stable/generated/torchaudio.pipelines.WAV2VEC2_ASR_BASE_960H.html |
| torchaudio 2.9.1 | BSD 2-Clause. STATED by the LICENSE file at the tag v2.9.1. | https://raw.githubusercontent.com/pytorch/audio/v2.9.1/LICENSE |
| torch 2.9.1 | BSD-3-Clause. STATED by the package's own metadata (`pip show torch`); the LICENSE file at the tag v2.9.1 was opened and names the copyright holders. | https://raw.githubusercontent.com/pytorch/pytorch/v2.9.1/LICENSE |
| numpy 2.5.5 | STATED by the package's own metadata (`pip show numpy`): BSD-3-Clause with bundled parts under their own licences. Its page was not opened. | pip metadata |

- Not used, and why: torchaudio's `MMS_FA` model. Its licence is CC-BY-NC 4.0 (STATED by memory of its page; the page was not opened in this job, so UNKNOWN here). A model that may not be used for trade is kept out of the build.
- torchaudio 2.9.1 prints that `forced_align` is deprecated and will leave a later release (MEASURED: the warning is printed). That is why the version is pinned. A later owner who moves to a newer torchaudio must pick the tool again and prove it again.

## How it was picked (all MEASURED on Dec 2, 2026, on the kept takes; no call)

| Candidate | Word starts against the service on the 23 rows voiced alone (86 words) | Kept |
|---|---|---|
| `WAV2VEC2_ASR_BASE_960H` | spread (sd) 0.097 s, largest 0.439 s | yes |
| `WAV2VEC2_ASR_LARGE_960H` | spread (sd) 0.129 s, largest 0.793 s | no: wider. Its licence page was not opened |
| The speech-to-text word times already kept (faster-whisper 1.2.1, `audio/records/words-heard.json`) | it puts first words at 0.000 s; 202 of 421 starts lie more than 0.1 s from the aligner's; where the sound can say (38 words) it sides with the aligner 38 times, with speech-to-text 0 times | no: compared only, it times no row |

## How it was proven before any timing shipped

The four tables are in `audio/records/TIMING.md` (made again by `node pipeline/sound/timing.mjs`):

- (a) against the service's letters on the takes voiced one line at a time;
- (b) every word the tool places against the file's sounding stretch;
- (c) against the speech-to-text word times, with the side the sound supports;
- (d) the first word against the first sound. This one speaks against the tool: its first words start a median 0.09 s after the first sound. By Decision B48 nothing is mended: the starts ship as measured, and the file's first and last sounding slice ship beside the word times.

## Its own numbers (`pipeline/sound/lib/retime.mjs`, `TIMING`)

- `toleranceSeconds` 0.1: the Builder's number (addendum 009). Not changed.
- `silenceDbUnderPeak` 40, `sliceSeconds` 0.01, `edgeSlackSeconds` 0.02: the measure `timing.mjs` already had (M23).
- `toolScoreMin` 0.1: the sound owner's number, let stand by Decision B48. The tool's score for a word is the mean likelihood it gives the word's letters where it put them. Under 0.1 the answer for the row is not used. MEASURED: 2 of 423 words score under it (0.021, 0.048); the next lowest is 0.136.
- A tool edge up to the tolerance outside the sounding stretch is moved to the stretch's edge (1 word of 423, `A6.48` "table."). Let stand by Decision B48.

## How long it takes (MEASURED on this machine, 4 CPUs)

- Install: not timed to the second (UNKNOWN; a few minutes). Model file: 377,664,473 bytes (MEASURED), fetched once.
- All 72 lines aligned in one run: 28 s. With kept answers: 5 s.

## What it cannot do

- It places letters, not sounds: a laugh written as a word (`C6.21` "Heh.") is not placed. Such a row is named and ships marked not passed.
- The model was trained on read English (LibriSpeech, STATED). UNKNOWN how it fares on acted lines beyond the numbers above.
- Given other words than the row's (the lead's ruling B1368 (2), Dec 6, 2026, 1:15 AM MT; `HEARD_WORDS` in `pipeline/sound/lib/retime.mjs`): for a row the lead names, whose own words the tool could not place and which two hearings wrote with the same other words, the tool is given the words the hearings wrote. Its times for them go on the row's words by their place; the caption is not changed (B1165). The answer is kept in `audio/records/aligned.json` like any other, by the file's sha256, the model and the words given. One row: `A10.30` ("Aw, man.", given "Oh, man."). MEASURED on it: "Oh," 0.382 to 0.483 s, score 0.844; "man." 0.725 to 1.268 s, score 0.206; on the row's own words the scores were 0.011 and 0.001. Its first word is then started at the file's first sounding slice by the same ruling: that start is a ruling and not this tool's reading.
- A row that is not in English (`pipeline/sound/row-languages.json`, the lead's ruling B1368 (3)): this tool's model is English only, so such a row's words are placed by a hearing told the row's language (`pipeline/sound/hear.mjs --languages`). One row: `D1.157` ("Jag älskar dig.", Swedish). MEASURED: this tool's own score for "dig." was 0.088, under 0.1.
- It says nothing about how a voice sounds.
