#!/bin/bash
# run96.sh (B5547 (3)): after fit96.sh: BARS_f.md's reads, one at a time, everything into /dev/shm: the read by files, bar4s.py at the widest speech and
# at the laugh on the made file, four lit film draws of the made file (the widest speech close and from the seat, the laugh close and from the seat; the
# base's four stills are in hand from chain94.sh and chain94c.sh, and a film draw of one file drawn twice differs on 0 px: read_p.out (p0)), their read,
# then the faces' 47 rows with the made file in the film head's place in the scratch clone. A draw that fails stops the chain (B3671 (1): no second try).
set -u; R=/home/user/workspace/VR-Poker; D=$R/pipeline/mouth/trials/b5547; O=/dev/shm/mi/vt96; export PYTHONDONTWRITEBYTECODE=1 TMPDIR=/dev/shm/mi/tmp
BASE=/dev/shm/mi/vt94/made/vince-head.film.glb; MADE=$O/made/vince-head.film.glb; T=$R/pipeline/mouth/trials
chk() { fr=$(df -m / | awk 'NR==2{print $4}'); fs=$(df -m /dev/shm | awk 'NR==2{print $4}'); fl=$(cut -d' ' -f1 /proc/loadavg); fm=$(free -m | awk 'NR==2{print $7}')
  echo "$(TZ=America/Boise date '+%-I:%M:%S %p') before $1: root $fr MB, /dev/shm $fs MB, load $fl, memory $fm MB"
  [ "$fr" -ge 350 ] && [ "$fs" -ge 900 ] && [ "$fm" -ge 1500 ] && awk "BEGIN{exit !($fl <= 4)}" || { echo "STOPPED before $1"; echo stopped > $O/run.done; exit 7; }; }
[ -s $MADE ] || { echo "no made file"; echo nofile > $O/run.done; exit 6; }
echo "the made file: sha256 $(sha256sum $MADE | cut -c1-64), blob $(git -C $R hash-object $MADE), $(stat -c %s $MADE) B"
python3 $D/read96.py $BASE $MADE $T/vince.VT94f.json $D/vince.VT96f.json $O/VT96f/vince.film.json
cd /dev/shm/mi/bar4
python3 bar4s.py "THE WIDEST SPEECH; film, the made file VT96f carried" $MADE /dev/shm/mi/vh2/page_weights.rest.film.placed.json /dev/shm/mi/lit/shares_cull/wide.film.fitted.npz
python3 bar4s.py "THE LAUGH'S PEAK; film, the made file VT96f carried" $MADE /dev/shm/mi/vh2/page_weights.laugh.film.placed.json /dev/shm/mi/lit/shares_cull/laugh.film.fitted.npz asthestill
for one in "vt96c_made wide 13.3 aaWidest" "vt96_made wide 70 aaWidest" "vt96c_made laugh 13.3 laugh" "vt96_made laugh 70 laugh"; do
  set -- $one; chk "the draw $1 $2 $3"; bash $T/b5288/tongue/drawlit94c.sh $1 film $MADE $2 $3 > $O/draw.$1.$2.out 2>&1; cat $O/draw.$1.$2.out | cut -c1-300
  if grep -q FAILED $O/draw.$1.$2.out || [ ! -f /dev/shm/mi/lit/$1/vince_film_cam_$4.png ]; then echo "STOPPED: the draw $1 $2 failed; no second try"; echo drawfailed > $O/run.done; exit 5; fi
done
python3 $D/still96.py $MADE $O/b5547_vt96f.png
chk "the faces' 47 rows"; G=$O/gate; mkdir -p $G; cd /dev/shm/c79 || exit 1
cp $MADE public/assets/men/vince-head.film.glb; S0=$(date +%s)
echo "jf96.made: film $(sha256sum public/assets/men/vince-head.film.glb | cut -c1-8) rough $(sha256sum public/assets/men/vince-head.rough.glb | cut -c1-8) test file $(git hash-object tests/faces.head.vince.test.ts | cut -c1-8) HEAD $(git rev-parse HEAD)"
node node_modules/vitest/vitest.mjs run --project unit tests/faces.head.vince.test.ts --reporter=default --reporter=json --outputFile=$G/jf96.made.json > $G/jf96.made.log 2>&1; echo "jf96.made exit $? wall $(( $(date +%s) - S0 )) s $(TZ=America/Boise date '+%-I:%M:%S %p')"
git checkout -q -- public/assets/men/vince-head.film.glb; echo "back: film $(sha256sum public/assets/men/vince-head.film.glb | cut -c1-8); git status --short prints: $(git status --short | tr '\n' ' ')"
python3 - <<'PY'
import json, re
R = {}
for lab, f in (("base", "/dev/shm/mi/vt94/gate/jf94.made.json"), ("made", "/dev/shm/mi/vt96/gate/jf96.made.json")):
    j = json.load(open(f)); R[lab] = {t['fullName']: (t['status'], re.sub(r'\x1b\[[0-9;]*m', '', (t.get('failureMessages') or [''])[0]).split('\n')[0][:300]) for q in j['testResults'] for t in q['assertionResults']}
    st = [s for s, _ in R[lab].values()]; print(f"{lab}: rows {len(st)}, green {st.count('passed')}, red {st.count('failed')}, skipped {len(st) - st.count('passed') - st.count('failed')}")
a, b = R["base"], R["made"]; worse = [n for n in a if a[n][0] == 'passed' and b.get(n, ('absent',))[0] != 'passed']; better = [n for n in a if a[n][0] != 'passed' and b.get(n, ('absent',))[0] == 'passed']
print(f"(a) {'MET' if not worse and len(b) == 47 else 'NOT MET'}: rows green on the base (jf94.made.json, 30fd4eeb in the film place, gate94.sh) and not green on the made file: {len(worse)}; red on the base and green on the made file: {len(better)}; rows named in one read alone: {len(set(a) ^ set(b))}; rows whose first failure line differs: {sum(1 for n in a if n in b and a[n] != b[n])}")
for n in worse: print("  WORSE:", n[:220], "|", b.get(n))
for n in a:
    if n in b and a[n] != b[n] and n not in worse: print("  LINE DIFFERS:", n[:160], "|", a[n][1][:200], "|", b[n][1][:200])
PY
echo "$(TZ=America/Boise date '+%-I:%M:%S %p') after: root $(df -m / | awk 'NR==2{print $4}') MB, /dev/shm $(df -m /dev/shm | awk 'NR==2{print $4}') MB"; echo done > $O/run.done
