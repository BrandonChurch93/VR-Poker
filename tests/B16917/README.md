# B16917 — staged private cassette evidence

**HOLD.** No buyer, service call, acceptance list, switch, shared manifest or
approval. This adds a separate entry point beside B16909; none of that
historical evidence changes. See [M50 point 3](https://github.com/BrandonChurch93/VR-Poker/blob/fad11b8719941ea165d4ee48ca64fdbd952dccc5/kit/journal/PROGRESS-0001-0930.md#L5223),
[Dec 21 holds](https://github.com/BrandonChurch93/VR-Poker/blob/fad11b8719941ea165d4ee48ca64fdbd952dccc5/kit/PROGRESS.md#L373-L383)
and [buyer preflight](https://github.com/BrandonChurch93/VR-Poker/tree/755c1ceac6b602c2ddc05c73486592fa10f54bd9/tests/B16915).

## Closed state

Require the verified buyer commit and ledger blob locally, dependencies and
both rejected whole WAVs for exclusions. From the repo root:

~~~sh
node_modules/.bin/tsx --test tests/B16917/check.test.mjs
node_modules/.bin/tsx tests/B16917/stage.mjs 791a8667ad2ce305a578398fbc0aa484d3685e02 546caf6ff7a64ff25f58bdea74b1715cc533438fc15ec0ebcceb09d5060f3d26
~~~

Clean bbf977092d670fe4506eb50b3865d2a8a02b3b8b: 12/12 passed in 1.914 s
wall time. Command two returns HOLD (exit 2; errors exit 1). Ledger 856
includes the F1.41 alternate: 25,493 charged, 506 below 25,999, 907 below
26,400. Three unbought parts plan 36. No part received, anonymous file,
tool description, candidate composition or transport run. No dummy positive.

## Private sequence, only if independently authorized

Use the stage command with the newest independently verified buyer commit and
ledger SHA-256. The first 344101 bytes must equal row 856's complete CSV.
Only sequential tape.load.T1, T2, T3 first receipts are supported. The buyer
must reconcile, commit and push ledger and original before the next call.
Stop for exceptions. Keep prior pins independently, passing them in order
after the two command arguments. Never relabel misses to obtain a pass.

1. With the newest receipt but without its custody pin, inspect measurements.
   Git paths: audio/sfx/source/tape.load.T1.take1.wav and
   audio/records/tape.load.T1.md (then T2, T3). Require full original SHA-256,
   prompt, model, influence and format in the receipt and exact file name and
   positive checks in the ledger note. Recheck PCM16/48k length, channels and
   fold, basic and one-event checks and head/tail boundaries; exclude old WAVs,
   unchanged excerpts and duplicate folds.
2. Independently verify receipt, original and request before recording
   out/work/B16917/evidence/T1.custody.json. Exact fields: reviewer, row
   (tape.load), key, call (integer ledger ordinal), when (exact ledger time),
   charged (integer), planned (12), file (basename), sha256, receiptSha256,
   measured (pass only after measurement), seconds (1), loop (false), format
   (pcm_48000), model, prompt, prompt_influence (0.6). Supply its independent
   raw SHA-256. The checker writes an opaque, byte-verified WAV copy under
   out/work/B16917/blind/. Keep the mapping private. Transfer just the
   anonymous clip, not its original name, path, context or record.
3. After measured pass only, use evaluate_audio on that anonymous file, one
   fresh ask per invocation, exactly “What do you hear?” No other clues or
   previous replies. Tool descriptions are not human listening. Save
   out/work/B16917/evidence/T1.blind.json with exactly key, sha256 (same WAV),
   question, asks. Each ask: ask (unique ID), when (ISO UTC milliseconds),
   heard (verbatim), c (independent reading: p names event without VHS, a
   names VHS, b misses target, n empty). First p stops. First a/b requires two
   more real answers. Empty ask: up to three additional attempts then not run;
   unavailable tool: log not run, never fabricate. Hold for independent review.
   Append blind packet SHA-256. Keep all answers for record and sampler;
   listen first. Generic misses do not fail a take or buy a remake. Two VHS
   votes on one part trigger M50 review only. No automatic next action.
4. Repeat separately for T2 and T3, adding their custody and blind pins.
   M50 requires separate descriptions and the joined whole. It does not
   explicitly put blind before the next paid call; this contingent path
   requires prior evidence before advancing. With six pins the tool attempts
   private composition once. Do not rerun a failed or interrupted composition.
   Independently review before appending the composition.json pin and the
   joined.blind.json pin (key joined, SHA of stereo.wav). Eight pins recheck
   files without another encode. Hashes bind bytes, not independent authorship,
   receipt authenticity, perceptual meaning or permission.

## Timing and transport boundary

The B16888 stereo path preserves channels, trims only the head/tail union,
applies M66 and M80 and uses authored 14,400-frame gaps, T1/T2 −2 dB relative
to T3. Require ≤3 s, real gaps, T3 dominance, channel correspondence and
48 kHz true peaks through PCM and Opus/MP3 readbacks. Require FFmpeg with
libopus, libmp3lame and ebur128. Log brightness and outliers. No retiming,
inner cuts, stand-ins or activation. All media remain private.

The real shop control test used Eject with 18 ticks to open and Play closing
in 15 at 60 Hz. Button, load, hiss and song share the Play tick. **Even the
minimum two silences total 300 ms vs a 250 ms closure.** Authored gaps alone
total 600 ms, so T3 cannot synchronize with closure on this trigger. The
composition records each start/end in frames and ticks and offset from
closure. This is a timing discrepancy, not a waiver or a failed audio take.

Only on an independently permitted joined development checkout containing
B16900, import transport from stage.mjs under tsx with commit, ledger hash and
eight pins as an array. The returned private item and codec bytes are for an
isolated normal-player harness alongside real stock button/hiss/song only.
Check full playback, each actual window, STOP, Eject, handoff and pending
reload in both sets with source and output taps. No genuine-clip observations
are claimed here.
