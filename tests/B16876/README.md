# B16876 — joined diagnostic, RED

Base d320ddce63590c5e72df56afffb11176b0a5fa79, tree
9e17e23bb0355888e1565de416591bf0b0a33cf9. No production grants, audio
changes, visual rendering, listening or device conclusion.

Copy only the ten named Git blobs from audio/voice/cuts on that base to
a fresh out/work/B16876-input. selection.json pins each SHA-256. Use
Node 20.20.2 and the repository's pinned Chromium.

```sh
node pipeline/sound/gesture-batch.mjs --list tests/B16876/selection.json --cuts out/work/B16876-input --out out/work/B16876-stage
node_modules/.bin/tsx tests/B16876/night.mjs
node tests/B16876/check.mjs
```

The first command **refuses** the batch at gesture-batch.mjs:161. F1.11's
Opus adjusted sample peak is -0.96303 dBFS after +1.1 dB, over the -1 dB
ceiling. No capsule. Do not ship. The last command independently checks
the five original standalone receipts and their output digests, never
substituting a successful batch. It prints all measured rows before the
assertions. native.txt contains that stdout, not a passing test transcript.

The middle command timed the public list (635/657) and stepped live-mode
autoplay nights to 19000 for each seed. Seven actual 85-tick windows were
recorded with Sal's mouth, action, witness, talk, sound cues and faceAt
base jaw, with default head/rest and no renderer. The browser replay
projects those clocks onto an empty seated live world. It replays the
observed play ticks and IDs of lines and sound effects, not the music,
stops, preceding history, original effect takes or full spatial layout.
Effects use take zero and a fixed place. The loader selects each codec
on a reduced list. Only the temporary browser bundle exposes the visual
alias selector to the test. The audio register is unmodified. Compare a
test grant, the empty production register, and an absent item/alias.

Chromium OfflineAudioContext at 48 kHz used actual decode, player, room
and limiter. The adapter presents running during scheduled suspensions;
draws are quantized down to 128 samples. Source starts/stops are recorded
in samples. The private feed is ready minus empty at the mono room input,
not a subtraction of the wet return. It was zero after each stop; maximum
error against the decoded PCM at the shared gain and measured stop ramp
was 1.41e-7. In all 14 comparisons private starts were 1/0/0, ordinary
source starts and public events matched and empty/absent voice PCM agreed.
No full-page contention, capture audio, hardware or real-time claim.

|ID|Seed:tick|Outcome on both codecs|
|---|---|---|
|07|1987:16847|Baked 10/255 at ages 8–13. Added 10 smooth and stepped at 8–11, zero at 12–13. A6.54 at +12, logical retirement then 240 samples.|
|09|2:14264|Jaw from +12. A7.11 at +45, 240 samples.|
|11|1987:17232|B1.09 at +3, 240 samples. No added jaw before interruption.|
|12|1987:14332 and 2:11012|Jaw from +16, max 27 smooth, 21 stepped. Clock expires +72.|
|14|877:4528|Jaw from +11 smooth, +12 stepped, max 38. Clock expires +72.|
|14|877:8924|Sip changes to take a fold at +8, hard stop and no added jaw. B1.13 starts at +19, not the cause of this stop.|

The final command exited 1 at check.mjs:81: the effects-feed test required
a positive peak even on fan.tick-only windows (11 and the first 12),
which returned zero there despite a source start. This does not establish
a missing sound. The later blanket reply-release assertion would also
fail for the +8 action change above. Both checks are left intact.
