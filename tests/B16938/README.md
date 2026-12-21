# Gain-only identity, offline only

Use after 8df1dbba (the before-control). Keep the raw alias, raw timing
cut and actual levelled made.sound. The baked full PCM SHA is mandatory
only for the exact .42 pair. Neither reader nor baker selects a cue.
Pair this change with the store reader in e9599cb9; neither adds a grant.

The offline baker and inventory both call gesturePcm. It measures the raw
true peak, checks the permitted attenuation and reconstructs the actual
WAV byte-for-byte in a temporary directory. No resample, new voice, or
new pin. Inventory separately regenerates the timing, bursts and level30
from the cut in temporary storage and verifies both shipped copies.
Only the private face (+79 bytes) and its index size changed in the
rebake; neither encoded file, pulse review nor sound catalog changed.

Use the B16933 recipe for .42. For the six other first choices with at
least one complete observed first burst in B16913, run once in fresh work:

```sh
node tests/B16938/singles.mjs
B16938_SINGLES=1 node_modules/.bin/vitest run --project unit tests/B16938 tests/B16933 tests/B16829 tests/B16823
node --test tests/B16902/check.mjs
```

Each single has its own out/work/B16938-F1.NN/capsule.json and is staged
and verified separately. All six were unlevelled. These are diagnostic
only: mixed completion in the prior sample, not a recommendation to play
clipped reactions. No listening result for any of them.
