# B16944 — private first-burst reservation

Based directly on f36d9ad. Only the private reader and reservation helper changed. No new public path, sound, registry entry, speech delay, choice, capture or plan change. The fifth argument of liveGestures is optional. Omitting it retains B16922. Nothing in this patch switches it on.

## Use and limits

Before creating a private reader, call `await prepareBurstWindows(cuts, checkedReceipt.output, readBytes)` with an independently trusted output inventory and a byte reader for the named public/audio/{opus,mp3}/voice paths. Pass its result as the fifth argument of `liveGestures(list, config, loaded, cuts, windows)`. Keep a single module instance. Preparing windows does not approve those cuts; existing acceptance, loader, visual-pair, onset, ownership, claim and player checks remain mandatory. No timing is fetched while scheduling. A missing, mismatched, malformed or unavailable pair drops only that identity. An unprepared copy of the frozen set cannot stand in for the set. Omission is not a fail-safe substitute for a failed preparation: pass the returned set, even if empty.

The full alias includes the complete raw digest. Both timing byte streams must be identical and match their externally supplied joint SHA-256. The helper also checks the owner, id, raw timing prefix, no words, positive burst and duration. It is not a WAV, face, inventory or approval verifier. The caller still owns those checks. The manifest's broad sound.to is not the first-burst end. F1.42's sound.to is 520 ms; the first burst ends at 320 ms.

Only a concrete first same-owner spoken entry from firstSpeech or a matching uncut dated coming line can veto. A captured extra uses the same predicate. The decision is made at offer, published recheck and claim. A simulation start due at D becomes visible at D+1. Keep the original four-tick protection and additionally veto if (D+1−T) × 48000 < endFrame × tickHz. Equality fits. This is a start veto only, never a claim on the speech floor. No decision uses an observed future stop.

## Evidence

The comparison joins B16936's actual ten-run queue snapshots to the original 169 B16913 player starts. It reclassifies these starts, not a new playback. All 26 original B16918 sidecar bytes were supplied by the stage owner and verified against the pinned receipt. Both final B16942 F1.42 sidecars match; the raw 31efaec715e9c6b0 alias, 8711da5f7c31ee41 levelled PCM and 865cd9fab306c74a timing remain distinct. The test uses the final packet's actual item, not a substituted duration. Its snapshot tests exercise the private reader, not a new game hit. No F1.41 audio was present in B16913.

| ID | First safe draw after onset | Original | Four ticks | Same-owner burst | Any owner, analysis | Whole in all columns |
|---|---:|---:|---:|---:|---:|---:|
| F1.07 | 34 | 2 | 2 | 0 | 0 | 0 |
| F1.09 | 56 | 7 | 7 | 0 | 0 | 0 |
| F1.10 | 32 | 69 | 69 | 13 | 13 | 13 |
| F1.11 | 35 | 15 | 14 | 11 | 11 | 9 |
| F1.12 | 62 | 25 | 25 | 22 | 22 | 15 |
| F1.14 | 57 exact | 15 | 15 | 14 | 14 | 7 |
| F1.36 | 64 | 2 | 2 | 2 | 2 | 1 |
| F1.37 | 59 | 0 | 0 | 0 | 0 | 0 |
| F1.38 | 45 | 1 | 1 | 1 | 1 | 0 |
| F1.41 | 39 exact | 0 | 0 | 0 | 0 | 0 |
| F1.42 | 20 | 2 | 2 | 2 | 2 | 2 |
| F1.43 | 26 | 31 | 31 | 30 | 13 | 12 |
| F1.46 | 65 | 0 | 0 | 0 | 0 | 0 |
| Total | | 169 | 168 | 95 | 78 | 59 |

All four retain 26 complete files. Of the 74 suppressed starts under the opt-in, zero completed their first burst. Their actual causes were Sal A9.07 ×37, A9.20 ×7, A9.13 ×7, A3.07 ×4, A7.11 ×3, A9.01 ×3, A7.06 ×2, and one each B1.09, A7.19, A7.08, A3.01, A3.02, A8.03, A8.05 and A5.01; Donnie A6.54 ×2; one lean-in action. Actual interrupters need not be the queued row: a due entry can be postponed or dropped. Zero missed completions here is not a universal guarantee.

The 36 surviving fragments ended on 4 same-owner lines, 24 other-owner lines and 8 clock changes. The additional 17 removed by an all-owner rule are all Donnie F1.43 stopped by Sal A6.45 ×9, A6.48 ×3, B1.11 ×3 and B1.10 ×2. Current playback really does cancel on another voice. Broadening is not implemented: a pending unrelated entry may not actually play. A narrower future experiment would test only Donnie's F1.43 against Sal's imminent concrete first word.

## Unannounced cuts

Even the broad filter leaves 19 incomplete starts with empty firstSpeech and coming. Eleven meet a new voice: F1.14 → B1.10 or B6.01; F1.12 → E1.03, B6.01, D1.04, A6.08 or A6.23; F1.11 → B1.09 or D1.125; F1.36 → B3.07; F1.38 → F1.02. Eight meet a changed action: take a fold ×3, call, play with his chain, fold, deal the draw ×2. The test prints every seed and tick. In particular F1.38 at 35953 is interrupted before its first burst starts. Neither a longer queue projection nor a delayed retry fixes this.

For an action with an authoritative pre-existing end, consider a separate veto when that end falls inside the burst; a known end cannot predict a surprise replacement. Without a guaranteed quiet interval, keep speech precedence and the bounded interruption release. For a hard complete-burst requirement, keep unsupported triggers silent pending a genuinely shorter independently reviewed cut or an authored, already-guaranteed safe onset. Neither a veto nor a release creates more time. No proposal here moves a word or anticipates future inputs.

## Reproduction and timing

The standalone check needs Git objects for agent/stage-b16918, agent/face-join-b16942, agent/burst-comparison-b16936 and agent/natural-b16913 at the pinned revisions in check.mjs, plus the private B16918 directory. The alternative local layout is out/work/B16944/{opus,mp3}/<alias>.json. No private sidecars were committed. Run from repository root:

```sh
B16944_ROOT=out/work/B16918-stage node --import tsx tests/B16944/check.mjs
B16922_ROOT=out/work/B16881 node_modules/.bin/vitest run tests/B16922 tests/B16864/compat.test.ts
node_modules/.bin/tsc --ignoreConfig --noEmit --skipLibCheck --module ESNext --target ES2022 --moduleResolution Bundler --strict --resolveJsonModule --types node,vite/client src/scenes/sal/puppet/system.ts src/sound/wordless*.ts tests/B16922/*.ts
```

Dec 21 2026 MT: setup 12:16:10–12:17:01 (estimate 5 min, cap 10); implementation and tests 12:17:08–12:18:09 (7, cap 14): 13 pairs, exact edges, final impact, malformed controls, join and strict TypeScript passed. 37 regressions passed, offline suite did not collect because tools/mix.mjs was absent in sparse checkout. Final verification 12:18:14–12:18:43 (4, cap 8) restored only the missing imports, offline test passed separately, standalone checks and strict TypeScript clean. No gameplay replay, provider requests or public changes.
