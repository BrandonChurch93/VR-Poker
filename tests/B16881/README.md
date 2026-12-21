# B16881 — A private voice plan for the offline mixer

[mixTake](../../tools/mix.mjs) now handles a reviewed gesture separately from the ordinary event log. The real registry is still empty. The only selection in this change is a test-local mock around the existing selector, not a mixer option or a runtime flag. No recording, acceptance, public asset, game state or capture format changed.

## Playback contract

[gesture-plan.mjs](../../tools/lib/gesture-plan.mjs) uses the game's approved owner, role and cut through allowedGestures and liveGestures. It requires the named WAV with its full approved SHA-256 even for shipped mixes. The selected codec also needs the exact immutable stem, shipping record path, size and recorded hash (the current manifest supplies a 16-hex prefix). The canonical silent act and its indexed pulse pair must agree with the owner and digest metadata. A missing pair, unreadable file or incomplete history gets no private voice; no substitute from --sounds. The trusted publisher is still responsible for the correspondence of the encoded file and face curves to the reviewed cut. This is not a full digest of the encoded file in the approval register.

Only a version-1 world take with complete history can contribute a private plan. A fresh sequential projection advances its own event prefix at each recorded state; initial beds may exist at zero. It borrows the live reader's onset, interruption and seat checks, reconstructs the built mouth, and attaches the reader's claimed snapshot. The game's silent act cache is scoped synchronously and restored, including on failure. Private identifiers and exact reserved keys cannot supply playback authority through a public or phase-zero row. Contaminated logs do not enable the private plan. Ordinary lines retain their existing playback keys and priority.

The plan is joined after ordinary key resolution in [the mixer](../../tools/lib/mixer.mjs). A speech interruption retires the private key on the original speech tick. Only its source feed ramps, linearly over the smaller of 240 samples and the number remaining at 48 kHz. A seat exit ends the feed immediately. Shared room history remains, and a non-private stop still follows the ordinary rule. Global normalization may change the final program level when another voice is present; speech timing and level are compared before room and program gain.

## What was measured

Base e6cb947e12f433f8ac4a7fc731220dd988caffd4. Before editing, I pinned SHA-256 over the consecutive left and right Float32 arrays on this host. The isolated fixture contained only the named private cut, Sal's B1.11 and an unrelated real Sal F1.03 for the ordinary stop control. The stock manifest timed the game. Other recordings were intentionally unavailable to the isolated mixer, not removed from the recorded log.

The independent game take used night.later, seed 3, autoplay off, 1,380 ticks. A one-stack ante at 290 and two-stack push at 1312 yielded a raise over Donnie. F1.43 appeared in state 1313 and Sal's genuine B1.11 started at tick 1324, published at 1325. No witness, speech, card, pose or sound row was inserted to cause that exchange.

| Check | Shipped Opus | Cut WAV |
|---|---:|---:|
| Empty registry, normalized dry and room stereo vs pre-edit hashes | Both identical | Both identical |
| Ordinary F1.03, stop at 44, vs pre-edit hash with private selection enabled | Identical | Identical |
| F1.43 feed duration including release | 0.205 s | 0.205 s |
| Max absolute error of combined voice feed minus ordinary speech minus expected recorded gesture envelope | 2.329152e-8 | 2.708615e-8 |
| Max absolute difference from speech alone at and after release deadline | 0 | 0 |

[private-mix.test.ts](private-mix.test.ts) contains the six baseline hashes. It also checks that B1.11's playback record is unchanged, the original log is intact, and a cut starting mid-act matches both full-mix channels inside the ordinary edge fades. The test observes the actual mono voice send and delegates to the real room fold. Separate diagnostic controls use a copied UI boundary to hard-stop at 100 ms (zero dry feed until the reply, nonzero room history), and windows of the real Opus recording to test EOF with 32, 64 and 240 frames left. Those boundary controls are not claims of natural gameplay occurrences. Wrong owner, duplicate selection, first-seen act, malformed history, missing pulse, altered WAV, altered encoded bytes and forged log rows were rejected.

The first focused run exposed an incorrect assumption that tick-zero beds would first appear at state one. The initial state really contains four beds, stamped zero. The implementation now accepts initial rows through that state; the later one-step rule remains strict. The seat control also retains the real opening UI transition instead of replaying the initial page as a seated state. No pre-existing test changed.

## Repeat privately

Use a clean checkout, Node with tsx/Vitest, FFmpeg and the verified B16837 archive from a75965be0bdac2010a1c2194817b9430bbaf3ed5 (SHA-256 70247f9fea5a3a9c44cd3e6bac63b51cce2fc661ca61d2b2414863a23e141eaa). Extract into a fresh out/work/B16881, with receipt.json directly inside. Never extract into the application's public directory. Then add the listed base files to that isolated directory only:

```sh
git checkout-index --ignore-skip-worktree-bits --prefix=out/work/B16881/ public/audio/opus/voice/B1.11.ogg audio/voice/cuts/B1.11.wav public/audio/opus/voice/F1.03.ogg audio/voice/cuts/F1.03.wav sound/sounds.json public/faces/F1.43.json
npm run typecheck
B16881_ROOT=out/work/B16881 NO_COLOR=1 node_modules/.bin/vitest run --project unit tests/B16881 tests/tools.mix.test.ts tests/tools.mixsilent.test.ts tests/tools.room.test.ts tests/tools.places.test.ts tests/tools.duck.test.ts tests/tools.duckfurther.test.ts -t '^(?!.*(?:the night of B8628|stands under 1.5 dB))' --maxWorkers=2
```

Sparse typecheck passed. Seven files passed, 54 cases passed including all eight new cases, two excluded: B8628 night and bulk bed/loop levels. Without the fixture variable the private group is skipped; the flat-log test still runs. The fixture pins receipt and outputs; byte hashes may depend on the local decoder and numerical platform.

## Limits

Offline availability means assets verified before mixing, one observation per recorded tick. The take does not encode a user's decode misses, focus/visibility changes, missed draws or wall-clock timing. Exact reproduction of those decisions needs separate trusted session evidence. No offer is manufactured from an act already in progress at the take's first snapshot. A subclip of a complete take instead uses the normal whole-take mix before cutting. No missing gesture tail is inferred beyond the recorded act and release state. No claim of browser playback, hardware listening, final AAC output, full-night coverage or approval.
