# B15964 · One pinch behind a bottle

The blocked case failed four reaction assertions; the lifted control passed. No product, paired-grabs or configuration edits. This is a live engine simulation with controller inputs, not a headset recording.

- C e5bfc791593ec88c03d1420a3e55dfc994cd6743 tree 140bc7d41713b1d9669d8b446fabb034db5a6919.
- [Test-only child](https://github.com/BrandonChurch93/VR-Poker/commit/6bfc1b48baac7d68513b9542fa6f4a176fc5e904) tree 3352699624c446897cbc1b4ec5c195f677b4dace. Clean immediately before and after. Original tests/paired-grabs/paired.test.ts blob 57f691d1d3e929885912cef3e54a0c87dd891e95 was not run.
- SHA256 solo.test.ts 1f230c07dcbb491357732e799c73a837e50fa0fe524ffc0ab7bd7ee104623243, package-lock.json 9260c6f90768ab532428805e1bfdfefacb61b853d93cb9db1e84300716930098. Node 20.20.2, npm 10.8.2, Vite 8.4.1, Vitest 4.1.12, super-three 0.185.0. Independent tar copy of H modules excluding .vite and .vite-temp, package, lock and vite.config.ts identical.
- Only start: NO_COLOR=1 npm test -- tests/B15964/solo.test.ts --maxWorkers=1 --retry=0 --no-cache --reporter=verbose. Estimate 25 s, dedicated session PGID 10211 with monotonic 50 s group SIGKILL deadline, exited 1 in 15.479 s. No surviving group. Free bytes before/after 15533064192 / 15533051904. [Full console with worktree root redacted](./red.txt); unredacted local log SHA256 ff75447091c98b7e79794d040d27f807348b0329012413d7c62820f373383bd9.

## Observations

Two independent hand.ante seed 8 nights use the B14556 mirrored approach. The left hand remains open throughout. Only the right trigger closes at 3685. Ticks 3684–3686 report tracked pinch 0/1/1. At close both wrists on the right read [388,877.5,-27] mm, grip [388,857.5,-107] mm. Maximum arm reach 541.470/560 mm and lean 424.676/450 mm. Neither hand holds anything. No competing man-owned target in grip range or second man's glass in 200 mm wrist range.

| Approach | Grip → whiskey mm | Grip → Donnie glass mm | Wrist → glass mm | Table grabbed | Shop reaction |
|---|---:|---:|---:|---|---|
| Low | 25.964 | 32.500 | 150.857 | none | unexpected grab |
| Lifted | 265.827 | 32.500 | 150.270 | glass.Donnie | correct grab |

Both dispatch hands.grab.glass.donnie and hear grab.Donnie at 3685, guard since 3688 first seen 3692, Donnie temper 0→1. The low path has exactly one closer object, whiskey_bottle. The original paired obstruction control also closes the left hand on money; that paper row suppresses the fallback in [grabsHeard](https://github.com/BrandonChurch93/VR-Poker/blob/e5bfc791593ec88c03d1420a3e55dfc994cd6743/src/shop/hears.ts#L2095-L2136). Here the [table veto](https://github.com/BrandonChurch93/VR-Poker/blob/e5bfc791593ec88c03d1420a3e55dfc994cd6743/src/scenes/table/queries.ts#L296-L305) leaves no row and the shop independently chooses the nearby glass.

For all 120 ticks per route: You ante, pot $30 and seat dollars in view order [190,200,190,190], all 116 card/money owners unchanged, no presses or non-thing moves.
