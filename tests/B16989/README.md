# B16989 — seven private first-burst identities

The only complete start was Donnie F1.36 at night.later 1:73085: 66,240 samples (1.38 s), including the 0.12–1.06 s burst, one down-ramp and one return. Both codecs agreed. This is a developer witness, not clearance for the identity; a second real .36 was interrupted. No defaults, approvals, shipped media, player or gameplay changes.

## Evidence boundary

The B16986 transfer SHA-256 was 6eee829f7acf493c39c0442e8187653790bda33b19a1b6f131ad2ad784ebfa0f. The B16918 capsule digest was 9e3016863bb66d88d0bd8acbf35f2747ea0ebb99d18f0971090ce6be54e6af83. Only .07 .09 .36 .37 .38 .41 .46 were selected. The .41 remake digest is 6fb845fbb90b5514b9015db7360780641742ef8565f13763ac561dc93ab0f31c. Verified 42 individual outputs, manifest, index and 14 pinned cut files. No old .41. No media in this commit.

The test used the real list, live engine, table reservations, live Opus sink and positive-attachment recorder. After encoding each short WorldTake it compared the restored sink and shipped offline plan for both codecs. An in-memory WebAudio clock scheduled actual decoded gesture and ordinary voice buffers; unrelated sounds used timing only. This is not a mix render, headset check or listening assessment. Each draw was synced twice. Stock, cold, missing-head and other-head-only controls had no added gesture or duck. Speech schedules were unchanged. No duplicate down-ramp, duplicate source or late catch-up was reported. Receipt pins, positions, line offsets, bus changes and actual plans are in results.ndjson.

## Planned intervals and observations

Each named onset includes draws −5 through +96. Night.first 96 and night.later 1 used autoplay. The late comparison used a second live prefix through the same first player wait after 73180. At draw 73444 the pre-action hashes matched. One run continued unaltered and the other used only the engine-facing equivalent of setAutoplay(false), with no headset or desktop input queues. Both stopped at 76144. The running countdown minimum in controls.ndjson is for the search outside the captured interval; the actual qualifying countdown is in the receipt.

| Seed:draw | Cue | Audio result | First mouth change smooth / stepped |
|---|---|---|---|
| 96:10227 | Sal .09 | Reserved, A7.08 +45 | 12 / 12 |
| 96:10966 | Donnie .36 | Unreserved, Vince B3.07 +45, interrupt | 30 / 28 |
| 1:3987 | Donnie .41 | Reserved, Sal F1.03 +1 | none |
| 1:13454 | Donnie .37 and Sal .09 | Both reserved, A9.22 still playing, A7.10 +45 | .37 21 / 20 |
| 1:22814 | Sal .07 | Reserved, A6.54 +12 | 8 / 8 |
| 1:26350 | Donnie .37 opportunity | No cue: playing with chain | none |
| 1:35953 | Donnie .38 | Unreserved, Sal laugh F1.02 +3, interrupt before burst | no pucker before cut |
| 1:61627 | Donnie .41 and Sal .09 | .41 unreserved but sink busy; .09 reserved, A7.09 +45 | .41 14 / 12 |
| 1:67250 | Donnie .41 | Reserved, A7.08 +45 | 14 / 12 |
| 1:73085 | Donnie .36 | Complete; duck 73085–73168 | 30 / 28 |
| 1:75610 | Donnie .46 opportunity | Waiting at late ante, countdown 72, fixing hair: no cue. D5.08 +72 | none |

The mouth column describes the test-only paired alias, not stock playback. Several silent vetoes still moved the paired mouth. Keep those out of a visual approval; a reservation-only guard would miss the .41 busy case. Autoplay alone bottomed at countdown 619 during the control interval. No positive .46, .41 or .38 pucker proof here.

## Interruption evidence

Both starts inherited a prior duck. Both replacements began at offset zero on their original draw, retaining a 240-frame release only on the old source. The new buffers have nonzero data from sample 0. The two files therefore overlap numerically, not above the −45 dBFS sample threshold simultaneously. The tail peaks below use a linear old-source fade, not device SPL or a perceptual audibility judgment.

| Gesture → replacement | Frames before release | Tail peak Opus / MP3 dBFS | First replacement sample ≥ −45 dBFS Opus / MP3 | Margin after release |
|---|---:|---:|---:|---:|
| .36 → Vince B3.07 speech | 36,000 | −22.79 / −24.10 | 1830 / 1814 | 1590 / 1574 frames |
| .38 → Sal F1.02 laugh | 2,400 | −47.15 / −49.43 | 579 / 579 | 339 / 339 frames |

The .38 alias has mouthPucker, no jawOpen. Playback ended at 55 ms before the sidecar's 100 ms burst onset. The script calls for a low whistle, but the purchased prompt is “[impressed] Whew.” Treat this as a likely mismatch, not a verified whistle. None of 58 loud 50 ms windows had a dominant peak at or above 600 Hz with ≥70% of energy within ±40 Hz. This heuristic cannot rule out a lower whistle. The .46 “[sleepy] Ahh.” also needs a human check for a concealed yawn; a strongly voiced vowel cannot establish that acting choice. The .41 “[defeated] Ugh.” fits a groan on paper, not proof it sounds right. See waveforms.ndjson for all seven.

## Job ledger and reproducibility

December 21, 2026, America/Boise. Three starts including setup. No additional game run.

1. 12:42:04–12:42:53 setup, estimate 5 min, cap 10 min. Private stage and hashes.
2. 12:43:26–12:46:04, estimate 6 min, cap 12 min. Waveforms and 11 live windows. The test at 398cc995 completed all windows but failed the original expectation that an unreserved cue must start. Only 61627 was affected. See initial-check.json for the six dependent assertion failures. Vince A9.22 had 41,760 − 37,600 − 5×800 = 160 frames left. The player correctly refused the cue and never retried it. The same occupancy occurred at 13454, already reserved.
3. 12:46:23–12:46:23, estimate 30 s, cap 60 s. Syntax and corrected saved-evidence checks passed. The revised expectation uses the prior file span, offset and source start, not the duck state. Across 22 codec cases: six starts (two whole, four interrupted), 16 silent. The revised full gameplay test was not rerun.

Run the media-free saved-results check from the repo root with node tests/B16989/check.mjs. To reproduce the original inputs in a future authorized fresh run, use a private B16986 stage under out/work with matching canonical public/faces files and audio/voice/cuts WAV and JSON pairs copied in, and the checkout's ordinary public voice files available. Set B16989_ROOT to that stage, then use python tests/B16989/acoustics.py (NumPy) and node_modules/.bin/vitest run tests/B16989/seven.test.mjs. The latter now includes the occupied-source correction.
