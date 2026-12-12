# B7245 Start A forecast & bound (pre-start)

- Tree under test: joined top `0743e0b4e` (clean detached HEAD, nothing of ours on it).
- Command: `timeout 180 npx vitest run tests/page.b3635-reload.test.ts -t "rough: the reload"` (hard bound 180 s; rough only, no film).
- Forecast: rough reload commit 4.5 to 5.6 s (either side of 5 s bar on SwiftShader), Sit offered 8.5 to 10.5 s.
- Stop rule: red on 5 s is a reading (not a stop); hitting the 180 s bound stops and mails immediately.
