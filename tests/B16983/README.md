# B16983 — restored private trigger replay

The private replay now restores each requested man's non-enumerable head from the recorded state, not from another seat, a stand-in position, or stored coordinates. The production offline walker already uses the built sums. No public code needed a change. In the private adapter and private plan only, ask Sal's sum for stepped:false as src/scenes/sal/index.ts does. The other men retain their own defaults.

The original B16977 missing-head evidence remains in tests/B16977/missing-head.ndjson. The first restoration matched scheduling but missed Sal's live onset position by about 0.062 mm on 877:14481, both codecs. See stepped-mismatch.json. The final comparison retained the 1e-8 m per-axis tolerance and reproduced all twelve original take/receipt pins, including that onset. No new player timing, approval, speech order, clock, game state or manifest change.

With the B16977 verified private stage (including source cuts and canonical faces), run:

    B16977_ROOT=out/work/B16977-stage node_modules/.bin/vitest run tests/B16983/restore.test.mjs

The test runs three bounded real live prefixes with ordinary list timing. It serializes short published-state windows, including their real log prefixes, and records actual successful attachments. It compares verified offline plans and private replay through createPlayer on a fake clock using the decoded Opus and MP3 reaction and replacement files. Unrelated files supply durations only. The visual alias selection, offline proposal selection and resident buffer adapter are confined to the test. This is scheduling, file and source-sample evidence, not a device render or listening assessment.

## Private developer cases

Twenty single starts and four vetoes across 24 codec cases. Every draw was synced twice. The four negative paths per codec case (stock, cold, missing head, other speaker's head alone) had zero gesture starts and no added duck. Speech schedules including offsets were unchanged. The dry effects bus and its room send agreed. No duplicate down-ramp at a handoff; 96:14483 inherited a duck already active before onset. Each digest has one paired pulse file with its separate canonical silent face. Mouth openings below are deltas in ticks, smooth / stepped.

| ID | Seed:draw | Active frames | First burst | Mouth | Outcome |
|---|---|---:|---|---|---|
| F1.11 | 5:8492 | 41,280 | 0.04–0.58 s | 3 / 4 | Longest complete file, 0.86 s |
| F1.10 | 877:14481 | 36,960 | 0.04–0.53 s | 3 / 4 | EOF; Sal A11.07 at +120 |
| F1.43 | 96:14483 | 30,240 | 0.03–0.43 s | 5 / 4 | EOF; Sal A6.45 at +38 |
| F1.14 | 877:4528 | 57,600 | 0.06–0.95 s | 11 / 12 | Longest wordless burst, 0.89 s; sip at +72, not EOF |
| F1.12 | 5:9124 | 57,600 | 0.10–1.02 s | 16 / 16 | Breath only, 0.92 s; idle at +72, not EOF |

developer-cases.json selects these exact witnesses only. Prefer the first three for EOF checks. None is an unconditional guarantee for an entire ID. No runtime selection reads this file. The descriptive first-burst duration excludes pre-roll.

## Exclusions

At 877:8924 Sal took a fold after eight ticks, before either observed jaw opening. No speech fade was scheduled. The table selector correctly vetoed 5:5765 (Sal A9.07 at +12) and 5:10149 (Donnie yields to Sal A6.48 at +12). These are negatives, not clean starts. The following four unexpected replacements had empty reservation queues on onset. Preserve the 240-frame release and do not delay the words. All four are excluded even where the first burst had already completed.

| Gesture, seed:draw | Replacement | Offset | First sample ≥ −45 dBFS Opus / MP3 | Release peak dBFS Opus / MP3 |
|---|---|---:|---:|---:|
| F1.12, 96:332 | Donnie E1.03 | +29 | 1905 / 1905 | −14.67 / −14.35 |
| F1.11, 96:6468 | Sal B1.09 | +32 | 1910 / 1911 | −33.29 / −32.07 |
| F1.12, 96:7788 | Sal B6.01 | +40 | 1770 / 1792 | −24.45 / −25.54 |
| F1.12, 5:7700 | Sal A2.07 | +67 | 1328 / 1782 | −44.72 / −44.22 |

All replacement files were nonzero at decoded frame 0. Thus the scheduled feeds overlap for 5 ms; this is not literal digital silence. At 48 kHz the earliest threshold crossings were 27.67 ms Opus and 37.13 ms MP3. The old feed had stopped at least 1,088 / 1,542 frames earlier. No simultaneous samples above this diagnostic threshold were observed. Peaks apply the old source's linear release to its decoded samples, before mix gain, spatialization and room tail. A threshold is not a claim of audibility.
