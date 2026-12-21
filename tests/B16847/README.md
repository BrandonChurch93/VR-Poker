# Private PCM audition

Run from the repository root. The example selection pins WAV files from the cuts directory of 639e2a3d6de162dd43d09c9f3940044a79445905. Place those three WAVs in `out/work/B16847-input`, or omit `--cuts` to use an existing matching `audio/voice/cuts` directory.

```sh
node pipeline/sound/gesture-audition.mjs --list tests/B16847/selection.json --cuts out/work/B16847-input --out out/work/private-review
node pipeline/sound/gesture-audition.mjs --verify --list tests/B16847/selection.json --cuts out/work/B16847-input --out out/work/private-review
node tests/B16847/check.mjs out/work/B16847-input out/work/private-review
```

For a different list, use an ordered JSON array of unique `id` and full WAV SHA-256 `wav` pairs in a file under `out/work`. The first command requires a fresh destination and emits only `audition.wav` and `times.tsv`. The second reads those files and verifies each source and slice digest, the sheet and zero padding. The third is an independent FFmpeg stream-copy check specific to the three-row example.

The WAV contains 48 kHz mono PCM16 samples with 24,000 zero samples on each end and 36,000 between cuts. Sheet ends are exclusive; exact sample bounds and PCM hashes are printed to stdout. Keep review outputs private, outside the game and version control. No audio judgment is implied.
