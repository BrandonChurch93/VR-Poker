# B7654 4 (iv): the texts of the ONE start I would NAME next (NOT granted; nothing runs on this file until ruled).
# Q1: Donnie's reach (wrap, lights.ts 890) 0.05 served as 0.5 AND his top at half, one spanning text; him alone.
# Q2: the same AND the lamp's bounce times 2 (the whole room), one spanning text.
# Measuring texts, not mends; no file changes. Sourced, not run.
export RUN_Q1_WHAT="Donnie's reach 0.5 AND his top at half: one spanning text from donnie_clay_face to the top's call"
export RUN_Q1_RE='(donnie_clay_face:)\s*0?\.05\b([\s\S]*?placeMenSpot\(\s*men\[seat\]\.top,\s*menCfg\.top,\s*restX,\s*restY,\s*restZ,\s*ux,\s*uz,\s*)seatScale(\s*\))'
export RUN_Q1_TO='$1 0.5$2(seat === "donnie" ? seatScale * 0.5 : seatScale)$3'
export RUN_Q2_WHAT="Donnie's reach 0.5 AND his top at half AND lamp-bounce times 2: one spanning text to bounce.intensity = live.bounce"
export RUN_Q2_RE='(donnie_clay_face:)\s*0?\.05\b([\s\S]*?placeMenSpot\(\s*men\[seat\]\.top,\s*menCfg\.top,\s*restX,\s*restY,\s*restZ,\s*ux,\s*uz,\s*)seatScale(\s*\)[\s\S]*?\bbounce\.intensity\s*=\s*live\.bounce)(\s*;)'
export RUN_Q2_TO='$1 0.5$2(seat === "donnie" ? seatScale * 0.5 : seatScale)$3 * 2$4'
