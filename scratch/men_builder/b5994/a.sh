#!/bin/bash
# B5994 (6)(a): tests/men.pacestep on 7ca88c0a1 with c1c16b694 laid out by hand and 2bad8517 kept. A read; nothing kept.
cd /home/user/workspace/VR-Poker
B=out/work/men/b5994; R=$B/read; D=$B/done.txt
t() { TZ=America/Boise date '+%-I:%M:%S %p'; }
free() { df -m / | tail -1 | awk '{print $4}'; }
[ -n "$(git status --short)" ] && { echo "a NOT STARTED: the tree is not clean $(t)" >> $D; exit 2; }
BACK=$(git rev-parse --abbrev-ref HEAD); BACKH=$(git rev-parse HEAD)
echo "A START $(t) from $BACK $BACKH, disk $(free) MB" >> $D
git checkout -q --detach 7ca88c0a1 || { echo "a: checkout of 7ca88c0a1 FAILED $(t)" >> $D; exit 1; }
echo "on $(git rev-parse --short=8 HEAD) $(t), disk $(free) MB" >> $D
python3 - <<'PY' >> $D 2>&1
import re,sys
p='config/showcase.json'; s=open(p).read()
a='      "headShare": 0.6,\n      "neckShare": 0.4,\n      "eyeComfortDegrees": {\n        "yaw": 22,\n'
b='      "headShare": 0.8,\n      "neckShare": 0.4,\n      "eyeComfortDegrees": {\n        "yaw": 10,\n'
assert s.count(a)==1, 'showcase.json: the place is not found once'
open(p,'w').write(s.replace(a,b))
p='src/faces/live.ts'; s=open(p).read()
i=s.index('/**\n * B3271 (2)(a): m134'); j=s.index('/**\n * B3234 (3) & B3278 (1): When a seated man')
blk=s[i:j]; assert 'HEAD_SHARE_BY_MAN' in blk and blk.count('\n')==8, 'live.ts: the table is not the 8 lines expected: %d' % blk.count('\n')
s=s[:i]+s[j:]
a='  const manShare = HEAD_SHARE_BY_MAN[man];\n  const baseHeadShare = manShare ? manShare.headShare : L.headShare;\n  const baseComfortYaw = (manShare ? manShare.eyeComfortYawDeg : L.eyeComfortDegrees.yaw) * RAD;\n'
b='  const baseHeadShare = L.headShare;\n  const baseComfortYaw = L.eyeComfortDegrees.yaw * RAD;\n'
assert s.count(a)==1, 'live.ts: the three lines are not found once'
s=s.replace(a,b); assert 'HEAD_SHARE_BY_MAN' not in s and 'manShare' not in s
open(p,'w').write(s); print('the hand laid: showcase.json 2 numbers, live.ts the table out and 3 lines made 2')
PY
if [ "$(git status --short | tr '\n' ';')" != " M config/showcase.json; M src/faces/live.ts;" ]; then echo "a: THE HAND DID NOT LAY: $(git status --short | tr '\n' ';') $(t)" >> $D; git checkout -q -- . ; git checkout -q $BACK; touch $B/a.stopped; exit 4; fi
git diff > $R/pacestep.c1c16b694_out.diff.txt
fr=$(free); echo "DISK before pacestep c1c16b694_out: $fr MB $(t)" >> $D
if [ "$fr" -lt 1800 ]; then echo "STOP under the floor $(t)" >> $D; git checkout -q -- . ; git checkout -q $BACK; touch $B/a.stopped; exit 3; fi
(echo "TREE $(git rev-parse --short=8 HEAD) with what git status shows: $(git status --short | tr '\n' ';') live.ts $(git hash-object src/faces/live.ts | cut -c1-12), showcase.json $(git hash-object config/showcase.json | cut -c1-12), the test $(git hash-object tests/men.pacestep.test.ts | cut -c1-12)"; echo "START $(t)"; NO_COLOR=1 npx vitest run --project unit tests/men.pacestep.test.ts; echo "EXIT $? END $(t)") > $R/pacestep.c1c16b694_out.raw.txt 2>&1
echo "a c1c16b694_out END $(t): $(rg 'Tests ' $R/pacestep.c1c16b694_out.raw.txt | tr -s ' ')" >> $D
git checkout -q -- . ; echo "the tree put back $(t): git status prints $(git status --short | wc -l) lines" >> $D
git checkout -q $BACK; echo "back on $(git rev-parse --abbrev-ref HEAD) $(git rev-parse --short=8 HEAD) $(t): git status prints $(git status --short | wc -l) lines, disk $(free) MB" >> $D
[ "$(git rev-parse HEAD)" = "$BACKH" ] && touch $B/a.done
