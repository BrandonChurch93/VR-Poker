# B7709 6: the texts of the ONE start GRANTED by B7709: the page AS IT STANDS. Sourced by b7709_start.sh.
# The tool draws no still unless ONE text of the served lights.ts is replaced (its line 195). So each run is given the
# reach's own number back, written 0.050 for 0.05: the served bytes differ by that one digit, the NUMBER does not, and
# no other served text is changed. The pattern is W's of B7704 (found once in the file, line 890, and once as served).
# The boxes of B7709 5 (i) need NOTHING printed: they are read from the stills alone.
# Runs: SR (i) rough, at rest, tick 190; SL (ii) film, at the laugh's hold, tick 3671, line F1.34; SRL (iii) rough, there.
for R in SR SL SRL; do export RUN_${R}_RE='(donnie_clay_face:)\s*0?\.05\b' RUN_${R}_TO='$1 0.050'; done
export RUN_SR_WHAT="(i) rough, at rest: the page AS IT STANDS (the reach's own 0.05 given back as 0.050)"
export RUN_SL_WHAT="(ii) film, at his laugh's hold (tick 3671, F1.34): the page AS IT STANDS (0.05 given back as 0.050)"
export RUN_SRL_WHAT="(iii) rough, at his laugh's hold (tick 3671, F1.34): the page AS IT STANDS (0.05 given back as 0.050)"
