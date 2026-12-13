# B7536 4: the two texts of the ONE start: B7522's (b7522_env.sh) with 0.8 and 1.2 for 2 and 3.5. Sourced, not run alone.
export RUN_X_RULING="B7536 4"
export RUN_X_WHAT="man-fill-donnie on the patch's side, times 0.8"
export RUN_X_RE='placeMenSpot\(\s*men\[seat\]\.fill,\s*menCfg\.fill,\s*restX,\s*restY,\s*restZ,\s*ux,\s*uz,\s*seatScale\s*\)'
export RUN_X_TO='(placeMenSpot(men[seat].fill, menCfg.fill, restX, restY, restZ, ux, uz, seatScale), seat === "donnie" && (men[seat].fill.position.set(0.79, 1.25, 0.8), men[seat].fill.target.position.set(0.79, 1.25, 0), men[seat].fill.intensity *= 0.8))'
export RUN_Y_WHAT="the same, times 1.2"
export RUN_Y_RE="$RUN_X_RE"
export RUN_Y_TO='(placeMenSpot(men[seat].fill, menCfg.fill, restX, restY, restZ, ux, uz, seatScale), seat === "donnie" && (men[seat].fill.position.set(0.79, 1.25, 0.8), men[seat].fill.target.position.set(0.79, 1.25, 0), men[seat].fill.intensity *= 1.2))'
