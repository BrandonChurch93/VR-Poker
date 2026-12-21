# B15724 — delayed initial audio, first run

At commit `84e7879f4d58412a484524a836405af91610374c` (parent `71aa013e322f833110deefc89d99746b6f5e9498`), run 1 had four failing cases and one passing control. The unchanged fixture blob is `2fdf166a9a7512fb8f105e2388832c2c0cabd641`.

Command: `timeout -s KILL 40s node_modules/.bin/vitest run --project unit tests/B15724/late-voice.test.ts`. Vitest 4.1.12 reported 4.43 seconds, including 1.67 seconds of checks, exit 1.

| First start | Ticks late for Sal | Expected connected voice and offset | Observed connected voices and offsets |
|---|---:|---|---|
| Refused, retried | 15 | Sal 0 s | Donnie 0 s and Sal 0 s |
| Refused, retried | 30 | Sal 0.5 s | Donnie 0 s and Sal 0 s |
| Delayed, resolved | 15 | Sal 0 s | Donnie 0 s and Sal 0 s |
| Delayed, resolved | 30 | Sal 0.5 s | Donnie 0 s and Sal 0 s |

The external suspension control passed. After successful startup, the clock remained suspended and the original source was neither replaced nor stopped.

This isolates the real sound player with a fake clock and distinct, already decoded two-second buffers for Donnie E1.01 and Sal E1.02. Game ticks advance while the initial audio clock stands still. It measures connected, started sources and their file offsets, not physical output, actual clip duration, or browser permission behavior.
