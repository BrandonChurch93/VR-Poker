#!/bin/bash
# chain_sh.sh (B5852 (3); WORDS_shadow.md and BARS_shadow.md pushed before this tool): four lit stills of VT102f at the laugh's peak, one at a time, in the
# scratch clone /dev/shm/c79 on the base tree b581e6db: from the code's seat eye C and from my draws' eye E0, each once as it stands and once with the band's
# 37 triangles 43120..43156 left out of the lights' shadow pictures alone (the page's address word noshadow=1, read by ONE added place in the scratch clone's
# src/scenes/vince/built/load.ts; src/capture/api.ts is not changed, the shadow maps stay on). The switch is taken back at the end whatever happens.
# A failed draw stops the chain; no second try. No build of any head; no file written to root. Guard: root 500 MB, /dev/shm 900 MB, memory 1,500 MB, load 4.
set -u; R=/home/user/workspace/VR-Poker; O=/dev/shm/mi/b5852; C=/dev/shm/c79; export TMPDIR=/dev/shm/mi/tmp GIT_NO_LAZY_FETCH=1; mkdir -p $O $TMPDIR
G=/dev/shm/mi/vt102/VT102f/vince-head.film.glb; BASE=b581e6db7d37679ff6d6a1959c96f95dabb93501; BACK=d3a519d4ece0ea66d0c7b7016f72f82fbd3cad6b; L=src/scenes/vince/built/load.ts; P=pipeline/mouth/proofb29.mjs
fin() { cd $C && git checkout -q -- $L; [ -f $O/proofb29.before.mjs ] && cp $O/proofb29.before.mjs $C/$P; git checkout -q --detach $BACK
  echo "(S4) the scratch clone is back at $(git rev-parse HEAD); status: [$(git status --short | tr '\n' ' ')]; proofb29.mjs against its copy: $(cmp -s $O/proofb29.before.mjs $C/$P && echo same || echo DIFFERS); 'bandOut' left in load.ts: $(grep -c bandOut $L); in proofb29.mjs: $(grep -c bandOut $P)"
  echo "$(TZ=America/Boise date '+%-I:%M:%S %p') the end ($1): root $(df -m / | awk 'NR==2{print $4}') MB, /dev/shm $(df -m /dev/shm | awk 'NR==2{print $4}') MB"; echo "$1" > $O/chain.done; exit $2; }
chk() { fr=$(df -m / | awk 'NR==2{print $4}'); fs=$(df -m /dev/shm | awk 'NR==2{print $4}'); fl=$(cut -d' ' -f1 /proc/loadavg); fm=$(free -m | awk 'NR==2{print $7}')
  echo "$(TZ=America/Boise date '+%-I:%M:%S %p') before $1: root $fr MB, /dev/shm $fs MB, load $fl, memory $fm MB"
  [ "$fr" -ge 500 ] && [ "$fs" -ge 900 ] && [ "$fm" -ge 1500 ] && awk "BEGIN{exit !($fl <= 4)}" || { echo "STOPPED before $1 (the guard)"; fin stopped 7; }; }
echo "the file read: sha256 $(sha256sum $G | cut -c1-64)"
cd $C && [ -z "$(git status --short | grep -v "^?? $P\$")" ] || { echo "STOPPED: the scratch clone is not as it was left: $(git status --short | tr '\n' ' ')"; exit 2; }
cp $C/$P $O/proofb29.before.mjs
git checkout -q --detach $BASE || { echo "STOPPED: checkout failed"; fin checkout 3; }
echo "the base tree: HEAD $(git rev-parse HEAD); status: [$(git status --short | tr '\n' ' ')]"
python3 - $C/$L $C/$P <<'PY' || { echo "STOPPED: the switch was not laid"; fin nopatch 4; }
import sys
l, p = sys.argv[1], sys.argv[2]
s = open(l).read(); at = "    mesh.receiveShadow = true;\n"; assert s.count(at) == 1, s.count(at)
add = '''    // SCRATCH SWITCH (B5852 (3), taken back after the read): with noshadow=1 in the address, the band's 37 triangles 43120..43156 of the head are
    // flattened to one point each in a second index laid for the lights' shadow pictures alone; the eye's pass draws the whole index.
    if (mesh.name === "head" && mesh.geometry.index && mesh.geometry.index.count === 129513 && new URLSearchParams(location.search).get("noshadow") === "1") {
      const g = mesh.geometry, whole = g.index!, cut = whole.clone();
      for (let t = 43120; t <= 43156; t++) { const a = cut.getX(3 * t); cut.setX(3 * t + 1, a); cut.setX(3 * t + 2, a); }
      let changed = 0; for (let i = 0; i < whole.count; i++) if (whole.getX(i) !== cut.getX(i)) changed++;
      const note = { triangles: 37, index: cut.count, placesChanged: changed, casts: mesh.castShadow, shadowCalls: 0, afterCalls: 0 };
      (window as unknown as { bandOut: unknown }).bandOut = note;
      mesh.onBeforeShadow = () => { g.setIndex(cut); note.shadowCalls++; };
      mesh.onAfterShadow = () => { g.setIndex(whole); note.afterCalls++; };
    }
'''
open(l, "w").write(s.replace(at, at + add))
s = open(p).read(); at = "        writeFileSync(file, pngOf(url));\n"; assert s.count(at) == 1, s.count(at)
open(p, "w").write(s.replace(at, at + '        console.log("bandOut: " + JSON.stringify(await page.evaluate(() => window.bandOut ?? null)));\n'))
PY
echo "the switch is laid: $(git diff --stat -- $L | tail -1); proofb29.mjs: $(diff $O/proofb29.before.mjs $C/$P | grep -c '^>') line added"
for job in "C_std 0,1.20,0.90 -" "C_out 0,1.20,0.90 --noshadow" "E_std 0,1.25,0.898 -" "E_out 0,1.25,0.898 --noshadow"; do
  set -- $job; o=$O/$1; f=$o/vince_film_cam_laugh.png; [ -e $f ] && { echo "the still $1 is there already"; fin there 6; }; mkdir -p $o
  chk "the draw $1"; t0=$(date +%s); x=""; [ "$3" = "--noshadow" ] && x="--noshadow"
  bash -c "/tmp/mi/guard.sh && cd $C && node $P --man Vince --tiers film --views cam --cam $2,-0.859,1.23,0,70 --w 1280 --h 720 --preset hand.before-draw --out $o --faces laugh --line C6.21 --head $G $x > $o/log.txt 2>&1 || echo FAILED draw $1"
  echo "$1: $(( $(date +%s) - t0 )) s; $(grep -v WARN $o/log.txt | grep . | tail -2 | cut -c1-200 | tr '\n' ' ')"
  if grep -q FAILED $o/log.txt || [ ! -f $f ] || ! grep -q '^bandOut: ' $o/log.txt; then echo "STOPPED: the draw $1 failed; no second try"; tail -4 $o/log.txt | cut -c1-300; fin drawfailed 5; fi
  echo "$1: $(stat -c %s $f) B, sha256 $(sha256sum $f | cut -c1-16); $(grep '^bandOut: ' $o/log.txt | cut -c1-200)"
done
chk "the compare"; python3 $R/pipeline/mouth/trials/b5852/cmp_sh.py $O
fin done 0
