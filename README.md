# B15514 | Draw questions after the fix

Second start only, December 20, 2026, 9:36:24–9:36:27 PM Mountain Time. Wall 2.811 s, Vitest 770 ms, tests 130 ms, exit 0, 2/2 passed. The 45 s estimate and 90 s cap held. No third start.

The [first run](https://github.com/BrandonChurch93/VR-Poker/tree/b9d68fb54553c79c0d9fbd14a08b066902b239ea/deliver/looks/B15514) was red on bc0a074ab14463f374fd96e09f4b21f01b69e367. The [second checkout](https://github.com/BrandonChurch93/VR-Poker/commit/73a6655f319d92402915b6f74894a7fefa139b1b) changed only src/talk/engine.ts. Tree ea4c380c86366994f3b53b927d3470497db299d5. Frozen fixture SHA-256 0bc149923bd8417883b5db0b589260c87cf95f689c7eb5034226f9b023408f7e. Node 20.20.2, 123 installed dependency versions and integrities matched the lock, fresh Vite caches, clean before and after, external whole reference copy verified 15/15, 14 GiB free.

```text
timeout -k 1s 90s ./node_modules/.bin/vitest run tests/B15510/draw-question.test.ts --maxWorkers=1 --no-file-parallelism
```

| Seed | Hand | Offer | Answer | Question started–ended | Answer line started |
|---|---:|---:|---:|---|---|
| 1551001 | 1 | 5725 | 5726 | E2.04 retired | A5.31 at 5837 |
| 1551001 | 2 | 10144 | 10257 | E2.04 10256–10624 | A5.26 at 10796 |
| 1551001 | 3 | 15359 | 15544 | A5.05 15471–15543 | A5.31 at 15561 |
| 1551002 | 1 | 2024 | 2025 | A5.05 retired | A5.26 at 2136 |
| 1551002 | 2 | 6767 | 6880 | A5.05 6879–6951 | A5.26 at 7141 |
| 1551002 | 3 | 11569 | 11754 | A5.05 11681–11753 | A5.31 at 11771 |

The rejected four-card offers on hand two left the question queued. The subsequent trade during speech did not interrupt it. Both hand-three answers followed completed questions. This game and talk adapter test uses a supported stacked deck, not playback or browser input.

Raw ANSI [trace](raw.log) SHA-256 b58fe02b092bf7943f59040bdc5e9cddb5ca5012f14a38f021aa0aa3e94ef2d2. See [gate](gate.log), [timing](timing.log), and [exit](exit.log) for measurements.
