# Where the hem's pale lip is painted, in the hands' script's own terms (a read by file, 17:11 MT, Dec 10)

By `hands_unit_twentyfive`. No draw, no build. Tree at ad2d9f1ee8b7127a2991735405909344eecc3fc0, 0 changed. The
script's v is the sheet's v from the foot; the .glb's v is 1 less that (the film's rings at 0.8040, 0.8080, 0.8120,
0.8140 are the script's 0.196, 0.192, 0.188, 0.186).

## The script's lines (STATED by `pipeline/blender/hands/build_hands.py`, read at ad2d9f1e)

| what | line | numbers |
|---|---|---|
| the wide pale band by the hem (the cloth's fade) | 659 to 662, `cuff_edge_fade` | middle v 0.186, half width 0.011, weight 0.36 (mixed toward the faded colour, all fades capped at 0.60) |
| the even pale rim | 674 to 678, `fray_mask` | middle v 0.189, half width 0.0036, weight HEM_RIM_EVEN 0.20 times 0.44 (capped at 0.48) |
| the shade under the hem | 169 to 174, 707 | HEM_SHADE_V 0.1968, half width 0.0012 toward the face and 0.0045 down the sleeve, 0.90 of the way to 0.60 of the warp's colour |
| the hem's rings | 1985 to 1990 | v 0.188 at the crown (hem_rx 45.6 mm), v 0.192 2.0 mm on and 0.6 mm in, v 0.196 0.7 mm on at the step's foot (HEM_STEP_M 2.2 mm under), v 0.204 3.0 mm down the sleeve |

## What the files read beside these (MEASURED, `lip_mm.py`, `t_lip_mm.txt`)

- The lip's most in both pictures lies on the ring v 0.188 (the crown): -3.63 mm (rough) and -3.86 mm (film) from
  the step's foot along the surface. That is between the two painted middles (0.186 at -5.57 mm, 0.189 near
  -3.3 mm).
- The step's face (v 0.192 to 0.196, -1.75 to 0.00 mm) holds little of the lip: by linear means 1.02 and 1.01 of
  the body at -1.5 mm, 0.95 and 1.00 at -1.0 mm, 0.79 and 0.89 at -0.5 mm (rough and film). By medians on film the
  rows read 89.7 at the crown, 78.6 at v 0.192, 70.6 at v 0.194 and 41.3 at the foot, the body near 64.
- By the script's own numbers the wide band still stands at 0.74 of its weight at v 0.192 and 0.59 at v 0.194;
  the even rim at 0.50 and 0.15. (A sum from the two lines' numbers, not a read of the file.)

## What a test holds there (STATED by `tests/hands.cuff-hem-edge.test.ts`, read only)

- No patches along the rim in v 0.185 to 0.191 (at most 0.035); the ribs in the shade at most 0.6; the shade over
  the sleeve 0.5 to 0.74 (v 0.191 to 0.2).
- The darkest line lies in v 0.196 to 0.204; the face (v 0.1925 to 0.1955) at least 0.85 of the cuff's luma. That
  is a floor: a paler face does not cross it.

## Beside the trial bars as mailed (`HEM_TRIAL_BARS.md`)

- Road A there is "the pale moved to the hem's edge as a lip, its strength set by tier, and the shade under the
  hem moved off the 3 px". In the script's terms that is the two middles above (0.186 and 0.189) and the shade's
  half width toward the face (0.0012). This read names the lines; it adds no road and no bar.
- The copies' most lies 0.010 to 0.020 W in on H3 and H4 and 0.030 W in on H5; ours 0.040 to 0.045 W in
  (`t_edge_fall.txt`).

UNKNOWN: what the page shows with the middles moved (not drawn here; the closed one-lip form was drawn on a page
fed from /tmp and is in `HEM_CAUSE_READ.md`); what a tracked hand does. No bar is written, no row moves.
