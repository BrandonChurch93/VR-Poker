# B15965 start 1: setup failure, not a playback result

On [C](https://github.com/BrandonChurch93/VR-Poker/commit/e5bfc791593ec88c03d1420a3e55dfc994cd6743), tree `140bc7d41713b1d9669d8b446fabb034db5a6919`, 2026-12-21 08:27:15 UTC, 16 GiB available, verified external reference copy set. Only the new fixture was launched. SHA-256 before and after: `4c72d7e45e86b91b28e9b7083fedbc11f345599dfb6274133ca182f92ea3f482`.

```sh
timeout --signal=KILL 30s node_modules/.bin/vitest run --project unit tests/B15965/silent-successor.test.ts
```

Vitest 4.1.12, exit 1, 2.60 s reported, 4.817 s wall time. All seven cases failed in the same scheduler setup assertion (line 29): expected Sal's A7.05 then A8.01, received an empty list. No player counter, voice start or product defect was measured.

The fixture disabled the bench's initial night and then sent showdown events. The [engine ignores events outside a night](https://github.com/BrandonChurch93/VR-Poker/blob/e5bfc791593ec88c03d1420a3e55dfc994cd6743/src/talk/engine.ts#L1679-L1687). A scheduler setup correction is needed before evaluating playback. No product or existing test was changed.
