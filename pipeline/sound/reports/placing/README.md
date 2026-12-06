# Placing the words of B3.05 and E2.05 by a second way, at no credits

Written Dec 5, 2026, 4:54 PM MT, by the sound's ninth owner, on the lead's mail B1165 (3). No paid call was made.
Nobody in the build can hear: what was measured on a file is MEASURED, what a tool wrote is STATED.

Result: neither line passes. Nothing joined the game's list. Both stay held out (the lead's ruling B544 (5)).

## E2.05: said and stopped

Sal, "After the draw it's two stacks a bet. That's when it hurts." (`audio/voice/cuts/E2.05.wav`, 5.25 s.)

The take does not speak the script's words by three tools (STATED):

- the hearing small.en wrote "After the draw, it's two stacks of bet, that's when it hurts."
- the hearing medium.en wrote "After the draw, it's two stacks of bet. Heh, that's when it hurts."
- the letter model alone (wav2vec2 base, no word list; `pipeline/sound/align/letters.py`) reads
  "AFTER THE DRAWR IT'S TWO STACKS OF BET THAT'S WHEN IT HURTS", gives the letter F a share of 0.85 at 2.40 s, and
  fits the wording "stacks of bet" better than the script's "stacks a bet" (sum of the best path's log scores
  -42.4 against -46.3 over 262 slices). Its lines are in `E2.05.letters.txt`.

By the lead's word the line was not placed: "If the take does not speak the script's words, say so and stop: the
line stays held and its new take joins Brandon's credits decision; the caption is never changed to fit a take."
Both takes bought so far were written "of" by the hearings; whether a third take of the same words would be is
UNKNOWN. A third take needs the lead's word (B777, B778).

## B3.05: six placements, none passes the four proofs

Sal, "Ohh, that one stung. I felt it from here." (`audio/voice/cuts/B3.05.wav`, 5.45 s, take `rest.B3.m02.take1`.)

The take speaks the script's words by the same three tools (STATED; the letter model reads
"OH THAT ONE STUNG I FELT IT FROM HERE", `B3.05.letters.txt`).

The proofs of the mail: (1) each word's span inside voiced sound, (2) the last word's end within 80 ms of the
sound's end, (3) no span shorter than 60 ms, (4) the spans printed over the sound's envelope as one picture.
"Voiced sound" is read here as the kit's sounding runs: slices of 0.01 s whose loudest sample is within 40 dB of the
file's peak. MEASURED: 0.03-0.64, 0.66-1.24, 1.48-3.03, 3.15-3.68, 3.76-3.77, 3.78-3.95, 4.07-4.45, 4.47-5.33 s.

| Placement | (1) spans wholly on sound | (2) last end less the sound's end | (3) shortest span |
| --- | --- | --- | --- |
| the service's letter times as they came | fails in "stung." (2.97-3.61 s holds 0.12 s of silence) | fails as it came: +0.28 s (5.61 s); 0.00 s only after its end was moved to the sound (M33) | passes: "I", "it" 0.08 s |
| the kit's forced aligner (wav2vec2 base) | fails in "stung." (2.945-3.466 s, the same 0.12 s) | passes: -0.02 s | fails: "I" 0.02 s, "it" 0.04 s |
| the hearing medium.en | fails in "stung!" (the same 0.12 s) | fails: -0.17 s | passes: "I" 0.08 s |
| the hearing small.en | fails in 3 words | fails: -0.21 s | passes |
| the row's words forced by small.en (`pipeline/sound/stt/place.py`) | fails in 4 words | passes: +0.07 s | passes |
| the row's words forced by medium.en | fails in 3 words | fails: +0.11 s | passes |

Every number is in `B3.05.proof.json`; the picture is `B3.05.spans.png` (the six placements under the envelope).
The two forced placements are coarse by their making: each word ends where the next starts.

What every placement shares: "stung." holds the silence 3.03-3.15 s (0.12 s, down to -81 dB; the kit's tolerance
is 0.1 s). MEASURED around it: 2.76-3.03 s is a hiss (97.2% of its energy at 4 kHz and over); 3.16-3.45 s is low
sound (0.8% at 4 kHz and over); `pipeline/sound/align/bands.py`, its lines in `B3.05.bands.txt`. STATED by the letter model: S at 2.95-2.97 s, T at 3.15 s. The silence lies between
the word's own "s" and "t": a placement that passed proof (1) would have to cut the hiss off the word. None was
written.

Also MEASURED: 1.21 s of sound (0.03-1.24 s) lies before the first word (the service puts "Ohh," at 1.53 s). Its
second run (0.68-1.22 s) is a hiss, 92% of its energy at 4 kHz and over; the script's row asks "inhales sharply" at
its start. B3.05 is not on the lead's list of rows with a wordless start (`WORDLESS_START.rows`).

What would let B3.05 into the list is the lead's to say, with a number of his, for both the 0.12 s inside "stung."
and the wordless start. No tolerance was changed.

## After the lead's mail B1200 (Dec 5, 2026)

- (a) The 0.12 s inside "stung.": measured against every shipped file in `pipeline/sound/reports/inword-silences.md`.
  The silences before a stop's burst are a group of their own, and its largest is 0.11 s; 0.12 s is one slice over
  it. No number was moved; the row went back to the lead with the numbers.
- (b) The 1.21 s before the first word: B3.05 is on the list of rows with a wordless start
  (`WORDLESS_START.rows` in `pipeline/sound/lib/retime.mjs`), by B1200, with its MEASURED span, 0.03 to 1.24 s.
  `measuredWordlessStart` reads that span off the file and gives nothing for a file with another span. The row is
  held out still, so no file carries the start yet. `B3.05.first-1.5s.png` is the envelope and the spectrum of the
  file's first 1.5 s; `B3.05.first-1.5s.bands.txt` its bands: 0.03-0.64 s has 9% of its energy at 4 kHz and over
  and 45% under 1 kHz; 0.66-1.24 s has 92% at 4 kHz and over. What the sound is stays UNKNOWN until Brandon hears
  it at Review stop 2. The clip itself is not in the repo; it is cut with
  `ffmpeg -i audio/voice/cuts/B3.05.wav -t 1.5 -c:a pcm_s16le B3.05.first-1.5s.wav`.

## After the lead's mail B1214 (Dec 5, 2026; written 5:57 PM MT): B3.05 on the road D1.07 took

The lead: "B3.05 TAKES D1.07'S ROAD, not a new one: the same hearing, by the same tool and the same rule, that
placed D1.07's words when its aligner answer was refused. If that hearing places B3.05's words, the row ships as
D1.07 did ... If the hearing does not place them, it stays held; nothing is bought either way."

What the hearing is: faster-whisper 1.2.1 on CTranslate2 4.9.1 (MIT), CPU, int8, one channel at 16 kHz, model
small.en and then medium.en, run on this machine at no credits. The rule: the lead's ruling B544 (5), as `timeRow` in
`pipeline/sound/lib/retime.mjs` has it: the hearing's words must be the row's words one for one, and its word times
are proven on the file's sound as the aligner's are (every word inside the sound, none said across a silence longer
than 0.1 s). The first hearing that holds places the row.

Result: the hearing does NOT place B3.05. `node pipeline/sound/secondway.mjs
pipeline/sound/reports/placing/B3.05.second-way.json D1.07 B3.05` (no call, nothing written to a cut):

| Row | Hearing | What it wrote (STATED) | One for one | Its word over the silence | The check's answer |
| --- | --- | --- | --- | --- | --- |
| D1.07 | small.en | "I told him I quit the doctor!" | yes | "doctor." 1.56-1.90 s; the silence is 1.86-1.97 s | passes: the word holds 0.04 s of it |
| B3.05 | small.en | "Oh, that one stung! I felt it from here!" | yes | "stung." 2.70-3.50 s; the silence is 3.03-3.15 s | "holds a measured silence of 0.12 s, longer than the tolerance" |
| B3.05 | medium.en | "Oh, that one stung! I felt it from here!" | yes | "stung." 2.74-3.56 s; the silence is 3.03-3.15 s | the same |

Why the same road ends differently, MEASURED: D1.07's hearing ends "doctor." 0.04 s into the silence, so the word
that ships does not span it, and the sound after it (1.97-2.21 s) lies after the row's last word. Both hearings of
B3.05 put "stung." across the whole silence, with sound of the word on both sides. B3.05 stays held out. Nothing
was bought. No number was moved.

## How to run it again (no call, about 20 s of CPU a model)

```
HF_HUB_OFFLINE=1 out/work/stt/venv/bin/python pipeline/sound/stt/place.py small.en audio/voice/cuts/B3.05.wav "Ohh, that one stung. I felt it from here." > <outdir>/B3.05.small.en.json
HF_HUB_OFFLINE=1 out/work/stt/venv/bin/python pipeline/sound/stt/place.py medium.en audio/voice/cuts/B3.05.wav "Ohh, that one stung. I felt it from here." > <outdir>/B3.05.medium.en.json
python3 pipeline/sound/align/proof.py B3.05 . <outdir>
out/work/align/venv/bin/python pipeline/sound/align/letters.py audio/voice/cuts/B3.05.wav 2.70 3.70 "Ohh that one stung I felt it from here"
python3 pipeline/sound/align/bands.py audio/voice/cuts/B3.05.wav 0.05-0.62 0.68-1.22 1.50-2.20 2.76-3.03 3.16-3.45 3.45-3.66 3.79-3.94
```

Run again from these files before they were committed: the two placings and `B3.05.proof.json` came out the same,
byte for byte.
