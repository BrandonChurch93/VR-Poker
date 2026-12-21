# B15423 — independent joined check

December 20, 2026, 20:53:09–20:53:43 MT. Job 14217, exit 0. Verified
lead/join-b15421 819c604dc8f6cde9c6f0efa645888a668dcb7a0e, tree
338b16a41b4025f5ecf8045621307aed0d4cc5cf. Clean before start. One
serial invocation, third and final start on each per lead ledger. No retry.

Vitest 4.1.12 unit: 3 files, 20 passed, 31.93 s. Estimate 120 s, cap
240 s, free bytes 13470318592. VRPOKER_REFERENCE_COPY set to external
../out/verified (absolute path). Tree 4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798,
16 object hashes, 15 manifest hashes, 14 config keys. Both rough and
film Sal body/head pairs and shipped audio manifest matched Git.

    timeout -k 2s 240s node_modules/.bin/vitest run tests/B15411/overhead.test.ts tests/B15412/quiet.test.ts tests/B15417/heat.test.ts --maxWorkers=1 --no-file-parallelism --no-color --reporter=verbose --no-cache

- B15411 overhead 16/16: eight paths per hand, including clear and fast.
- B15412 quiet 2/2: ordinary frost cleared 2903; silent dodge cleared
  3008 and 3351 with no lines or hits recorded in the silent case.
- B15417 heat 2/2: hit 1403, gain zero by age 42 on both builds,
  delayed line 2376. Cancellation and reset controls passed.

SHA256, unchanged test files and combined raw output:

    6327555779d033280e6414e714aa78b84e6bce41a3c81d605cbf7ecf07ec60db  tests/B15411/overhead.test.ts
    7db498f0b58cea98b2facacaede9443977279e5cf294d1cbd89937de7e667b36  tests/B15412/quiet.test.ts
    cec8a28c69ac0cd5a3887f95116797d2ac7a23fe37d9dc8ca3a54e9ba03ccd54  tests/B15417/heat.test.ts
    cde149428caa1ddf28636375aa812c0ee6fdf64a828408f17a7f7c998f73c7d8  serial.log
