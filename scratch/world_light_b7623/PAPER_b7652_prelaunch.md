# B7652 Pre-Launch Paper: 2-Line Script Diff, Served-Text Counts, Outcomes A-D & Recast Forecast

- Branch: `agent/world-light-b7623-paper`, base `07307998cb2eca1b0b812caa47e09c7a6c1c002a`.
- Guard check on B7652 (STATED): all hashes (`31ce651f29`, `015dcc8208`, `4e024613f4`), line numbers (`220`, `221`, `224`, `225`, `181`, `1646-1648`), and numbers (`4,388 MB`, `0.11 s`, `exit 3`) in B7652 match our pushed papers.

## Script diff (`git diff --numstat`: `2 2 scratch/world_light_b7623/run_b7648.mjs`)

- `-const OLD_CAP_START = "capStart: 0.04,";`
- `+const OLD_CAP_START = "capStart: .04,";`
- `-const OLD_CAP_KNEE = "capKnee: 0.068,";`
- `+const OLD_CAP_KNEE = "capKnee: .068,";`

## Six pattern counts of record in Vite-served `/src/world/lights.ts` (`/dev/shm/b7648_out/served_lights_miss.js`)

| Pattern | Served count | Served line | File line (`src/world/lights.ts`) |
| --- | --- | --- | --- |
| `OLD_UP` | `1` | `1353` | `1643` |
| `OLD_BOUNCE` | `1` | `1354` | `1645` |
| `OLD_DONNIE_L` | `1` | `1356` | `1652` |
| `OLD_CAP_START` (`capStart: .04,`) | `1` | `224` | `220` |
| `OLD_CAP_KNEE` (`capKnee: .068,`) | `1` | `225` | `221` |
| `OLD_LAMP_SHADOW` (`lamp.castShadow = true;`) | `1` | `791` | `908` |

## Outcomes A, B, C (unchanged) + D (added)

- **Outcome D (checked first)**: `over_R` darker on `over_nocap` than on `over_changed`, or black/broken px in a box — report first and call nothing from that still.
- **Outcome A** (`capSnippet` dominant): on `over_nocap`, `over_R` jumps from `(151, 83, 55)` into `(185-230, 115-150, 80-115)`, `over_L` rises modestly (`p10` lifts off `147`), and linear L/R (`lin_px`) drops from `(1.700, 2.577, 3.544)` to `<= (1.25, 1.35, 1.45)` in all three channels, with `over_nocap_noshadow` moving L/R by `< 0.15`.
- **Outcome B** (overhead lamp shadow major alongside `capSnippet`): `over_nocap` leaves L/R `> 1.35` in at least one channel, and `over_nocap_noshadow` drops L/R by `>= 0.25` into `<= (1.25, 1.25, 1.25)`.
- **Outcome C** (neither): `over_nocap_noshadow` still leaves L/R `> 1.35` in any channel.

## Recast forecast & bound (written before start)

- **Memory low forecast**: **`~4,400 MB`** (`4,200–4,650 MB`, vs `1,600 MB` rough stop floor) — recast from START 4's print (`4,388 MB` at `/dev/shm/b7623_out/run.log` lines `21` and `361`); this run draws the same two fresh-load `2720 x 1530` `over` stills where START 4 hit its `4,388 MB` low, differing only by omitting the two smaller `1280 x 720` `room.v1` stills that followed.
- **Root `/` free low forecast**: **`>= 1,860 MB`** (stop floor `1,000 MB`; stills stay on `/dev/shm`).
- **Seconds & bound**: `48 s` low / `75 s` high; **bound `94 s` kept** because START 4's `/dev/shm/b7623_out/run.log` line `21` completed both fresh-load `2720 x 1530` `over` stills in `totalSec=57.36s`.
