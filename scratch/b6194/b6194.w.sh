#!/bin/bash
# B6194 (4): the roll and the way home (W1-A in the test's own function; keys.ts not touched). The join as it stands (6a6963ec + keysend.ts of 7ed25e2f) + one hook in man.ts,
# working tree alone, put back after. One process at a time.
cd /home/user/workspace/vr; D=/dev/shm/b6194; S=/tmp/k/b6013/state
export FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men
H=7ed25e2f6b31c9922c2bebc44bd0feb8e4982fbb; F=src/scenes/table/keysend.ts; M=src/scenes/sal/built/man.ts; C=6a6963ecfea45e8015421272cfe96a7a4118fc6a
now() { TZ=America/Boise date '+%-I:%M:%S %p'; }
disk() { df -m / | tail -1 | awk '{print $4}'; }
st() { echo "$* | status $(git status --short | wc -l) disk $(disk) $(now)" >> $S; }
[ -z "$(git status --short)" ] || { st "B6194-w TREE NOT EMPTY, stopped"; exit 1; }
mkdir -p $D/w
git checkout -q --detach $C; git show $H:$F > $F; python3 $D/man.hooks.w.py || { git checkout -q -- $F $M; git checkout -q agent/sal2-wrist-trial; st "B6194-w STOP: the hooks did not lay"; exit 1; }
cp $D/zz.b6194.w.test.ts tests/; st "B6194-w START on $(git rev-parse HEAD)"
for r in ${RUNS:-0.rough.11 0.rough.12 0.film.11 0.film.12 0.rough.3 0.rough.7 1.rough.11 1.rough.12 1.film.11 1.film.12 1.rough.3 1.rough.7}; do u=${r%%.*}; x=${r#*.}; t=${x%%.*}; s=${x##*.}
  [ "$(disk)" -lt 1450 ] && { st "B6194-w STOP: disk under 1,450"; break; }
  b=$(disk); echo $b > $D/w/low.$u.$t.$s; ( while :; do d=$(disk); [ "$d" -lt "$(cat $D/w/low.$u.$t.$s)" ] && echo $d > $D/w/low.$u.$t.$s; sleep 2; done ) & W=$!
  PL_W=$u PL_SEED=$s PL_TIER=$t timeout 900 npx vitest run tests/zz.b6194.w.test.ts --project unit > $D/w/w.$u.$t.$s.log 2>&1; e=$?; kill $W 2>/dev/null
  st "B6194-w rule $u $t $s EXIT $e disk before $b low $(cat $D/w/low.$u.$t.$s)"
  sed 's/\x1b\[[0-9;]*m//g' $D/w/w.$u.$t.$s.log | grep -o "W $t seed $s w $u: .*" > $D/w/w.w$u.$t.seed$s.txt
done
rm -f tests/zz.b6194.w.test.ts; git checkout -q -- $F $M; git checkout -q agent/sal2-wrist-trial
st "B6194-w DONE tree $(git rev-parse --short=8 HEAD)"
