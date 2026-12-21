# Offline gesture compiler receipt

Base: `5c327cdfdd59428c6cf23eae729c89abb648b800`. Green code:
`848d54eac0f372b9197f3ae7a5d0095aa0cd4362`. Standalone Node v20.20.2,
no installs, no stock test edits. No recording, shipping or paid call.

MEASURED: retained terminal stdout transcribed below, not separate raw log
files. Only the disk and Node blocks are included. Absolute workspace prefix
replaced with `<repo>` in the stack. The first test version was not committed.
Both runs had the same disk preflight and Node command:

```sh
test "$(df -B1 --output=avail . | tail -1)" -ge 5368709120 && df -h . && timeout 30 node --test tests/B16410/gesture-pack.test.mjs
```

## Red

The compiler refused an already occupied ID before testing eligibility.
The assertion expected eligibility first. No compiler check was weakened.

```text
Mon Dec 21 13:16:03 UTC 2026
Filesystem      Size  Used Avail Use% Mounted on
/dev/root        25G  7.2G   18G  30% /
TAP version 13
# Subtest: 20 missing, eligible F1 rows; first-set projection, both sets, only hashed paths
ok 1 - 20 missing, eligible F1 rows; first-set projection, both sets, only hashed paths
  ---
  duration_ms: 12.725626
  ...
# Subtest: levelled cut names stem; no mutable references in or out
ok 2 - levelled cut names stem; no mutable references in or out
  ---
  duration_ms: 0.89696
  ...
# Subtest: no implicit approval, substitutes or collisions
not ok 3 - no implicit approval, substitutes or collisions
  ---
  duration_ms: 2.720238
  location: '/<repo>/tests/B16410/gesture-pack.test.mjs:95:1'
  failureType: 'testCodeFailure'
  error: |-
    The input did not match the regular expression /ineligible/. Input:

    'Error: Gesture pack refused: unreviewed, duplicate or occupied ID'

  code: 'ERR_ASSERTION'
  name: 'AssertionError'
  expected:
  actual:
  error: 'Gesture pack refused: unreviewed, duplicate or occupied ID'
  stack: |-
    check (file:///<repo>/pipeline/sound/gesture-pack/compile.mjs:15:18)
    compileGestures (file:///<repo>/pipeline/sound/gesture-pack/compile.mjs:104:5)
    run (file:///<repo>/tests/B16410/gesture-pack.test.mjs:59:52)
    file:///<repo>/tests/B16410/gesture-pack.test.mjs:98:69
    getActual (node:assert:498:5)
    Function.throws (node:assert:676:24)
    TestContext.<anonymous> (file:///<repo>/tests/B16410/gesture-pack.test.mjs:98:56)
    Test.runInAsyncScope (node:async_hooks:206:9)
    Test.run (node:internal/test_runner/test:796:25)
    Test.processPendingSubtests (node:internal/test_runner/test:526:18)
  operator: 'throws'
  stack: |-
    TestContext.<anonymous> (file:///<repo>/tests/B16410/gesture-pack.test.mjs:98:56)
    Test.runInAsyncScope (node:async_hooks:206:9)
    Test.run (node:internal/test_runner/test:796:25)
    Test.processPendingSubtests (node:internal/test_runner/test:526:18)
    Test.postRun (node:internal/test_runner/test:889:19)
    Test.run (node:internal/test_runner/test:835:12)
    async Test.processPendingSubtests (node:internal/test_runner/test:526:7)
  ...
# Subtest: every input independently hash-bound, including both WAVs and both JSON copies
ok 4 - every input independently hash-bound, including both WAVs and both JSON copies
  ---
  duration_ms: 8.227806
  ...
# Subtest: even freshly hashed metadata must pass identity, timing, path and level gates
ok 5 - even freshly hashed metadata must pass identity, timing, path and level gates
  ---
  duration_ms: 5.331013
  ...
1..5
# tests 5
# suites 0
# pass 4
# fail 1
# cancelled 0
# skipped 0
# todo 0
# duration_ms 216.818089
```

## Green

Eligibility and occupancy are now separate assertions. Synthetic bytes only.

```text
Mon Dec 21 13:16:18 UTC 2026
Filesystem      Size  Used Avail Use% Mounted on
/dev/root        25G  7.2G   18G  30% /
TAP version 13
# Subtest: 20 missing, eligible F1 rows; first-set projection, both sets, only hashed paths
ok 1 - 20 missing, eligible F1 rows; first-set projection, both sets, only hashed paths
  ---
  duration_ms: 18.541584
  ...
# Subtest: levelled cut names stem; no mutable references in or out
ok 2 - levelled cut names stem; no mutable references in or out
  ---
  duration_ms: 1.171423
  ...
# Subtest: no implicit approval, substitutes or collisions
ok 3 - no implicit approval, substitutes or collisions
  ---
  duration_ms: 6.388347
  ...
# Subtest: every input independently hash-bound, including both WAVs and both JSON copies
ok 4 - every input independently hash-bound, including both WAVs and both JSON copies
  ---
  duration_ms: 1.612993
  ...
# Subtest: even freshly hashed metadata must pass identity, timing, path and level gates
ok 5 - even freshly hashed metadata must pass identity, timing, path and level gates
  ---
  duration_ms: 5.317859
  ...
1..5
# tests 5
# suites 0
# pass 5
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 236.810972
```

## Existing format comparison, not a package

Read-only inspection of the existing F1.01 record under its own ID, never
fed to the compiler. It is already occupied, outside the allowlist and has
no gesture review. No further schema mismatch found for this example.

- MEASURED on disk: SHA-256 prefixes of WAV `a2d556ea2bab5fa9` (same as
  timing.cut), Ogg `413427ae819ee66b` (9,693 bytes), MP3 `50b773c4b6dc65af`
  (10,196 bytes). Both sidecars have SHA-256
  `c24f60a9b7d97774a748d1aab741a1cf91490581510d45c5e6c939a82e004cc0`.
  The Opus JSON is one-space indented, no trailing newline. Header shapes
  match the adapter's identification checks.
- STATED by the record and sidecar: Sal, sound, configured V4 voice, one
  line alone, same-ID take and scene 0.04–1.26 s, zero gain, 1.22 s.
  Null words, whitespace-only character, empty wordTimes, passed no-words
  timing 0.03–1.10 s, null tool and firstWordAfterSound. Both read-backs
  pass, mono 48 kHz. Opus −21.3 LUFS / −1.3 dB peak, MP3 −21.7 / −2.4.
- UNKNOWN: listening quality and fitness. No decoding or retiming performed.
