# The check "one sound, no hole" beside a rule that does not count slivers (B3628 (1))

MEASURED Dec 8, 2026, by /tmp/look/mend/b3628/slivers.mjs with the kit's own soundingParts, checkOne and checkOneKept (tools/lib/audiochecks.mjs), each take decoded as the check decodes it (pipeline/sound/lib/files.mjs), each row with its own allowed silence (checksFor). No call, no credits, nothing in the tree written. Nobody in the build can hear: these are readings of silence, not of how a take sounds.

The rule read: a sounding part counts only if it lasts at least N s or its loudest sample stands within M dB of the take's loudest. The check then reads the longest silence between two parts that count; stray ticks after the main sound are trimmed as today (kit/addenda/008, section 3.2).

| row (shipped piece) | take file | allowed, s | parts | parts under 0.05 s | now | N 0.05 s, M 30 dB | N 0.02 s, M 30 dB | N 0.02 s, M 39 dB |
|---|---|---|---|---|---|---|---|---|
| street.car_pass.1 | street.car_pass.take1.wav | 0.75 | 1 | 0 | 0.000 s PASS | 0.000 s PASS | 0.000 s PASS | 0.000 s PASS |
| street.car_pass.2 | street.car_pass.take2.wav | 0.75 | 1 | 0 | 0.000 s PASS | 0.000 s PASS | 0.000 s PASS | 0.000 s PASS |
| street.horn_far | street.horn_far.take1.wav | 0.75 | 2 | 1 | 0.020 s PASS | 0.000 s PASS | 0.020 s PASS | 0.020 s PASS |
| street.siren_pass | street.siren_pass.take1.wav | 0.75 | 83 | 73 | 0.340 s PASS | 0.260 s PASS | 0.350 s PASS | 0.370 s PASS |
| cards.riffle.1 | cards.riffle.take1.wav | 0.75 | 19 | 6 | 0.130 s PASS | 0.200 s PASS | 0.150 s PASS | 0.150 s PASS |
| cards.riffle.2 | cards.riffle.take2.wav | 0.75 | 13 | 1 | 0.190 s PASS | 0.190 s PASS | 0.190 s PASS | 0.190 s PASS |
| cards.overhand | cards.overhand.take1.wav | 0.75 | 22 | 12 | 0.240 s PASS | 0.260 s PASS | 0.260 s PASS | 0.260 s PASS |
| cards.floor | cards.floor.take1.wav | 0.75 | 14 | 8 | 0.030 s PASS | 0.220 s PASS | 0.080 s PASS | 0.040 s PASS |
| money.rake.1 | money.rake.take1.wav | 0.75 | 7 | 1 | 0.040 s PASS | 0.070 s PASS | 0.040 s PASS | 0.040 s PASS |
| money.rake.2 | money.rake.take2.wav | 0.75 | 6 | 1 | 0.430 s PASS | 0.430 s PASS | 0.430 s PASS | 0.430 s PASS |
| pour.short.1 | pour.short.take1.wav | 0.75 | 5 | 2 | 0.070 s PASS | 0.090 s PASS | 0.070 s PASS | 0.070 s PASS |
| pour.short.2 | pour.short.take2.wav | 0.75 | 3 | 2 | 0.190 s PASS | 0.000 s PASS | 0.190 s PASS | 0.190 s PASS |
| pour.overflow | pour.overflow.take1.wav | 0.75 | 3 | 0 | 0.010 s PASS | 0.010 s PASS | 0.010 s PASS | 0.010 s PASS |
| glass.tip.1 | glass.tip.take1.remake.wav | 0.75 | 10 | 3 | 0.040 s PASS | 0.070 s PASS | 0.070 s PASS | 0.060 s PASS |
| glass.tip.2 | glass.tip.take2.remake.wav | 0.75 | 8 | 5 | 0.070 s PASS | 0.010 s PASS | 0.020 s PASS | 0.070 s PASS |
| beer.cap.1 | beer.cap.take1.wav | 0.75 | 4 | 1 | 0.550 s PASS | 0.550 s PASS | 0.550 s PASS | 0.550 s PASS |
| beer.crate.1 | beer.crate.take1.wav | 0.75 | 6 | 5 | 0.170 s PASS | 0.000 s PASS | 0.010 s PASS | 0.030 s PASS |
| beer.crate.2 | beer.crate.take2.wav | 0.75 | 5 | 3 | 0.030 s PASS | 0.030 s PASS | 0.030 s PASS | 0.030 s PASS |
| bottle.smash.1 | bottle.smash.take1.wav | 0.75 | 5 | 3 | 0.100 s PASS | 0.080 s PASS | 0.100 s PASS | 0.100 s PASS |
| bottle.smash.2 | bottle.smash.take2.wav | 0.75 | 3 | 1 | 0.020 s PASS | 0.020 s PASS | 0.020 s PASS | 0.020 s PASS |
| glass.smash.1 | glass.smash.take1.wav | 0.75 | 8 | 2 | 0.190 s PASS | 0.070 s PASS | 0.230 s PASS | 0.190 s PASS |
| glass.smash.2 | glass.smash.take2.wav | 0.75 | 11 | 8 | 0.150 s PASS | 0.250 s PASS | 0.150 s PASS | 0.150 s PASS |
| beer.smash | beer.smash.take1.wav | 0.75 | 8 | 5 | 0.180 s PASS | 0.630 s PASS | 0.290 s PASS | 0.180 s PASS |
| liquid.thrown.1 | liquid.thrown.take1.wav | 0.75 | 9 | 7 | 0.400 s PASS | 0.340 s PASS | 0.160 s PASS | 0.160 s PASS |
| liquid.thrown.2 | liquid.thrown.take2.wav | 0.75 | 9 | 7 | 0.170 s PASS | 0.360 s PASS | 0.360 s PASS | 0.170 s PASS |
| liquid.poured | liquid.poured.take1.wav | 0.75 | 7 | 5 | 0.050 s PASS | 0.120 s PASS | 0.050 s PASS | 0.050 s PASS |
| cigar.light | cigar.light.take1.wav | 0.75 | 2 | 1 | 0.090 s PASS | 0.000 s PASS | 0.000 s PASS | 0.090 s PASS |
| dice.floor.1 | dice.floor.take1.remake.wav | 0.75 | 8 | 5 | 1.160 s PASS with stray ticks trimmed | 0.050 s (4 stray ticks trimmed) PASS | 0.050 s (4 stray ticks trimmed) PASS | 0.050 s (4 stray ticks trimmed) PASS |
| dice.floor.2 | dice.floor.take2.remake.wav | 0.75 | 5 | 2 | 1.300 s PASS with stray ticks trimmed | 0.020 s (1 stray ticks trimmed) PASS | 0.020 s (1 stray ticks trimmed) PASS | 0.020 s (1 stray ticks trimmed) PASS |
| lamp.swing | lamp.swing.take1.wav | 0.75 | 8 | 6 | 0.580 s PASS | 0.380 s PASS | 0.380 s PASS | 0.580 s PASS |
| shop.under.1 | shop.under.take1.wav | 0.75 | 7 | 4 | 0.070 s PASS | 0.130 s PASS | 0.070 s PASS | 0.070 s PASS |
| shop.under.2 | shop.under.take2.wav | 0.75 | 10 | 6 | 0.180 s PASS | 0.390 s PASS | 0.180 s PASS | 0.180 s PASS |
| coins.break | coins.break.take1.wav | 0.75 | 10 | 7 | 0.380 s PASS | 0.160 s PASS | 0.380 s PASS | 0.380 s PASS |
| coins.scatter.1 | coins.scatter.take1.wav | 0.75 | 20 | 3 | 0.070 s PASS | 0.270 s PASS | 0.070 s PASS | 0.070 s PASS |
| coins.scatter.2 | coins.scatter.take2.wav | 0.75 | 18 | 3 | 0.040 s PASS | 0.110 s PASS | 0.040 s PASS | 0.040 s PASS |
| camera.shot.1 | camera.shot.take1.remake.wav | 0.75 | 24 | 14 | 0.470 s PASS | 0.470 s PASS | 0.470 s PASS | 0.470 s PASS |
| camera.shot.2 | camera.shot.take2.wav | 0.75 | 16 | 9 | 0.600 s PASS | 0.600 s PASS | 0.600 s PASS | 0.600 s PASS |
| camera.charge | camera.charge.take1.wav | 0.75 | 1 | 0 | 0.000 s PASS | 0.000 s PASS | 0.000 s PASS | 0.000 s PASS |
| fire.ball.1 | fire.ball.take1.wav | 0.75 | 3 | 2 | 0.100 s PASS | 0.000 s PASS | 0.010 s PASS | 0.100 s PASS |
| fire.ball.2 | fire.ball.take2.wav | 0.75 | 1 | 0 | 0.000 s PASS | 0.000 s PASS | 0.000 s PASS | 0.000 s PASS |
| flare.strike | flare.strike.take1.wav | 0.75 | 3 | 1 | 0.010 s PASS | 0.010 s PASS | 0.010 s PASS | 0.010 s PASS |
| crackers.fuse | crackers.fuse.take1.wav | 0.75 | 1 | 0 | 0.000 s PASS | 0.000 s PASS | 0.000 s PASS | 0.000 s PASS |
| crackers.string.1 | crackers.string.take1.wav | 0.75 | 10 | 6 | 0.090 s PASS | 0.260 s PASS | 0.210 s PASS | 0.110 s PASS |
| crackers.string.2 | crackers.string.take2.wav | 0.75 | 2 | 1 | 0.040 s PASS | 0.000 s PASS | 0.000 s PASS | 0.000 s PASS |
| rocket.skitter | rocket.skitter.take1.wav | 0.75 | 2 | 1 | 0.010 s PASS | 0.000 s PASS | 0.000 s PASS | 0.010 s PASS |
| ext.start | ext.start.take1.wav | 0.75 | 1 | 0 | 0.000 s PASS | 0.000 s PASS | 0.000 s PASS | 0.000 s PASS |
| ext.end | ext.end.take1.wav | 0.75 | 1 | 0 | 0.000 s PASS | 0.000 s PASS | 0.000 s PASS | 0.000 s PASS |
| clip.on | clip.on.take1.wav | 0.75 | 1 | 0 | 0.000 s PASS | 0.000 s PASS | 0.000 s PASS | 0.000 s PASS |
| clip.off | clip.off.take1.wav | 0.75 | 1 | 0 | 0.000 s PASS | 0.000 s PASS | 0.000 s PASS | 0.000 s PASS |
| tonic.splash.1 | tonic.splash.take1.wav | 0.75 | 6 | 4 | 0.090 s PASS | 0.180 s PASS | 0.180 s PASS | 0.090 s PASS |
| tonic.splash.2 | tonic.splash.take2.wav | 0.75 | 22 | 11 | 0.190 s PASS | 0.190 s PASS | 0.190 s PASS | 0.190 s PASS |
| tonic.grow.1 | tonic.grow.take1.wav | 0.75 | 1 | 0 | 0.000 s PASS | 0.000 s PASS | 0.000 s PASS | 0.000 s PASS |
| tonic.grow.2 | tonic.grow.take2.wav | 0.75 | 2 | 1 | 0.010 s PASS | 0.000 s PASS | 0.000 s PASS | 0.010 s PASS |
| not shipped rocket.launch | rocket.launch.take1.third.wav | 0.75 | 11 | 8 | 0.730 s PASS | 0.980 s FAIL | 0.940 s FAIL | 0.940 s FAIL |
| not shipped rocket.launch | rocket.launch.take1.wav | 0.75 | 4 | 2 | 1.820 s FAIL | 1.910 s FAIL | 1.860 s FAIL | 1.860 s FAIL |
| not shipped rocket.launch | rocket.launch.take1.remake.wav | 0.75 | 3 | 0 | 2.070 s FAIL | 2.070 s FAIL | 2.070 s FAIL | 2.070 s FAIL |
| not shipped rocket.launch | rocket.launch.take2.wav | 0.75 | 6 | 2 | 1.270 s FAIL | 1.680 s FAIL | 1.650 s FAIL | 1.650 s FAIL |
| not shipped rocket.launch | rocket.launch.take2.remake.wav | 0.75 | 3 | 1 | 1.480 s FAIL | 1.510 s FAIL | 1.480 s FAIL | 1.480 s FAIL |
| not shipped tape.load | tape.load.take1.remake.wav | 0.75 | 6 | 1 | 1.750 s FAIL | 1.750 s FAIL | 1.750 s FAIL | 1.750 s FAIL |
| not shipped tape.load | tape.load.take1.wav | 0.75 | 4 | 2 | 1.190 s FAIL | 1.330 s FAIL | 1.330 s FAIL | 1.190 s FAIL |
