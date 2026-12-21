# B16950 — private cross-speaker burst check

Base 34038cc. This is a subtractive option, not activation. The public registry remains empty. No speech, game, player, capture, plan, assets or default reader selection changed. The existing four-tick and same-speaker modes remain available unchanged.

## Rule

Pass `"table"` as the sixth argument to `liveGestures(list, config, loaded, cuts, windows, "table")` only with B16944's prepared windows. A missing window cannot enable a start. Keep the same-speaker check. For a different speaker, require a concrete first spoken line already pending (firstSpeech), or an uncut, correctly attributed, dated line already coming. Its published draw D+1 must be strictly after the current draw T and strictly before the burst end. At these clocks that is 0 < (D+1−T) × 800 < endFrame. No names or seeds are embedded in the rule. An expired due date, cue, body action, sound, unknown line, unspecified timer or exact end contact does not provide cross-speaker evidence.

The reader checks offer, publication and claim. It never interrupts a running voice or retries an earlier gesture. Ordinary replies still take the floor even when they could not be predicted. For private replay use `recordedVetoes(take, config, "table")` and pass its `at(localTick)` to read. This mode refuses legacy takes rather than reconstructing earlier knowledge from later speech. Nonempty snapshots are frozen copies bound to the absolute draw; stale or unverified extras fail closed. The installed offline plan has not been switched to this mode.

## Evidence and counts

The sample uses all 26 digest-checked B16918 sidecars and the B16936 contemporaneous queue observations. The decision function receives only group/tick, identity, owner and that tick's queue. Forward and reversed evaluation return identical decisions. Only after freezing the decisions does the script read the B16913 outcomes. These are matched original player observations, not a new recording or a listening claim.

| Private comparison | Starts | Burst energy | Whole first | Incomplete | EOF | 5 ms releases | Both mouth additions |
|---|---:|---:|---:|---:|---:|---:|---:|
| B16913, no guard | 169 | 168 | 59 | 110 | 26 | 114 | 163 |
| Stock four ticks with private candidates | 168 | 167 | 59 | 109 | 26 | 113 | 163 |
| B16944 same speaker | 95 | 94 | 59 | 36 | 26 | 41 | 92 |
| B16950 table | 78 | 77 | 59 | 19 | 26 | 24 | 75 |

All 17 additional removals were Donnie F1.43 interrupted by Sal. In every case the observed replacement matched both the line id and predicted draw of a concrete queue entry: A6.45 ×9, A6.48 ×3, B1.11 ×3, B1.10 ×2. Sixteen arrived at +12, one at +22 (later3 63613), before the first safe draw +26. At later5 75897 the stale Vince entry at +0 was unnecessary: Sal was due at +12. A6.45 did not always conflict; at 14483 it was due at +38, leaving a complete file. No complete first burst or EOF was suppressed. This is finite-sample evidence: a reservation can still be delayed or cancelled elsewhere.

The independent live test uses the real F1.43 metadata and a bounded seed 2 night.first prefix. At 17759 the stock and same-speaker readers both offered the reaction. The table reader did not ask readiness or offer and did not retry. The world serialized identically before and after the decisions. Sal's A6.45 was pending due 17770, coming empty, and published at 17771 as recorded. No F1.43 event was added. This checks the actual join, not a fabricated line, a playback approval or device sound.

## Residual interruptions

All 19 had empty firstSpeech and coming. Below, the safe draw is the first integer draw at or after the first burst end. Observed offsets and causes are retrospective only.

| ID | Retained / whole | Safe draw | Earlier interruptions: group tick, cause, offset |
|---|---:|---:|---|
| F1.07, .09 | 0 / 0 each | +34, +56 | No intact burst in this sample. |
| F1.10 | 13 / 13 | +32 | None retained short. |
| F1.11 | 11 / 9 | +35 | fourth 6468 B1.09 +32; later7 13468 D1.125 +24 |
| F1.12 | 22 / 15 | +62 | fourth 332 E1.03 +29, 7788 B6.01 +40; later1 6032 D1.04 +41, 18208 A6.08 +39; later3 3056 fold +40, 67772 deal the draw +28; later5 34224 A6.23 +31 |
| F1.14 | 14 / 7 | +57 | third 8924 take a fold +8, 26220 B1.10 +45, 30296 call +32; later1 8272 B6.01 +4, 80752 take a fold +40, 93400 take a fold +48; later5 82420 deal the draw +20 |
| F1.36 | 2 / 1 | +64 | fourth 10966 B3.07 +45 |
| F1.37, .41, .46 | 0 / 0 each | +59, +39, +65 | No measured start. F1.41 was the negative control. |
| F1.38 | 1 / 0 | +45 | later1 35953 F1.02 +3, before burst onset |
| F1.42 | 2 / 2 | +20 | Both impacts intact through the burst, neither through EOF. |
| F1.43 | 13 / 12 | +26 | third 30237 play with his chain +15 |

Eleven interruptions are voices, eight action changes. A longer reservation horizon cannot recover these from empty observations. The engine can still decline an onset when an authoritative action end or already scheduled hard interruption is known, but this evidence does not establish such a warning for these cases. Keep the existing cut behavior for surprises. Requiring certainty would mean withholding unsupported triggers until a guaranteed interval or separately verified shorter performance exists, not delaying replies.

## Reproduction

Use B16944's local data setup, including the pinned Git objects. The sample accepts B16944_ROOT for the private B16918 stage; the live test accepts B16922_ROOT for the verified B16881 F1.43 stage. No attachments or media are in this commit.

```sh
node --import tsx tests/B16950/sample.mjs
node --import tsx tests/B16950/live.mjs
node --import tsx tests/B16944/check.mjs
B16922_ROOT=out/work/B16881 node_modules/.bin/vitest run tests/B16922 tests/B16864/compat.test.ts
node_modules/.bin/tsc --ignoreConfig --noEmit --skipLibCheck --module ESNext --target ES2022 --moduleResolution Bundler --strict --resolveJsonModule --types node,vite/client src/scenes/sal/puppet/system.ts src/sound/wordless*.ts tests/B16922/*.ts
```

21 Dec 2026, MT: setup 12:19:50–12:20:07 (estimate 4 min, cap 8); change, sample, bounded live and strict TypeScript 12:20:07–12:20:54 (5, cap 10); final verification 12:21:01–12:21:23 (4, cap 8), both comparison scripts passed and 38 regressions passed. No full-night reruns or paid calls.
