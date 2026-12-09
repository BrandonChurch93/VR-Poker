# Sal's rough teeth: the one trial rough.teethLift 2.5 -> 3.5 (B4829 (2)). (t3) NOT MET; no sheet; the recipe stays at 2.5

A trial of its own after the one fit, in scratch: the fit branch's tool and recipe at 7076a4db7 with the one key `rough.teethLift` 2.5 -> 3.5
(`sal.lift.json`; `diff` against `fit/sal.json` of 7076a4db7 gives that one line), over Sal's head's pair 12462df04 (`lift.sh`). Stills: the laugh's peak
(F1.03 f124), rough, at 13.3 and 26.3 degrees and from the seat, lit and flat part colours, base and trial (`draw.sh`). Read by `liftbars.py` ->
`liftbars.txt`. All MEASURED.

| bar | read | |
|---|---|---|
| (t1) film byte for byte | sha256 a859324cb891d81e..., 5,378,592 B = 7076a4db7's film (`cmp`) | MET |
| (t2) rough: the teeth's colours alone | rough sha256 d92d1bbc2078e6b5..., 3,354,108 B; 1 accessor of 95 differs from 7076a4db7's rough (mesh 3 prim 0 COLOR_0), 308 rows of 6,525, parts 1 and 2 (154 each); the json the same; the report differs in `teethLift` alone (`glbsame.base_lift.rough.txt`) | MET |
| (t3) the teeth's Lum over the lower lip's 1.25 or more at 13.3 and 26.3 | both rows' mean Lum over the lip's band's: 13.3: 0.812 (base 0.786); 26.3: 0.807 (base 0.782); from the seat 0.758 (0.734). The lower row alone: 1.085 (1.071), 1.079 (1.065), 0.994 (0.976). The upper row alone: 0.784 (0.758), 0.783 (0.756), 0.749 (0.724). The lip's band's mean Lum 161.0, 161.7, 171.1 | NOT MET |
| (t4) outside the rows' px and 1 px around, px that differ by over 8; single px on the lip | 0, 0, 0 px (greatest 5, 4, 7); on the rows 1,024, 255, 25 px differ by over 8; the rows' paint the same px in both; single px of a row's paint on the lip 0 and 0 in all three views | MET |

What the lift did: the rows' mean Lum rose by about 4 levels of 255 (126.6 -> 130.7 at 13.3). The lip's band: in each column of the lower row the px 4 to 14
px under the row's lowest px that carry the skin's paint (half that at 26.3, 1 to 4 px from the seat), salfinds.py's row 3 by paint.

By B4829 (2) a sheet goes out only if the bars read met: none went. Nothing is placed or named; `fit/sal.json` stays at 2.5.
Picture: stills/mouth1, `b4829_sal_rough_laugh_13deg_teethLift_3p5_above_2p5_below_3x.png`.
