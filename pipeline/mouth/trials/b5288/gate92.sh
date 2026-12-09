#!/bin/bash
# gate92.sh: BARS_m.md's (a): tests/faces.head.vince.test.ts alone, project unit, in the scratch clone /dev/shm/c79 (d3a519d4), TWO reads one after the other
# (b5244/gate79.sh's way): jr92.was = ad91a0d7 in the rough head file's place; jr92.made = VT92r (6331d24e) in that place; nothing else changed. No test
# file is touched. Then the rough head file is put back. Root is not written to.
O=/dev/shm/mi/vt92/gate; mkdir -p $O; rm -f /dev/shm/mi/vt92/gate92.done; export TMPDIR=/dev/shm/mi/tmp; cd /dev/shm/c79 || exit 1
echo "guard load $(cut -d' ' -f1 /proc/loadavg) mem $(free -m | awk 'NR==2{print $7}') root $(df -m / | tail -1 | awk '{print $4}') shm $(df -m /dev/shm | tail -1 | awk '{print $4}') $(TZ=America/Boise date '+%-I:%M:%S %p'); HEAD $(git rev-parse HEAD)"
g() { S=$(date +%s); echo "$1 film $(git hash-object public/assets/men/vince-head.film.glb | cut -c1-8) rough $(git hash-object public/assets/men/vince-head.rough.glb | cut -c1-8) (sha256 $(sha256sum public/assets/men/vince-head.rough.glb | cut -c1-8)) test file $(git hash-object tests/faces.head.vince.test.ts | cut -c1-8) head.ts $(git hash-object src/faces/head.ts | cut -c1-8)"
  node node_modules/vitest/vitest.mjs run --project unit tests/faces.head.vince.test.ts --reporter=default --reporter=json --outputFile=$O/$1.json > $O/$1.log 2>&1; echo "$1 exit $? wall $(( $(date +%s) - S )) s $(TZ=America/Boise date '+%-I:%M:%S %p')"; }
cp /dev/shm/mi/v79/VT90Rp/vince-head.rough.glb public/assets/men/vince-head.rough.glb; g jr92.was
cp /dev/shm/mi/vt92/VT92r/vince-head.rough.glb public/assets/men/vince-head.rough.glb; g jr92.made
git checkout -q -- public/assets/men/vince-head.rough.glb; echo "back: rough $(git hash-object public/assets/men/vince-head.rough.glb | cut -c1-8); git status --short prints: $(git status --short | tr '\n' ' '); root $(df -m / | tail -1 | awk '{print $4}') MB shm $(df -m /dev/shm | tail -1 | awk '{print $4}') MB"
python3 - <<'PY'
import json, re
R = {}
for lab in ("jr92.was", "jr92.made"):
    j = json.load(open(f"/dev/shm/mi/vt92/gate/{lab}.json")); R[lab] = {t['fullName']: (t['status'], re.sub(r'\x1b\[[0-9;]*m', '', (t.get('failureMessages') or [''])[0]).split('\n')[0][:300]) for f in j['testResults'] for t in f['assertionResults']}
    st = [s for s, _ in R[lab].values()]; print(f"{lab}: rows {len(st)}, green {st.count('passed')}, red {st.count('failed')}, skipped {len(st) - st.count('passed') - st.count('failed')}")
a, b = R["jr92.was"], R["jr92.made"]; worse = [n for n in a if a[n][0] == 'passed' and b.get(n, ('absent',))[0] != 'passed']; better = [n for n in a if a[n][0] != 'passed' and b.get(n, ('absent',))[0] == 'passed']
print(f"(a) rows green with ad91a0d7 and not green with the made file: {len(worse)}; rows red with ad91a0d7 and green with the made file: {len(better)}; rows named in one read alone: {len(set(a) ^ set(b))}; rows whose first failure line differs: {sum(1 for n in a if n in b and a[n] != b[n])}")
for n in worse: print("  WORSE:", n[:220], "|", b.get(n))
for n in a:
    print(f"  {a[n][0]:7s} {b.get(n, ('absent',))[0]:7s} {n[:170]}")
PY
echo done > /dev/shm/mi/vt92/gate92.done
