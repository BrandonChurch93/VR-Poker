# B6327 Words, Bars, and Forecast: Sal `sal_laughLowerRow` Driven by `src/faces/`

Written Dec 11, 2026 (before any build or draw).
Base tip: `0743e0b4e5e8990add0835022de9bcdd1b7c9ec5` (`agent/whole-game-upper`).
Scratch branch: `scratch/faces-b6327-sal-lower-row` (nothing named, offered, or laid; zero files touched outside `src/faces/`).

## Scope

1. Drive `sal_laughLowerRow` on Sal's laugh solely from `src/faces/live.ts` (`LAUGH_MIX_BY_MAN.Sal.hold.sal_laughLowerRow`) and `src/faces/face.ts` (forwarding `adds.sal_laughLowerRow` into `shapes.sal_laughLowerRow` clamped to `[0, top]`, since `config/showcase.json` line 771 `extras.Sal` does not list `sal_laughLowerRow` and is outside `src/faces/`).
2. Test two weights between `0.5` and `1.0`: **`0.5`** (`dist_b6327_w05`) and **`0.75`** (`dist_b6327_w075`).
3. Render `rough` (`b59581fc`) and `film` (`a461f884`) at the exact B6320 instant (`1080 x 1080`, `preset = night.first`, `line = F1.03`, `frame = 124`, `tick = 248`, `seed = 1987`, eye `(0, 1.25, 0.898)`, aim `(0.00103, -0.09362, 0.01467)` carried by head world matrix, `close = 13.313 deg`, `seat = 70 deg`) with **NO** hook overriding `sal_laughLowerRow`.
4. Count the rendered plain/painted pairs using the first mouth's exact counting tool (`pipeline/mouth/trials/b6320/count_sheet_b6320.py` from `agent/mouth-inside-trials` @ `bea8be8e`), where a lower-row pixel has `G - R >= 40` and `G - B >= 40` in the painted still and not in the plain still.
5. Compose one 6-row blind comparison sheet by random lot (`Copy | A | B`, using a copy of approved R4 F1 on `/dev/shm`, never the file in `references/approved/`), including both a `same_twice` row and a `swapped` row, and send it to `/root/sheet_clerk` on `sheets/faces_owner_nine` with the key to `/root` alone.

## Forecast (before the run, based on `e7325a54` at 0 / 0.5 / 1.0)

At `F1.03` frame `124` (`tick = 248`), `LAUGH_MIX_BY_MAN.Sal.hold` evaluates at `1.0000`, so `hold.sal_laughLowerRow = W` yields exact weight `W` on `head.morphTargetInfluences[at("sal_laughLowerRow")]` and `0.0000` at rest (`frame 0`).

| Tier | View | Weight `0.5` forecast (px / tallest col) | Weight `0.75` forecast (px / tallest col) |
|---|---|---|---|
| `rough` (`b59581fc`) | `close` (`13.313 deg`) | `140–175 px` (point `158 px`), tallest `2–4 px` (point `3 px`) | `1,050–1,450 px`, tallest `8–11 px` |
| `rough` (`b59581fc`) | `seat` (`70 deg`) | `3–8 px` (point `5 px`), tallest `1–2 px` (point `1 px`) | `28–45 px`, tallest `1–3 px` (point `2 px`) |
| `film` (`a461f884`) | `close` (`13.313 deg`) | `890–975 px` (point `932 px`), tallest `9–11 px` (point `10 px`) | `1,750–2,100 px`, tallest `14–16 px` |
| `film` (`a461f884`) | `seat` (`70 deg`) | `26–36 px` (point `31 px`), tallest `1–3 px` (point `2 px`) | `50–68 px`, tallest `2–3 px` |

## Bars

- **B1 (Page-driven weight)**: Without any JS hook touching `morphTargetInfluences`, `sal_laughLowerRow` reads `0.5000 ± 0.001` on the `0.5` build and `0.7500 ± 0.001` on the `0.75` build at frame `124`, and `0.0000` at rest (`frame 0`). All other 25 non-zero laugh weights remain unchanged.
- **B2 (Type check)**: `npx tsc --noEmit` exits `0` on both scratch builds.
- **B3 (Disk & approved kit)**: `0` bytes written to `/`; `/dev/shm >= 1,000 MB` free before and after every step; `references/approved` untouched (`MANIFEST.sha256` 15/15 OK).
