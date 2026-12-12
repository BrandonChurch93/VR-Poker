#!/bin/bash
# run_b7186.sh <weight> [<weight> ...] (B7186 (3); WORDS_b7186.md pushed first). By file, no page, no draw. The tip's pair and the tip's
# pipeline/mouth/*.py are copied out of the scratch clone's store by git (nothing checked out) under /dev/shm/mi/b7186; strip_w_b7186.py reads
# the pair once for each weight of sal_laughLowerRow and writes its json there alone. The tip's record is not written.
set -u; C=/dev/shm/c79; T=0743e0b4e5e8990add0835022de9bcdd1b7c9ec5; O=/dev/shm/mi/b7186; H=$(cd "$(dirname "$0")" && pwd); mkdir -p $O/tip $O/men
fr=$(df -m / | awk 'NR==2{print $4}'); echo "$(TZ=America/Boise date '+%-I:%M:%S %p') root $fr MB, /dev/shm $(df -m /dev/shm | awk 'NR==2{print $4}') MB"; [ "$fr" -ge 1640 ] || { echo "STOPPED (the guard)"; exit 7; }
if [ ! -e $O/men/sal-head.rough.glb ]; then
  for f in $(git -C $C ls-tree --name-only $T pipeline/mouth/ | grep '\.py$'); do git -C $C show $T:$f > $O/tip/$(basename $f) || exit 3; done
  for t in rough film; do git -C $C show $T:public/assets/men/sal-head.$t.glb > $O/men/sal-head.$t.glb || exit 3; done
  echo "copied: $(ls $O/tip | wc -l) py files of the tip's pipeline/mouth; lowstrip.py sha256 $(sha256sum $O/tip/lowstrip.py | cut -c1-16), lowtops.py $(sha256sum $O/tip/lowtops.py | cut -c1-16)"
fi
for t in rough film; do echo "the tip's sal-head.$t.glb: $(stat -c %s $O/men/sal-head.$t.glb) B, sha256 $(sha256sum $O/men/sal-head.$t.glb | cut -c1-16)"; done
for w in "$@"; do t0=$(date +%s.%N); echo "== weight $w"
  ROW_W=$w TIP_MOUTH=$O/tip python3 $H/strip_w_b7186.py $O/men $O/strip_$w.json; x=$?
  echo "weight $w: exit $x, $(awk "BEGIN{printf \"%.1f\", $(date +%s.%N) - $t0}") s; json sha256 $(sha256sum $O/strip_$w.json 2>/dev/null | cut -c1-16)"; [ $x = 0 ] || { echo "STOPPED at weight $w"; exit 1; }
  python3 - $O/strip_$w.json <<'PY'
import json, sys
J = json.load(open(sys.argv[1])); lo, hi = J["bars"]["greatestShare"]; wl, wh = J["bars"]["widthShare"]
for t in ("rough", "film"):
    for v in ("level", "seat"):
        V = J["tiers"][t]["views"][v]; g = V["greatestShare"]; ws = V["widthShare"]
        print(f"   {t} {v}: row weight {J['tiers'][t]['weights'].get('sal_laughLowerRow')}; greatest {V['greatestMm']} mm of {V['upperGreatestMm']} mm = {g} ({'in' if lo <= g <= hi else 'OUT of'} the bar); width {ws} ({'in' if wl <= ws <= wh else 'OUT of'} the bar); to 0.25: {round(lo * V['upperGreatestMm'] - V['greatestMm'], 2):+} mm")
PY
done
