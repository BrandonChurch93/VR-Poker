# B16363 — conditional packed first-night result

**6/6 targeted checks pass, not a release gate.** One clean joined parent b6a8d28277681f9646b3fec26788ba730a659297 (tree db0c045beb91607d5c3e89f8aa206fa943a7226f). No B16359 code. The candidate is a branch experiment only.

## What changed

- src/sound/loader.ts +37 and src/sound/index.ts +2. After Sit down, after direct work and player sync, observe ordinary effects fetches (not decodes). Only after all four have waited one second with no completion, take at most one original queued rank-one line per live draw in the same resident slot used for paid replies, farewell, shuffles and gestures. Limit 384 background slices over loader lifetime. No ID table, timer, new worker, transfer or retry path.
- Require current complete packed bytes in the selected codec. No incomplete pack bypass, extra priority queue, pin, makeRoom or speculative eviction. The ordinary load function charges raw bytes and the same PCM estimate and retains undecoded overflow as fetched. Existing demand decoding may trim the cache as usual. No claim of zero total evictions.
- Transfer completion resets the observation. Ineligible drawings, standing up, page shutdown and generation changes cannot start these jobs. No continuation between draws. A direct request has priority when a slot is free, not preemption of an already-running decode. A slow ongoing decode can still delay a later direct call.

## Launch accounting

Dec 21 2026, times Mountain; logs UTC. Free space minimum 5 GiB. Sparse checkout excludes references. Copied reference manifest blob 2711c8ef8df9cac46f3d4573daa3ab9b33e768d0, 15/15 checked, existing install, root audio/FORMAT.json and package-lock.json retained.

- [Setup](setup.log.txt) 05:34:42–43, 17,809,465,344 B free, estimate 180 s / cutoff 360. Exit 129: sparse add did not accept redundant --no-cone. Counts as start 1.
- [Stock red](red.log.txt) ed81312f4c2af5a649c7c136b704a5bbe1854d3d, 05:35:36–36:01, 17,804,484,608 B before completing sparse add and 17,727,979,520 B at 05:35:38 before pack fixture and tests. Estimate 210 s / cutoff 420 including checkout. Exit 1, 1/4 passed. The original normal-arm assertion also failed: the normal player decoded a fetched nudge on demand, not a new resident read.
- [Candidate](candidate.log.txt) a0a505593d5f923537dc32c7754069673b516e43 tree 44d1ba3094ada320d8f2a5de829448b4a8b46dc3, 05:37:26–48, 16,559,435,776 B free. Estimate 90 s / cutoff 180. Exit 0, 6/6. Test commit 32e8b83c274ab280715c49c54582beeb94f5bc28 distinguishes demand from packed reads, pins normal stock game/RNG and nudge, preserves first 150 and full equality, covers the approved rank-one expansion and adds resume/reset cases. No additional runs.
- Both test invocations: `node_modules/.bin/vitest run --project unit tests/B16363/ --reporter verbose --no-color`. No browser, gate, visual/audio render, mixer, generated assets, live network playback or deployment. The fixture stages the production audio packer in a unique ignored-from-commit out/ scratch directory with a read-only use of public/audio via directory symlink. No built outputs are committed.
- Terminal colors and trailing whitespace removed from text logs. Original SHA-256: setup cc46dd37683ae5d672d68c15f44fcf45a4aa6ed7bb7132ad5ac0e190bfa7f9c6; red a95c21b876879f558ef9eb18c3281707d6c6828131109d29d3055cea0510867b; candidate 1806cf108b273d5e0a35b89bbe93dd21ed7aefbba0d7d587ad831ddfca7069f5.

## Evidence

Seed 16363, live first night, captions on, repeated 2/1/4/3 ticks per draw, ante at first opportunity 3569 and wait through tick 5400. Real packer, index, reader, shipped timings, game, talk and sound dispatch. 946 actual Opus files; pack audio-2.58815cdf.bin is 7,290,503 B. Compare slices to files and first-night records to manifest lengths and SHA-256 prefixes. HTTP and AudioContext are simulated. Normal arm warms and idles before play. Slow effects pack audio-3.f3a21145.bin delivers one byte initially then one every five seconds, below the no-progress timeout. Slow resident first-night decode holds two game ticks while the pack is resident; stock normal and both arms' post-release demand decodes complete in microtasks.

| Through tick 5400 | Stock normal | Stock slow | Candidate normal | Candidate slow |
|---|---:|---:|---:|---:|
| D1 and A6 loaded at first D1 readiness read, 3796 | 60+35 | 0+0 | 60+35 | 60+35 |
| All D1 and A6 first observed loaded | 2 | never | 2 | 412 |
| First-night pack decodes | 208 | 0 | 208 | 208 |
| Model decoder calls, all packs incl probe | not logged | not logged | 556 | 259 |
| Peak active modeled decoder calls | not instrumented | not instrumented | 1 | 1 |
| Post-warm voice slices | not logged | not logged | 0 | 365 unique |
| HTTP calls including lists | 10 | 9 | 10 | 9 |
| Draw-sampled peak decoded line MiB | not logged | not logged | 95.946 | 95.946 |
| Ending decoded line MiB | 95.470 | 20.108 | 95.470 | 95.470 |

Candidate slow served 362 first-night slices and three other rank-one voice slices; first read A2.01 at draw 62. The first 150 reads and decodes match first-need order. The first-night pack was released, not pinned. Request lists match each corresponding stock arm exactly, with no duplicates. Slow has not reached later voices (pack 5); only radio pack 6 is new after setup. Counts exclude cleanup after observation. Peak memory here means line PCM sampled at draws, not browser RSS, transient copy allocation, or the whole audio graph. Raw slices can coexist with the packed buffer until release. Simulated decoder concurrency is not a measurement of a real browser.

Stock slow silently stamped D1.08, D1.09, D1.10, A6.23 and B6.01. In the candidate, D1.08/.09/.10 start on draws 3800/3957/4062, A6.23 on 4543, E2.03 on 4633, B6.01 on 5253, all offset zero. B6.01 was fetched but decoded on demand at 5252, as in normal stock. This seed selected a three-line exchange, not the Debt cut-in. No claim of a measured cut-in on a different seed.

Both candidate traces match the original normal simulation: input/game/hands/talk/caption tick hashes, all spoken records and sound-start triples, events, seats, $50 pot, sound digest, 41 named RNG streams including private talk, deal, men, pace and player. Common face seeds were memoized before either arm. The stock slow game and hand traces drifted despite matching final RNG and seats. The intended improvement is convergence to ready stock, not retention of silent fallback lengths. No change to timing or policy code.

## Limits

A partial pack gives no speculative read. After completion the control got ten decodes over ten draws; this is **not atomic publication** of a whole option pool. If the policy runs during this interval it can see a partially available set. Equivalence for that race, other seeds, MP3, real devices and later play is unproven. The 1 MiB control decoded no additional first-night lines. Paid and gesture priority, stand-up, reset and ordinary resumption controls passed. No timing/retry/choice changes, no blanket preload of later groups and no guarantee of total silence recovery under arbitrary network conditions.
