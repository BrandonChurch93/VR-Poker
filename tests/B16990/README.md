# B16990 | One kept reference, three private playback derivatives

**Technical candidate only.** One authorized paired encode batch spent,
no retries. No new source, joined render, purchase, app path, approval,
kept take or public file. B16959 stays closed, including its failed
continuous MP3. This is not evidence that the old encoding passed.

## Payload and constraints

M50 §3 (kit/journal/PROGRESS-0001-0930.md:5223 on fad11b87) requires
one kept join, whole review and recorded offsets. Retain that single
reference. These are delivery-only views of its exact event regions, not
three alternative takes or replacement catalog rows. Activation and review
are separate decisions. The kit distinction between kept and loaded files
is in kit/12-SOUND.md:42–49; the two formats follow audio/FORMAT.json.

The only input waveform was the already retained 48 kHz stereo PCM16
master, SHA-256 2c56d7cf1b9333b2ee62686472ea0b5674f501fdb034a0c0adf31490d04b708d.
Its B16959-final/technical.json SHA-256 is
e5bfa0122f30965cdbfd0235de7dfb89cf740d9a62822269c2e6e937f26ba191.
Raw interleaved samples at the frame intervals below were copied to the
encoder without the surrounding gaps. No new trim inside any part, gain,
fade, channel change, time or pitch change, filter or limiter was baked in.
Each part was encoded once with libopus 128 kbps and once with libmp3lame
192 kbps, stereo 48 kHz. No evidence here attributes a difference to
cross-part smearing rather than codec framing or other encoder choices.

Use bank.json for derivative names, SHA-256 and exact multipliers.
Select one codec set, verify all its hashes and frame counts, and never
start both sets or the full master. The private encoded.json receipt SHA-256
is a3ab4db266a6f0aca2ce607d1b51f827fc48202d3b725a0997494b6fb7a05bff.

| Part | Master frames, end excluded | Trigger | Linear playback gain |
|---|---|---|---:|
| T1 | 0–19680 | Eject release, previous share below 1 | 0.651573036605017 |
| T2 | 34080–51360 | Play reseat from positive open share | 0.6196548659376586 |
| T3 | 65760–81600 | Same reseat actually settles, share zero | 0.6237348354824193 |

Start each derivative at **file offset 0**, rate 1, unity envelope, no
loop. These gains include the common trim. Never normalize each part again.
Use one scalar per voice before speaker processing, independent of button
gain. For stepped capture use the same 800 frames/tick, token and gain.
Do not infer T3 with a timer; the engine emits the actual settlement.
Same-tick zero-travel reversals have no attack here, unlike the earlier
B16978 timing probe's T2 on an accepted zero-share reseat. Keep those
control edges for cancellation. Cancel only the retiring token over 96
frames, not the incoming onset. Clamp expiry to natural end. Uninterrupted
tails play whole. No change to the stock master shutdown or transport.

## Why these gains

For each Ti compared with T3, let b be unadjusted P3 minus Pi in dB.
The playback gain difference x = Gi minus G3 must satisfy b−3 ≤ x < b.
Intersect all 12 constraints per part: PCM, Opus, MP3 times max channel,
L, R and arithmetic fold. The midpoint maximizes worst distance to either
boundary for each independent part. FFmpeg decoded floats and reference
PCM determine the solution; Chrome is independent verification.

| Difference | Lower inclusive | Upper exclusive | Midpoint dB |
|---|---:|---:|---:|
| G1−G3 | 0.277513710 | 0.481010451 | +0.379262081 |
| G2−G3 | −0.068155331 | −0.045850092 | −0.057002712 |

Relative gains alone failed the simultaneous two-deck Eject peak check.
The common −4.1 dB shift covers the observed +2.914408 dBTP worst case
against −1 dBTP with 0.185591 dB spare. It changes no relative target.
The ordinary −0.379262 dB shift just to keep gains ≤1 would not suffice.

## Verification

True peaks in dBTP (repo 4× interpolator on both ears and fold). Individual
columns show the largest of T1/T2/T3 before any playback gain and after
both gains. Overlaps compare relative gains alone against the final gains.

| Decode | Individual raw | Individual final | Overlap relative | Overlap final | Final fold spread dB |
|---|---:|---:|---:|---:|---:|
| PCM | −2.821061 | −6.921061 | +2.914408 | −1.185591 | 2.518698 |
| Opus | −2.815082 | −6.915082 | +2.903799 | −1.196200 | 2.400234 |
| MP3 | −2.946464 | −7.046465 | +2.326608 | −1.773392 | 2.898252 |
| Chrome Opus | — | −6.915082 | — | −1.196202 | 2.400233 |
| Chrome MP3 | — | −7.046466 | — | −1.773388 | 2.898250 |

Across final reference and native results all T3 differences are positive
and ≤3 dB. Chrome MP3 is close: 0.011145 dB above T2 on R and 2.988847
dB above on L. Retest other decoders before relying on that margin.
FFmpeg ebur128 raw true peaks by part: Opus −3.5/−5.2/−2.8, MP3
−4.1/−4.8/−2.9. The readback checks passed. All channel and fold
correlations against the input have maximum at zero lag within ±32
frames, minimum 0.98682. The last 480 frames of every decoded view retain
signal, maximum peak loss 0.991 dB. No derivative lost frames.

21 real shop command schedules checked against explicit attacks and
batch-versus-stepped reduction, including repeated buttons, interruption,
reload, handoff, zero travel, inactive and simultaneous decks. Fades check
unity at release, last included sample and exclusive zero. stress.mjs
measures local active intervals with guards on decoded arrays, not the
room or game mix and not a universal bound on arbitrary deck counts.
Native Chrome 156 decoded all six files and accepted exact-length source
and gain scheduling in a suspended OfflineAudioContext; its clock stayed
at zero. No audio rendered. The first probe stopped on a missing assertion
helper, corrected before the completed decode check against identical bytes.

## Recheck without encoding

The B16978 dependencies are on this branch. Keep B16959-final/master.wav
and technical.json and B16990/encoded.json with the six named derivatives
under ignored out/work. No audio or private receipts are committed.

    node_modules/.bin/tsx tests/B16990/run.mjs --native
    node_modules/.bin/tsx tests/B16990/serve.mjs

The first remeasures and checks the saved native.json scalar readout.
The optional second command serves an ephemeral private one-use loopback
probe for independent browser decoding. Do not share its URL. once.mjs is
the historical encode recipe only; **do not run it again**.
