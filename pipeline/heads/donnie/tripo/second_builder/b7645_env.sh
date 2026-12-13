# B7645 5 (iv): the texts of the ONE start I would NAME next (NOT granted; nothing runs on this file until ruled).
# Two launches, each ONE text of lights.ts as served, both found exactly once in the kept served text of B7638 3.
# T5: Donnie's top spot at half (the scale of his top's call times 0.5; him alone).
# T5B2: the same AND the lamp's bounce times 2 (the whole room), as one spanning text.
# Measuring texts, not mends; both lights are the quality team's (src/world, config/look.json). Sourced, not run.
export RUN_T5_WHAT="Donnie's top at half: seatScale of the top's call becomes (seat === \"donnie\" ? seatScale * 0.5 : seatScale)"
export RUN_T5_RE='(placeMenSpot\(\s*men\[seat\]\.top,\s*menCfg\.top,\s*restX,\s*restY,\s*restZ,\s*ux,\s*uz,\s*)seatScale(\s*\))'
export RUN_T5_TO='$1(seat === "donnie" ? seatScale * 0.5 : seatScale)$2'
export RUN_T5B2_WHAT="Donnie's top at half AND lamp-bounce times 2: one spanning text from the top's call to bounce.intensity = live.bounce"
export RUN_T5B2_RE='(placeMenSpot\(\s*men\[seat\]\.top,\s*menCfg\.top,\s*restX,\s*restY,\s*restZ,\s*ux,\s*uz,\s*)seatScale(\s*\)[\s\S]*?\bbounce\.intensity\s*=\s*live\.bounce)(\s*;)'
export RUN_T5B2_TO='$1(seat === "donnie" ? seatScale * 0.5 : seatScale)$2 * 2$3'
