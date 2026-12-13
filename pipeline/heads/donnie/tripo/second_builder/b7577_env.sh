# B7577 3: the four texts of the ONE start: seats.donnie as read at lights.ts 1072 times 0.4, 0.6, 0.8 and 1 (runs S04,
# S06, S08, S10), one replaced text each, all else as shipped, the fill not moved. Sourced, not run alone.
export RUN_X_RULING="B7577 3"
RE='now\.lamp\s*\*\s*menCfg\.seats\[seat\]\s*\*\s*swingGain'
for pair in S04:0.4 S06:0.6 S08:0.8 S10:1; do
  n=${pair%%:*}; v=${pair##*:}
  export RUN_${n}_WHAT="seats.donnie (config/look.json 42, 1.0) times $v where lights.ts 1072 reads it; all else as shipped"
  export RUN_${n}_RE="$RE"
  export RUN_${n}_TO="now.lamp * menCfg.seats[seat] * (seat === \"donnie\" ? $v : 1) * swingGain"
done
