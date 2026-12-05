# Seat 4-Bar Readings Against V1 (B852)

Script path: `/tmp/seat_4bars.py` (standalone Python 3 + Pillow + NumPy).

## Bars (rough tier, `room.v1` at 1280x720, against V1 `/tmp/b784_V1.png` 2720x1530)

1. Skin lightness (forehead and cheek mean luma): within **10 in 100** of V1.
2. Eye white over adjacent skin (sclera-only mean luma divided by adjacent upper-cheek skin mean luma): within **15 in 100** of V1's ratio.
   - Sclera-only filter: `L > 50`, HSV saturation `< 0.35`, `R/B < 1.55` (fallback: bottom 25% saturation among `L > 50` pixels inside the eye opening, excluding dark iris and corneal glint).
3. Hair brightest 1 in 100 (`p99` luma across hair patch): within **20 in 100** of V1.
4. Revised 4th bar (B868):
   - (i) At rest on `room.v1`, eye socket mean over cheek mean: within **25 in 100** of V1's ratio, each man.
   - (ii) At the laugh's peak (`C6.21` Vince, `D2.10` Sal, `C6.04` Donnie at tick 1500), cheek lightness not under **75 in 100** of the same man's cheek lightness at rest on the same tier.

## Crop Boxes and Relative Patch Boxes

V1 crops (`2720x1530`):
- Vince: `(244, 382, 598, 688)` — forehead `(0.55,0.24,0.80,0.34)`, cheek `(0.47,0.62,0.66,0.76)`, eye `[(0.52,0.52,0.68,0.58),(0.80,0.54,0.92,0.59)]`, eye_skin `(0.49,0.58,0.68,0.63)`, hair `[(0.44,0.04,0.82,0.16),(0.31,0.20,0.41,0.44)]`, socket `[(0.50,0.45,0.68,0.51),(0.81,0.46,0.92,0.52)]`.
- Sal: `(1224, 382, 1496, 657)` — forehead `(0.34,0.14,0.64,0.28)`, cheek `(0.24,0.56,0.42,0.69)`, eye `[(0.32,0.45,0.47,0.53),(0.60,0.45,0.75,0.53)]`, eye_skin `(0.28,0.54,0.45,0.59)`, hair `[(0.13,0.31,0.19,0.44),(0.81,0.31,0.86,0.44)]`, socket `[(0.30,0.41,0.47,0.46),(0.61,0.41,0.76,0.46)]`.
- Donnie: `(2121, 367, 2475, 673)` — forehead `(0.32,0.49,0.64,0.57)`, cheek `(0.60,0.72,0.78,0.84)`, eye `[(0.25,0.65,0.38,0.72),(0.50,0.64,0.65,0.72)]`, eye_skin `(0.53,0.72,0.68,0.77)`, hair `[(0.26,0.16,0.82,0.34)]`, socket `[(0.24,0.62,0.38,0.66),(0.49,0.62,0.66,0.66)]`.

Seat `room.v1` crops (`1280x720`, `hand.whole` tick 2000):
- Vince: `(60, 60, 294, 316)` — forehead `(0.38,0.20,0.66,0.31)`, cheek `(0.42,0.60,0.64,0.76)`, eye `[(0.60,0.47,0.75,0.54)]`, eye_skin `(0.50,0.54,0.68,0.60)`, hair `[(0.06,0.08,0.62,0.16),(0.04,0.18,0.28,0.36)]`, socket `[(0.52,0.42,0.72,0.47)]`.
- Sal: `(563, 165, 704, 302)` — forehead `(0.35,0.16,0.66,0.29)`, cheek `(0.24,0.58,0.44,0.72)`, eye `[(0.32,0.48,0.49,0.56),(0.60,0.48,0.77,0.56)]`, eye_skin `(0.30,0.56,0.47,0.62)`, hair `[(0.20,0.33,0.23,0.48),(0.84,0.33,0.88,0.48)]`, socket `[(0.31,0.43,0.48,0.49),(0.60,0.43,0.77,0.49)]`.
- Donnie: `(998, 60, 1230, 316)` — forehead `(0.40,0.40,0.78,0.48)`, cheek `(0.68,0.66,0.86,0.78)`, eye `[(0.31,0.57,0.49,0.64),(0.64,0.54,0.82,0.62)]`, eye_skin `(0.66,0.62,0.82,0.67)`, hair `[(0.40,0.18,0.90,0.31)]`, socket `[(0.32,0.54,0.48,0.58),(0.64,0.51,0.82,0.56)]`.

Laugh-peak `room.v1` crops (`1280x720`, tick 1500):
- Vince (`C6.21`): `(102, 115, 294, 302)` — socket `[(0.45,0.48,0.68,0.55)]`, cheek `(0.35,0.68,0.60,0.84)`.
- Sal (`D2.10`): `(563, 151, 704, 302)` — socket `[(0.42,0.51,0.58,0.57),(0.70,0.51,0.84,0.57)]`, cheek `(0.28,0.66,0.48,0.80)`.
- Donnie (`C6.04`): `(998, 129, 1190, 316)` — socket `[(0.16,0.57,0.26,0.61),(0.37,0.57,0.54,0.62)]`, cheek `(0.50,0.72,0.72,0.86)`.

## Usage

```bash
python3 /tmp/seat_4bars.py --seat <room_v1_1280x720.png> \
  --v1 /tmp/b784_V1.png \
  [--laugh-vince <lv.png>] [--laugh-sal <ls.png>] [--laugh-donnie <ld.png>]
```
