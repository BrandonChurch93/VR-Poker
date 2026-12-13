# B7550 4: the two texts of the ONE start: B7536's X text (the moved fill, times 0.8) with man-top-donnie's strength
# times 0 (run X) and times 0.5 (run Y) in the same one replaced text. Sourced, not run alone.
export RUN_X_RULING="B7550 4"
export RUN_X_WHAT="man-fill-donnie on the patch's side, times 0.8, and man-top-donnie times 0"
export RUN_X_RE='placeMenSpot\(\s*men\[seat\]\.fill,\s*menCfg\.fill,\s*restX,\s*restY,\s*restZ,\s*ux,\s*uz,\s*seatScale\s*\)'
export RUN_X_TO='(placeMenSpot(men[seat].fill, menCfg.fill, restX, restY, restZ, ux, uz, seatScale), seat === "donnie" && (men[seat].fill.position.set(0.79, 1.25, 0.8), men[seat].fill.target.position.set(0.79, 1.25, 0), men[seat].fill.intensity *= 0.8, men[seat].top.intensity *= 0))'
export RUN_Y_WHAT="the same, with man-top-donnie times 0.5"
export RUN_Y_RE="$RUN_X_RE"
export RUN_Y_TO='(placeMenSpot(men[seat].fill, menCfg.fill, restX, restY, restZ, ux, uz, seatScale), seat === "donnie" && (men[seat].fill.position.set(0.79, 1.25, 0.8), men[seat].fill.target.position.set(0.79, 1.25, 0), men[seat].fill.intensity *= 0.8, men[seat].top.intensity *= 0.5))'
