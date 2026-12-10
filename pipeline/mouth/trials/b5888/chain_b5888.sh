#!/bin/bash
# chain_b5888.sh <base|build|built|draw|back> (B5888 (3); BARS_b5888.md pushed before the build). One stage a call, one process at a time, all writes in
# shared memory. base: tsc and the four test files, each alone, on the tip bfa3d3fa in the scratch clone. build: fix_sal.py once, then check_sal.py.
# built: the build laid in the head's place on a branch of the scratch clone over the tip; tsc and the same four test files, each alone; the rows side by side.
# draw: the two views of B5872 (3) with the build in place; counted against the tip's two stills (read from stills/mouth1 b69d009e). back: the clone to d3a519d4.
# No time limit is lengthened, no test skipped. A failed draw stops the stage; no second try. Guard: root 500 MB, /dev/shm 900 MB, memory 1,500 MB, load 4.
set -u; R=/home/user/workspace/VR-Poker; T=$R/pipeline/mouth/trials/b5888; O=/dev/shm/mi/b5888; C=/dev/shm/c79; export TMPDIR=/dev/shm/mi/tmp GIT_NO_LAZY_FETCH=1; mkdir -p $O $TMPDIR
TIP=bfa3d3fa81434d2aed95b7bc658c187efdcc04c9; BACK=d3a519d4ece0ea66d0c7b7016f72f82fbd3cad6b; BR=agent/mouth-inside-sal-b5888; F=public/assets/men/sal-head.rough.glb; P=pipeline/mouth/proofb29.mjs
TESTS="head.sal-b4038-laugh-lower-row pipeline.mouth.bytes head.sal-rough-upper-lip-flap scene.sal.mouth-drawn"
chk() { fr=$(df -m / | awk 'NR==2{print $4}'); fs=$(df -m /dev/shm | awk 'NR==2{print $4}'); fl=$(cut -d' ' -f1 /proc/loadavg); fm=$(free -m | awk 'NR==2{print $7}')
  echo "$(TZ=America/Boise date '+%-I:%M:%S %p') before $1: root $fr MB, /dev/shm $fs MB, load $fl, memory $fm MB"
  [ "$fr" -ge 500 ] && [ "$fs" -ge 900 ] && [ "$fm" -ge 1500 ] && awk "BEGIN{exit !($fl <= 4)}" || { echo "STOPPED before $1 (the guard)"; exit 7; }; }
runs() { o=$O/$1; mkdir -p $o; cd $C; echo "$1: HEAD $(git rev-parse --short=8 HEAD) on [$(git branch --show-current)]; status [$(git status --short | tr '\n' ' ')]; the rough file $(stat -c %s $F) B, sha256 $(sha256sum $F | cut -c1-16)"
  chk "tsc ($1)"; t0=$(date +%s); npx tsc --noEmit > $o/tsc.log 2>&1; echo $? > $o/tsc.exit; echo "$1: tsc exit $(cat $o/tsc.exit), $(( $(date +%s) - t0 )) s, $(wc -l < $o/tsc.log) lines"
  for t in $TESTS; do chk "the test $t ($1)"; t0=$(date +%s); npx vitest run tests/$t.test.ts --reporter=json --outputFile=$o/$t.json > $o/$t.log 2>&1; echo $? > $o/$t.exit; echo "$1: $t: exit $(cat $o/$t.exit), $(( $(date +%s) - t0 )) s"; done
  python3 - $o $TESTS <<'PY'
import sys, json
o = sys.argv[1]
for t in sys.argv[2:]:
    try: J = json.load(open(f"{o}/{t}.json"))
    except Exception as e: print(f"   {t}: no rows file ({e})"); continue
    rows = [(a["fullName"], a["status"]) for f in J["testResults"] for a in f["assertionResults"]]
    print(f"   {t}: rows {len(rows)}; passed {sum(1 for r in rows if r[1] == 'passed')}; failed {sum(1 for r in rows if r[1] == 'failed')}; other {sum(1 for r in rows if r[1] not in ('passed', 'failed'))}")
    for n, s in rows:
        if s != "passed": print(f"      {s}: {n[:230]}")
PY
}
case "$1" in
base) cd $C && [ "$(git rev-parse HEAD)" = "$TIP" ] && [ -z "$(git status --short | grep -v "^?? $P\$")" ] || { echo "STOPPED: the scratch clone is not on the tip as it stands"; exit 2; }; runs base;;
build) [ -e $O/built.rough.glb ] && { echo "STOPPED: a build is there already; ONE build"; exit 6; }; chk "the build"; python3 $T/fix_sal.py $O/tip.rough.glb $O/built.rough.glb || { echo "STOPPED: the build failed; no second fit"; exit 5; }
  python3 $T/check_sal.py $O/tip.rough.glb $O/built.rough.glb;;
built) cd $C && [ "$(git rev-parse HEAD)" = "$TIP" ] && [ -z "$(git status --short | grep -v "^?? $P\$")" ] || { echo "STOPPED: the scratch clone is not on the tip as it stands"; exit 2; }
  git checkout -q -b $BR && cp $O/built.rough.glb $F && runs built
  python3 - $O $TESTS <<'PY'
import sys, json
O = sys.argv[1]; new = 0
for t in sys.argv[2:]:
    try: a, b = [{x["fullName"]: x["status"] for f in json.load(open(f"{O}/{k}/{t}.json"))["testResults"] for x in f["assertionResults"]} for k in ("base", "built")]
    except Exception as e: print(f"side by side, {t}: cannot be read ({e})"); new += 1; continue
    ch = [(n, a.get(n), b.get(n)) for n in sorted(set(a) | set(b)) if a.get(n) != b.get(n)]; nr = [c for c in ch if c[2] != "passed"]; new += len(nr)
    print(f"side by side, {t}: rows on the tip {len(a)} (red {sum(1 for v in a.values() if v != 'passed')}), on the build {len(b)} (red {sum(1 for v in b.values() if v != 'passed')}); rows whose state differs {len(ch)}; red on the build and not on the tip {len(nr)}")
    for n, x, y in ch: print(f"      {x} -> {y}: {n[:230]}")
print(f"rows red on the build that are not red on the tip, the four files together: {new}")
PY
  ;;
draw) cd $C && [ "$(git branch --show-current)" = "$BR" ] && [ "$(sha256sum $F | cut -c1-64)" = "$(sha256sum $O/built.rough.glb | cut -c1-64)" ] || { echo "STOPPED: the build is not in place"; exit 2; }
  for v in f13 f70; do mkdir -p $O/tip_$v; n=b5872_sal_tip_$v.png; (cd $R && git cat-file blob b69d009ef09f50a303c059b7d56a27b141dffe4a:stills/mouth1/$n) > $O/tip_$v/sal_rough_cam_laugh.png; echo "the tip's still $n read back: sha256 $(sha256sum $O/tip_$v/sal_rough_cam_laugh.png | cut -c1-64)"; done
  for job in "car_f13 13.3" "car_f70 70"; do set -- $job; o=$O/$1; f=$o/sal_rough_cam_laugh.png; [ -e $f ] && { echo "STOPPED: the still $1 is there already"; exit 6; }; mkdir -p $o; chk "the draw $1 (the build in place; the folder's name is the compare tool's)"; t0=$(date +%s)
    bash -c "/tmp/mi/guard.sh && cd $C && node $P --man Sal --tiers rough --views cam --cam 0,1.20,0.90,0,1.20,-0.859,$2 --w 1280 --h 720 --preset hand.before-draw --out $o --faces laugh > $o/log.txt 2>&1 || echo FAILED draw $1"
    if grep -q FAILED $o/log.txt || [ ! -f $f ]; then echo "STOPPED: the draw $1 failed; no second try"; tail -4 $o/log.txt | cut -c1-300; exit 5; fi
    echo "$1: $(( $(date +%s) - t0 )) s; $(stat -c %s $f) B, sha256 $(sha256sum $f | cut -c1-64)"; done
  chk "the compare"; echo "below, 'the carried' reads: the build (the compare tool of B5872 is used as it is)"; python3 $R/pipeline/mouth/trials/b5872/cmp_sal.py $O; python3 $R/pipeline/mouth/trials/b5872/split_sal.py $O;;
back) cd $C && git checkout -q --detach $BACK; echo "the scratch clone is back at $(git rev-parse HEAD); status: [$(git status --short | tr '\n' ' ')]; branches: $(git branch --format='%(refname:short)' | tr '\n' ' ')";;
esac
echo "$(TZ=America/Boise date '+%-I:%M:%S %p') the end of stage $1: root $(df -m / | awk 'NR==2{print $4}') MB, /dev/shm $(df -m /dev/shm | awk 'NR==2{print $4}') MB"
