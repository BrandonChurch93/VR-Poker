# Trials of the mouth's piece (branch agent/mouth-inside-trials)

Tools of the trials, as they ran on the first mouth's builder's machine. Their paths are that machine's
(`/home/user/workspace/VR-Poker` the clone, `/tmp/wt26` a tree of merge 31 b09bcdfe, `/tmp/sal9b` Sal's pair of
9b9243fd7, `/tmp/sal33/<name>` a fitted trial, `/tmp/mouth-proof/sal33/tongue/<name>` its stills). No head file is
committed on this branch: a trial is a fit on a copy.

- `fitsal9.sh <outdir> <fit json> <tiers>`: Sal's pair of 9b9243fd7 fitted with a trial fit.
- `ttrial.sh <name> <tier> <faces>`: plain stills and part-mask stills, front (13.3 degrees upright) and seat (26.3).
- `maskhead.py`, `builtmouth.py`, `trow.py`: the part mask and the row (the tongue's share of the opening and its lum).
- `tstep.py`: how far the tongue's own points stand from the pair as it stands, at a face, in mm.
- `tsheet.py`: the by-lot sheet of B2008 (3) and its key.
- `guard.sh`: waits for a 1-minute load under 4 and 1,500 MB free before a step (B2057 (4)).
- `vprobe.sh`: Vince's green probe stills.

Sal's tongue trials (fits in `pipeline/mouth/fit/trials/`): `sal.T1.json` (tongueStepIn on mouthSmileLeft and Right),
`sal.T2.json` (tongueShade), `sal.T3.json` (both).

Vince's ring 2 (pair a291090d, trial copies; B2057 (3)):
- `fit/trials/vince.WA.json`: fit H plus `wallsIn` on ring 2, turn 0.5 to 0.571, 4 mm, with `"shape": "viseme_aa"`: the
  move is added to that one shape's step and not made at rest (new key of fit_mouth.py; a fit without it is the same
  bytes: H's rough file a6f76cbc... MEASURED before and after, Dec 6 2026).
- `fitvin2.sh`, `vring3.sh <name> '<wallsIn json>'`: the fit and its nine probe stills (laugh, widest speech, smile from
  seat, front, frontNear).
- `trace30.mjs`, `vtr2.sh`, `pxang.py`: where every point of the served head falls in a still, and what lies under a px.
- `shellpx.py`, `shellras.py`: what the game draws at each green px of a probe still, and the shell and the head's
  fronts drawn again from the trace at n x n samples a px.
- `vfar.sh`, `vfarfilm.sh`, `farcount.py`: the far green sheet (`bake.py --far`) and its count inside the head's
  outline and over the piece's picture; `--cut 30` is its control.
The paths inside these tools (/tmp/mi, /tmp/vin33, /tmp/wt26, /tmp/wtg30) are the trial machine's; they are kept as run.
