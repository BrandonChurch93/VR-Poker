# B7648 Stop Paper — Pre-Still Served-Text Guard Caught `0.04` -> `.04` / `0.068` -> `.068`

- Pre-launch commit: `31ce651f2993c0b793d6f3c9ac691ecd94910ec7` (`agent/world-light-b7623-paper`).
- Run outcome (MEASURED from `/dev/shm/b7648_out/run.log`):
  - `EXIT_CODE=3` at `0.11 s`; **0 stills drawn**; Chromium never launched; no retry.
  - Log line: `PRECHECK served /src/world/lights.ts len=265542 n1=1 n2=1 n3=1 n4=0 n5=0 n6=1`
  - Dumped served text: `/dev/shm/b7648_out/served_lights_miss.js`
  - Resources: `memBefore=5,889 MB`, `memAfter=5,968 MB`, `/` free `1,869 MB`, `/dev/shm` free `2,785 MB`, `pgrep = 0` before and after.
- Exact cause (MEASURED from `/dev/shm/b7648_out/served_lights_miss.js`):
  - Vite/esbuild strips the leading `0` on decimal literals when serving `/src/world/lights.ts`:
    - Line `224`: `capStart: .04,` (was `capStart: 0.04,` in TS source line `220`)
    - Line `225`: `capKnee: .068,` (was `capKnee: 0.068,` in TS source line `221`)
  - All other 4 patterns (`OLD_UP`, `OLD_BOUNCE`, `OLD_DONNIE_L`, `OLD_LAMP_SHADOW`) matched `count = 1` in the served JS (`n1=1 n2=1 n3=1 n6=1`).
- Ready fix (NOT launched; awaiting a new grant):
  - Set `OLD_CAP_START = "capStart: .04,"` (verified `count = 1` in served JS, line `224`) and `OLD_CAP_KNEE = "capKnee: .068,"` (verified `count = 1` in served JS, line `225`).
