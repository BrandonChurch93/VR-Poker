# B6498 (5): Vince (F2) & Donnie (F3) Eye Marks — Ruled Anchor, Copy Audit & Pre-Run Forecast

Status: **SCRATCH ONLY — MARKS & FORECAST PUSHED BEFORE ANY HEAD IS READ** (B5290 (2), B6498 (5)).
No test of record, weight, head file, or `src/faces/` line changed.
Repo: `agent/tripo-heads-in-game` (`c6afede2f05a744a56fac20bff3817c676bd317c`); line: `tests/faces.shapes-left-out`.

## Copy Audit (F2 Vince & F3 Donnie, MEASURED from `/dev/shm` copies)
- **F2 (Vince)**: Rest (TL, `IOD = 167.20 px`, `1 nat px = 0.56 px @94`) and Laugh (TR, `IOD = 165.65 px`, `1 nat px = 0.57 px @94`) both show sharp lid rims and clean dark eye valleys (`R - B = 15..22`) between warm lid skin above and below (`R - B = 76..88`). All 4 cells carry the ruled anchor (`0` cells NOT MEASURED).
- **F3 (Donnie)**: Rest (TL, `IOD = 153.75 px`, `1 nat px = 0.61 px @94`) and Laugh (TR, `IOD = 151.71 px`, `1 nat px = 0.62 px @94`) both show sharp lid rims and clean dark eye valleys (`R - B = 6..22`) between warm lid skin above and below (`R - B = 71..97`). All 4 cells carry the ruled anchor (`0` cells NOT MEASURED).
- Note: on paler studio-lit cells (`F2 rest`, `F3 rest L`, `F3 laugh L`), lid skin peaks at `R - B = 71..79` (just below `80`), so the ruled anchor's local lid-skin peak fallback (`[cy - 24, cy - 5]` / `[cy + 5, cy + 34]`, same rule as `F1 rest R`) applies cleanly with `0.00..0.62 px` spread across all 3 columns.

## Eight Marks by the Ruled Anchor (`70%` of `mean(first, last)` skin boundary, `IOD = 94 px`)

### Vince (F2)
- `rest L`: middle **`14.05`** (`x=679: 14.05`, `x=682: 14.05`, `x=685: 14.62`), spread `0.56`, hw `0.90` -> **`[13.15, 14.95]`** (F2 min margin `+0.34 px`).
- `rest R`: middle **`13.49`** (`x=512: 14.05`, `x=515: 13.49`, `x=518: 14.05`), spread `0.56`, hw `0.90` -> **`[12.59, 14.39]`** (F2 min margin `+0.34 px`).
- `C6.21 L`: middle **`7.38`** (`x=1879: 7.38`, `x=1882: 7.38`, `x=1885: 7.38`), spread `0.00`, hw `0.90` -> **`[6.48, 8.28]`** (F2 min margin `+0.90 px`).
- `C6.21 R`: middle **`8.51`** (`x=1713: 7.38`, `x=1716: 8.51`, `x=1719: 7.94`), spread `1.13`, hw `1.13` -> **`[7.38, 9.65]`** (F2 min margin `+0.00 px`).

### Donnie (F3)
- `rest L`: middle **`15.90`** (`x=671: 15.90`, `x=674: 15.90`, `x=677: 15.90`), spread `0.00`, hw `0.90` -> **`[15.00, 16.80]`** (F3 min margin `+0.90 px`).
- `rest R`: middle **`15.28`** (`x=517: 15.28`, `x=520: 15.28`, `x=523: 15.90`), spread `0.61`, hw `0.90` -> **`[14.38, 16.18]`** (F3 min margin `+0.29 px`).
- `F1.33 L`: middle **`11.15`** (`x=1870: 10.53`, `x=1873: 11.15`, `x=1876: 11.15`), spread `0.62`, hw `0.90` -> **`[10.25, 12.05]`** (F3 min margin `+0.28 px`).
- `F1.33 R`: middle **`11.15`** (`x=1719: 11.15`, `x=1722: 11.15`, `x=1725: 11.15`), spread `0.00`, hw `0.90` -> **`[10.25, 12.05]`** (F3 min margin `+0.90 px`).

## Pre-Run Forecast on Tip `0743e0b4` (never read before)
- **Vince (`C6.21`)**: Rest eyes forecast near `[13.15, 14.95]` / `[12.59, 14.39]`; `C6.21` laugh peak is a tighter squint (`7.38 / 8.51` on F2) and `C6.21.json` has modest `eyeSquintLeft ~ 0.12` / `cheekSquint ~ 0.41`, so built Vince at `C6.21` peak is forecast **RED (too open)** on at least one tier/eye.
- **Donnie (`F1.33`)**: Rest eyes forecast near `[15.00, 16.80]` / `[14.38, 16.18]`; `F1.33` laugh peak (`cheekSquint 0.83`, `mouthSmile 0.69`, `eyeSquint 0.17`) is forecast **near or slightly outside** `[10.25, 12.05]` on rough/film (possible RED on one or more laugh cells).
- Any red cell will be reported by name with exact px delta; any unforecast red reported at once.
