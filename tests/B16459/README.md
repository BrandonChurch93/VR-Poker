# B16459 — Single wordless take, offline evidence only

Base b05ea3a0a651027557329e3254484068d68bddc0. This is a developer function, not a build step, package compiler, stager, grant, or proof of listening. No optional take has been approved or supplied. All gaps remain open.

## Use

From a local TypeScript harness with Node 20+, ffprobe and ffmpeg on PATH:

```ts
import { inspectWordless } from "../../tools/sound/wordless-intake";
const evidence = inspectWordless(independentPins, { row, bytes }, proposedManifest);
```

- Supply the digest and identity fields of one B16410 review from a trusted channel, never computed from the submission itself: id, man, role, model, original, cut, opus, mp3, timing and record. The last six are full lowercase SHA-256. The record is JSON.stringify(row) in stock order. No approved flag is read or returned.
- Supply the unchanged stock shipVoice row and B16410 Map of exact relative names to Uint8Arrays: audio/voice/cuts/ID.wav, the separate cuts/levelled/ID.wav only for attenuation, public/audio/opus/voice/ID.ogg and public/audio/mp3/voice/ID.mp3, and both neighboring ID.json files. These are pre-staging inputs. The read-only function does not follow any paths in these data.
- Pass a separate in-memory proposal with the one projected item under its own ID, stem voice/ID.FULL_SHIPPED_CUT_SHA256. The landed matches function checks that stem, ownership, script, role, timing and eligibility, including exclusion of F1.17 and F1.44. F1.12/.13 are breath-only, .28 toothpick. This does not change the empty register or verify a staging tree.
- A throw means withhold and investigate, not necessarily tampering. A return is measurement evidence only. Do not pass evidence off as a review. Provenance and absence of intelligible speech still need independent authorization and a human content check. A service label is not proof of a model or voice. Hash checks reject swaps against trusted pins; neither pulse data nor correlation detects a coherent false label signed off by an untrustworthy reviewer.

## Measurements and limits

The pre-level WAV drives stock soundOfSamples, pulsesFields and faceFields. Both timing copies must match the same pinned bytes. Both encodes are independently probed and decoded in memory against the actual shipped-level WAV, not against one another. Native mono 48 kHz PCM16, Ogg Opus and MP3 only; no downmix, resampling, re-encoding or level change. The supported stock attenuation is checked numerically within two PCM16 units. Other processing and sample rates are unsupported, not classified as fraud.

The offline comparison allows up to 30 ms of length difference and searches ±30 ms for a constant delay using a subsampled dot product. The final normalized dot product uses full signal energy, including unpaired samples. Lag is in samples (positive means delayed encode); pad is the decoded length minus cut length, not a claim about where extra samples occur. Correlation below 0.95, absolute energy change above 1 dB, peak below −45 dBFS, or a silent decode require separate review. These conservative diagnostics can reject valid short, periodic or quiet material and can miss small local edits; they are not production thresholds. Loudness/peak metadata is range checked, not a new LUFS or true-peak measurement. Limits: 4 MB input per decoded file, 4 MB decoded output, 8 seconds per subprocess. Use trusted local decoders.

## Receipt

Run 1 setup/history (5 min estimate, 10 hard): detached copy manifest blob 2711c8ef8df9cac46f3d4573daa3ab9b33e768d0 and 15 checks; no install. Run 2 (5/10) 11/11 and stock typecheck exit 0. Run 3 (5/10) 15/15 and stock typecheck exit 0. The four logs preserve timestamps and free bytes, with checkout path masked. No fourth start. Commands:

    NO_COLOR=1 node_modules/.bin/vitest run tests/B16459/intake.test.ts --maxWorkers=1
    npm run typecheck

F1.01 is a historical decoder control only. Its WAV and both encode hashes are explicitly denied in the optional intake, even under another ID. Its 1.22 s cut yielded 0.03–1.10 s bounds, three pulses, one burst and 37 levels. Opus returned 58,560 samples; MP3 returned 58,799 (+239) through the pipe. Both showed zero lag. No optional success is claimed: the memory-only malformed envelopes use inert tokens, and even the internally consistent one must fail decoding. No calls, mixing, generation or listening. ElevenLabs 0/0 credits.
