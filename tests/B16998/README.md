# B16998 — when the player waits

The real game gave all three silent gestures. Donnie had a full 72 ticks for an off-key whistle with the radio off and for humming with the radio on. The only late yawn start lost its clock at +53, before the candidate yawn's first burst could finish. No game, sound, witness, input-reader or registry change. No audio was added, played or rendered by the test.

On fec3d08d4b55ddc8fb1b095ec72073ad2c838ea3, read the normal list, start real live nights with autoplay, then toggle the ordinary autoplay flag at the stated player waits, equivalent to setAutoplay without a desktop/headset input queue. Nothing sets a line, witness, timer, radio, pose or hand. The nominal opportunity is exactly 72 ticks before the talk can try filler. Filler need not actually start. Every stock face used its canonical silent file. The production gesturesAt clock measures eligibility, not an attachment. The witnessAt value counts nonzero authored upper-face ticks, not a rendered face or mouth motion.

## Reproducible positives and interruptions

All ticks below are published draws at 60 Hz. The sound log's effect or line stamp is one tick earlier. Controls take effect on the next step.

| ID | Live night, seed, controls | Start | Eligible / visible ticks | Next event |
|---|---|---:|---:|---|
| F1.39 | first 2, off 3569, on 7852, off 12915, leave unpaid | 15077 | 72 / 67 | Radio begins +83. No new speech through +1199. |
| F1.39 | same but on 15113 | 15077 | 37 / 48 | Ante paid +37; eased face gone +49, Sal A2.07 +97. |
| F1.40 | first 1, off 0 | 5934 | 72 / 58 | Vince D5.08 “Kid, you're humming.” +72. |
| F1.40 | first 5, off 0 | 7082 | 72 / 58 | Sal D5.01 +72. |
| F1.40 | first 2, off 0 or 3569 | 5735 | 65 / 58 | Eating a peanut +65, Sal D5.01 +72. Same hand and draw repeated across recipes, not independent hits. |
| F1.46 | later 3, off at first late player ante 65061 | 67227 | 53 / 63 | Fixing hair +53, eased face gone +65, Sal D5.05 +72. Late overrides radio.apero_hour. |

The durations concern eligibility, not how long an audio file would play. The same gesture may be interrupted by ordinary gameplay. No prior knowledge of the next action or of a future filler line is available at onset. Never postpone a normal action, repeat a missed onset, or budget the facial release as active sound.

## Vetoes and timing recommendations

- F1.39: the unpaid case gives 57,600 frames, while resuming in the other case leaves 29,600. For both observed cases, target a first phrase ending by 0.55 s including lead-in (26,400 frames). A longer tune is only supported by the uninterrupted example; keep any release inside the available time. With the radio back on at 16277 there was no second gesture in hand 2.
- F1.40: use the first 0.95 s (45,600 frames) for any essential sound, inside the 65-tick interrupted example and before the last nonzero face tick +59. Never extend the quiet edge to fit the hum. Seed 3 first had no start at 5934, 7281 or 8704 while fixing hair, drumming or eating. A sip vetoed seed 5 at 5735, but the next still-unused opportunity at 7082 qualified.
- F1.46: 53 ticks = 42,400 frames, just 0.8833 s. Against the previously verified B16986 timing only, a 0.15–1.08 s burst needs 51,840 frames from onset, 9,440 more than available. The 1.42 s file exceeds even the 1.2 s nominal span by 10,560 frames. Hold this pairing. A future timing target, not a request for audio, is a complete burst by 0.80 s including lead-in (38,400 frames). The acted concealed yawn would still need independent review. The first 1987 historical wait at 70573 had hair already in progress, so no start. Later 3 at 68611, 69958, 71381, 72581, 73781 and 74981 never repeated the yawn in hand 13. Later 5 had no countdown-72 edge in the observed interval; that is not a veto.

At 48 kHz a 240-frame release consumes 5 ms. The suggested targets leave more than that much room in the observed cases only, not a guarantee for unseen interruptions. These are timing recommendations, not tests of candidate audio, loudness, gesture meaning or speech overlap in a mix.

## Evidence and bounded jobs

The two NDJSON files preserve actual countdown edges, including negative and interrupted samples. Each header gives the preset (night.first if omitted), seed, toggle sequence and stop tick. Each record ends at the next countdown edge or test stop. Visible counts may exceed eligible counts because of easing. An absent next line means only that it was not observed in this interval. The last seed 1 repeat at 8786 has 14 ticks of follow-up. No private IDs were found in the stock sound log.

1. Dec 21 2026 MT 12:47:11–12:47:33: setup, estimate 3 min, cap 6. Source and prior waiting recipes from kit/notes/third_reader/backed22.ts.
2. 12:48:44–12:49:42: historical waits, estimate 3 min, cap 6. Seven edges. Initial check expected at least one uninterrupted 72-tick hit per ID, failed on .39; the three starts were two observations of the same .40 +65 and one .39 +37. No .46 start. These are the raw historical.ndjson observations. The revised historical expectations in the test were not rerun.
3. 12:50:01–12:51:50: extended unpaid ante and fresh early and late waits, estimate 4 min, cap 8. Passed. Twenty edges: five positive clocks, fifteen misses. Three full clocks and two interruptions. This is not twenty independent hands.

For a future authorized run, use B16998=extended node_modules/.bin/vitest run tests/B16998/lulls.test.mjs or select B16998=historical for the original schedules. Neither option changes game or audio code.
