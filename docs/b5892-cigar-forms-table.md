# B5892 Cigar Forms Sums Table (over `ae31794f1`, no build)

Evaluated on committed blobs of `ae31794f1` (`sal-head.film.glb` `eacc94c4`, `sal-head.rough.glb` `d2ad543d`) across:
- `L` = LAUGH (`F1.03` curve idx 13 / take `f124`: `jawOpen=0.3176`, `mouthSmileLeft=0.7686`)
- `S` = SMILE (`SMILE_SHAPES`: `jawOpen=0.2400`, `mouthSmileLeft=0.9000`)
- `P` = SPOKEN (`A1.10` curve idx 49)
- `R` = REST (`{}`)

Camera-projection gap estimate (explicitly an estimate, calibrated to `e92c4d8d6`'s measured `11 px` close dark run at `480x360`, `SEAT_EYE=[0,1.25,0.898]`, `D_cam≈711 mm`):
- `laugh_close` (`fov=14 deg`, `yOff=-0.025`): `2.062 px/mm`
- `laugh_seat` (`fov=38 deg`, `yOff=0.000`): `0.735 px/mm`
- Upper-lip corner underside at laugh: `Y_lip ≈ -69.28 mm` (film) / `-70.27 mm` (rough), vs upper-teeth bottom `UT_Y_min = -75.61 mm` (film) / `-76.06 mm` (rough).
- Gap estimate = `max(0, Y_lip - cigar_top_y_at_corner) * scale`.

## Part 3(a) & 3(c): Laugh, Smile, Spoken, Rest & Box Table

Columns `d/x/b` = `min_dist_to_UT_tri (mm) / tri_crossings / in_UT_AABB_box`.

| Form | `dy_L` (mm) | `dy_S` (mm) | Film L `d/x/b` | Rough L `d/x/b` | Film S `d/x/b` | Rough S `d/x/b` | Film P `d/x/b` | Rough P `d/x/b` | Film R `d/x/b` | Rough R `d/x/b` | Est gap `c/s` F (px) | Est gap `c/s` R (px) | Corner `topY` F/R (mm) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Base `ae31794f1` (ref) | `0.00` | `0.00` | `0.25/154/34` | `0.04/73/9` | `0.01/143/28` | `0.35/76/10` | `0.03/106/26` | `0.17/53/8` | `0.10/150/32` | `0.31/75/10` | `0.0/0.0` | `0.0/0.0` | `-57.9/-57.9` |
| `e92c4d8d6` (`r=0.85, p=+10, msl_y=-0.60`) | `-10.95` | `-12.83` | `1.94/0/3` | `1.16/0/3` | `1.57/0/4` | `0.76/0/3` | `1.13/0/4` | `3.07/0/0` | `0.01/67/21` | `0.38/37/6` | `11.0/3.9` | `11.0/3.9` | `-74.6/-75.6` |
| Outward ride `+X=+6 mm` alone (floor `msl_dy=-20`) | `-15.37` | `-18.00` | `0.35/36/8` | `0.20/26/6` | `0.11/17/5` | `0.02/19/5` | `0.03/106/26` | `0.17/53/8` | `0.10/150/32` | `0.31/75/10` | `8.2/2.9` | `6.1/2.2` | `-73.2/-73.2` |
| Outward ride `+X=+10 mm` alone (floor `msl_dy=-20`) | `-15.37` | `-18.00` | `0.85/0/5` | `0.24/4/4` | `2.47/0/2` | `2.33/0/3` | `0.03/106/26` | `0.17/53/8` | `0.10/150/32` | `0.31/75/10` | `8.2/2.9` | `6.1/2.2` | `-73.2/-73.2` |
| Outward ride `+X=+15 mm` alone (least dy) | `-1.15` | `-1.35` | `0.32/0/8` | `0.40/0/6` | `1.88/0/7` | `2.45/0/4` | `0.03/106/26` | `0.17/53/8` | `0.10/150/32` | `0.31/75/10` | `0.0/0.0` | `0.0/0.0` | `-59.0/-59.0` |
| Yaw `-10 deg` alone (inner back, floor `-20`) | `-15.37` | `-18.00` | `0.01/34/10` | `0.28/31/6` | `0.07/16/6` | `0.60/22/6` | `0.22/128/26` | `0.11/63/8` | `0.06/136/31` | `0.04/82/10` | `8.2/2.9` | `6.1/2.2` | `-73.2/-73.2` |
| Yaw `-20 deg` alone (inner back, floor `-20`) | `-15.37` | `-18.00` | `0.11/42/8` | `0.42/16/5` | `0.10/20/5` | `0.21/9/4` | `0.12/106/23` | `0.29/76/8` | `0.05/145/29` | `0.12/77/10` | `8.2/2.9` | `6.1/2.2` | `-73.2/-73.2` |
| Yaw `+10 deg` alone (inner fwd, floor `-20`) | `-15.37` | `-18.00` | `0.79/33/12` | `0.25/34/6` | `0.50/27/7` | `0.08/22/6` | `0.12/118/27` | `0.02/67/8` | `0.01/144/31` | `0.13/97/10` | `8.2/2.9` | `6.1/2.2` | `-73.2/-73.2` |
| Yaw `+15 deg` alone (inner fwd, floor `-20`) | `-15.37` | `-18.00` | `0.12/62/12` | `0.06/37/6` | `0.15/34/8` | `0.03/37/6` | `0.09/125/27` | `0.02/65/8` | `0.35/129/30` | `0.34/72/10` | `8.7/3.1` | `6.7/2.4` | `-73.5/-73.5` |
| Pitch `0 deg, r=0.85` (least dy) | `-15.18` | `-17.78` | `1.05/0/3` | `0.43/0/5` | `1.39/0/1` | `0.94/0/3` | `0.38/81/21` | `0.01/44/6` | `0.37/90/32` | `0.02/65/10` | `11.6/4.1` | `9.5/3.4` | `-74.9/-74.9` |
| Pitch `+5 deg, r=0.85` (least dy) | `-12.87` | `-15.08` | `1.26/0/6` | `0.55/0/5` | `1.21/0/4` | `0.58/0/5` | `0.30/32/17` | `0.46/35/6` | `0.13/83/26` | `0.52/54/8` | `11.8/4.2` | `9.8/3.5` | `-75.0/-75.0` |
| Pitch `+15 deg, r=0.85` (least dy) | `-9.22` | `-10.80` | `1.51/0/4` | `2.06/0/0` | `1.86/0/4` | `1.41/0/1` | `2.75/0/0` | `5.62/0/0` | `0.08/25/12` | `2.94/16/1` | `9.6/3.4` | `12.6/4.5` | `-73.9/-76.4` |
| Pitch `+20 deg, r=0.85` (least dy) | `-7.69` | `-9.00` | `1.49/0/5` | `3.21/0/0` | `1.42/0/5` | `2.33/0/0` | `4.47/0/0` | `8.10/0/0` | `1.34/0/5` | `5.42/0/0` | `7.5/2.7` | `5.5/1.9` | `-72.9/-72.9` |
| Combo `r=0.85, p=+15, +X=+6 mm` | `-8.45` | `-9.90` | `1.56/0/1` | `1.04/0/3` | `1.04/0/4` | `0.42/0/5` | `2.75/0/0` | `5.62/0/0` | `0.08/25/12` | `2.94/16/1` | `8.0/2.9` | `11.2/4.0` | `-73.2/-75.7` |
| Combo `r=0.85, p=+15, yaw=+10, +X=+6 mm` | `-8.84` | `-10.35` | `1.62/0/2` | `0.81/0/0` | `1.29/0/1` | `0.47/0/3` | `2.29/0/0` | `6.11/0/0` | `0.72/28/12` | `4.38/12/1` | `8.8/3.1` | `12.0/4.3` | `-73.5/-76.1` |
| Combo `r=0.85, p=+15, yaw=-10, +X=+6 mm` | `-8.26` | `-9.68` | `1.83/0/2` | `1.06/0/3` | `1.29/0/3` | `1.03/0/4` | `2.53/0/0` | `5.41/0/0` | `0.06/13/11` | `2.43/24/1` | `7.6/2.7` | `10.8/3.9` | `-73.0/-75.5` |
| Combo `r=0.85, p=+20, +X=+8 mm` | `-6.15` | `-7.20` | `1.88/0/2` | `1.38/0/1` | `1.10/0/3` | `0.37/0/5` | `4.47/0/0` | `8.10/0/0` | `1.34/0/5` | `5.42/0/0` | `5.5/2.0` | `11.9/4.2` | `-72.0/-76.0` |
| Combo `r=0.85, p=+20, +X=+10 mm` | `-5.96` | `-6.98` | `1.83/0/0` | `1.19/0/1` | `0.84/0/1` | `0.50/0/3` | `4.47/0/0` | `8.10/0/0` | `1.34/0/5` | `5.42/0/0` | `5.6/2.0` | `11.5/4.1` | `-72.0/-75.8` |
| `p=+25, r=0.85` (tilts `+5.5 deg` upward!) | `-6.15` | `-7.20` | `1.45/0/3` | `4.35/0/0` | `1.16/0/3` | `3.10/0/0` | `6.10/0/0` | `9.90/0/0` | `3.00/0/0` | `7.81/0/0` | `1.2/0.4` | `0.0/0.0` | `-69.9/-69.9` |
| `3b` Retract `s=-18.8 mm` alone (`dy=0`, stands before UT) | `0.00` | `0.00` | `0.52/0/29` | `1.19/0/7` | `0.67/0/22` | `0.93/0/4` | `0.03/29/24` | `0.05/6/6` | `0.34/0/30` | `0.65/0/10` | `0.0/0.0` | `0.0/0.0` | `-59.1/-59.1` |
| `3b` Retract `s=-16.5 mm` alone (`dy=0`, stands before UT) | `0.00` | `0.00` | `2.80/0/27` | `3.43/0/7` | `2.83/0/22` | `3.21/0/4` | `1.81/0/24` | `2.31/0/6` | `2.63/0/30` | `2.90/0/8` | `0.0/0.0` | `0.0/0.0` | `-59.3/-59.4` |
| `3b+3a`: `r=0.85, p=+15, s=-16.5, dy_below_UT` | `-10.18` | `-11.93` | `3.19/0/0` | `3.39/0/3` | `3.65/0/4` | `3.77/0/2` | `2.68/0/0` | `2.06/0/0` | `1.34/0/17` | `1.65/0/5` | `11.6/4.1` | `11.2/4.0` | `-74.9/-75.7` |

## Part 3(b): Rest Pose (`ride = 0`)

- **Least inner-end retraction along cigar axis** (band middle moved `0.00 mm`, `r=1.0`, `pitch=0`):
  - `s_cut = -18.8 mm` (drawn back `10.1 mm` from inner tip `s=-28.9 mm`, moving `X_min` from `9.90 mm` to `17.75 mm` at rest) gives `REST`: film `0.345 mm / 0 cross / 30 box`, rough `0.652 mm / 0 cross / 10 box`.
  - At `LAUGH` / `SMILE` with `ride = orig`: `0` crossings only because the shaft stands in front of (`+Z`) the upper teeth at `topY = -59.1 mm`; at `SPOKEN` (`A1.10 f49`), `s_cut = -18.8 mm` still cuts upper teeth (`29` film / `6` rough crossings). Drawing back `12.4 mm` (`s_cut = -16.5 mm`, `X_min = 19.5 mm` at rest, `27.6 mm` at laugh) clears `SPOKEN` too (`1.81 / 2.31 mm`, `0` crossings), still standing in front of upper teeth at laugh/smile.
  - **Visibility in open mouth**: YES — at laugh, the open mouth extends to `X ≈ +38 mm`, so an inner end at `X_min = 25.4–27.6 mm` is directly visible inside the open mouth from both laugh cameras.
- **Least inner-end narrowing behind closed lips** (`s < -12 mm`):
  - Requires narrowing to `r_in = 0.15` (a `4 mm` spike; fails the `>= 0.85 C` shaft-breadth bar and shows in the open mouth at laugh).

## Part 4 Gate Verdict: NO BUILD

No form on the untouched head mesh (`ae31794f1`) meets all Part (4) gates while staying visually below the upper teeth and near `L`'s `-10 deg` downward axis:
- Because the head mesh's lifted upper-lip corner (`Y ≈ -69.3 / -70.3 mm`) sits `5.3–6.3 mm` (`11–13 px` at `laugh_close`) above the upper teeth's bottom edge (`UT_Y_min = -75.61 / -76.06 mm`), any cigar positioned below `UT_Y_min` exposes a `> 4 px` dark corner gap.
- **Which bar gives way least**: on `Pitch +20 deg, r=0.85` (`dy_L = -7.69 mm < 8.96 mm`), all four poses (`L, S, P, R`) pass `>= 0.3 mm` & `0` crossings with `0.97 C` breadth and `0.00 mm` rest band shift, and the **laugh dark-gap bar (`<= 4 px`) gives way least** (est. `7.5 px` film / `5.5 px` rough at close, `2.7 / 1.9 px` at seat; whole box `5` film / `0` rough; note rest axis flattens from `-19.5 deg` to horizontal `~+0.5 deg` vs `L`'s `-10.4 deg`).
