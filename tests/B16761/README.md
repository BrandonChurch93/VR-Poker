# Shipped flow audio preflight

From the checkout root with Node, Git and FFmpeg on PATH:

```sh
node tools/check-flow-audio.mjs
```

The CLI is read-only. It lists files in the local HEAD tree with Git lazy fetching, transports and optional locks disabled. It neither checks files out nor builds packs. It requires all five regular files below, even if another set or a source WAV exists. For missing files, include the named tracked paths in the sparse checkout before proceeding. For stale bytes, inspect local changes first. Do not replace them with files from a different revision.

For each file, the Git blob hash of working bytes must match the tree entry, not merely the index. For each encoding, the manifest set, loop piece and record must agree with the flow contract, including path, byte count and SHA-256 prefix. FFmpeg decodes the complete first audio stream to memory with errors fatal. Decoded byte length must match the declared 48 kHz stereo duration; both channels must have finite nonzero peaks. This is an input check, not gameplay, timing, a listening test or proof that a downstream mixer uses both codecs.

## Reproduce the tests

```sh
node --test tests/B16761/preflight.test.mjs
```

The first test runs the CLI with actual tracked inputs. Negative cases use fresh system-temp views of the same Git HEAD: an omitted pour Opus file, the pour MP3 under the extinguisher name, and an empty view. They never modify the real files. Scratch views are retained. Mapping changes occur only in memory. Other cases reject a non-audio file and an incorrect frame requirement.

Base c8fb65b5cbd8d41a52350034afdc02fa7865448e, tree 983b64dcc22d7e2b5a65860b61fa6acdfd94b4bc. Tested commit e16faf9aaf27319cbd7f5255704a002daa60cfc0, tree 8e3b9a461ee5c38f63ba18551b8c9195909c551e. No package install, product changes, asset edits, builds, or B16705/B16270 runs. Setup: 1.506 seconds (90 estimated, 180 hard bound; 512 MiB projected growth; 16,189,075,456 bytes free). Focused tests: 2.209 seconds (45 estimated, 90 hard bound; 128 MiB projected growth; 16,189,177,856 bytes free).

Result: **5/5 passed**. The FAIL lines in [check.log](check.log) are the expected exit-1 diagnostics from negative cases. Log SHA-256: d5158e9a0bc867675d6df3d3d362a15954b097068bc6d43223f9ca748ebf11b9. Full content hashes, Git OIDs and channel peaks are in the log. The values below describe this run and are not pinned in the tool.

| Tracked path | Bytes | Frames | SHA-256 prefix |
|---|---:|---:|---|
| public/audio/manifest.json | 3722437 | — | 82f6f9575137270e |
| public/audio/opus/sfx/pour.stream.ogg | 193975 | 396000 | 325436a34d745492 |
| public/audio/mp3/sfx/pour.stream.mp3 | 199316 | 396000 | bb96b6357aaf9907 |
| public/audio/opus/sfx/ext.blast.ogg | 132682 | 432000 | 21a7d065645128fa |
| public/audio/mp3/sfx/ext.blast.mp3 | 217172 | 432000 | 5e417ab3dc5cdc08 |
