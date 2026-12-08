#!/bin/bash
# look_var.sh <tree> <name> <backLeft> <leanLeft> <out> <above> <z>
export VRPOKER_AGENT=hands_unit_twentyfive
T=$1; N=$2; O=/tmp/wp/hp/t_look/$N; mkdir -p $O
cd $T || exit 1
[ -z "$(git status --porcelain)" ] || { echo "dirty" > $O/err; exit 1; }
python3 - "$3" "$4" "$5" "$6" "$7" <<'PY'
import sys,re
back,lean,out,above,z=sys.argv[1:6]
p='src/hands/poses.ts'; s=open(p).read()
a='look: { out: 0.25, above: 0.24, z: 0.52 },'; assert a in s
s=s.replace(a,f'look: {{ out: {out}, above: {above}, z: {z} }},')
a='lookBackDeg: { left: 30, right: 25 },'; assert a in s
s=s.replace(a,f'lookBackDeg: {{ left: {back}, right: 25 }},')
a='lookLeanDeg: { left: 25, right: 14 },'; assert a in s
s=s.replace(a,f'lookLeanDeg: {{ left: {lean}, right: 14 }},')
open(p,'w').write(s)
PY
timeout 200 node pipeline/look/bench/hands_tools/fan_page.mjs --out $O --name fan_rough --tier rough --switch 1 --seed 1987 --tick 4700 > $O/run.log 2>&1
npx vitest run --project unit tests/hands.fan-hold.test.ts > $O/hold.log 2>&1
git checkout -q -- src/hands/poses.ts
echo "DONE $(git status --porcelain | wc -l)" > $O/done
