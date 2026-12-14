# Forecast: B7903 Item 2 — ONE Rough Room Still at Sal `sal.action.sip.3` Step 13

- **Ruling**: B7903 Item 2 (ONE rough still of the room, `1280x720`, 1 PNG, at `sal.action.sip` 1, 2 or 3 at the step where Sal's right hand stands highest at his mouth by file; nothing typed in game code; bound `90 s`, cut at bound; no retry).
- **Choice and why (`MEASURED` by file + `startNight`)**: **`sal.action.sip.3`**, **`step 13`** (`src/scenes/sal/built/cigar.json` `out: 13`, `record.seated.film.json` `handOverMouthLineM.R = +71.2 mm`, identical peak height to `sal.action.sip.1` step 12 and `sal.action.sip.2` step 14). Reached by stepping alone via `preset=night.first`, `seed=39`, `window.vrPoker.step(152)` (`tick 152`, `actionSince 100`, `actionUntil 332`) — chosen because it takes only `152` ticks from tick `0` (`< 0.1 s` of stepping, earliest of the three sips found) and both Vince (`idle`) and Donnie (`idle`) are seated calmly for reading all three men's hand and neck boxes on the same still.
- **Code under draw**: Committed `38ed4dcb91` (`src/world/lights.ts` loaded via `baseLightsPlugin` from `/tmp/lights_base_07307998.ts`, sha256 `c88f4c34d0bfc055`), `room.v1`, `tier=rough`, `1280x720`, 1 PNG written to `/dev/shm/b7903_sal_sip_out/sal_sip3_s13_room_rough.png`, Vite reusing `/tmp/b7880_vite_rough/base`.
- **Pre-start gates (`MEASURED` 2:54 PM MST)**: `MemAvailable = 6,904 MB` (`>= 3,000 MB`), `/` = `1,375 MB` free (`>= 1,000 MB`), `/dev/shm` = `3,706 MB` free (`>= 300 MB`), `pgrep = 0`.

## Falsifiable Forecasts (`RECKONED`)
- **F1 (wall time)**: Total run `< 45 s` (well under the `60 s` stop-gate and `90 s` hard bound; B7884 drew 2 rough room stills in `41.02 s`).
- **F2 (memory and disk)**: Minimum `MemAvailable >= 4,500 MB` during the run; `/` free stays `>= 1,350 MB` after close.
- **F3 (Sal pose and raised hand burnt px)**: Stepping reaches `sal.action.sip.3` `step 13` (`tick 152`, `action === "sip"`, `variant === 2`), and Sal's raised right-hand box has `<= 5.0%` burnt pixels (`max(R,G,B) == 255`), reported beside bench `puff_reach`'s `0 of 15,481` and `243` as ANOTHER POSE.
- **F4 (Sal neck vs hand rough sRGB)**: Sal's neck box sRGB mean is brighter than his raised right hand, and all room-lit sRGB means land below the bare pre-lighting albedo sRGB equivalents in `958f58d5e1`.
- **F5 (Vince & Donnie boxes)**: Vince hand/neck, Donnie hand/neck (`[1090, 315, 1126, 328]`), and `donnie_throat [1095, 321, 1111, 336]` all read with `<= 5.0%` burnt pixels (`NOT BURNT`).
- **F6 (exit and cleanup)**: `exit 0`, 1 PNG `1280x720` written under `/dev/shm/b7903_sal_sip_out/`, `pgrep = 0` after close.
