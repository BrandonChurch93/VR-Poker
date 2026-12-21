# Paired wordless review, B16845

These are offline candidates only. Listening, character fit and human approval remain unknown. There is no register change or scheduling decision. The archive is an overlay for inspection in a separate directory, not a package to unpack on top of a checkout.

## Inputs

The unsorted selection in `pair.json` pins both untouched files, not the enriched timing JSON. Use the named cuts under `audio/voice/cuts` from these commits, or put the four matching files in one new directory under `out/work` and supply it with `--cuts`.

- F1.36: 256eff78bdbf3d1d77c8bf12f41b2d4e7bb10629, Donnie, 1.38 seconds, sound 0.03–1.26 seconds, 84 frames.
- F1.43: e40ebd1a9ffbebf9a6ccb2cc55e7d8915880a6a5, Donnie, 0.63 seconds, sound 0.03–0.51 seconds, 39 frames.

For another selection, create a JSON array under `out/work` with one object per distinct ID: `{"id":"F1.36","wav":"<full SHA-256>","json":"<full SHA-256>"}`. Use only the selected wordless cuts and matching sidecars. The command uses the current base manifest and index, rejects already-listed IDs, and requires a new direct child of `out/work` plus fresh sibling names with each ID appended. Discard incomplete results from consideration if the command fails.

## Stage and verify from the repository root

```sh
node pipeline/sound/gesture-batch.mjs --list tests/B16845/pair.json --cuts out/work/B16845-input --out out/work/new-pair
node pipeline/sound/gesture-batch.mjs --verify --list tests/B16845/pair.json --cuts out/work/B16845-input --out out/work/new-pair
```

Only the named output directory is the combined result. Its per-ID siblings are intermediate scratch trees. The combined directory contains the candidate manifest and face index, both encodings with identical timing sidecars, immutable face aliases, pulse records and `capsule.json`. Any necessary levelled source is included separately. Original silent faces, existing voice rows, other items, exclusions and review order are checked against the base. Review uses explicit candidate metadata and checks the real register does not enable these rows.

The paired proof expanded 635 voices to 637. Reverse-list staging produced the same files byte for byte. The FFmpeg-decoded sample peaks after the shared gain were −5.76579/−6.09541 dBFS for F1.36 and −2.95212/−4.52874 dBFS for F1.43 (Opus/MP3). These checks are not a hearing, true-peak certification or playback test.

## Inspect the frozen proof

```sh
sha256sum tests/B16845/pair.tar.gz
mkdir out/work/pair-proof
tar -xzf tests/B16845/pair.tar.gz -C out/work/pair-proof
node pipeline/sound/gesture-batch.mjs --verify --list tests/B16845/pair.json --cuts out/work/B16845-input --out out/work/pair-proof
```

Archive SHA-256: `27130f7b558cb19ad54f0ca8d6b5535b580ce01aabc64898e6d7d41e54c0bab8`. Capsule SHA-256: `376017d1ef0b503f1e01791d3664e0289b18c955f8261a18ac4a0525db11dffc`. Verification expects the same base and decoder measurements. A drifted base requires a new review, not overwriting the base with the old manifest.
