# B6457 (3) — Read-Only File Results: Lower-Lip Rim Shapes, Least `sal_laughLowerRow` Weight, and Right-Eye Hold Divergence (`0743e0b4`)

Forecast pushed first at `8627da68a`. By file alone, no trial, no head file changed, no draw.

## (3)(a) Lower-Lip Rim Per-Shape Table at `F1.03` Peak (`0743e0b4` Film) and Least `sal_laughLowerRow` Weight

Exact `+Y` move (`w * dY`, in mm) of every active `F1.03` peak shape (`|dY| >= 0.005 mm`) at the exact front lower-lip rim crest edge at the three interior break places (`x = -18.0`, `-13.0`, `+0.5 mm`):

| Shape | Weight `w` | `x = -18.0 mm` (mm) | `x = -13.0 mm` (mm) | `x = +0.5 mm` (mm) |
|:---|---:|---:|---:|---:|
| `jawOpen` | `0.22` | `-3.102` | `-3.154` | `-3.323` |
| `mouthLowerDownRight` | `0.25` | `-2.246` | `-2.054` | `-0.963` |
| `mouthLowerDownLeft` | `0.22` | `-0.138` | `-0.236` | `-0.973` |
| `mouthSmileRight` | `0.78` | `-1.715` | `-1.624` | `-0.873` |
| `mouthSmileLeft` | `0.78` | `-0.114` | `-0.242` | `-0.950` |
| `mouthFrownRight` | `0.40` | `-0.884` | `-0.701` | `-0.103` |
| `mouthFrownLeft` | `0.40` | `-0.075` | `-0.066` | `-0.064` |
| `mouthShrugLower` | `0.60` | `0.000` | **`+0.203`** | **`+0.872`** |
| `cheekSquintRight` | `0.60` | `+0.022` | `+0.018` | `+0.003` |
| **SUM of shapes (`net dY`)** | — | **`-8.252`** | **`-7.856`** | **`-6.373`** |
| Rest `lipCrest Y` (mm) | — | `-80.356` | `-80.405` | `-81.011` |
| Peak `lipCrest Y` (mm) | — | `-88.611` | `-88.266` | `-87.381` |

- **Least weight of `sal_laughLowerRow` by sum** at which the lower lip's rim is at or under the lower row's top edge at all three places with the laugh as it stands (naming no value for placing):
  - `x = -18.0 mm` clears (`over <= 0`) at `w >= 0.5276`
  - `x = +0.5 mm` clears (`over <= 0`) at `w >= 0.6467`
  - `x = -13.0 mm` (binding across the entire interior `[-21.5..+21.5] mm`) clears (`over <= 0`) at **`w >= 0.8826`** (forecast `0.88–0.90`).

## (3)(b) Why Rough Right Eye at `F1.03` Hold Stands `1.351 mm` Under Film (`6.767` vs `8.118 mm`)

Per-shape `+Y` move of the right-eye pupil-column (`x = ecx_R`) upper skin rim (`Up`) and lower skin rim (`Lo`), and net effect on opening (`dOpen = Up - Lo`), for every active `LAUGH_MIX_BY_MAN.Sal.hold` shape (`|dY| >= 0.005 mm`) on `0743e0b4` film vs rough:

| Shape | Weight `w` | Film `Up` (mm) | Film `Lo` (mm) | Film `dOpen` (mm) | Rough `Up` (mm) | Rough `Lo` (mm) | Rough `dOpen` (mm) | `Rough - Film` (mm) |
|:---|---:|---:|---:|---:|---:|---:|---:|---:|
| `mouthSmileRight` | `0.78` | **`+0.930`** | `+5.404` | `-4.473` | **`0.000`** | `+5.307` | `-5.307` | **`-0.834`** |
| `cheekSquintRight` | `0.60` | `+0.559` | `+1.227` | `-0.667` | `+0.163` | `+0.661` | `-0.498` | **`+0.169`** |
| `browOuterUpRight` | `0.11` | `0.000` | `0.000` | `0.000` | `+0.039` | `0.000` | `+0.039` | `+0.039` |
| `noseSneerRight` | `0.14` | `0.000` | `+0.035` | `-0.035` | `0.000` | `+0.049` | `-0.049` | `-0.014` |
| **SUM of hold shapes** | — | **`+1.490`** | **`+6.665`** | **`-5.175`** | **`+0.202`** | **`+6.017`** | **`-5.815`** | **`-0.640`** |

- **Exact total (`-1.351 mm`)**:
  - Rest Y-gap of the hold rim edges themselves: film `13.294 mm` vs rough `12.583 mm` = **`-0.711 mm`** (at the rest column: `12.626 - 13.218 = -0.592 mm`).
  - Per-shape hold move difference: **`-0.640 mm`**, driven chiefly by **`mouthSmileRight` (`-0.834 mm`)**, which lifts film's right upper rim `+0.930 mm` (`0.000 mm` on rough), partially offset by `cheekSquintRight` (`+0.169 mm`).
  - Sum: `-0.711 + (-0.640) = -1.351 mm` (`6.767 - 8.118 mm`, exact).
- All results fell inside the pre-run forecast (`8627da68a`).
