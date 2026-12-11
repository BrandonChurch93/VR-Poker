# B6523 (4)–(5) / B6521 (2e): Sal Eye Marks at 2x Draw Size (`640×480`) — Forecast Pushed First

Status: **SCRATCH ONLY — FORECAST PUSHED BEFORE RUN** (B5290 (2), B6523 (5)). No head file, weight, test of record, or `src/` line changed.
Repo: `agent/tripo-heads-in-game` (`c6afede2f05a744a56fac20bff3817c676bd317c`); line: `tests/faces.shapes-left-out`.
Tip under test: `0743e0b4` (`sal-head.film.glb` sha256 `a461f884fc73ff3e70d25a894b15b998620e3c34f47cb883f8167fefc495b351`, `sal-head.rough.glb` sha256 `b59581fc60e6c303bd4b9fd8b76795bac9d6bf40f496bfe723a383b9d8a00a54`).

## B6523 (4) Note Beside 1x Scratch Row `2d1841a88` (`320×240`, `IOD ≈ 145.3 px`)
- Confirmed: on the 1x stills, `1` whole pixel = `94 / 145.28 = 0.647 px @ 94`.
- `rough F1.03 L = 7.76 px` (`12` whole px) and `rough F1.03 R = 8.41 px` (`13` whole px); the lower marks `7.95` and `8.48 px` fall at `12.29` and `13.11` native px.
- Both REDs (`-0.19 px` on L, `-0.06 px` on R) are under one step (`0.647 px`) of the 1x reader. The 1x row stays RED by name on scratch.

## Marks (Unchanged from B6483 / B6498 (2), Ruled Anchor `70% mean(first, last)`, `IOD = 94`)
- `rest L`: `[13.20, 15.00]`
- `rest R`: `[12.53, 15.66]`
- `F1.03 L`: `[7.95, 9.75]`
- `F1.03 R`: `[8.48, 10.28]`
- `D2.10` hold: printed beside, no bar.

## Pre-Run Forecast at 2x Size (`640×480`, `IOD ≈ 290.5 px`, `1` native px `≈ 0.324 px @ 94`)
Halving the quantization step from `0.647` to `0.324 px @ 94` resolves whether `rough F1.03` sits truly below `7.95 / 8.48` or was rounded down by the 1x step:
- `film rest L/R`: expected **INSIDE** (`~14.6–15.0 / ~14.6–15.1 px`), with `film rest L` tight near the `15.00` upper edge (was `14.88`, `+0.12 px` at 1x — could cross `+0.1..+0.2 px` over `15.00` if `23` 1x px becomes `47` 2x px).
- `film F1.03 L/R`: expected **INSIDE** (`~8.3–8.8 / ~9.4–10.0 px`).
- `rough rest L/R`: expected **INSIDE** (`~13.5–14.1 / ~14.5–15.1 px`).
- `rough F1.03 L/R`: forecast **borderline / likely INSIDE or within 1 half-step (`~0.32 px`) of `7.95 / 8.48`**: `~7.76–8.41 px` on L (`24–26` 2x px) and `~8.41–9.06 px` on R (`26–28` 2x px); any cell outside `[lo, hi]` will be reported RED by name.
- `D2.10` hold (no bar): `film ~8.4 / ~9.7 px`, `rough ~8.4 / ~9.0 px`.
