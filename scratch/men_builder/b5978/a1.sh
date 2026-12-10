#!/bin/bash
# B5978 (3)(a) a1: the hold of B4834 out in the working tree alone; the changed file's scratch copy, seed 2's row alone; then all put back.
cd /home/user/workspace/VR-Poker
W=out/work/men/b5978; D=$W/done.txt
t() { TZ=America/Boise date '+%-I:%M:%S %p'; }
free() { df -m / | tail -1 | awk '{print $4}'; }
[ -n "$(git status --short)" ] && { echo "a1: tree not clean, not begun $(t)" >> $D; touch $W/a1.stopped; exit 3; }
fr=$(free); echo "DISK before a1: $fr MB $(t)" >> $D; [ "$fr" -lt 1800 ] && { echo "STOP under the floor $(t)" >> $D; touch $W/a1.stopped; exit 3; }
M=src/scenes/vince/built/man.ts
python3 - <<'P'
p='src/scenes/vince/built/man.ts'; s=open(p).read()
a="        const heldJoinTick = man.stepped ? joinTick : joinTick - sinceBodyStep(joinTick, st.actionSince, k);\n"
assert s.count(a)==1
open(p,'w').write(s.replace(a,"        const heldJoinTick = joinTick;\n"))
P
cp $W/joinread.seed2.probe.ts tests/zz_b5978joinread.test.ts
(echo "TREE $(git rev-parse --short=8 HEAD) with what git status shows: $(git status --short | tr '\n' ';')"; echo "THE LINE OUT: $(git diff $M | rg '^[-+] ' | tr '\n' '|')"; echo "START $(t)"; NO_COLOR=1 npx vitest run --project unit tests/zz_b5978joinread.test.ts; echo "EXIT $? END $(t)") > $W/read/joinread.seed2.lineout.raw.txt 2>&1
rm -f tests/zz_b5978joinread.test.ts
git checkout -q -- $M
echo "a1 END $(t): $(rg 'Tests ' $W/read/joinread.seed2.lineout.raw.txt | tr -s ' '); git status $(git status --short | wc -l) lines; man.ts blob $(git hash-object $M | cut -c1-12) against bc9d55e3's $(git rev-parse bc9d55e3:$M | cut -c1-12); disk $(free) MB" >> $D
touch $W/a1.done
