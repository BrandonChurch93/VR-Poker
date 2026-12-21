# B15773 · First rail drum interrupted by a named pour

Closed after start 1. The [locked fixture](../../tests/B15773/donnie-pour.test.ts) at 779b07db29bb8c67aae4cd42d89c79d662603822 was the only change on BH c69f231d063abafb53430f3dfd9cfc36d78a1c8b before launch. Tree 34389567cd2c23e6c324dc047f90b707c477e35e, fixture blob 6bf323dae90ece057d99d4e28a0d96ef7d1c47ab. [Untouched terminal log](start-1.log), SHA-256 079fe58398f359dca2ed4996aa087e2e82c4b58d7a358b7ffe7945495eaf006e.

2026-12-21 06:32:49–06:33:03 UTC. External copies 15/15; 17,887,690,752 bytes free, dependency lock unchanged. One worker, no retries. Estimate 25 s, hard limit 45 s. Command: `timeout -s KILL 45 npm test -- --maxWorkers=1 --retry=0 tests/B15773/donnie-pour.test.ts`. Wall 14.319 s, Vitest 11.90 s. RC 1; 0/1 passed.

## Red precondition, not a reproduced product defect

Seed 3, night.first, capture autoplay, shipped list (635 of 657 file lengths). Both runs entered the first drum at 4092, scheduled through 4160 exclusive. The untouched control emitted six knocks: 4100, 4109, 4118, 4127, 4136, 4144. On each post-step state the [drumming predicate](../../src/scenes/donnie/built/drum-cue.ts) was true at both the mark and mark + 1.

One programmatic pour_for Donnie was accepted at 4101 after the 4100 knock. The only tap was 4100, with both predicates true. At the next three scheduled marks the action was sip since 4104, and at the last two it was idle since 4132; both predicates were false on all five. C2.12 had a listed length and a Donnie start and non-silent, positive-gain Donnie.mouth play row at 4130.

The required still-active original drum under speech was absent (failure at lines 59–60); the final tap equality assertion was not executed. The log shows no extra knocks on this path. No inference about other interruptions, hand or hardware interaction, actual rendered frames, decoding or audibility. No product change, no re-run.
