# B6713 (4) Forecast — Six Stills on Exact-Judge Camera and Light

- Repo `agent/tripo-heads-in-game`: `c6afede2f05a744a56fac20bff3817c676bd317c`
- Scratch branch base commit: `90800dc5a92098283fb78e9b40690d7c38eccc2c` (`scratch/faces-b6368-sal-laugh-iris`)
- Frozen rule (untouched): `644c10d0eed315e436bcd2dd4211ba45f2889e3e` (`pipeline/faces/b6636_frozen_rule.py`)
- Source GLB sha256s:
  - `vince-head.film.glb`: `29570caa9cfa75581cdbba07cdcfb3a1ad4cd880cbe7569c2d1e96b001deb843`
  - `vince-head.rough.glb`: `cf2fda54cd2315dcdf4deddf7d59017eb14bdbad905f7d15a3cdea0c8113137f`
  - `donnie-head.film.glb`: `db9ba1f1825a62233e2c8e0c11eb32d89365c7c15c6792a8d37e5f8784ba332c`
  - `donnie-head.rough.glb`: `6d6ee6fb1cdd56d6de90305269b436b399fecad50c2a57348468c5f88f35ea8a`
- Baseline `meta.json` (`/dev/shm/b6565_exact_judge_draw/meta.json`): `4e22e058e74fadd5c96e4e86d28a20fd954ab126c9c656c6a17f392a9820469a`
- Line for every commit: `tests/faces.shapes-left-out`

## Forecast (Frozen Rule Opening = Exact-Judge Ray Count ± 1 px)

Every count below is from exact-judge 3D raycast on the GLB mesh (no draw yet; Vince on exact `vince_*_rest.png` matrices; Donnie `night.first` tick 0 approximated on `donnie_*_rest.png` matrices with `faceAt` weights `eyeLookDown=0.081637, eyeBlink=0.126264`, noting the drawn `night.first` frame 0 may shift slightly if the built body's eye height yields slightly different `eyeLookDown`/`eyeBlink` or head pitch).

| Still | Pose | Eye | Exact-Judge Ray Count (rows) | Frozen Rule Forecast (`± 1 px`) |
|---|---|---|---|---|
| `vince_film_zero.png` | Vince film, all morph weights = 0 | L (VR) | 23 (`148..170`) | `22..24 px` |
| `vince_film_zero.png` | Vince film, all morph weights = 0 | R (VL) | 23 (`151..173`) | `22..24 px` |
| `vince_rough_zero.png` | Vince rough, all morph weights = 0 | L (VR) | 22 (`149..170`) | `21..23 px` |
| `vince_rough_zero.png` | Vince rough, all morph weights = 0 | R (VL) | 22 (`151..172`) | `21..23 px` |
| `vince_film_a.png` | Vince film, (a) `eyeBlink*=0`, rest `eyeLookDown=0.1131` | L (VR) | 20 (`151..170`) | `19..21 px` |
| `vince_film_a.png` | Vince film, (a) `eyeBlink*=0`, rest `eyeLookDown=0.1131` | R (VL) | 22 (`153..174`) | `21..23 px` |
| `vince_rough_a.png` | Vince rough, (a) `eyeBlink*=0`, rest `eyeLookDown=0.1131` | L (VR) | 21 (`151..171`) | `20..22 px` |
| `vince_rough_a.png` | Vince rough, (a) `eyeBlink*=0`, rest `eyeLookDown=0.1131` | R (VL) | 22 (`153..174`) | `21..23 px` |
| `donnie_film_nf0.png` | Donnie film, `night.first` tick 0 (rest) | L (VR) | 20 (`172..191`, approx) | `19..21 px` |
| `donnie_film_nf0.png` | Donnie film, `night.first` tick 0 (rest) | R (VL) | 19 (`172..190`, approx) | `18..20 px` |
| `donnie_rough_nf0.png` | Donnie rough, `night.first` tick 0 (rest) | L (VR) | 19 (`172..190`, approx) | `18..20 px` |
| `donnie_rough_nf0.png` | Donnie rough, `night.first` tick 0 (rest) | R (VL) | 19 (`172..190`, approx) | `18..20 px` |

## What I Will Write If Any Still Reads Outside Forecast (`± 1 px`)

- Report the miss first in the mail, naming the still, eye, exact-judge rows and count (on the drawn still's own `meta.json` matrices), frozen-rule rows, count, branch (`iris-at-lid` vs `white-over-iris`), and signed difference `rule - exact`.
- State which edge (upper or lower) carries the difference and whether the cause is a frozen-rule branch switch, shadow/lash contrast at the lid edge, or (for Donnie `nf0`) actual `night.first` tick 0 built-body weights differing from the `seatedHead` approximation.
- Keep the exact-judge count as the opening on every built still (B6581 (3)), keep the frozen rule untouched at `644c10d0eed315e436bcd2dd4211ba45f2889e3e`, and state whether the miss would widen that man's B6655 (b) bound (`2 px + worst built-rest rule miss`).
