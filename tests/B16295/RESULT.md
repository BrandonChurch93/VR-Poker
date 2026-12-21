# B16295 – Motor carry, red only

Base lead/join-b16287 a5cafe3f5b4ae578cb8ac774efe3182dc63be3f2. No production, existing test or stock script edits. Do not integrate a failing test alone. The setup and both attempts exhausted the cap. No typecheck or fix.

## Starts, 21 Dec 2026 MST

- #1 (3/6 min) 04:22, pinned sparse copy, 17 GiB shown. Archived manifest 2711c8ef8df9cac46f3d4573daa3ab9b33e768d0, 15/15 in out/work copy; rechecked before each Vitest invocation.
- #2 (100/200 s) 04:23:20–24, free 17,634,807,808 bytes. 9878151fb468be49317cdf5e597e740cd85e2a02. Exit 1, 437 ms, parser error line 3 from copied display prefixes. Zero tests, not a baseline.
- #3 (100/200 s) 04:23:39–56, free 17,634,738,176 bytes. Removed only the prefixes, checked raw bytes. e880d5ec8a8d48d3fe8e04c804cf9f4b891b1e0c, test blob 9f423689305a79e23b26a2ea9214d50cb616f510, SHA-256 692ce382e0f2929c0a7e2be2fefb2ceabb90c538393abafce75a75956bd57b07. Vitest 4.1.12 exit 1, 13.65 s, one test failed, three soft assertions only.

Both attempts: `node_modules/.bin/vitest run tests/B16295/carry.test.ts`. Test: “carries the one motor back to the table and freezes its release, live and offline”.

## Evidence

Live night.later, seed 1987, two stock $30 in-game purchases, right hand took bought.2; triggered at 1704 and scripted put at its serve coordinates. One play, one stop at 1755, 3 tick fade; hand released, no clip.cut. No edited positions or rows. Instrumented HRTF commands with Opus granule lengths, not hardware or listening. Offline: real shipped audio, isolated emitted motor rows, corresponding shop/things/hands snapshots with local ticks, not an entire exported night. Last active offline goal is the sample before stop, held through the tail. Live measures the same target; the two clocks can differ by a sample at the boundary. No dual transfer measured.

Stdout:

```json
{"startTick":1704,"stop":51,"fade":3,"side":"right","travel":0.6689999999999999,"onset":[0.3486984,0.1120885,0.8608688],"receipt":"bought.2","last":[0.3486984,0.7810885,0.8608688],"live":[0.3486984,0.1120885,0.8608688],"offline":[0.3486984,0.1120885,0.8608688],"liveError":0.6689999999999999,"offlineError":0.6689999999999999,"pcm":"390da3b75de1f3645178dbef513bd329bd564db75bf7f56633bd20c7bf14103f","fixed":"390da3b75de1f3645178dbef513bd329bd564db75bf7f56633bd20c7bf14103f","road":"shipped"}
```

- 168:50 live carry and hold: expected 0.6689999999999999 to be less than 1e-7.
- 169:52 offline carry and hold: expected 0.6689999999999999 to be less than 1e-7.
- 170:42 moving vs fixed: hashes equal. A second in-memory mix of the recorded motion gave the same hash, too.
