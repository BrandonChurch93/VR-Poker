# B7215 (2) Pre-Start Forecast — Sal Laugh `eyeSquint` Alone

- Base commit: `0743e0b4e5e8990add0835022de9bcdd1b7c9ec5` (note: B7215 (3) named `c6afede2`, which is `agent/tripo-heads-in-game` and predates `LAUGH_MIX_BY_MAN.Sal` A1 and `Z132`; per the standing guard rule, this scratch branch is cut from `0743e0b4e`).
- `agent/tripo-heads-in-game` commit: `c6afede2f05a744a56fac20bff3817c676bd317c`.
- Trial weights (`src/faces/live.ts`, `LAUGH_MIX_BY_MAN.Sal` only; `cheekSquint` stays `0.6` hold / `0.0` pulse; brows and mouth untouched):
  - `hold`: `eyeSquintLeft: 0.15`, `eyeSquintRight: 0.15`
  - `pulse`: `eyeSquintLeft: 0.10`, `eyeSquintRight: 0.10` (peak sum `0.25`)

## Copy of F1 Reference Measures (`MEASURED` on `/tmp/b7215_f1_copy.png`, top-right laugh quadrant, native `IOD = 187 px`, reader band `+-2 px`)
- Eye opening height: `19 px +- 2 px` (viewer-L / Sal R), `18 px +- 2 px` (viewer-R / Sal L) — scaled to `IOD = 170 px` close still: `17 px +- 2 px` / `16 px +- 2 px`.
- White beside iris (L + R sum along eye midline): `20 px +- 2 px` (viewer-L / Sal R), `20 px +- 2 px` (viewer-R / Sal L) — scaled to `IOD = 170 px`: `18 px +- 2 px` / `18 px +- 2 px`.

## Forecast: Base (`eyeSquint 0.00`) vs Trial (`hold 0.15`, `peak 0.25`) (`STATED`, with `MEASURED` base from B7187 `640x480` stills)
- **Film close (`640x480`, `IOD ~ 170 px`)**:
  - Opening height: base `16–18 px +- 2 px` -> trial hold (`0.15`) `14–16 px +- 2 px`, trial peak (`0.25`) `12–15 px +- 2 px` (point of light stays visible on both eyes).
  - White beside iris: base `20–26 px +- 2 px` -> trial hold `16–22 px +- 2 px`, trial peak `14–20 px +- 2 px`.
- **Rough close (`640x480`, `IOD ~ 170 px`)**:
  - Opening height: base `14–16 px +- 2 px` -> trial hold `12–14 px +- 2 px`, trial peak `11–13 px +- 2 px` (point of light stays visible on both eyes).
  - White beside iris: base `22–28 px +- 2 px` -> trial hold `18–24 px +- 2 px`, trial peak `16–22 px +- 2 px`.
- **Film seat (`640x480`, `IOD ~ 44 px`)**:
  - Opening height: base `4 px +- 2 px` -> trial hold `3–4 px +- 2 px`, trial peak `3 px +- 2 px`.
  - White beside iris: base `6–8 px +- 2 px` -> trial hold `5–7 px +- 2 px`, trial peak `4–6 px +- 2 px`.
- **Rough seat (`640x480`, `IOD ~ 43 px`)**:
  - Opening height: base `3–4 px +- 2 px` -> trial hold `3 px +- 2 px`, trial peak `2–3 px +- 2 px`.
  - White beside iris: base `6–8 px +- 2 px` -> trial hold `5–7 px +- 2 px`, trial peak `4–6 px +- 2 px`.

## Bounds Named Before Starts (B7215 (3)-(4))
- Start 1 (`npx tsc --noEmit`): bound `60 s`.
- Start 2 (`npx vitest run tests/faces.sal-laugh-iris.test.ts` — note: `tests/faces.head.sal.test.ts` does not exist in `tests/`): bound `60 s`.
- Start 3 (`npx vitest run tests/faces.laugh-squeeze.test.ts`): bound `90 s`.
- Start 4 (ONE browser start: `dist` build + single Playwright page rendering base and trial on film and rough, close and seat, hold and peak, plus one film even-light still via in-page neutral lighting toggle): bound `300 s`.
