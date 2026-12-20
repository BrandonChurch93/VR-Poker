# B14858 — paid dart impact and return to poker

The first dart hit Sal in all three release cases. If the left hand released a second paid dart on the impact tick or two ticks earlier, the first hit did not produce the expected catch, event, sound or temper change. These are failed strict tests, not an overall pass. No product changes.

## Controller tests: keep the two runs separate

Both clean detached commits on agent/use-matrix-b14857 differ from 802f114e207b3ee382032ad9355de4de2dd112cf only in tests/use-matrix-b14857. Simulated tracked controller inputs through the live night, seed 1987, not hardware. Each selected file ran once in full. The original was not repeated, filtered, repinned or replaced.

- 64320354571ea323dd99a40ea64c13d7a911e9ad, darts.test.ts SHA256 0efbb773ba9bf7a2f96e7316796c91cb35bbff0a5e3be30a9ba05df96f345fb3. strict.log: exit 1, two passes (hold and single), one failure. Line 148 required first impact strictly later than second release; 1074 was not greater than 1074. The test stopped there, before the response assertions. The diagnostic JSON still shows the missing response. typecheck.log exit 0.
- 652291294ff799e24721defa4809ad82d43636cf, additive receipts.test.ts SHA256 1daab0d87b6fa83dc16f4a5357398f857e63ee0f951b898d8a7bef17b87735b6. receipts.log: exit 1, single passed, same and earlier failed. Both reached the response assertions after matching the control flight and verifying the second grip and release. typecheck-receipts.log exit 0.

Each paid order cost two stacks. The first dart bought.1.2 left the hand at 1052 and hit Sal at 1074. Its ID, launch tick, position, velocity and impact matched exactly. The other dart bought.1 was actually gripped, not merely targeted: full blend 1, lastHeld and letGoAt changed, and the table recorded a landing. It did not hit Sal.

| Case | Second grip → release → felt | Result for first dart |
| --- | --- | --- |
| Single | none | Heard 1074; caught, catch.palm and use.darts.hit.sal at 1075; game receipt 1076; temper 0 → 1 |
| Same | 1067 → 1074 → 1076 | No hearing, catch, dispatch, game receipt or Sal sound; temper stayed 0. Floor bounce 1095 |
| Earlier | 1065 → 1072 → 1074 | Same missing responses and floor bounce. The second dart landed on felt on the first dart's impact tick |

The floor sound is not a response from Sal. The game event does not establish a spoken line. This comparison documents behavior, not an implementation fix.

## Independent mouse controls

knock.ts on cb5a0d628252064f89c7295a208b9c5b9e9e0718 (unchanged 802f114e2 product) exercised two fresh seed-2 mouse-source nights, not a browser or a second controller release. knock.log exit 0. Each paid one $10 ante, bought a $20 pack on the open turn, threw one dart, then knocked with Space. The same five cards, $170 and $40 pot remained through You draw. No move refusal.

| Target | Observed launch → hit | Sound event | Check event tick | You draw |
| --- | --- | --- | --- | --- |
| Sal | 3013 → 3039 | catch.palm | 3137 | 3757 |
| Donnie | 3014 → 3025 | darts.bounce | 3122 | 3788 |

The mouse log uses post-step ticks for observations, internal ticks for game events. Its audible flag means a sound event with matching source, not a recording. These successful controls do not clear the two-release defect.

## Commands and evidence

Node 20.20.2, npm ci, Vitest 4.1.12, configured reference copy, more than 5 GiB free before each command. From the respective clean commit roots the commands used were:

```sh
timeout 300 node_modules/.bin/vitest run --maxWorkers=1 --reporter=verbose tests/use-matrix-b14857/darts.test.ts
timeout 120 npm run typecheck
# On the additive commit only:
timeout 300 node_modules/.bin/vitest run --maxWorkers=1 --reporter=verbose tests/use-matrix-b14857/receipts.test.ts
timeout 120 npm run typecheck
# Independent controls on the proof branch:
timeout 180 node --import tsx deliver/looks/B14858/knock.ts
```

Raw logs retain terminal formatting and failures. traces.json extracts each logged JSON row without rerunning tests. Verify with `sha256sum -c SHA256SUMS` in this directory.
