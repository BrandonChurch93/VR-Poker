# B16951 | Strict gain feasibility and M50 source markers

Use the B16937 command on this branch only with all six genuine pins. There
is no two-part render. The B16917 measurements and B16937 checks still bind.
The exact T2 packet supplied by the lead has SHA-256
69501d8a52d61dc64fd81e89cf5958d42340cfdad57fb10ead634c3a1357a2f9.
Minute precision and per-ask wording remain untouched. Like T1, this
is NOT RUN, not a pass, rejection, remake or playback permission. No T3
or joined exception is inherited. No blind replies or sounds in Git.

    node_modules/.bin/tsx --test tests/B16951/check.test.mjs
    B16951_PRIVATE=1 B16937_PRIVATE=1 node_modules/.bin/tsx --test tests/B16951/check.test.mjs tests/B16937/master.test.mjs

Requires the immutable a4cb864f6ffd730ef845d5c4946593d9669c6273 objects;
the second also requires the lead's exact packets and custody files in
out/work/B16917/evidence. Tests do not invent a closing event.

## Bound before encoding

Take each channel peak less that part's stereo peak, in dB; call it o.
Views are max, left, right and the arithmetic fold. Only one scalar gain
per part is allowed. Set the closing part to the kit's reference peak,
and let u be the other part's attenuation below it. For each view:

    0 < u + o3 - oi <= 3
    max(oi - o3) < u <= min(oi - o3 + 3)

This intersection is necessary and sufficient for that part's linear
peak comparisons before encoding. If empty, report the conflicting bounds
and best signed margin, never render it. Otherwise the midpoint maximizes
the smaller margin. A uniform whole-file gain cannot change those differences.
Quantization and both codec readbacks must separately pass; this arithmetic
alone does not certify them. No pitch, compression, per-channel adjustment,
internal cuts or replacement of a stereo source with its fold.

Measured on the two actual union trims (frames 19680 and 17280): normalized
T2 minus T1 peaks are 0, −0.902153, +1.971116 and +3.913310 dB. Therefore
u1 − u2 must lie strictly between −2.097847 and −0.913310 dB (rounded).
Equal attenuation cannot work. This is necessary, not proof a third part fits.

The gap stays at 14400 frames unless duration or measured channel margins
require less; it cannot fall below 7200 frames. A gap failure is a hold,
not proof of a level impossibility. The standard-offset starts are 0, 34080,
65760 frames. Use actual mix.regions offsets and lengths, not those defaults,
if tuned. In an eventual separately authorized marker consumer, key the
regions by release, reseat, settled from B16926, not generic buttons. Read
these slices once at their actual event times, never also start the full
master. Closing is 15 ticks after Play only when uninterrupted. No such
player, timing change or live test is part of this branch.
