# B6300 (4): Pixel-Diff Readback — Film Base `0743e0b4e` vs Trial 2 `8fee6bc3`

Date: Fri Dec 11 2026 (MT)
Branch: `scratch/sal-sockets-b1900-paper`
Nothing written to `/`; seat stills kept under `/dev/shm/brandon_sal/b6300/`.

## 1. Miss First (Found by This Diff)
- Both `eyes` (`68,639 px` / `16.76%` of `640x640`, `max = 7` levels) and `seat` (`2,699 px` / `0.293%` of `1280x720`, `y = 183..345`, `max = 4` levels) had far more changed pixels outside the socket boxes than our forecast (`1,500–5,000 px` on `eyes`, `15–80 px` on `seat`).
- Cause: inspecting `img[4]` (`sal_mended_albedo_film`, `2048x2048`) shows `1,021,792` texels (`24.36%` of the texture) changed by `>= 1` level (`482,115 > 1`, `106,479 > 2`, `max = 13`) because `mend_sal_sockets_b6291.py` ran `srgb_to_lab` -> `lab_to_srgb` and blended across the whole `y in [-0.008..0.026]` UV mask without hard-copying original bytes where `mask == 0`. Forehead remained untouched (`fh_max_rgb_diff = 0`).

## 2. Measured Pixel Diffs (Max RGB Channel Difference per Pixel, `strength = 0.36`)

| Still | Region | Pixels | `diff >= 1` | `> 1` | `> 2` | `> 4` | Max (levels) | Mean (all px) | Mean (changed px) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `eyes` (`640x640`) | whole still | `409,600` | `68,639` (`16.76%`) | `16,655` | `5,749` | `84` | `7` | `0.2252` | `1.344` |
| `eyes` (`640x640`) | `sockL [155, 210, 240, 238]` | `2,380` | `2,140` (`89.92%`) | `618` | `133` | `0` | `4` | `1.2176` | `1.354` |
| `eyes` (`640x640`) | `sockR [390, 210, 475, 238]` | `2,380` | `2,221` (`93.32%`) | `1,004` | `414` | `0` | `4` | `1.5542` | `1.665` |
| `seat` (`1280x720`) | whole still | `921,600` | `2,699` (`0.293%`) | `490` | `153` | `0` | `4` | `0.00364` | `1.244` |
| `seat` (`1280x720`) | `seat_sockL [604, 229, 632, 241]` | `336` | `245` (`72.92%`) | — | `60` | `0` | `3` | `1.440` | — |
| `seat` (`1280x720`) | `seat_sockR [648, 228, 673, 241]` | `325` | `242` (`74.46%`) | — | `93` | `0` | `4` | `1.665` | — |

## 3. Whether the Change Can Be Told from the Seat
- From the seat's eye (`1280x720`), `0` pixels anywhere in the frame differ by `> 4` levels; inside Sal's two `~28x12` / `~25x13` px socket strips, max diff is `3` / `4` RGB levels (`mean 1.44 / 1.67` levels) at constant luminance (`<= 0.04 L*`). The change cannot be told at drawn size from the seat.
