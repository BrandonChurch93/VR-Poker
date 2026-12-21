# F1.42 — private review only, hearing unknown

Base 6014e28c. No switch, shipping asset or grant. Reproduce with
`node_modules/.bin/vitest run --project unit tests/B16933`. For a fresh
stage use `node pipeline/sound/gesture-batch.mjs --list tests/B16933/selection.json --out out/work/B16933-stage`
then repeat with `--verify`. compact.mjs expects that exact capsule and an
absent private directory; it never overwrites. Only seven asset/review
files and one row delta are retained, not a replacement catalog.

On B16919 both the real B16829 inventory and the real store reader (pack
supplied in memory) reject the candidate. The reviewed raw SHA owns the
alias. A -0.4 dB level-only WAV owns the bake. The timing file also differs:
the shipper appends timing and pulse measurements to the raw JSON. Neither
identity can replace the other. The before-control at 8df1dbba isolated
the store predicate with an in-memory false stamp. B16938 now records a
full PCM digest in addition to its prefix and tests the unmarked rejection.
Positive runtime acceptance requires the independent B16940 reader.

The dry hit uses the actual metadata and a test-only selection; it is not
device playback. B16913 (3d7f12db) reported die and lighter starts at hits
296 and 579, both past first burst but neither to EOF. That small sample
does not establish lip sync on device or hearing quality. The take record
audio/records/talk.F1.42.md flags both recognizers' “Ah!” under B39,
not a listening decision. kit/addenda/009 §§5–6 and kit/07-QUALITY-BAR.md
leave hearing with Brandon; gesture-ship.mjs emits listenFirst, not a
grant. The separate empty register remains decisive.
