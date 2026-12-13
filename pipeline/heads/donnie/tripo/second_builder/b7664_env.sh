# B7664 5: the texts of the ONE start GRANTED by B7664, inside the head's own term alone, his top at half as in Q1.
# V1: Donnie's reach (lights.ts 890) 0.05 served as 1.5 AND his top at half; the strength stays 0.14. One spanning text.
# V2: the same AND his strength (lights.ts 160) 0.14 served as 0.60. One spanning text from his row to the top's call.
# Measuring texts, not mends; the served copy alone; no file changes. Sourced by b7664_start.sh.
export RUN_V1_WHAT="Donnie's reach 1.5 AND his top at half (strength 0.14): one spanning text from donnie_clay_face to the top's call"
export RUN_V1_RE='(donnie_clay_face:)\s*0?\.05\b([\s\S]*?placeMenSpot\(\s*men\[seat\]\.top,\s*menCfg\.top,\s*restX,\s*restY,\s*restZ,\s*ux,\s*uz,\s*)seatScale(\s*\))'
export RUN_V1_TO='$1 1.5$2(seat === "donnie" ? seatScale * 0.5 : seatScale)$3'
export RUN_V2_WHAT="Donnie's strength 0.60 AND reach 1.5 AND his top at half: one spanning text from his row's feltStrength to the top's call"
export RUN_V2_RE='(donnie:\s*\{\s*grade:\s*\[\s*1\.92,\s*2\.48,\s*2\.28\s*\],\s*roughMin:\s*0?\.91,\s*feltStrength:)\s*0?\.14\b([\s\S]*?donnie_clay_face:)\s*0?\.05\b([\s\S]*?placeMenSpot\(\s*men\[seat\]\.top,\s*menCfg\.top,\s*restX,\s*restY,\s*restZ,\s*ux,\s*uz,\s*)seatScale(\s*\))'
export RUN_V2_TO='$1 0.60$2 1.5$3(seat === "donnie" ? seatScale * 0.5 : seatScale)$4'
