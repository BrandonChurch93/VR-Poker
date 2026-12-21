# B15852 grouped partial decode — start 2

Start 1 counted as e6da228. One invocation here; no retries. Clean sparse worktree before and after, observer 4f7f3ef88f00d10ca8d22f4883087e5773130307 on product d8a7906215f926f64056f2ef6f153a3d72aac60a directly on 8590d04653651f32c63ef0359f52a2b0138fc359. Node 20.20.2, ancestor pinned Vitest 4.1.12, no Vite project config or setup. No install, build, render or old suites. FakeAudio direct scheduling and manifest durations only; no claim of decoded sound quality or browser behavior.

Estimate 25 s; hard 50 s. Free bytes 13326290944 before, 13326295040 after.

    timeout -k 1 49 /home/user/workspace/B15831/node_modules/.bin/vitest run tests/B15852/grouped-cold.test.ts --testTimeout=30000 --maxWorkers=1 --no-color --retry=0

    Test Files  1 passed (1)
         Tests  8 passed (8)
      Start at  07:18:57
      Duration  809ms (transform 372ms, setup 0ms, import 478ms, tests 160ms, environment 0ms)

Exit 0; real 1.305 s. Transcribed starts in seconds. Play tick 4985. Where two IDs are checked both start together. First and check are world ticks, not audio times.

| Case | First | Check | Original until | Start | Music offset | Hiss offset |
|---|---:|---:|---:|---:|---:|---:|
| A1 music +1 | 4987 | 4988 | 83.16666666666667 | 83.16666666666667 | 0 | 0.5 |
| A2 music +1 | 4988 | 4989 | 83.18333333333334 | 83.18333333333334 | 0 | 0.5 |
| A3 music +1 | 4989 | 4990 | 83.2 | 83.2 | 0 | 0.5 |
| A3 music +1, hiss +3 | 4989 | 4992 | 83.2 | 83.2 | 0 | 0.5 |
| A4 excluded | 4990 | 4991 | 83.21666666666667 | 83.21666666666667 | 0.08333333333333333 | — |
| A1 audio +60 ms | 4987 | 4988 | 83.16666666666667 | 83.17666666666668 | 0.03333333333333333 | — |
| A2 frozen audio, +4 ticks | 4988 | 4992 | 83.18333333333334 | 83.18333333333334 | — | 0.6 |
| A1 changed log, same rows | 4987 | 4988 | 83.16666666666667 | 83.13333333333334 | 0.03333333333333333 | — |
