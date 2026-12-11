# B6336 (3)–(4): Out-of-Mask Texel & Vertex Readback and Stills Pixel-Diff Counts (B2735 (3) Trial 1)

Base commit: `0743e0b4e`
Trial 1 scratch GLBs (under `/dev/shm/brandon_sal/b6309/` only, NOT committed):
- `sal-head.film.glb`: `5,450,976 B`, `sha256 = fff8caf16b9a7a4bf7c1e9ab48ea086a0ee13762746538a7260bb27e4d7252d0`
- `sal-head.rough.glb`: `3,354,412 B`, `sha256 = b1f009cd8f7334bd02d1d17dababa6f40bf2c1f0796ace4006e926779dc20df4`

## B6336 (4): Out-of-Mask Texel and Vertex Readback

### Film (`sal-head.film.glb` vs `0743e0b4e`)
- Embedded images: `7` images (`5,734,400` total texels across `256x256`, `256x256`, `256x128`, `256x256`, `2048x2048`, `1024x1024`, `512x512`).
- Byte-diff images: `0` (`bytes_identical = True` on all `7`).
- Changed texels: `0` (`max_diff = 0`).
- Rest vertex attributes (`POSITION`, `NORMAL`, `TEXCOORD`, `_PART`, etc.): `0` vertices changed.
- Other `48` morph targets: `0` vertices changed.
- Four edited morph targets:
  - `eyeSquintLeft`: `1,077` in-mask vertices changed, `0` out-of-mask vertices changed.
  - `eyeSquintRight`: `1,002` in-mask vertices changed, `0` out-of-mask vertices changed.
  - `cheekSquintLeft`: `193` in-mask vertices changed, `0` out-of-mask vertices changed.
  - `cheekSquintRight`: `194` in-mask vertices changed, `0` out-of-mask vertices changed.
- Total out-of-mask vertices changed: `0` (`_PART 1..5` changed: `0`).

### Rough (`sal-head.rough.glb` vs `0743e0b4e`)
- Embedded images: `7` images (`2,490,368` total texels across `512x256`, `256x256`, `1024x1024`, `256x256`, `256x256`, `1024x1024`, `256x256`).
- Byte-diff images: `0` (`bytes_identical = True` on all `7`).
- Changed texels: `0` (`max_diff = 0`).
- Rest vertex attributes: `0` vertices changed.
- Other `48` morph targets: `0` vertices changed.
- Four edited morph targets:
  - `eyeSquintLeft`: `715` in-mask vertices changed, `0` out-of-mask vertices changed.
  - `eyeSquintRight`: `762` in-mask vertices changed, `0` out-of-mask vertices changed.
  - `cheekSquintLeft`: `193` in-mask vertices changed, `0` out-of-mask vertices changed.
  - `cheekSquintRight`: `197` in-mask vertices changed, `0` out-of-mask vertices changed.
- Total out-of-mask vertices changed: `0` (`_PART 1..5` changed: `0`; protected rough vertices `{3778, 3779, 3799, 3806, 3760, 3891, 3734}` changed: `0`).

## B6336 (3): Rendered Stills Pixel-Diff Counts (Base vs Trial 1)
All 16 stills (`{film, rough} x {F1.03, D2.10} x {base, trial1}` at close `320x240` `13.3 deg` fov and seat `1280x720`) live under `/dev/shm/brandon_sal/b6309/`:

| Scale | Tier | Pose | Size | `diff > 0` | `diff > 4` | `diff > 16` | `max` |
|---|---|---|---:|---:|---:|---:|---:|
| close (13.3 deg) | film | F1.03 | `320x240` | `761` | `236` | `95` | `121` |
| close (13.3 deg) | film | D2.10 | `320x240` | `6,317` | `1,598` | `452` | `247` |
| close (13.3 deg) | rough | F1.03 | `320x240` | `618` | `126` | `57` | `161` |
| close (13.3 deg) | rough | D2.10 | `320x240` | `6,222` | `1,549` | `396` | `240` |
| seat (drawn 1:1) | film | F1.03 | `1280x720` | `214` | `57` | `20` | `68` |
| seat (drawn 1:1) | film | D2.10 | `1280x720` | `1,634` | `392` | `112` | `245` |
| seat (drawn 1:1) | rough | F1.03 | `1280x720` | `163` | `44` | `16` | `78` |
| seat (drawn 1:1) | rough | D2.10 | `1280x720` | `1,515` | `428` | `127` | `147` |

## Blind Sheet
- Path: `notes/b6336_sal_b2735_blind_sheet.png` (`1080x2064`, `1,657,481 B`).
- Contains copy of approved laughing face (`VR Poker - R4 F1 - 2400x1792.png` top-right quadrant; temporary copy deleted after compositing; `references/approved/` untouched) at the left (`Ref`), both tiers (`film` and `rough`), close and drawn 1:1 seat rows, one same-twice control row, and one swapped-repeat control pair, all ordered by cryptographic lot.
- Key is NOT committed or pushed; mailed to `/root` apart from the sheet path.
