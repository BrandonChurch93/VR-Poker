# B16964 | Deck timing and marker boundaries — HOLD

Read-only probe on the private B16959 final master, Opus and MP3. No master
render, encode, gameplay activation, output audio, browser or listening.
Requires the original private directory with technical.json (SHA-256
e5bfa0122f30965cdbfd0235de7dfb89cf740d9a62822269c2e6e937f26ba191),
master.wav, proof.ogg and proof.mp3. Every file hash checked before decode.
The MP3 fold spread of 3.091352 dB still exceeds 3 dB; this is not a clearance.

    node_modules/.bin/tsx tests/B16964/probe.mjs out/work/B16959-final

## Observed controls

99 traces, including overlapping cases. A delivered boombox, real left and
right index tip contacts via worksHeard / keysPressed, order-bound engine use,
step, sync, hingeOf, doorShare and B16926 deckWindows. Test-specified poses,
not a measurement of hand travel, desktop shortcut latency or headset timing.
Each tick is 800 frames at 48 kHz. Eject at 1752; Play also starts the song,
hiss and single stock tape.load request. The private markers do not play.

| Case | Release | Reseat | Physical shut | T1 frames consumed |
|---|---:|---:|---:|---:|
| Wait 120 ticks | 1752 | 1872 | 1887 | 19680 |
| First fully open | 1752 | 1770 | 1785 | 14400 |
| Earliest positive opening | 1752 | 1753 | 1768 | 800 |
| Same sample, left Eject and right Play | none | 1752 | none | 0 |

At +1 the door is 0.008916324 open. Reversal still takes 15 ticks. With
simultaneous contacts the command order is Eject then Play, but movement is
zero, so the reducer removes the zero-length latch and never invents an impact.
These are contact-engine bounds, not a claim all input devices can do this.

Use one decoded buffer. Read half-open frame ranges [0,19680), [34080,51360)
and [65760,81600) on release, reseat and actual settlement respectively.
T1 is cut at reseat if still active. T2 and T3 coexist for 5280 frames
(110 ms). Never play the full master as well. Letting T1 run from the +1 case
instead of retiring it would leave all three sounding together for 110 ms.
Starting the full file at Play would put T3 1120 ms late.

Stop and Eject tested +1 through +35 ticks after fully-open Play. Up to and
including +15 they suppress the T3 start. At +16 it already ran for 800
frames. Both stop music and hiss. Eject additionally starts a new T1; its
same-tick outgoing music stop cannot cancel this new latch. Retire only
the outgoing instance; keep separate per-deck, per-event tokens.

## Dry arithmetic, not a game mix

Unity gain. Mixer truePeakDb on local windows including 32 guard frames at
either end; arithmetic mono is (L+R)/2. No button, music, spatialization,
limiter or other bus included. L/R/fold overlap peaks in dBTP:

| Format | T2+T3 (all positive openings) | Uncut T1 at +1, including triple overlap |
|---|---|---|
| PCM | −14.292 / −14.287 / −14.361 | −3.580 / −4.697 / −5.212 |
| Opus | −14.306 / −14.322 / −14.351 | −3.605 / −4.545 / −5.107 |
| MP3 | −14.453 / −14.621 / −14.679 | −4.177 / −4.873 / −5.697 |

Hard steps are absolute differences across adjacent sum samples, normalized
to full scale. They are a discontinuity risk, not a claim of audible clicks.

| Format | Worst normal | Play +18 | Play +1 | Max Play +1…25 | Max Stop | Max Eject |
|---|---:|---:|---:|---:|---:|---:|
| PCM | .004822 | .047180 | .023926 | .137512 | .156799 | .158203 |
| Opus | .004592 | .045578 | .022617 | .145265 | .137632 | .138582 |
| MP3 | .004500 | .048426 | .021091 | .140151 | .155020 | .156099 |

Worst Play in every format is +17 from Eject. Worst Stop/Eject is +24
from Play, cutting a live T3 nine ticks after settlement. Consider an
outgoing-only release rather than a hard cut. As a comparison only, a linear
50 ms release from the current sample (TUNING.stopFadeSeconds), bounded by
the original marker end, peaks locally no higher than −3.368 dBTP over the
sweep. It extends the outgoing voice by up to three ticks. Do not delay,
fade in or silence the incoming event. No live fade was changed or measured.
