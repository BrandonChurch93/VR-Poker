# B6300 (4): Pixel-Diff Forecast — Film Base `0743e0b4e` vs Trial 2 `8fee6bc3`

Date: Fri Dec 11 2026 (MT)
Branch: `scratch/sal-sockets-b1900-paper`
Nothing written to `/`; seat stills drawn strictly under `/dev/shm/brandon_sal/b6300/`.

## Forecast (Written Before Running)
1. **`eyes` close still (`640x640 = 409,600 px`, `strength = 0.36`, `film_before.png` vs `film_trial2.png`)**:
   - **Whole still**: only the masked brow-to-lid socket skin band on both eyes differs: ~`1,500–5,000 px` (`~0.4–1.2%` of the frame) with max channel diff `>= 1` level; max diff ~`6–12` levels (pure `-3.5 deg` Lab hue shift at `dL = 0`); mean max-channel diff across the whole frame ~`0.02–0.10` levels.
   - **Inside `sockL [155, 210, 240, 238]` (`2,380 px`) and `sockR [390, 210, 475, 238]` (`2,380 px`)**: ~`400–1,100 px` differ per box (the lit skin pixels below the brow hair); max diff ~`5–10` levels; mean diff inside each box ~`0.8–2.5` levels.
2. **Seat's eye still (`1280x720 = 921,600 px`, `preset=hand.before-draw`, `seed=1987`, `tier=film`, `strength = 0.36`)**:
   - **Whole still**: Sal's brow-to-lid strips subtend only ~`15–80 px` total (`< 0.01%` of `921,600 px`); max diff ~`3–8` levels; mean diff across the whole frame `< 0.002` levels.
   - **Inside Sal's projected socket boxes (from the seat)**: only a few dozen pixels differ by ~`2–8` levels (`~1–4` levels mean inside the tight socket box) — **not tellable at drawn size from the seat's eye**.
