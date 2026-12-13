# B7669 7: the texts of the ONE start GRANTED by B7669: V1's settings (reach 1.5, his top at half, strength 0.14) with
# the red eased in the head's colour at TWO values. The way stands in for "the red eased in the picture itself": the
# grade's three numbers of his row (lights.ts 158) multiply the picture's colour where the grade's mask is on, so
# red times f and green, blue times g there is the same sum as the picture's own channels times f and g.
# R1: red times 0.90, green and blue times 1.08: grade 1.92, 2.48, 2.28 served as 1.728, 2.678, 2.462.
# R2: red times 0.80, green and blue times 1.15: grade served as 1.536, 2.852, 2.622.
# Six groups: in the TO text $11.728 is group 1 then 1.728 (there is no group 11), and so on; the served lines keep
# their count (a first text of this file, at 23980d7d4, joined the grade's lines and is replaced before any start).
# Measuring texts, not mends; the served copy alone; no file changes. Sourced by b7669_start.sh.
P='(donnie:\s*\{\s*grade:\s*\[\s*)1\.92(,\s*)2\.48(,\s*)2\.28(\s*\],\s*roughMin:\s*0?\.91,\s*feltStrength:\s*0?\.14\b[\s\S]*?donnie_clay_face:)\s*0?\.05\b([\s\S]*?placeMenSpot\(\s*men\[seat\]\.top,\s*menCfg\.top,\s*restX,\s*restY,\s*restZ,\s*ux,\s*uz,\s*)seatScale(\s*\))'
export RUN_R1_WHAT="V1 (reach 1.5, top at half, strength 0.14) AND the head's colour: red x0.90, green and blue x1.08 (grade 1.728, 2.678, 2.462)"
export RUN_R1_RE="$P"
export RUN_R1_TO='$11.728$22.678$32.462$4 1.5$5(seat === "donnie" ? seatScale * 0.5 : seatScale)$6'
export RUN_R2_WHAT="V1 (reach 1.5, top at half, strength 0.14) AND the head's colour: red x0.80, green and blue x1.15 (grade 1.536, 2.852, 2.622)"
export RUN_R2_RE="$P"
export RUN_R2_TO='$11.536$22.852$32.622$4 1.5$5(seat === "donnie" ? seatScale * 0.5 : seatScale)$6'
