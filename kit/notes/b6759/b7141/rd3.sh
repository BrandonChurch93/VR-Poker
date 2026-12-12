#!/bin/bash
# /dev/shm/b7141/rd2.sh <tag> <tier> <from> <to> <topup first tick>: rd.sh with the idle's ticks and one line a step for the table of B7156 (4).
cd /dev/shm/b7141; O=c.$1.out.txt
head -1 $O | cut -c1-140; grep -a -E "^exit|passed|failed|FAIL|Error|NOT STARTED" $O | cut -c1-200; cat c.$1.done
ZZ_TIER=$2 python3 /dev/shm/b7041/padrow3.py $O Donnie $3 $4 > row.$1.txt 2>&1; tail -1 row.$1.txt | cut -c1-400
if [ $2 = film ]; then python3 /dev/shm/b7041/road2.py $O $3 $4 > road2.$1.txt; else python3 /dev/shm/b7085/road2r.py $O $3 $4 > road2.$1.txt; fi; tail -1 road2.$1.txt
python3 - $1 $5 <<'P'
import sys
tag, a = sys.argv[1], int(sys.argv[2]); R = {}
for l in open('row.%s.txt' % tag):
    c = [x.strip() for x in l.split('|')]
    if len(c) >= 10 and c[0].isdigit(): R[int(c[0])] = c
r2 = {int(l.split()[0]): l.split() for l in open('road2.%s.txt' % tag) if l.split() and l.split()[0].isdigit()}
def grp(name, ticks):
    ticks = [t for t in ticks if t in R]
    if not ticks: print(name, 'no ticks'); return
    lab = sorted(set(R[t][2] for t in ticks)); row1 = [R[t][6] for t in ticks]; face = [R[t][7] for t in ticks]; other = [R[t][8] for t in ticks]
    n1 = sum(1 for x in row1 if int(x.split(',')[0]) > 0); nf = sum(1 for x in face if int(x.split(',')[0]) > 0)
    rr = sorted(set('%s,%s' % (r2[t][4], r2[t][6]) for t in ticks if t in r2))
    print('%s | %d ticks %d-%d | %s | hand_R %s | step into %s | ROW1 %s on %d ticks | FACE rail %s on %d ticks | other %s | road2 %s' % (name, len(ticks), ticks[0], ticks[-1], ';'.join(lab), R[ticks[0]][3], R[ticks[0]][4], '/'.join(sorted(set(row1))), n1, '/'.join(sorted(set(face))), nf, '/'.join(sorted(set(other))), '/'.join(rr)))
grp('idle', range(a - 7, a))
for s in range(6): grp('step %d' % s, range(a + 4 * s, a + 4 * s + 4))
grp('after', range(a + 24, a + 29))
P
