# B7418 (7) Blind Sheet Row-by-Row Pixel Differences (By Row Number Alone)

- Sheet commit: `caf403a6010edaa5185543f12feaee93508991a5` (`origin/scratch/faces-b7357-vince-chin-teeth-read`)
- Sheet path: `pipeline/faces/b7376_stills/vince_laugh_blind_sheet_6rows.png`
- Sheet sha256: `603997833c9c8bf81b4aba75079476eb95a907d5e5e943c9b23bcadfcc3515a8`
- Threshold: `max(|rL - rR|, |gL - gR|, |bL - bR|) > 16` across each `320x240` cell (`MEASURED`).
- No side identity, tier, camera, or lot key is named.

| Row | diffPx (> 16) | Box (xMin, yMin)..(xMax, yMax) | Greatest channel diff |
| --- | ---: | --- | ---: |
| Row 1 | 0 | none | 0 |
| Row 2 | 1794 | (46, 28)..(279, 236) | 188 |
| Row 3 | 1134 | (69, 84)..(251, 239) | 180 |
| Row 4 | 1794 | (46, 28)..(279, 236) | 188 |
| Row 5 | 1335 | (66, 42)..(252, 239) | 219 |
| Row 6 | 1913 | (44, 27)..(278, 239) | 219 |
