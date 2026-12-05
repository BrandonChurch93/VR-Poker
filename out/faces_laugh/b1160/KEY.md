# B1160 Blind 3x Sheet Key (For Lead Only)

All three sheets are 4x3 grids (12 tiles, left-to-right, top-to-bottom) evenly spaced across each laugh line at 3x zoom from the player's seat (`[0, 1.25, 0.898]`), rough tier, JPEG q90, with zero captions, names, or numbers in the images.

- Base tree (scratch merge, unpushed): `origin/agent/whole-game-scratch-fd6285a4` (`fd6285a4`) + face commits `6022e0af6` and `5d7e8073c` (`agent/faces-laugh`)
- Face commit: `5d7e8073c1175a5ba0de3e54f041667796011510`

| Sheet file | Man | Line | Head branch & pushed tip used | Clip file | 12 tile ticks (60 Hz; laughStartTick = 1230) |
| --- | --- | --- | --- | --- | --- |
| `sheet_A.jpg` | Sal | `F1.03` (8.89 s, 30 pulses) | `agent/blender-look` @ `3c669c74e` (note: `6d8971dd` and `2037e4b0` landed after Sal's render with identical shape keys and laugh/smile/eye metrics) | `sal_F1.03_laugh_rough_seat.mp4` | 1252, 1297, 1341, 1386, 1430, 1474, 1519, 1563, 1608, 1652, 1697, 1741 |
| `sheet_B.jpg` | Vince | `C6.21` take C (3.91 s, 16 pulses) | `agent/head-vince` @ `89f6474fa` (includes `25cc6b5e`) | `vince_C6.21_laugh_rough_seat.mp4` | 1240, 1259, 1279, 1298, 1318, 1338, 1357, 1377, 1396, 1416, 1435, 1455 |
| `sheet_C.jpg` | Donnie | `F1.33` (7.93 s, 32 pulses) | `agent/head-donnie` @ `0011d5b03` | `donnie_F1.33_laugh_rough_seat.mp4` | 1250, 1289, 1329, 1369, 1409, 1448, 1488, 1528, 1567, 1607, 1647, 1686 |
