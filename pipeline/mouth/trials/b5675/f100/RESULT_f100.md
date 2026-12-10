# RESULT_f100.md: scratch trial VT100f against BARS_f100.md (written 10:53 PM MT, Dec 9, after the chain's end)

One build and one draw, by B5675 (4)'s standing word. Bars in `BARS_f100.md` (commit 8081d28a), tools in commit 73153fb9, both pushed before the
run. The whole print is `run100.out` beside this file; the rows are `rows.B.json` and `own.after.json`. No bar was moved or written after the read.
Nothing is carried, placed or named. No sheet has gone to the clerk.

The file: `/dev/shm/mi/vt100/VT100f/vince-head.film.glb`, sha256 0dc70cf68289ceb9c26259071622652f9e08ab5779f42bd287449b812bf6960b, 8,458,108 B
(shared memory only). Base VT99f 8d1974f4. The one change: the stored colour of 8 lining rows (24232, 24233, 24255, 24256, 24280, 24281, 24282,
24304) set to [20, 5, 4].

| bar | MET or NOT MET | MEASURED | forecast (fore100.out) |
|---|---|---|---|
| (L0) the base must fail (L1) | MET | VT99f: greatest pale group 94 px at x 441..455, y 378..390 | 94 |
| (L1) greatest pale group under 30 px, the stick's run left out | MET | 17 px at x 697..713, y 417..433; 77 pale px left in 34 groups (base 191 in 34) | 17 px; 78 px in 36 groups |
| (L2) 0 dark px | MET | 0 | 0 |
| (L3) 24 bytes at most, colour bytes of the 8 rows only | MET | 24 bytes differ, 0 outside the bytes named, same length | 24 |
| (L4) 0 px elsewhere | MET | 719 px differ by over 2 of 255 (greatest 40), all within 3 px of a cell of the 45 triangles that hold a row; elsewhere 0; cells whose nearest part differs 0 | 706 px |
| (L5) 0 px lighter by more than 2 levels | MET | 0 | 0 |
| (L6) rows no worse | MET | the 47 rows: 36 pass, 11 fail, the same rows as B5577's read (0 lost, 0 won); the four own files: 8 pass, 2 fail, as today; 4 of 4 files report | no change |
| (L7) through 0, past a fold's back 0 | MET | widest speech and laugh's peak, close and seat: 0.0 px in area each | 0 |
| (L8) rough untouched | MET | 27ea6640 before and after; 0 rough files built | - |
| (L9) guard | MET | root 824 MB at each step (stop at 350); /dev/shm 2,757 to 2,766 MB; load 0.16 to 1.74; memory 5,550 MB or more | - |

Beside, no bar (MEASURED, the base's pale groups of 5 px or more, the same px on the trial):
- 94 px at x 441..455, y 378..390: mean [93, 40, 27] to [54, 9, 5]; luminance's middle 50.5 to 18.3; pale on the trial 0.
- 23 px at x 739..747, y 374..384: [98, 38, 26] to [68, 15, 9]; 47.3 to 20.8; pale on the trial 2.
- 17 px at x 697..713, y 417..433: unchanged [94, 30, 22], 42.7; pale on the trial 17 (a LIGHT group by facts100.out: its stored colour is the surround's).
- 13 px at x 749..752, y 362..371: [136, 47, 35] to [126, 38, 28]; 65.3 to 54.3; pale on the trial 13.
- 5 px at x 723..727, y 401..405: unchanged; pale on the trial 5.
- The stick's own run (261 px pale, 510 px long run) is left out by the bar and stands as it was: it is the toothpick, not the lining (RESULT_pale.md).

SEEN (`stills/mouth1/b5675_vt100f.png`, 836 x 672 px; two boxes of 80 x 60 px of the laugh's peak close stills, each px drawn 5 times its size,
nearest, no smoothing; left VT99f, right VT100f): at the picture's left corner (x 410..489, y 355..414) the base shows a lighter brown wedge between
the lip's red and the dark inside; on the trial that wedge reads the dark red of the inside beside it. At the picture's right corner
(x 690..769, y 345..404) the base shows a lighter band along the upper lip's inner line and a lighter wedge by the corner; on the trial the
band by the lip is the inside's dark red, and a fainter lighter wedge still shows lower in the opening (the 17 px LIGHT group). Whether a
reader tells either at the cell's own size is UNKNOWN: no sheet is laid.

NOT MET and UNKNOWN that stand, by name:
- VT100f is built on VT99f and carries its (T2s) NOT MET (2 px on the tongue's edge at y 502, widest speech).
- UNKNOWN: VT100f on a still at the widest speech (fore100.out forecasts 0 px move there; not drawn); VT100f at the seat; the lamp out;
  the light's tree A; whether a reader tells the laugh's LIGHT px that are left (17, 13, 5 px).
- The draw: ONE, label v100B_f13, 62 s, laugh close, film, tree b581e6db; the scratch clone is back at d3a519d4.
