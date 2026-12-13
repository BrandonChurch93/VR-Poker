# B7638 4: the ONE text of each of the two launches: Donnie's feltStrength as SERVED (.14 at the served text's line
# 142; 0.14 at lights.ts 160) becomes 0.00 (F0), then 1.40 (F10). The new pattern of b7638_one_read.reads.json: found
# exactly once in the kept served text (and once in the file). The reach stays 0.05; no file changed. Sourced.
export RUN_F0_WHAT="Donnie's feltStrength (lights.ts 160) served as 0.00; all else as shipped"
export RUN_F0_RE='(donnie:\s*\{\s*grade:\s*\[\s*1\.92,\s*2\.48,\s*2\.28\s*\],\s*roughMin:\s*0?\.91,\s*feltStrength:)\s*0?\.14\b'
export RUN_F0_TO='$1 0.00'
export RUN_F10_WHAT="Donnie's feltStrength (lights.ts 160) served as 1.40; all else as shipped"
export RUN_F10_RE='(donnie:\s*\{\s*grade:\s*\[\s*1\.92,\s*2\.48,\s*2\.28\s*\],\s*roughMin:\s*0?\.91,\s*feltStrength:)\s*0?\.14\b'
export RUN_F10_TO='$1 1.40'
