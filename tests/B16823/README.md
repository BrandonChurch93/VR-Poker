# B16823 — single-cut offline staging

Start from the repo root with a reviewed, wordless V4 cut. This tool does not buy, give approval, edit the live page, or publish. It requires the local repo dependencies, ffmpeg and ffprobe.

```sh
node pipeline/sound/gesture-ship.mjs --id F1.43 --cut audio/voice/cuts/F1.43.wav --sha256 <full-lowercase-WAV-digest> --out out/work/gesture-first
```

Replace the digest placeholder and choose an absent output folder. A 48 kHz WAV and adjacent JSON must be in audio/voice/cuts or out/work. The JSON must identify the actual id, kind sound, speaker, exact configured voice_id, model eleven_v4, piece rest9 or id, text_sent, seconds, words null, characters empty or spaces. Existing timing must not be failed or bound to a different cut. Input identity checks cannot establish provenance or the quality of the performance: these remain the lead's responsibility.

Treat a stage without receipt.json as incomplete. The receipt binds the input and output bytes and contains a proposal only. Review all paths against the current base before taking any delta. Never replace another change to the audio manifest or face index with an outdated snapshot. For a further row, first integrate the prior delta into the staging checkout.

- The stage contains timed cut copies, optional levelled source, a public/audio/manifest.json with one canonical entry, and Opus and MP3 with matching JSON timing and pulse fields. Their stem is voice/ID.SHA256. Media digests in the receipt are separate from the original WAV digest in the name. Both codecs must pass readback and peak checks. Below 400 ms each uses the whole-file K-weighted B46 meter, not an assumed level.
- public/faces/index.json adds the non-silent ID.SHA256 performance. Its JSON sits beside the original act in a merged tree; no canonical silent file is staged or replaced. pulse-record.json holds bake details. A pulse is not a checked spoken word. To resolve sidecars in the face reader, use the canonical manifest item only for the matching alias; do not duplicate audio entries. The test supplies that view locally. Actual runtime selection, production approval and cue attachment are separate.

## Verification

On base 955273a9832406cf65a41f410c07c4dd4d153f99, J1 setup (120/240 s estimate/cap) verified the base and detached reference copy. J2 and J3 (each 90/180 s) ran `node_modules/.bin/vitest run tests/B16823 --reporter=verbose` and `node_modules/.bin/tsc --noEmit` on clean commits. See logs for tested tree IDs, hashes and results. Terminal colors and checkout prefix normalized.

Mocks only: a disposable decode of existing F1.45 provides bytes for a simulated gesture. Neither the mock nor its receipt is eligible for release. J3 covered 1.11 s and 0.36 s versions, two compact bundles, byte-checked codec and timing ranges, pack-only face loading, unchanged act identity and five refusal cases. The short sample contained 17,280 decoded frames in each codec. Independently decoded meter outputs were −19.09436 LUFS Opus and −19.32264 LUFS MP3. No headset or listening claim.
