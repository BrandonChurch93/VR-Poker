# B5057 (2): Vince's lower row, trial (a), VT84: read against BARS.md. CLOSED by name

Bars: `BARS.md` (commit e90d4623, before the fit). Run: `vt84.sh` (the fit over pair n, then film's draw, then rough's; `vt84.out.txt`); read: `vt84read.sh`.
The fit: film sha256 a94fd199…, blob e69a0194, 8,458,068 B; rough sha256 17417c17…, blob fb1482c3, 3,142,132 B (scratch /tmp/vinB/VT84; not pushed, not
placed, not named; made again from `pipeline/mouth/trials/vince.VT84.json`). Stills: /tmp/mouth-proof/vparts/vt84 (`vt84.stills.sha256`).

MEASURED (`lowertop.vt84.json`; the refit's and the copy's in `lowertop.copy_and_refit.json`):

| bar | the copy of F2 | the refit VT82n | VT84 | |
|---|---|---|---|---|
| (J) JOINT STEP over W, film 13.3, 0.0055 or less | 0.0055 | 0.0102 (5 px) | 0.0081 (4 px, column 436) | NOT MET |
| (J) rough 13.3 | | 0.0100 (5 px) | 0.0060 (3 px, column 435) | NOT MET |
| (J) printed beside: film 26.3 / rough 26.3 | | 0.0082 / not drawn | 0.0082 (2 px) / 0.0121 (3 px) | |
| (B) BOW over W, film 13.3, 0.0220 to 0.0330 | 0.0275 | 0.0224 (11 px) | 0.0143 (7 px) | NOT MET |
| (B) rough 13.3 | | 0.0220 (11 px) | 0.0160 (8 px) | NOT MET |
| (P) lower row px, film laugh 13.3, 2,698 or more (`finds.vt84.seat6.txt`) | | 2,698 | 2,939 | MET |
| (L) the crowns' lean never greater (`lean.vt82_vt84.txt`) | | central 0.0681, lateral 0.1098 | 0.0340, 0.0784, the other four the same | MET |
| (R) triangles | | film 4,112, rough 802 | film 4,112, rough 802 | MET |
| (R) the fit's reports field by field (`reports.vt82n_vt84.txt`) | | | film 8 of 1,028 fields differ, rough 13 of 634 | NOT MET by name |

(R)'s fields: film: the file's bytes (8,458,108 to 8,458,068); the gum's step under "mouthDimple both" (4 points, 3 places out before, 0 after) is not made
in VT84; the rooms at face jawOpen1 14 gum points to 13. Rough: bytes (3,142,148 to 3,142,132); the room at vince_toothpickBite (1 gum point, 0.85 mm) is
not made; viseme_FF's farthest 4.85 to 4.6 mm and viseme_PP's 2.35 to 2.1 mm (gums). No tooth's field differs. They are fewer or shorter steps, and they
are not the trial's own fields, so the row is NOT MET by name as BARS.md wrote it.
The whole row's STEP (ends in): film 0.0285 to 0.0265 W (14 to 13 px, the row's right end), rough 0.0140 to 0.0140. finds.py (1): lower over upper
median Lum 0.920 to 0.918.

(a) is CLOSED: (J) NOT MET on both tiers (0.0081 and 0.0060 against 0.0055), (B) NOT MET on both tiers (0.0143 and 0.0160 against 0.0220 to 0.0330).
No sheet. Next by B5057 (2): (c), `film.lowerRowLight` at the ceiling 1.5, its bars written first.

# B5057 (2): trial (c), VT85: read against BARS_c.md. CLOSED by name

Bars: `BARS_c.md` (commit 9f805cfc, before the fit). Run: `vt85.sh` (`vt85.out.txt`); read: `vt85read.sh`. The fit: film sha256 49e4a605…, blob d3cdc09b,
8,458,108 B; rough sha256 ad91a0d7…, blob 7ed77f3c, 3,142,148 B (scratch /tmp/vinB/VT85; not pushed, not placed, not named; made again from
`pipeline/mouth/trials/vince.VT85.json`). Stills: /tmp/mouth-proof/vparts/vt85 (`vt85.stills.sha256`).

MEASURED (laugh, 13.3 degrees unless said):

| bar | the refit VT82n | VT85 | |
|---|---|---|---|
| (C1) lower over upper median Lum 1.10 or more, film (`finds.vt85.film.seat6.txt`) | 0.920 (161.7 / 175.7) | 1.063 (186.8 / 175.7) | NOT MET |
| (C1) rough (`finds.vt85.rough.seat6.txt`) | 0.871 (155.7 / 178.7) | 1.004 (179.4 / 178.7) | NOT MET |
| (C2) the line at x 479, 480, 481, Lum over the neighbours, film (`lines.vt85.film_rough.seat6.txt`) | 0.845, 0.850, 0.913 | 0.886, 0.890, 0.939 | MET |
| (C2) its Lum step under the neighbours, film | 25, 24, 14 | 21, 20, 11 | MET |
| (C2) rough: Lum over the neighbours | 0.949, 0.860, 0.911 | 0.962, 0.900, 0.936 | MET |
| (C2) rough: its Lum step | 7, 20, 13 | 6, 17, 11 | MET |
| beside: the line at x 440, 441, film / rough at x 439, 440 | 0.926, 0.918 / 0.901, 0.916 | 0.946, 0.941 / 0.927, 0.941 | |
| (C3) in the file (`colrows.vt82n_vt85.*.txt`, `glbsame.vt82n_vt85.*.txt`) | | film: COLOR_0 alone differs, 804 rows, all of _PART 2; rough: COLOR_0 alone, 154 rows, all of _PART 2; shapes differing 0; no row at the top of the scale | MET |
| (C3) the parts' stills | | 0 px differ (film 13.3 and 26.3, rough 13.3) | MET |
| (C3) lit stills, px of another part's paint that differ at all (`anypx.vt82n_vt85.txt`) | VT83: 173 and 50 | film 13.3: tongue 133, skin 41 (greatest step 18 and 14); film 26.3: tongue 37, skin 15; rough 13.3: tongue 45, hollow 1 | NOT MET by its letter |
| (P) lower row px, film, 2,698 or more | 2,698 | 2,698 | MET |
| (R) the fit's reports field by field (`reports.vt82n_vt85.txt`) | | film 3 of 1,031 and rough 3 of 637 differ, all three the knob's own (gain 1.5, greatest colour after 0.99, points 804 / 154) | MET |
| (R) triangles | film 4,112, rough 802 | the same | MET |

(c) is CLOSED: (C1) NOT MET on both tiers (1.063 and 1.004 against the copy's 1.10; the knob stands at its ceiling), (C3) NOT MET by its letter on the lit
stills. No sheet. Nothing more is built on the row before the lead's word.
