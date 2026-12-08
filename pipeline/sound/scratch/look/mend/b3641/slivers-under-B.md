# One sound, no hole: every shipped piece of kind one and the seven unshipped takes, before the rule and under it (the lead's B3641 (1))

MEASURED Dec 8, 2026, 6:40 AM MT by `read.mjs` (this folder) with the kit's own checkOne, checkOneKept and strayTicks of `tools/lib/audiochecks.mjs`, each take decoded as the check decodes it and each row with its own allowed silence; once on the tree before the rule (commit 6ac1b3335b, the rows red) and once with the rule in. No call, no credits. Nobody in the build can hear: these are readings of silence, not of how a take sounds.

The rule (setting (B)): a sounding part counts only if it lasts at least 0.05 s (the kit's M14) or stands within 30 dB of the take's loudest peak. A part that does not count is a sliver; it bounds no silence, at the head, at the tail or between two parts. Stray ticks after the main sound are trimmed as before (kit/addenda/008, section 3.2), read on the parts that count.

- Shipped pieces of kind one read: 53. TURNED (pass to fail, or fail to pass): 0.
- Shipped pieces whose longest silence reads otherwise under the rule: 32.
- Shipped pieces whose trim of stray ticks would fall elsewhere (so that a ship made again would cut another file): 0.
- Unshipped takes read: 7. Turned: 1 (rocket.launch.take1.third.wav).

## Shipped

| piece | take file | allowed, s | parts over the line | before: longest silence, reads | under the rule: parts, longest silence, reads | turned |
|---|---|---|---|---|---|---|
| street.car_pass.1 | street.car_pass.take1.wav | 0.75 | 1 | 0.000 s PASS | 1 count, 0 slivers; 0.000 s PASS | no |
| street.car_pass.2 | street.car_pass.take2.wav | 0.75 | 1 | 0.000 s PASS | 1 count, 0 slivers; 0.000 s PASS | no |
| street.horn_far | street.horn_far.take1.wav | 0.75 | 2 | 0.020 s PASS | 1 count, 1 slivers; 0.000 s PASS | no |
| street.siren_pass | street.siren_pass.take1.wav | 0.75 | 83 | 0.340 s PASS | 10 count, 73 slivers; 0.260 s PASS | no |
| cards.riffle.1 | cards.riffle.take1.wav | 0.75 | 19 | 0.130 s PASS | 13 count, 6 slivers; 0.200 s PASS | no |
| cards.riffle.2 | cards.riffle.take2.wav | 0.75 | 13 | 0.190 s PASS | 12 count, 1 slivers; 0.190 s PASS | no |
| cards.overhand | cards.overhand.take1.wav | 0.75 | 22 | 0.240 s PASS | 19 count, 3 slivers; 0.260 s PASS | no |
| cards.floor | cards.floor.take1.wav | 0.75 | 14 | 0.030 s PASS | 7 count, 7 slivers; 0.220 s PASS | no |
| money.rake.1 | money.rake.take1.wav | 0.75 | 7 | 0.040 s PASS | 6 count, 1 slivers; 0.070 s PASS | no |
| money.rake.2 | money.rake.take2.wav | 0.75 | 6 | 0.430 s PASS | 5 count, 1 slivers; 0.430 s PASS | no |
| pour.short.1 | pour.short.take1.wav | 0.75 | 5 | 0.070 s PASS | 3 count, 2 slivers; 0.090 s PASS | no |
| pour.short.2 | pour.short.take2.wav | 0.75 | 3 | 0.190 s PASS | 1 count, 2 slivers; 0.000 s PASS | no |
| pour.overflow | pour.overflow.take1.wav | 0.75 | 3 | 0.010 s PASS | 3 count, 0 slivers; 0.010 s PASS | no |
| glass.tip.1 | glass.tip.take1.remake.wav | 0.75 | 10 | 0.040 s PASS | 7 count, 3 slivers; 0.070 s PASS | no |
| glass.tip.2 | glass.tip.take2.remake.wav | 0.75 | 8 | 0.070 s PASS | 3 count, 5 slivers; 0.010 s PASS | no |
| beer.cap.1 | beer.cap.take1.wav | 0.75 | 4 | 0.550 s PASS | 4 count, 0 slivers; 0.550 s PASS | no |
| beer.crate.1 | beer.crate.take1.wav | 0.75 | 6 | 0.170 s PASS | 1 count, 5 slivers; 0.000 s PASS | no |
| beer.crate.2 | beer.crate.take2.wav | 0.75 | 5 | 0.030 s PASS | 2 count, 3 slivers; 0.030 s PASS | no |
| bottle.smash.1 | bottle.smash.take1.wav | 0.75 | 5 | 0.100 s PASS | 2 count, 3 slivers; 0.080 s PASS | no |
| bottle.smash.2 | bottle.smash.take2.wav | 0.75 | 3 | 0.020 s PASS | 2 count, 1 slivers; 0.020 s PASS | no |
| glass.smash.1 | glass.smash.take1.wav | 0.75 | 8 | 0.190 s PASS | 6 count, 2 slivers; 0.070 s PASS | no |
| glass.smash.2 | glass.smash.take2.wav | 0.75 | 11 | 0.150 s PASS | 5 count, 6 slivers; 0.250 s PASS | no |
| beer.smash | beer.smash.take1.wav | 0.75 | 8 | 0.180 s PASS | 4 count, 4 slivers; 0.630 s PASS | no |
| liquid.thrown.1 | liquid.thrown.take1.wav | 0.75 | 9 | 0.400 s PASS | 4 count, 5 slivers; 0.340 s PASS | no |
| liquid.thrown.2 | liquid.thrown.take2.wav | 0.75 | 9 | 0.170 s PASS | 3 count, 6 slivers; 0.360 s PASS | no |
| liquid.poured | liquid.poured.take1.wav | 0.75 | 7 | 0.050 s PASS | 2 count, 5 slivers; 0.120 s PASS | no |
| cigar.light | cigar.light.take1.wav | 0.75 | 2 | 0.090 s PASS | 1 count, 1 slivers; 0.000 s PASS | no |
| dice.floor.1 | dice.floor.take1.remake.wav | 0.75 | 8 | 1.160 s PASS with 4 stray ticks trimmed (main sound ends 0.56 s) | 7 count, 1 slivers; 1.180 s PASS with 4 stray ticks trimmed (main sound ends 0.56 s) | no |
| dice.floor.2 | dice.floor.take2.remake.wav | 0.75 | 5 | 1.300 s PASS with 1 stray tick trimmed (main sound ends 0.76 s) | 5 count, 0 slivers; 1.300 s PASS with 1 stray tick trimmed (main sound ends 0.76 s) | no |
| lamp.swing | lamp.swing.take1.wav | 0.75 | 8 | 0.580 s PASS | 6 count, 2 slivers; 0.380 s PASS | no |
| shop.under.1 | shop.under.take1.wav | 0.75 | 7 | 0.070 s PASS | 3 count, 4 slivers; 0.130 s PASS | no |
| shop.under.2 | shop.under.take2.wav | 0.75 | 10 | 0.180 s PASS | 4 count, 6 slivers; 0.390 s PASS | no |
| coins.break | coins.break.take1.wav | 0.75 | 10 | 0.380 s PASS | 5 count, 5 slivers; 0.160 s PASS | no |
| coins.scatter.1 | coins.scatter.take1.wav | 0.75 | 20 | 0.070 s PASS | 17 count, 3 slivers; 0.270 s PASS | no |
| coins.scatter.2 | coins.scatter.take2.wav | 0.75 | 18 | 0.040 s PASS | 16 count, 2 slivers; 0.110 s PASS | no |
| camera.shot.1 | camera.shot.take1.remake.wav | 0.75 | 24 | 0.470 s PASS | 11 count, 13 slivers; 0.470 s PASS | no |
| camera.shot.2 | camera.shot.take2.wav | 0.75 | 16 | 0.600 s PASS | 7 count, 9 slivers; 0.600 s PASS | no |
| camera.charge | camera.charge.take1.wav | 0.75 | 1 | 0.000 s PASS | 1 count, 0 slivers; 0.000 s PASS | no |
| fire.ball.1 | fire.ball.take1.wav | 0.75 | 3 | 0.100 s PASS | 1 count, 2 slivers; 0.000 s PASS | no |
| fire.ball.2 | fire.ball.take2.wav | 0.75 | 1 | 0.000 s PASS | 1 count, 0 slivers; 0.000 s PASS | no |
| flare.strike | flare.strike.take1.wav | 0.75 | 3 | 0.010 s PASS | 2 count, 1 slivers; 0.010 s PASS | no |
| crackers.fuse | crackers.fuse.take1.wav | 0.75 | 1 | 0.000 s PASS | 1 count, 0 slivers; 0.000 s PASS | no |
| crackers.string.1 | crackers.string.take1.wav | 0.75 | 10 | 0.090 s PASS | 5 count, 5 slivers; 0.260 s PASS | no |
| crackers.string.2 | crackers.string.take2.wav | 0.75 | 2 | 0.040 s PASS | 1 count, 1 slivers; 0.000 s PASS | no |
| rocket.skitter | rocket.skitter.take1.wav | 0.75 | 2 | 0.010 s PASS | 1 count, 1 slivers; 0.000 s PASS | no |
| ext.start | ext.start.take1.wav | 0.75 | 1 | 0.000 s PASS | 1 count, 0 slivers; 0.000 s PASS | no |
| ext.end | ext.end.take1.wav | 0.75 | 1 | 0.000 s PASS | 1 count, 0 slivers; 0.000 s PASS | no |
| clip.on | clip.on.take1.wav | 0.75 | 1 | 0.000 s PASS | 1 count, 0 slivers; 0.000 s PASS | no |
| clip.off | clip.off.take1.wav | 0.75 | 1 | 0.000 s PASS | 1 count, 0 slivers; 0.000 s PASS | no |
| tonic.splash.1 | tonic.splash.take1.wav | 0.75 | 6 | 0.090 s PASS | 4 count, 2 slivers; 0.180 s PASS | no |
| tonic.splash.2 | tonic.splash.take2.wav | 0.75 | 22 | 0.190 s PASS | 11 count, 11 slivers; 0.190 s PASS | no |
| tonic.grow.1 | tonic.grow.take1.wav | 0.75 | 1 | 0.000 s PASS | 1 count, 0 slivers; 0.000 s PASS | no |
| tonic.grow.2 | tonic.grow.take2.wav | 0.75 | 2 | 0.010 s PASS | 1 count, 1 slivers; 0.000 s PASS | no |

## Not shipped (held or failed takes)

| piece | take file | allowed, s | parts over the line | before: longest silence, reads | under the rule: parts, longest silence, reads | turned |
|---|---|---|---|---|---|---|
| rocket.launch | rocket.launch.take1.third.wav | 0.75 | 11 | 0.730 s PASS | 3 count, 8 slivers; 0.980 s FAIL | TURNED |
| rocket.launch | rocket.launch.take1.wav | 0.75 | 4 | 1.820 s FAIL | 2 count, 2 slivers; 1.910 s FAIL | no |
| rocket.launch | rocket.launch.take1.remake.wav | 0.75 | 3 | 2.070 s FAIL | 3 count, 0 slivers; 2.070 s FAIL | no |
| rocket.launch | rocket.launch.take2.wav | 0.75 | 6 | 1.270 s FAIL | 4 count, 2 slivers; 1.680 s FAIL | no |
| rocket.launch | rocket.launch.take2.remake.wav | 0.75 | 3 | 1.480 s FAIL | 2 count, 1 slivers; 1.510 s FAIL | no |
| tape.load | tape.load.take1.wav | 0.75 | 4 | 1.190 s FAIL | 2 count, 2 slivers; 1.330 s FAIL | no |
| tape.load | tape.load.take1.remake.wav | 0.75 | 6 | 1.750 s FAIL | 5 count, 1 slivers; 1.750 s FAIL | no |

