# Seven remaining V4 rows — inspection only

Base fec3d08d4b55ddc8fb1b095ec72073ad2c838ea3. Six original takes and one retained alternate pass the existing identity, source, mapping and dual-format file checks. All seven are separate wordless rows; no alternate was counted as an eighth slot. No game approval, human listening decision, publication or activation. The packet and full machine report were transferred privately, not committed.

## Measured

The receipt, original source WAV hash, paid ledger record, retained cut and its exact boundaries, owner, script, role and historical evidence all agree. The seven cuts were already present. No source was generated, recut or encoded. Every staged media, timing, face and record file matches B16918 (42/42). The comparison rebuilt the complete face and record in memory using the original PCM, including F1.07's voiced attack, and checked both sidecars against the measured raw energy and bursts.

| ID | Owner | Ledger | File seconds | Frames | First smooth / stepped tick | Decoded burst seconds, Opus / MP3 | Remaining limit |
|---|---|---:|---:|---:|---:|---|---|
| F1.07 | Sal | 849 | 0.78 | 48 | 8 / 8 | .06–.56 both | Raised bet: loud bah, not bye. Prior starts cut short. |
| F1.09 | Sal | 850 | 1.07 | 65 | 12 / 12 | .13–.92 both | Another player loses: ohh, not laughter. Avoid a second onset on push. |
| F1.36 | Donnie | 844 | 1.38 | 84 | 30 / 28 | .12–1.06 both | Best next natural check: big pot pushed. B16967 reports one whole first burst in two retained starts, not EOF. |
| F1.37 | Donnie | 845 | 1.24 | 75 | 21 / 20 | .08–.97 both | Bad-beat witness: wince before whistle priority. No prior sampled start in B16967. |
| F1.38 | Donnie | 846 | 1.00 | 61 | 21 / 20 | .10–.74 both | Dynamic pucker and both lip presses passed. Whether it sounds like a low whistle rather than “Whew” is unresolved. No second attempt. |
| F1.41 | Donnie | 856 | 0.93 | 57 | 14 / 12 | .04–.65 / .04–.66 | Remake only. Showdown loser, not winner. B16918's +12 A6.54 case was a constructed interruption, not a natural onset. |
| F1.46 | Donnie | 855 | 1.42 | 86 | 24 / 24 | .15–1.07 / .15–1.08 | Late-lull concealed yawn, not a sigh. A 1.2 s witness does not prove file completion. |

F1.41's first take (ledger 847) failed stop-start. Its .50 s gap provided only .290 s clean versus .300 required. Neither split qualifies. The earlier exposure does not cover the remake. No third attempt. B16897's failed export for .38/.46 remains failed and was not repeated.

Fourteen decodes were checked at 48 kHz against the exact source lengths. Additional local concordance checks require cosine similarity ≥.98 for 30 Hz linear RMS envelopes, ≥90% coverage of the raw burst and principal mouth peak inside a decoded burst within one frame. Minimum cosine .999874; minimum coverage .989247 (.46 Opus). Worst post-gain true peak −1.472 dBTP. These checks do not establish semantic identity, natural event availability, room mix or perceptual sync.

## Reproduction

Use a verified detached reference copy, Node 20, project dependencies, ffmpeg, and the locally available Git objects at B16965 45aeafdd33112fb2f8f367eb368f12c2535537df and B16918 8527da032ad912b87b9dccc2558c32fa98f994ec. No Git lazy fetch. Start from absent B16986 input/output paths under out/work with more than 5 GiB free plus 256 MiB reserve. The original private input from audio_join_verifier contains the B16918 capsule, original aggregate index/manifest, and only these seven rows' assets. Do not substitute the output archive for that input.

    export VRPOKER_REFERENCE_COPY="$PWD/out/work/keycheck"
    test "$(sha256sum "$INPUT" | cut -d' ' -f1)" = 6eee829f7acf493c39c0442e8187653790bda33b19a1b6f131ad2ad784ebfa0f || exit 1
    mkdir -m 700 out/work/B16986-input || exit 1
    tar --no-same-owner --no-same-permissions -xzf "$INPUT" -C out/work/B16986-input
    node tests/B16986/verify.mjs
    node tests/B16986/transfer.mjs

Three starts used: setup, verification, transfer. The private 43-file transfer round-tripped exactly. The transfer script also checked that one-byte mutations differed from all 42 original asset pins. The delta contains the report and seven independent row records, not an installable catalog. No raw source takes, original aggregate manifests, or B16981 media are in that transfer. The recipient can check it without rebuilding:

    node tests/B16986/transfer.mjs "$TRANSFER" 6f23f4e8fffbc5d5761916d3a577391dc6a5037a5933b267ba44bcae783ab892

Report SHA-256: 499634502cfa1e4dc4243a808e71eef1af18711016b17e722eef720d441d78a3. Delta SHA-256: 688b6193a214ded69322f98bc6c816ab5fd201c92d84f29f2d533f12610c47b3.
