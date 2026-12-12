1. Replace line 162's pre-loss rate bound (`Math.ceil(aFrameBefore * 30) + Math.ceil(aFrameBefore * 2)`) with a clock-plus-cap bound that does not depend on the 20-frame pre-loss window alone:
2. Require `f.tick - e.tick >= 1` and `f.tick - e.tick <= byTheClock + 2` (where `byTheClock = Math.ceil(((f.now - e.now) * 60) / 1000)` is the 60 Hz wall-clock ceiling over the post-restore window, already at line 158–159).
3. Also require `f.tick - e.tick <= Math.max(byTheClock + 2, 30 * MAX_TICKS_PER_FRAME)` where `MAX_TICKS_PER_FRAME` is the loop's own per-frame `dt` clamp in ticks, and `away > 2` (line 163–164), so any catch-up of the ~350+ ticks away still fails loudly.
4. That removes the noisy 20-frame pre-loss ratio (`aFrameBefore`) while keeping the exact invariant (no time away is caught up at restore).
5. On paper only (B6976 (5)); no change made to `tests/page.contextlost.test.ts` without the lead's word.
