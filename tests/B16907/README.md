# B16907 — real-time cassette retirement, browser graph only

Measured on clean 2654337dd698a4ec2a38b4c4fea3bdea237cf184, Chrome 156.0.0.0,
48 kHz, 16 cases, 0 failures. From repo root with dependencies installed,
run `node tests/B16907/serve.mjs`, open the printed loopback address and
click Measure. The listener closes after two minutes. Run only in a dedicated
tab: the test observes native connect/start on that page and restores them
after each case. The page is not built into the game.

The server reads only the selected Git blobs from B16900
eeb14daf2d29e2a9a6bde77ae0c423382c692865. The manifest blob
c6816c8153126ecab13ea1157950b1a9bbeb37aa has no tape.load.
The test-only in-memory subset uses its tape.buttons, tape.hiss, tape.donnie
and codec probes unchanged. For the missing load, it lists one 3 s stereo
money.rake.1 piece (Opus 0bb9e87848b7e310a36910f64eb5af42d631122d,
MP3 b5c4cf8988f5617d61114aa8882a72f73eacf2a3). The fetch gate excludes
the other format. No encoded bytes, fixture manifest or game changes ship.

Two shop receipts, the real shop hooks, sound loader, player and native
AudioContext drive the test. The first Play closes an open deck. Each case
interrupts at least 120 ms later. Pending cases hold the load fetch before
decode until after transport input; reload is Eject then Play on the same
deck at least 55 ms later, switch is Play on the second, closed deck.
The player sees each draw twice. The graph runs with physical output muted.

| Command | Old voices before, ready / pending | New voices, ready / pending | Old post peak, both sets |
| --- | --- | --- | --- |
| Stop | LHS / HS | none / none | 0 |
| Eject | LHS / HS | none / none | 0 |
| Switch | LHS / HS | HS / HS | 0 |
| Reload | LHS / HS | LHS / HSL | 0 |

L = stand-in, H = hiss, S = song. All 40 old voices had nonzero pre-cut
signal and native ended callbacks: 38 at 48 ms and two at 51 ms (pending
Opus reload H and S), rounded AudioContext time, not sample-exact latency.
All 20 fresh voices had nonzero signal. Each reload yielded exactly one fresh
L at offset zero, including the pending case. Pending Stop, Eject and switch
yielded no L even after the buffer was available. No outstanding player wait.

Absolute sample maxima from 4096-frame native AnalyserNode windows after
each source's first gain (mono analysis, not true peak): L before interruption
and on replay 0.0423 Opus / 0.0453 MP3; pre-cut H 0.0107 / 0.0100;
pre-cut S 0.0887–0.146 / 0.0895–0.140. Post windows end at least 215 ms
after input and span 85.33 ms. No stale dry source signal in those windows.
No claim about intervening samples, room decay, final output, perceived clicks,
real cassette quality, human listening, full-game gestures or device behavior.
