# B7735 6: the texts of the ONE start GRANTED by B7735: SEVEN launches on served copies; no file changes. Sourced by
# b7735_start.sh. P is b7678_env.sh's own spanning pattern (the grade's three numbers at l.158 to the reach at l.890).
# Z runs: X2 by sum (paper B7729_5): the grade 1.728, 2.519, 2.316 and the reach 5.0. W runs: the reach 5.0 ALONE, the
# grade as it stands (B7704's W pattern). ZF film at rest; ZR rough at rest; ZL film at the laugh's hold (tick 3671,
# F1.34); ZRL rough there; WR rough at rest; WL film at the laugh; WRL rough at the laugh. (W on film at rest is KEPT.)
. ./b7678_env.sh
TOZ='$11.728$22.519$32.316$4 5.0'
for R in ZF ZR ZL ZRL; do export RUN_${R}_RE="$P" RUN_${R}_TO="$TOZ"; done
for R in WR WL WRL; do export RUN_${R}_RE='(donnie_clay_face:)\s*0?\.05\b' RUN_${R}_TO='$1 5.0'; done
export RUN_ZF_WHAT="film, at rest: X2's texts (reach 5.0, grade 1.728, 2.519, 2.316)"
export RUN_ZR_WHAT="rough, at rest: X2's texts (reach 5.0, grade 1.728, 2.519, 2.316)"
export RUN_ZL_WHAT="film, at his laugh's hold (tick 3671, F1.34): X2's texts"
export RUN_ZRL_WHAT="rough, at his laugh's hold (tick 3671, F1.34): X2's texts"
export RUN_WR_WHAT="rough, at rest: the reach 5.0 ALONE, the grade as it stands (1.92, 2.48, 2.28)"
export RUN_WL_WHAT="film, at his laugh's hold (tick 3671, F1.34): the reach 5.0 ALONE, the grade as it stands"
export RUN_WRL_WHAT="rough, at his laugh's hold (tick 3671, F1.34): the reach 5.0 ALONE, the grade as it stands"
