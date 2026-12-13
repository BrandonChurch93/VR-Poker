# B7522 3: the two texts of the ONE start, as B7515's paper words them at b5b999f95 (c). Sourced, not run alone.
export RUN_X_RULING="B7522 3"
export RUN_X_WHAT="man-fill-donnie on the patch's side, times 2"
export RUN_X_RE='placeMenSpot\(\s*men\[seat\]\.fill,\s*menCfg\.fill,\s*restX,\s*restY,\s*restZ,\s*ux,\s*uz,\s*seatScale\s*\)'
export RUN_X_TO='(placeMenSpot(men[seat].fill, menCfg.fill, restX, restY, restZ, ux, uz, seatScale), seat === "donnie" && (men[seat].fill.position.set(0.79, 1.25, 0.8), men[seat].fill.target.position.set(0.79, 1.25, 0), men[seat].fill.intensity *= 2))'
export RUN_Y_WHAT="the same, times 3.5"
export RUN_Y_RE="$RUN_X_RE"
export RUN_Y_TO='(placeMenSpot(men[seat].fill, menCfg.fill, restX, restY, restZ, ux, uz, seatScale), seat === "donnie" && (men[seat].fill.position.set(0.79, 1.25, 0.8), men[seat].fill.target.position.set(0.79, 1.25, 0), men[seat].fill.intensity *= 3.5))'
