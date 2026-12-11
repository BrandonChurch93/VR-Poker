#!/bin/bash
# chain_b6203.sh <pre|fit|tip|base|built|control|bake|draw|back> (B6203 (2), (3); WORDS_b6203.md and BARS_b6203.md pushed first). One stage a call, one process at a
# time, every write in shared memory. pre: the tip's pipeline/mouth read out of git into /dev/shm, the block laid into its fit_mouth_first.py, the key into its
# recipe; the three files read out and read. fit: the ONE refit, then its reads. tip: the scratch clone to the tip. base / built / control: my rows' test files,
# each alone, on the tip as it stands / with the refit laid / with the control laid (control only for a file named after it). bake: the face aaWidest baked
# into the control and the refit (tools of the proof). draw: the four stills and the one count. back: the clone back, the laid file put back.
# No time limit is lengthened, no test skipped. A failed stage stops; no second try. Guard: root 500 MB, /dev/shm 900 MB, memory 1,500 MB, load 4.
set -u; R=/home/user/workspace/VR-Poker; T=$R/pipeline/mouth/trials/b6203; O=/dev/shm/mi/b6203; C=/dev/shm/c79; M=$O/tool/pipeline/mouth; export TMPDIR=/dev/shm/mi/tmp; mkdir -p $O $TMPDIR
TIP=0743e0b4e5e8990add0835022de9bcdd1b7c9ec5; BACK=d3a519d4ece0ea66d0c7b7016f72f82fbd3cad6b; F=public/assets/men/sal-head.film.glb; P=pipeline/mouth/proofb29.mjs; FROM=7396dda57a3dfc869c8a2149048277dad556570c
TESTS="${TESTS:-scene.sal.lip-rim scene.sal.mouth-drawn pipeline.mouth.bytes head.sal-b4038-laugh-lower-row faces.sal-smile-teeth-band talk.mouth-drawn mouth.bake scene.sal.jaw-open-parity scene.sal.lip-seam-parity}"
chk() { fr=$(df -m / | awk 'NR==2{print $4}'); fs=$(df -m /dev/shm | awk 'NR==2{print $4}'); fl=$(cut -d' ' -f1 /proc/loadavg); fm=$(free -m | awk 'NR==2{print $7}')
  echo "$(TZ=America/Boise date '+%-I:%M:%S %p') before $1: root $fr MB, /dev/shm $fs MB, load $fl, memory $fm MB"
  [ "$fr" -ge 500 ] && [ "$fs" -ge 900 ] && [ "$fm" -ge 1500 ] && awk "BEGIN{exit !($fl <= 4)}" || { echo "STOPPED before $1 (the guard)"; exit 7; }; }
sha() { sha256sum "$1" | cut -c1-64; }
runs() { o=$O/$1; mkdir -p $o; cd $C; echo "$1: HEAD $(git rev-parse --short=8 HEAD); status [$(git status --short | tr '\n' ' ')]; the film file $(stat -c %s $F) B, sha256 $(sha $F | cut -c1-16)"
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
side() { python3 - $O $1 $TESTS <<'PY'
import sys, json
O, k2 = sys.argv[1], sys.argv[2]; new = 0
for t in sys.argv[3:]:
    try: a, b = [{x["fullName"]: x["status"] for f in json.load(open(f"{O}/{k}/{t}.json"))["testResults"] for x in f["assertionResults"]} for k in ("base", k2)]
    except Exception as e: print(f"side by side, {t}: cannot be read ({e})"); new += 1; continue
    ch = [(n, a.get(n), b.get(n)) for n in sorted(set(a) | set(b)) if a.get(n) != b.get(n)]; nr = [c for c in ch if c[2] != "passed"]; new += len(nr)
    print(f"side by side, {t}: rows on the tip {len(a)} (red {sum(1 for v in a.values() if v != 'passed')}), with the {k2} file laid {len(b)} (red {sum(1 for v in b.values() if v != 'passed')}); rows whose state differs {len(ch)}; red there and not on the tip {len(nr)}")
    for n, x, y in ch: print(f"      {x} -> {y}: {n[:230]}")
print(f"rows red with the {k2} file laid that are not red on the tip, these files together: {new}")
PY
}
attip() { cd $C && [ "$(git rev-parse HEAD)" = "$TIP" ] || { echo "STOPPED: the scratch clone is not on the tip"; exit 2; }; }
case "$1" in
pre) [ -e $O/tool ] && { echo "STOPPED: the scratch tool is there already"; exit 6; }; chk "the scratch tool"; n=0
  while read -r mode typ blob path; do case "$path" in pipeline/mouth/trials/*) continue;; esac; mkdir -p "$O/tool/$(dirname "$path")"; git -C $R cat-file blob $blob > "$O/tool/$path" || { echo "STOPPED: root does not hold $blob ($path)"; exit 3; }; n=$((n+1)); done < <(GIT_NO_LAZY_FETCH=1 git -C $C ls-tree -r $TIP pipeline/mouth/)
  echo "the tip's pipeline/mouth laid in $O/tool: $n files, $(du -sm $O/tool | cut -f1) MB; fit_mouth_first.py git blob $(git hash-object $M/fit_mouth_first.py | cut -c1-8); make_piece.py git blob $(git hash-object $M/make_piece.py | cut -c1-8) (not changed, not run)"
  cp $M/fit_mouth_first.py $O/fit_mouth_first.asitwas.py; cp $M/fit/sal.json $O/sal.asitwas.json
  python3 - $M $T <<'PY'
import sys, json
M, T = sys.argv[1], sys.argv[2]; p = f"{M}/fit_mouth_first.py"; s = open(p).read(); anchor = '    prim["targets"] = [{"POSITION": rw.add_shape(d)} for d in new_shapes]\n'; assert s.count(anchor) == 1
block = open(f"{T}/gum_jaw_ease.block.py.txt").read(); mine = open(f"{T}/../../fit_mouth.py").read(); assert block in mine and (block + anchor) in mine, "the block is not the one in this branch's fit_mouth.py"
open(p, "w").write(s.replace(anchor, block + anchor)); print(f"the block laid before the shapes are written: {len(block.splitlines())} lines; the same text as in this branch's fit_mouth.py: True")
q = f"{M}/fit/sal.json"; J = json.load(open(q)); assert "gumJawEase" not in J and "gumJawEase" not in J["film"]
J["film"]["gumJawEase"] = [{"row": 1839, "toward": 1832, "toMm": 2.75}, {"row": 1851, "toward": 1844, "toMm": 2.75}]; json.dump(J, open(q, "w"), indent=1)
print(f"the recipe's one key more, under film: {json.dumps(J['film']['gumJawEase'])}; tool named by the recipe: {J.get('tool')}; pieceOptions: {J.get('pieceOptions')}")
PY
  echo "lines of the tool that differ from the tip's: $(diff $O/fit_mouth_first.asitwas.py $M/fit_mouth_first.py | grep -c '^[<>]') (all added: $(diff $O/fit_mouth_first.asitwas.py $M/fit_mouth_first.py | grep -c '^>'))"; python3 -m py_compile $M/fit_mouth_first.py && echo "the tool compiles"; rm -rf $M/__pycache__
  mkdir -p $O/in; git -C $R cat-file blob f78a8a06669d4b50816efc7acfed690adf951172 > $O/in/sal-head.film.glb; git -C $R cat-file blob 6fe1e593fa439f36101238eb960a59c1f43d9310 > $O/control.film.glb; git -C $R cat-file blob b069756197ec8d64b9c097c6580904c717657c3b > $O/landed.film.glb
  echo "(K0) the fit's in: $(stat -c %s $O/in/sal-head.film.glb) B, sha256 $(sha $O/in/sal-head.film.glb) (asked d8ca9014976f53408dfd19e462cf0fc80789f165d39059f50c7575bd9d47224c)"
  echo "(K0) the control: $(stat -c %s $O/control.film.glb) B, sha256 $(sha $O/control.film.glb) (asked 120129b402d5b89f1dbf34081126acfec8a47c426d7241ff1ff9c0257054727c)"
  echo "(K0) the landed: $(stat -c %s $O/landed.film.glb) B, sha256 $(sha $O/landed.film.glb) (asked a461f884fc73ff3e...)"
  python3 $T/ease_read.py rim "the control (the fit's own file, 120129b4)" $O/control.film.glb; python3 $T/ease_read.py rim "the landed (a461f884)" $O/landed.film.glb
  python3 $T/ease_read.py cmp "the control" $O/control.film.glb "the landed" $O/landed.film.glb;;
fit) [ -e $O/built.film.glb ] && { echo "STOPPED: a refit is there already; ONE refit"; exit 6; }; [ -e $M/fit_mouth_first.py ] || { echo "STOPPED: no scratch tool"; exit 2; }; chk "the ONE refit (Sal, film; out in /dev/shm)"; t0=$(date +%s)
  python3 $M/fit_mouth_first.py --man sal --tier film --in $O/in/sal-head.film.glb --out $O/built.film.glb --report $O/built.film.json --from $FROM > $O/fit.log 2> $O/fit.err || { echo "STOPPED: the refit failed; no second fit"; tail -5 $O/fit.err | cut -c1-300; exit 5; }
  echo "the refit: $(( $(date +%s) - t0 )) s; $(stat -c %s $O/built.film.glb) B, sha256 $(sha $O/built.film.glb), git blob $(git hash-object $O/built.film.glb | cut -c1-8); the tool's stderr: $(wc -l < $O/fit.err) lines"
  python3 -c "import json,sys; J=json.load(open('$O/built.film.json')); print('the tool\'s own word, gumJawEase:', json.dumps(J.get('gumJawEase'))); print('   after:', json.dumps(J.get('after'))); print('   through the flesh:', json.dumps({k: v.get('points') for k, v in J.get('throughTheFlesh', {}).items()}))"
  python3 $T/ease_read.py cmp "the control" $O/control.film.glb "the refit" $O/built.film.glb; python3 $T/ease_read.py rim "the refit" $O/built.film.glb;;
tip) cd $C; [ -z "$(git status --short | grep -v "^?? $P\$")" ] || { echo "STOPPED: the scratch clone is not as it stands"; exit 2; }; chk "the scratch clone to the tip (its changed files asked for by name; into /dev/shm)"
  git checkout -q --detach $TIP || { echo "STOPPED: the clone did not reach the tip"; exit 5; }; echo "the scratch clone: HEAD $(git rev-parse --short=8 HEAD); status [$(git status --short | tr '\n' ' ')]; the film file sha256 $(sha $F | cut -c1-16)";;
base) attip; [ "$(sha $F)" = "$(sha $O/landed.film.glb)" ] || { echo "STOPPED: the tip's film file is not the landed one"; exit 2; }; runs base;;
built|control) attip; [ -e $O/$1.film.glb ] || { echo "STOPPED: no $1 file"; exit 2; }; cp $O/$1.film.glb $F; runs $1; git checkout -q -- $F; echo "the film file put back: sha256 $(sha $F | cut -c1-16); status [$(git status --short | tr '\n' ' ')]"; side $1;;
bake) for k in control built; do [ -e $O/$k.aaWidest.glb ] && { echo "STOPPED: a bake is there already"; exit 6; }; chk "the bake of aaWidest into the $k file (a tool of the proof, in /dev/shm)"
    python3 $M/bake.py --man sal --glb $O/$k.film.glb --face aaWidest --out $O/$k.aaWidest.glb > $O/bake.$k.log 2>&1 || { echo "STOPPED: the bake failed; no second try"; tail -4 $O/bake.$k.log | cut -c1-300; exit 5; }
    echo "$k: baked $(stat -c %s $O/$k.aaWidest.glb) B, sha256 $(sha $O/$k.aaWidest.glb | cut -c1-16); the tool's last line: $(tail -1 $O/bake.$k.log | cut -c1-260)"; done
  python3 $T/ease_read.py cmp "the control, aaWidest baked" $O/control.aaWidest.glb "the refit, aaWidest baked" $O/built.aaWidest.glb;;
draw) attip; [ -z "$(git status --short | grep -v "^?? $P\$")" ] || { echo "STOPPED: the clone's tree is not the tip's"; exit 2; }
  for job in "control laugh" "built laugh" "control aaWidest" "built aaWidest"; do set -- $job; o=$O/draw_$1; mkdir -p $o; f=$o/sal_film_cam_$2.png; [ -e $f ] && { echo "STOPPED: the still $1 $2 is there already"; exit 6; }
    chk "the draw: the $1 file, $2 (Sal, film, the code's seat eye, 70 degrees, 1280 x 720, hand.before-draw)"; t0=$(date +%s)
    if [ $2 = laugh ]; then how="--head $O/$1.film.glb --faces laugh"; else how="--serve $O/$1.aaWidest.glb --as aaWidest"; fi
    bash -c "/tmp/mi/guard.sh && cd $C && node $P --man Sal --tiers film --views cam --cam 0,1.20,0.90,0,1.20,-0.859,70 --w 1280 --h 720 --preset hand.before-draw --out $o $how > $o/log.$2.txt 2>&1 || echo FAILED draw $1 $2 >> $o/log.$2.txt"
    if grep -q FAILED $o/log.$2.txt || [ ! -f $f ]; then echo "STOPPED: the draw $1 $2 failed; no second try"; tail -4 $o/log.$2.txt | cut -c1-300; exit 5; fi
    echo "$1 $2: $(( $(date +%s) - t0 )) s; $(stat -c %s $f) B, sha256 $(sha $f)"; done
  for face in laugh aaWidest; do python3 $T/ease_read.py px $O/draw_control/sal_film_cam_$face.png $O/draw_built/sal_film_cam_$face.png; done;;
back) cd $C && git checkout -q -- $F 2>/dev/null; GIT_NO_LAZY_FETCH=1 git checkout -q --detach $BACK; echo "the scratch clone is back at $(git rev-parse --short=8 HEAD); status: [$(git status --short | tr '\n' ' ')]";;
*) echo "no such stage"; exit 1;;
esac
echo "$(TZ=America/Boise date '+%-I:%M:%S %p') the end of stage $1: root $(df -m / | awk 'NR==2{print $4}') MB, /dev/shm $(df -m /dev/shm | awk 'NR==2{print $4}') MB"
