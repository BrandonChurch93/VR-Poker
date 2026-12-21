# Offline gesture overlay

This is an opt-in packaging check for future separately authorized and reviewed
ElevenLabs V4 cuts. It does not produce a take, grant approval, write files,
modify a manifest, or enable a gesture. No hook in the game or stock pipeline
calls it. Test with Node 20+ from the repository root:

    node --test tests/B16410/gesture-pack.test.mjs

## Inputs

Supply plain data from two independent sources. Never infer authorization from
the contents of an incoming package or build a review from its hashes at import.

- The trusted review list contains exactly one entry per requested ID. Fields:
  `approved: true`, `review` (nonempty reference to the independent decision),
  `model: "eleven_v4"`, `id`, `man`, `role`, and the six full lowercase SHA-256
  fields below. The actor must own that script row. F1.12 and F1.13 require
  `breath-only`, F1.28 requires `toothpick`, the other eligible rows require
  `wordless`. F1.17 and F1.44 are not eligible.
- Each package is `{ row, bytes }`. Use the unmodified stock `shipVoice` result
  (one `manifest.record.voice` entry) as `row`, not its lossy runtime projection.
  Use a Map of the following exact repo-relative names to Uint8Arrays. Do not
  follow paths supplied by a package on disk. No alternate inputs are needed.

| Review field | What the reviewer binds |
| --- | --- |
| record | UTF-8 of `JSON.stringify(row)` in stock key order, including measured facts |
| original | `audio/voice/cuts/<id>.wav`, the pre-level cut named by the short `timing.cut` |
| cut | `row.source`: that same WAV at zero gain, otherwise `audio/voice/cuts/levelled/<id>.wav` |
| opus | `public/audio/opus/voice/<id>.ogg` |
| mp3 | `public/audio/mp3/voice/<id>.mp3` |
| timing | Both sets’ `voice/<id>.json` bytes, independently verified against one digest as stock writes identical copies |

## Consume in memory

```js
import { compileGestures } from "./pipeline/sound/gesture-pack/compile.mjs";

export function previewOverlay(manifest, trustedReviews, incoming) {
  try {
    const delta = compileGestures(trustedReviews, incoming, {
      items: manifest.items, files: new Map()
    });
    return {
      previewItems: { ...manifest.items, ...delta.items },
      overlay: delta.files
    };
  } catch (cause) {
    throw new Error("Discard the entire gesture batch; no output staged", { cause });
  }
}
```

Use the current two-set manifest (Opus first, MP3 second). The compiler requires
a fresh empty output Map and no existing item under the submitted IDs. It returns
frozen item metadata and fresh byte copies on each `files` read. Paths are relative
to a hypothetical new output root, e.g. `public/audio/opus/voice/<id>.<cut>.ogg`.
There are exactly four entries per ID: both encodes and both timing copies.
No WAV ships. Playback facts come from the first set, as in `gameManifest`.
There is no disk writer, overwrite path, manifest commit or register update.

## Trust boundary

MEASURED by the adapter: exact byte identities, basic container identifiers,
record consistency and eligibility. STATED by the separately reviewed stock
record: decode success, level, duration, timing, voice provenance and the
relationship between pre-level WAV, shipped-level WAV and encodes. The narrow
accepted shape is a single standalone no-words take with stock JSON formatting,
mono 48 kHz read-back, both loudness values and no retiming. Other shapes fail
closed. This does not authenticate a reviewer, decode media, repeat measurements,
or detect a falsely labelled recording. How a take sounds and whether it is
appropriate remain UNKNOWN without listening. The register and a separate
publisher verifying fresh destinations and final bytes are outside this tool.
