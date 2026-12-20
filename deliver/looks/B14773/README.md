# B14773 — Why the older-two-wants control lost its example

MEASURED December 20, 2026 MT. **The test is red, not waived.** The old two requests still cause extra waits. What vanished is the particular repeat-within-20-seconds that the control also demands. No production queue loss was reproduced.

The proof branch is based on ee3ba0e0ab73ce2def8b40f6f450803cae3f4eb9. Candidate measurements are from a separate detached checkout of 73cac81a826a385123676e4051cce6f178ae027d (B14769 bundle SHA-256 600006026cabb94d50b582b947bdc190aa89d68feaee722d2c27aab572754027; bundle verified). The candidate is not a parent of this proof. Approved copy verified 15/15, configured files 14/14. No product, test, pin, order, script, clock or audio changes.

## Unchanged failure

The test blob was 8909520864fe10b73219d14652bddfd2f3672c99 on all four revisions. On the candidate the full file completed in 303.73 s, 12 passed, 1 failed. The sole failure was tests/livesound.heldlines.test.ts:169:78:

    expect(later.length, "the older two wants: later lines of a row held").toBeGreaterThan(0);
    AssertionError: the older two wants: later lines of a row held: expected 0 to be greater than 0

The production checks passed on seeds 1987, 2 and 3 at measured decode times ×1, ×4 and ×10: no held line lost a head or same-speaker tail sample over −45 dB in the test's scope, no later line held, no never-started line, no skipped-for-file row or failed loader ask, decoded line budget respected. Explicit stop rows are not same-speaker tail failures. Seed 2 had 23 holds at each factor, maxima 1/4/10 ticks. A hold is not a skipped word.

## Boundary and mechanism

The negative control alone passed at its introduction ebc2b876c and the immediate parent ca5717a48, and failed at 47273fc729a637a15a231a56b072d121a6dd11d8 (Dec 19, 00:23 MT). The latter changed game/night and talk adapter, engine, facts and triggers, not sound. Compare the paired JSON traces by SHA. The first 105 play rows match. At row 106 the new slow-draw reminders B6.01 at 19143 and B6.06 at 19923 take the place of the earlier D5.08 at 19936; A5.28 moves from 20026 to 20079. The adapter now passes non-ante nudge_due events as turn.nudge and the engine ends the wait when the move is accepted. This divergence is before either first siren. The earlier turn-call cancellation and game-driven ante work already existed at introduction; the lost-keys farewell, payout alignment, D4 warmup, siren retry and later radio/shop changes are not required to reproduce the failure.

At introduction and parent, 71,325 ticks, 404 voice plays. Older holds 44, page 21, only older 23. The sole older later-line hit was Sal's B1.09 at 55271, 917 ticks after B1.07 at 54354. Both are independent choices of level-1 B1.m03 (pick, no after), not entries of a single sequence. The harness's laterLines groups same moment IDs up to 20 s apart. It counted this repetition even though laterLinesOfRow does not promise another independent pick.

The file of B1.09 was loaded in both runs. Sal's preceding D2.70 was pending from 54948 and played at 54978. The page asked at 54948 and started on read 54979. The older two missed that advance request, started at 54980 and passed one tick of tail protection to the next line under the same key (src/sound/player.ts, play, notBefore). B1.09, pending from 55008, started at 55273 instead of 55272. Neither path skipped a head. This is why the historical witness depended on a different moment's preload.

Candidate: 71,057 ticks, 399 talk starts, 405 voice plays including under-line sounds. D2.70 is not in this night's selected story. Around the old witness there is D2.m06, B1.09 at 54625 and B1.07 at 55383, both on read in both paths. Older holds 54, page 23, **31 older-only and zero page-only** by ID and original tick. Both have zero later-line holds and identical talk timelines and voice IDs. Thus the second assertion's effect remains measurable independently even though Vitest stops at the first. Do not change playback to recreate the obsolete coincidence.

At 47273fc72 itself the older arm held 53 and page 21; only older 32, zero later in either. The full ordered voice-ID and talk timeline hashes already match B14769, even though file readiness has changed since. This separates the draw-reminder change from subsequent warmup changes.

## Actual draw and schedule

The pagewire tests 1 and 2, first wordless wire test, Lou introduction loader test and siren retry test passed (5 selected). Independent live.mjs calls the real live sound draw with successful synthetic fetches, FakeAudio and the shipped manifest. All 405 play rows have one start, no extra offset, no unmatched start, no heldUnheard, no stale voice, no start after stop or at/after the spoken end. Pagewire start/stop digests reproduced: 65bf378e010373a5 / d260be8812948463. The player counts zero late/skipped rows; this does not mean all files were decoded on read.

- At 60 Hz a row at t is read at t+1. 387 begin on that read. Of the remaining 18, 16 decode on the read and start next draw; 2 are already loaded and wait one tick for the same speaker's preceding held tail (F1.02 → A10.13 and B6.04 → B1.07). All 9 B1.09 start on read. The B1.07 at 65627 follows the previous B1.m03 by 4304 ticks, outside the grouping window.
- The unchanged held-lines test passes linesSetOff but not the fourth reader wordlessWanted. Passing both production readers to the same ×1 bench reproduces every live scheduled start. The five saved waits are F1.23 at 10722 and 45614, F1.27 at 23621, F1.18 at 35722 and F1.16 at 39747. No timing handicap was applied.
- All 19 E1 introductions start on read. D4.05 and D4.03 are decoded by tick 3 in this live model. The later warmup c1539ce95 explains why D4.05 at 3520 no longer waits in the old arm either. E2.01 is named and decoded at 2078, said at 3220, started 3221. E2.02 named 4823–5007 was never issued at that wait, correctly starting no stale voice. Its separate play at 6866 is not a replay of that canceled wait.
- Natural sirens moved from 28043/70861 to 34210/70593. The first now queues D1.164 from 34211; D1.164/165/166 play at 34724/34980/35103 and start on read. No duplicate exchange. These are not the injected schedules or street-off hashes of talk.siren.test.ts.
- One authorized atWord stop: D3.14 starts 29041, interrupted for A1.01 on read 29131, source stops 29135. The release runs 1.500–1.5667 s into D3.14, after the fourth word ends (1.024 s) but spanning the next aligned word (1.506–1.547 s). This is the existing cut-fade exposure measured separately by the B10459/B10470 approach, not missing preload. The incoming first word starts 143 ms after read. Flag the release for listening review; no inference of perceptual audibility from alignment alone.

UNKNOWN: actual headset decode speed, transfer stalls and perceived room mix. The model uses the real loader/player with simulated browser clocks and no network. No device playback or generated sound. This is evidence, not a passing replacement gate.

## Reproduce

Use each checkout's own source, list, pipeline/sound/lib and dependencies. For the full candidate file also supply shipped Opus voice files and ffmpeg. Run from each checkout, with PROOF pointing to this evidence directory:

    node_modules/.bin/vitest run tests/livesound.heldlines.test.ts -t 'NEGATIVE CONTROL'
    node "$PROOF/trace.mjs" older
    node "$PROOF/trace.mjs" page

Candidate additionally:

    node_modules/.bin/vitest run tests/livesound.heldlines.test.ts
    node_modules/.bin/vitest run tests/talk.pagewire.test.ts tests/talk.wordlesswire.test.ts tests/livesound.loader.test.ts tests/talk.siren-retry.test.ts --maxWorkers=1 -t '1\. the wire|2\. nothing late|Lou reply|an unstarted D1'
    node "$PROOF/trace.mjs" wired
    node "$PROOF/live.mjs"
    node "$PROOF/compare.mjs"

The trace outputs are saved as revision-mode.json (scratch = candidate), plus live-2.json. In the bench files t is play tick, start is draw, whenTick is scheduled audio time in ticks, lag is raw distance from t including the normal read tick, held excludes that tick, pending is the first contiguous set-off tick before play and ask is the most recent pageWants request for that ID, if any. In live-2.json lag is extra delay **after read**, decode is the latest decode of the ID by start, and loaded is readiness before draw. The live file's local JSON digest uses a separate encoding; compare.mjs computes the pagewire digests. The comparison reads existing files and measures aligned Opus samples in memory, not the room output.
