# B15753 · Speech and ambience after a refused wake

PASS in one offline batch. On the previous BE player the expired voice resumed. On the candidate, only the fresh voice remained in the voice feed at return; the guarded stereo mix matched the fresh-only comparison below the prescribed residual threshold after the room tail. This is a sample measurement under an injected refusal, not a live browsing or listening result.

The [frozen protocol](../../tests/B15753/README.md) and [numeric receipt](first.json) name the scope and assets. Clean measurement commit `c1a031cfa24e65ce959e48aa0acd5c673eae0e41`, tree `6b39665a71546bcdefe146f807ce7d8c542e5e62`, differs from `8033ffb77129cea58923c46891f30b8a0ec42382` only in the new test folder. The comparison uses BE `06b8e579de9aa29a9217eb6d246003b9b6d757f2` in memory. Only src/sound/player.ts differed among the compared production inputs.

## Frozen interval and return

Sal A5.31 was already playing at frame 76,800. The visibility owner saw hide succeed and restore fail, retained ownership and requested a gesture. The world advanced from tick 96 to tick 360 with the native offline clock still at that same frame. No new sound started in this interval. By tick 360 Sal had expired on the candidate; BE retained him.

After retry, Vince B7.02 started once at source offset 28,800 samples (0.6 s). The candidate's mixed case counted exactly three starts: room, Sal, Vince. Across both codecs, the direct feed from the return frame onward was sample-identical to the fresh-only feed. After omitting 100 ms for the seek fade, correlation with the level-scaled decoded Vince donor was above 0.9999999999999, with maximum absolute sample error 5.97e−8 or less. The same comparison identified the older BE player's unwanted signal as Sal at offset 38,400. In each donor record gainDb is the measured level error relative to the scaled donor, not a source gain setting.

## Guarded output

Pairs below are left / right. First frame is the first absolute difference over −75 dBFS between both-lines and expired-only renders at return, with no lag search. BE ghost and candidate residual compare the old-only arm to room tone after the 650 ms tail allowance. All peak levels are dBFS.

| Route | Fresh first frame | Fresh peak frame | Fresh peak | BE ghost peak | Candidate old-only residual peak |
|---|---:|---:|---:|---:|---:|
| Opus | 77,429 / 77,473 | 146,526 / 147,522 | −1.33 / −5.21 | −5.81 / −5.65 | −100.37 / −96.64 |
| MP3 fallback | 77,430 / 77,542 | 146,526 / 146,554 | −1.33 / −5.27 | −6.22 / −6.45 | −100.44 / −97.25 |

The post-tail stereo differential correlated above 0.999999999999 with fresh-only minus room in each ear. Both the expired-only vs room and both-lines vs fresh-only residuals peaked below −96.6 dBFS. The recovered room alone matched the uninterrupted room sample for sample. In the separate siren control, post-tail peaks over room were −38.21 / −38.10 dBFS on Opus and −38.45 / −38.31 on MP3, without voice feed. The highest true peak across all full mixes was −1.29 dBTP; the production guard verdict passed throughout.

## Limits and accounting

Chrome 159.0.8154.6, 48 kHz, 14 serial cases of 6.4 s each. Zero prior starts for this distinct differential, one batch RC 0 in 5.209 s (60 s estimate, 120 s cap), no reattempt, timeout or page error. Minimum pre-render free space was 18,123,759,616 bytes. No new installs, paid calls, media changes or product edits.

The test supplies controlled log rows and calls the production visibility owner directly on a scheduled offline suspension. Only the permission refusal and, in the fallback path, the first codec-probe rejection are deliberately injected failures. Physical tab behavior, trusted input, live device output, simulated poker dialogue scheduling, whole-night coverage, headset behavior and perceived audibility remain unverified.
