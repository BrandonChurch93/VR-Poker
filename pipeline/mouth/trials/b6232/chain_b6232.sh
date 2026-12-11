#!/bin/bash
# chain_b6232.sh <tip|lay|read|back> (B6232 (2); WORDS_b6232.md pushed first). One stage a call, one process at a time, every write in shared memory.
# tip: the scratch clone to the tip. lay: the line's four sound files out of root's object store (read alone) into the clone. read: the ONE reading.
# back: the four taken out, the clone back. No time limit lengthened, no test skipped; a failed stage stops; no second try.
set -u; R=/home/user/workspace/VR-Poker; O=/dev/shm/mi/b6232; C=/dev/shm/c79; export TMPDIR=/dev/shm/mi/tmp GIT_NO_LAZY_FETCH=1; mkdir -p $O $TMPDIR
TIP=0743e0b4e5e8990add0835022de9bcdd1b7c9ec5; BACK=d3a519d4ece0ea66d0c7b7016f72f82fbd3cad6b; P=pipeline/mouth/proofb29.mjs; T=faces.sal-smile-teeth-band
FILES="public/audio/opus/voice/F1.03.ogg public/audio/opus/voice/F1.03.json public/audio/mp3/voice/F1.03.mp3 public/audio/mp3/voice/F1.03.json"
chk() { fr=$(df -m / | awk 'NR==2{print $4}'); fs=$(df -m /dev/shm | awk 'NR==2{print $4}'); fl=$(cut -d' ' -f1 /proc/loadavg); fm=$(free -m | awk 'NR==2{print $7}')
  echo "$(TZ=America/Boise date '+%-I:%M:%S %p') before $1: root $fr MB, /dev/shm $fs MB, load $fl, memory $fm MB"
  [ "$fr" -ge 500 ] && [ "$fs" -ge 900 ] && [ "$fm" -ge 1500 ] && awk "BEGIN{exit !($fl <= 4)}" || { echo "STOPPED before $1 (the guard)"; exit 7; }; }
sha() { sha256sum "$1" | cut -c1-64; }
stand() { cd $C; echo "the clone: HEAD $(git rev-parse --short=8 HEAD); status [$(git status --short | tr '\n' ' ')]"; echo "   rough head $(stat -c %s public/assets/men/sal-head.rough.glb) B, sha256 $(sha public/assets/men/sal-head.rough.glb); film head $(stat -c %s public/assets/men/sal-head.film.glb) B, sha256 $(sha public/assets/men/sal-head.film.glb)"
  echo "   files on disk under public/audio: $(find public/audio -type f | wc -l), $(find public/audio -type f -printf '%s\n' | awk '{s+=$1} END{print s}') B; the list's blob $(git hash-object public/audio/manifest.json | cut -c1-8) (the tip's $(git rev-parse --short=8 $TIP:public/audio/manifest.json))"; }
case "$1" in
tip) cd $C; [ -z "$(git status --short | grep -v "^?? $P\$")" ] || { echo "STOPPED: the scratch clone is not as it stands"; exit 2; }; chk "the scratch clone to the tip"
  git checkout -q --detach $TIP || { echo "STOPPED: the clone did not reach the tip"; exit 5; }; stand;;
lay) cd $C; [ "$(git rev-parse HEAD)" = "$TIP" ] || { echo "STOPPED: the clone is not on the tip"; exit 2; }; chk "the lay of the four sound files"; n=0; s=0
  for f in $FILES; do [ -e $f ] && { echo "STOPPED: $f is there already"; exit 6; }; b=$(git rev-parse $TIP:$f) || exit 3; git -C $R cat-file -e $b || { echo "STOPPED: root's store does not hold $b ($f)"; exit 3; }
    mkdir -p $(dirname $f); git -C $R cat-file blob $b > $f; h=$(git hash-object $f); [ "$h" = "$b" ] || { echo "STOPPED: $f reads $h, the tip's $b"; exit 4; }
    z=$(stat -c %s $f); n=$((n+1)); s=$((s+z)); echo "laid: $f, $z B, git blob $h (the tip's: the same), sha256 $(sha $f | cut -c1-16)"; done
  echo "(W1) laid $n files, $s B together; each the tip's blob: $n of $n"; stand;;
read) cd $C; [ "$(git rev-parse HEAD)" = "$TIP" ] || { echo "STOPPED: the clone is not on the tip"; exit 2; }; [ -e $O/$T.json ] && { echo "STOPPED: a reading is there already; ONE reading"; exit 6; }
  for f in $FILES; do [ "$(git hash-object $f)" = "$(git rev-parse $TIP:$f)" ] || { echo "STOPPED: $f is not the tip's blob"; exit 4; }; done; stand; chk "the ONE reading of $T"; t0=$(date +%s)
  npx vitest run tests/$T.test.ts --reporter=json --outputFile=$O/$T.json > $O/$T.log 2>&1; echo $? > $O/$T.exit; echo "$T: exit $(cat $O/$T.exit), $(( $(date +%s) - t0 )) s"
  python3 - $O/$T.json <<'PY'
import sys, json, datetime
J = json.load(open(sys.argv[1]))
for f in J["testResults"]:
    mt = lambda ms: (datetime.datetime.utcfromtimestamp(ms / 1000) - datetime.timedelta(hours=7)).strftime("%-I:%M:%S %p")
    print(f"   the file ran {mt(f['startTime'])} to {mt(f['endTime'])} MT; rows {len(f['assertionResults'])}")
    for a in f["assertionResults"]:
        print(f"   {a['status']}: {a['fullName'][:200]}")
        for m in a.get("failureMessages") or []: print("      " + m.split("\n")[0][:300])
PY
  grep -h "MEASURED B3212" $O/$T.log | cut -c1-400; stand;;
built) cd $C; F=public/assets/men/sal-head.film.glb; B=/dev/shm/mi/b6203/built.film.glb; [ "$(git rev-parse HEAD)" = "$TIP" ] || { echo "STOPPED: the clone is not on the tip"; exit 2; }; [ -e $O/built/$T.json ] && { echo "STOPPED: that reading is there already; ONE"; exit 6; }
  # B6232 (3), WORDS_b6232_3.md pushed first: the same file alone, once, with the scratch refit laid in the clone's film file, then the film file put back.
  for f in $FILES; do [ "$(git hash-object $f)" = "$(git rev-parse $TIP:$f)" ] || { echo "STOPPED: $f is not the tip's blob"; exit 4; }; done
  [ "$(sha $B)" = "6890be1a1ab7a009a12c2f06dfb4380b537849c9f290b550a76076806fda5223" ] || { echo "STOPPED: the scratch refit is not 6890be1a"; exit 4; }; [ -z "$(git status --short | grep -v "^?? $P\$")" ] || { echo "STOPPED: the clone is not as it stands"; exit 2; }
  mkdir -p $O/built; cp $B $F; stand; chk "the ONE reading of $T with the scratch refit laid"; t0=$(date +%s)
  npx vitest run tests/$T.test.ts --reporter=json --outputFile=$O/built/$T.json > $O/built/$T.log 2>&1; echo $? > $O/built/$T.exit; echo "$T (the refit laid): exit $(cat $O/built/$T.exit), $(( $(date +%s) - t0 )) s"
  python3 -W ignore - $O/built/$T.json <<'PY'
import sys, json, datetime
J = json.load(open(sys.argv[1]))
for f in J["testResults"]:
    mt = lambda ms: (datetime.datetime.utcfromtimestamp(ms / 1000) - datetime.timedelta(hours=7)).strftime("%-I:%M:%S %p")
    print(f"   the file ran {mt(f['startTime'])} to {mt(f['endTime'])} MT; rows {len(f['assertionResults'])}")
    for a in f["assertionResults"]:
        print(f"   {a['status']}: {a['fullName'][:200]}")
        for m in a.get("failureMessages") or []: print("      " + m.split("\n")[0][:300])
PY
  git checkout -q -- $F; echo "the film file put back"; stand;;
back) cd $C; for f in $FILES; do rm -f $f; done; rmdir -p public/audio/opus/voice public/audio/mp3/voice 2>/dev/null; git checkout -q --detach $BACK; stand;;
*) echo "no such stage"; exit 1;;
esac
echo "$(TZ=America/Boise date '+%-I:%M:%S %p') the end of stage $1: root $(df -m / | awk 'NR==2{print $4}') MB, /dev/shm $(df -m /dev/shm | awk 'NR==2{print $4}') MB"
