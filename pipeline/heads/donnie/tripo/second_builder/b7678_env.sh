# B7678 4: the texts of the ONE start GRANTED by B7678, as B7673 6 (v) words it (paper ef7d67041) and no wider:
# X1: the reach 5.0 (lights.ts 890, served line 774), the top's call WHOLE (untouched), strength 0.14 (untouched),
#     R1's grade 1.728, 2.678, 2.462 (served lines 137 to 139).
# X2: X1 with the grade G5 = 1.584, 2.728, 2.964 (V1's times 0.825, 1.10, 1.30), INTERPOLATED.
# Five groups: in the TO text $11.728 is group 1 then 1.728 (there is no group 11); the served lines keep their count.
# Measuring texts, not mends; the served copy alone; no file changes. Sourced by b7678_start.sh.
P='(donnie:\s*\{\s*grade:\s*\[\s*)1\.92(,\s*)2\.48(,\s*)2\.28(\s*\],\s*roughMin:\s*0?\.91,\s*feltStrength:\s*0?\.14\b[\s\S]*?donnie_clay_face:)\s*0?\.05\b'
export RUN_X1_WHAT="reach 5.0, the top's call WHOLE, strength 0.14, R1's grade (1.728, 2.678, 2.462)"
export RUN_X1_RE="$P"
export RUN_X1_TO='$11.728$22.678$32.462$4 5.0'
export RUN_X2_WHAT="reach 5.0, the top's call WHOLE, strength 0.14, grade G5 (1.584, 2.728, 2.964), interpolated"
export RUN_X2_RE="$P"
export RUN_X2_TO='$11.584$22.728$32.964$4 5.0'
