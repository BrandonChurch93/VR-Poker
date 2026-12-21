# B15512 | AK final paired check

One invocation on ba3be675201f7ba9cd3cd32427ebede5fd1aac0c, tree cf439d71ff3891e9ac6a25752f97acf1ea34933f. Exit 0, two files, four passes. This consumed start 3 of 3 for both B15500 and B15501. No other test was selected. Exact command, lock and fixture identities are in gate.log. The worktree was clean before and after.

- B15500: one $10 call at tick 1010, no refusal; control at tick 1031 refused the knock once and charged nothing.
- B15501: the normal Help sequence changed at 504, 580 and 756. Cancel at 525 removed only the middle change. The fresh H at 705 still worked at 756.

Vitest measured 5.73 s (tests 1.89 s). The original exit.log is preserved unchanged. Its millisecond fields are invalid: the shell date formatter returned variable-width fractional seconds and the computed elapsed value is negative. Use the UTC gate and exit records (04:34:59 to 04:35:08 on December 21) and filesystem timestamps in timestamps.log instead. From raw.log creation to exit.log creation is approximately 7.82 s, below the 45 s estimate and 90 s hard limit. No timing retry was made.
