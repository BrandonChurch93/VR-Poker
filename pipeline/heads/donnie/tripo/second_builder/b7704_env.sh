# B7704 4: the texts of the ONE start GRANTED by B7704, and what is owed BEFORE it. Measuring texts on the served copy
# alone; no file changes. Sourced by b7704_start.sh. P and X1's TO are b7678_env.sh's own, not typed again.
#
# THE LAUGH'S TICK AND WHY: tick 3671 of night.later, seed 3. My kept walk of that night (b7203_walk_donnies_lines.
# s3_s1987.record.json, B7203) names his FIRST laugh: line F1.34, lineSince 3603, action "laugh" (tell donnie_grins).
# The sound report (sound_laugh_ticks_over_the_9_records.report.json, B7148) puts F1.34's jaw 1 and hold 1 at the row's
# tick 68. 3603 + 68 = 3671, as B7171's kept 21659 was F1.33's 21483 + 176. The walk was on the ROUGH page; that the
# film page names the same line at the same tick is by the seed, NOT measured: the tool draws no still unless it does.
#
# BOUNDS BY LAUNCH, from kept times and a tenth: at rest 112.2 s (X2, B7678) -> 123.4 s; at the laugh 140.5 s (B7171,
# ONE kept record, tick 21659) -> 154.55 s. Rough has NO kept time by this tool: TAKEN as film's. 123.4 + 123.4 + 154.55
# + 154.55 = 555.9 s, under 590 s: the four fit; (iv) is IN. Order: XR, W, XL, XRL (the laughs last: the new part of the
# tool is not trialled, and a launch that fails ends the start).
#
# F LINES, written before any run. PATCH and CHEEK are the REST's px (the fit of film, tick 190): on rough the same px
# of another mesh; at the laugh the same px of a head that may have moved: a read of px, not of the same skin.
# F6  XR  (i) rough, rest, X1: P/C in 0.65..0.85 (point about 0.74 by hand: S1's 0.759, rough casts no top shadow,
#     times the rough picture's own 0.972 of film's). Clipped px in PATCH and CHEEK: 0..20. Px changed outside his
#     head: forecast 0 by the pattern; NOT COUNTABLE: there is no kept rough still as the page stands.
# F7  XL  (ii) film, laugh, X1: P/C in 0.55..0.85 (point 0.70). Clipped: 0..50. Outside his head: NOT COUNTABLE (no
#     kept still of the laugh as the page stands at this seed).
# F8  XRL (iii) rough, laugh, X1: P/C in 0.55..0.90. Clipped: 0..50. Outside his head: NOT COUNTABLE.
# F9  W   (iv) film, rest, reach 5.0 ALONE, grade as it stands: P/C in 0.69..0.72 (X1's 0.707: the grade does not part
#     them); CHEEK under X1's 0.3982 and over 0.36; clipped 0; px changed outside his head's box against A: 0.
# Memory by launch: not under 2,000 MB (kept least 2,120 to 2,390 MB on film; rough NOT kept by this tool).
. ./b7678_env.sh
TOX='$11.728$22.678$32.462$4 5.0'
for R in XR XL XRL; do export RUN_${R}_RE="$P" RUN_${R}_TO="$TOX"; done
export RUN_XR_WHAT="(i) rough, at rest: X1's texts (reach 5.0, R1's grade 1.728, 2.678, 2.462)"
export RUN_XL_WHAT="(ii) film, at his laugh's hold (tick 3671, F1.34): X1's texts"
export RUN_XRL_WHAT="(iii) rough, at his laugh's hold (tick 3671, F1.34): X1's texts"
export RUN_W_WHAT="(iv) film, at rest: the reach 5.0 ALONE, the grade as it stands (1.92, 2.48, 2.28)"
export RUN_W_RE='(donnie_clay_face:)\s*0?\.05\b'
export RUN_W_TO='$1 5.0'
