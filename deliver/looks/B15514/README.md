# B15514 · Draw question before the fix

MEASURED December 20, 2026, 21:34:35.194–21:34:38.216 Mountain Time. One independent launch, 45 s expected, 90 s limit, 3.022 s wall, exit 1. Vitest 4.1.12 reported 730 ms total and 143 ms in tests. Both cases failed at line 142:99, not before. The ANSI [raw log](red.log) includes all six hands. No retry.

The [unchanged test](https://github.com/BrandonChurch93/VR-Poker/blob/bc0a074ab14463f374fd96e09f4b21f01b69e367/tests/B15510/draw-question.test.ts) is the only difference from AJ a0e05049d3875d7ef76815bf2a9776dc3b6946d4. Clean detached bc0a074ab14463f374fd96e09f4b21f01b69e367, tree b040d538d37af82f7d7c96a109f1ae02094505bf. Test blob 5c01eccaacdb7c47da8c1dd79374cbf0263afde8, SHA-256 0bc149923bd8417883b5db0b589260c87cf95f689c7eb5034226f9b023408f7e. Node 20.20.2, same package and lock as the reused dependency files, fresh caches and out. External VRPOKER_REFERENCE_COPY, approved tree 4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798, 15/15 SHA checks. Free 5,503,356 KiB at launch.

```text
timeout -k 1s 90s ./node_modules/.bin/vitest run tests/B15510/draw-question.test.ts --maxWorkers=1 --no-file-parallelism
```

| Seed | Hand one answer | Accepted tick | Still queued | Started | End |
|---|---|---:|---|---:|---:|
| 1551001 | Keep five | 5726 | E2.04 | 5837 | 6205 |
| 1551002 | Trade one | 2025 | A5.05 | 2136 | 2208 |

Sal started each question 111 ticks after the guest answered. Hands two and three both logged A5.05 for each seed. Assertions after line 142 did not execute. This checks game and speech event timing, not playback, browser input or hardware.
