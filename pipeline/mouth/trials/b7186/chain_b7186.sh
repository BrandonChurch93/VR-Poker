#!/bin/bash
# chain_b7186.sh <tip|test|back> (B7186 (3); WORDS_b7186.md pushed first). One stage a call. test: ONE start of the two granted: the test
# tests/head.sal-b4038-laugh-lower-row.test.ts alone on the game's tip in the scratch clone, bound 120 s. It reads a json and two files; no page.
# No time limit lengthened, no test skipped or changed; a failed stage stops; no second try.
set -u; C=/dev/shm/c79; O=/dev/shm/mi/b7186/test; export TMPDIR=/dev/shm/mi/tmp GIT_NO_LAZY_FETCH=1; mkdir -p $TMPDIR
TIP=0743e0b4e5e8990add0835022de9bcdd1b7c9ec5; BACK=d3a519d4ece0ea66d0c7b7016f72f82fbd3cad6b; P=pipeline/mouth/proofb29.mjs; T=head.sal-b4038-laugh-lower-row
chk() { fr=$(df -m / | awk 'NR==2{print $4}'); fs=$(df -m /dev/shm | awk 'NR==2{print $4}'); fl=$(cut -d' ' -f1 /proc/loadavg); fm=$(free -m | awk 'NR==2{print $7}')
  echo "$(TZ=America/Boise date '+%-I:%M:%S %p') before $1: root $fr MB, /dev/shm $fs MB, load $fl, memory $fm MB, chrome-headless-shell $(pgrep -c -f chrome-headless-shell)"
  [ "$fr" -ge 1640 ] && [ "$fs" -ge 1000 ] && [ "$fm" -ge 1500 ] && awk "BEGIN{exit !($fl <= 4)}" && ! pgrep -f chrome-headless-shell > /dev/null || { echo "STOPPED before $1 (the guard)"; exit 7; }; }
stand() { cd $C; echo "the clone: HEAD $(git rev-parse --short=8 HEAD); status [$(git status --short | tr '\n' ' ')]"
  for t in rough film; do echo "   sal-head.$t.glb $(stat -c %s public/assets/men/sal-head.$t.glb) B, sha256 $(sha256sum public/assets/men/sal-head.$t.glb | cut -c1-16)"; done
  echo "   the record: $(stat -c %s pipeline/mouth/built/sal.laughstrip.json 2>/dev/null) B, sha256 $(sha256sum pipeline/mouth/built/sal.laughstrip.json 2>/dev/null | cut -c1-16); the test: $(stat -c %s tests/$T.test.ts 2>/dev/null) B, sha256 $(sha256sum tests/$T.test.ts 2>/dev/null | cut -c1-16)"; }
clean() { [ -z "$(git -C $C status --short | grep -v "^?? $P\$")" ] || { echo "STOPPED: the scratch clone is not as it stands"; exit 2; }; }
case "$1" in
tip) cd $C; clean; chk "the scratch clone to the tip"; git checkout -q --detach $TIP || { echo "STOPPED: the clone did not reach the tip"; exit 5; }; stand;;
test) cd $C; [ "$(git rev-parse HEAD)" = "$TIP" ] || { echo "STOPPED: the clone is not on the tip"; exit 2; }; clean; [ -e $O ] && { echo "STOPPED: a reading is there already; ONE start"; exit 6; }
  mkdir -p $O; stand; chk "the ONE start of $T"; t0=$(date +%s)
  timeout 120 npx vitest run tests/$T.test.ts --reporter=json --outputFile=$O/$T.json > $O/$T.log 2>&1; echo $? > $O/$T.exit; echo "$T: exit $(cat $O/$T.exit), $(( $(date +%s) - t0 )) s (bound 120 s)"
  python3 - $O/$T.json <<'PY'
import sys, json
J = json.load(open(sys.argv[1])); print(f"   files {J['numTotalTestSuites']} suites; rows {J['numTotalTests']}: passed {J['numPassedTests']}, failed {J['numFailedTests']}, other {J['numPendingTests']}")
for f in J["testResults"]:
    for a in f["assertionResults"]:
        print(f"   {a['status']}: {a['fullName'][:220]}")
        for m in a.get("failureMessages") or []: print("      " + m.split("\n")[0][:300])
PY
  tail -n 12 $O/$T.log | cut -c1-300; stand;;
back) cd $C; clean; git checkout -q --detach $BACK || { echo "STOPPED: the clone did not go back"; exit 5; }; stand;;
esac
