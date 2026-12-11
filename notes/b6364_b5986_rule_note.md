# B6364 / B5986 (2) Rule Note and Miss Record

Date: Fri Dec 11, 2026 (MT)
Commit referenced (left untouched, not rewritten): `0059f4f44` (`notes/b6336_sal_b2735_blind_sheet.png`)

## Miss Named
- My miss against **B5986 (2)**: `notes/b6336_sal_b2735_blind_sheet.png` at `0059f4f44` included a `320x240` `Ref` column cut from a temporary `/dev/shm` copy of `references/approved/VR Poker - R4 F1 - 2400x1792.png` (box `(1420, 40, 2220, 640)`, resized with `PIL.Image.Resampling.LANCZOS` to `320x240`).

## Standing Rule (B5986 (2))
- **No copy of an approved picture (or any crop/resized pixels from one) goes into any commit.**
- When an approved picture is needed beside a blind sheet, send it to the clerk **as a recipe only** — the file name, the crop box, and the target size/resampling — never as committed pixels.
- Future blind sheets committed to git contain only the randomized trial/base cells (and controls), with zero approved-picture pixels.
