# B16942 — private F1.42 reader and inventory join

MEASURED on merge `b48b87101520c36ad6872fc6dcced4f682aa0f2c`, tree
`61cb31fe8a37f13cc151981022dfe344551d5350`, plus the tests here.
Parents, in order: `e9599cb99c6ea29d5ae0a90006af25c3cda686cc`
and `b8d8e39dc0cb1c1319ceed4511a6502a77dad415`.

Before: the private packet at `8df1dbba001bd49d9885a36a5eb54cf30a163ebc`
against the unmodified reader on B16930 was refused. The in-memory false
raw stamp passed. See before.log; reader.log is the B16940 boundary run.

After: the inventory checks the raw WAV, reconstructs the gain-only WAV and
regenerates the timing. The reader binds the full raw alias, full PCM stamp,
actual WAV prefix and exact timing stamp without fetching the WAV. Recovered
identities for this single -0.4 dB transformation:

- Raw: `31efaec715e9c6b0e0cd822d6a582b50486fd0928ac1097b3390ad338a01f095`
- PCM: `8711da5f7c31ee4166d3c6ac8cd50ed6da4bc3000777023b8c1f8118ec77050a`
- Timing: `865cd9fab306c74acd23d4d44ebe9b71326268d1daf27d086da3ed4b2ad79a49`

The actual staged 39-frame row loaded via the in-memory pack and loose-file
reader. Normal drawing asked for no sound metadata. Explicit offline inspection
read each codec's matching sidecar. The unmapped and unchanged controls remained
strict. Payload, digest tail, raw repin, timing, speaker, alias and gain changes
were refused. Installing the canonical silent row together with the unapproved
pulse did not enable it. No gameplay approvals, public assets or grants changed.
UNKNOWN: hearing quality and device playback. Neither was exercised.

MEASURED: scoped TypeScript exit 0, including B16930 (resolving the earlier
TS5112 invocation error), and 76/76 tests across six files in 6.43 s. First
integration attempt: 50 passed, two inventory suites did not collect in the
sparse checkout. Restored the missing audio checks and timing dependencies
from the commit; no source or test changes for the rerun. See joined.log.

Run from the repository root with the verified reference copy configured:

```sh
node_modules/.bin/tsc -p tests/B16942/tsconfig.json
node_modules/.bin/vitest run --project unit tests/B16942 tests/B16938/inventory.test.ts tests/B16933 tests/B16940 tests/B16825 tests/B16830/unapproved.test.ts --reporter=verbose
```
