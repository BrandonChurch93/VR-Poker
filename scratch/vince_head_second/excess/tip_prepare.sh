#!/bin/bash
# tip_prepare.sh -- B5938 (2), after the export's stream has ended: bars X1, X2, X3 of join_rest.bars.txt. No draw here. Refuses beside another run.
# Writes into the export /tmp/vh/tip alone: a link node_modules -> my game tree's (only if X2 holds), audio/FORMAT.json (a copy from my game tree),
# COPIES of the pictures config/showcase.json names in references/approved (deleted with the export), and my two page tools as on scratch
# (fold_swap/proofb29f.mjs, skin_paint/page_cards.mjs) in pipeline/mouth. Nothing of the clone or of my game tree is written.
T=/tmp/vh/tip; G=/tmp/vh/game; L=/dev/shm/vh/tip_tree.json
if pgrep -f 'chrome|vitest|vite|tsc|gate5|tar -xz' >/dev/null; then echo "REFUSED: another run stands"; pgrep -af 'chrome|vitest|vite|tsc|gate5|tar -xz' | cut -c1-120 | head -3; exit 9; fi
echo "BEFORE $(TZ=America/Boise date '+%-I:%M:%S %p'): mem avail $(free -m | awk 'NR==2{print $7}') MB; root free $(df -BM / | awk 'NR==2{print $4}'); shm free $(df -BM /dev/shm | awk 'NR==2{print $4}')"
echo "the stream's own last line: $(cat /tmp/vh/tip_export.log)"; echo "the export: $(du -sm $T | cut -f1) MB, $(find $T -type f | wc -l) files"
python3 -B - <<'PY' || { echo "X1 NOT MET"; exit 3; }
import json, subprocess, os, sys
T = "/tmp/vh/tip"; j = json.load(open("/dev/shm/vh/tip_tree.json")); B = {e["path"]: e["sha"] for e in j["tree"] if e["type"] == "blob"}
def out(p): return p.startswith("pipeline/look/bench/") or p.startswith("audio/") or p.startswith("references/")
keep = sorted(p for p in B if not out(p)); miss = [p for p in keep if not os.path.isfile(T + "/" + p)]; have = [p for p in keep if p not in set(miss)]
r = subprocess.run(["git", "hash-object", "--no-filters", "--stdin-paths"], input="\n".join(T + "/" + p for p in have), capture_output=True, text=True); h = r.stdout.split(); assert len(h) == len(have), (len(h), len(have), r.stderr[:300])
dif = [p for p, s in zip(have, h) if s != B[p]]; extra = []
for d, _, fs in os.walk(T):
    for f in fs:
        p = os.path.relpath(os.path.join(d, f), T)
        if p not in B: extra.append(p)
print("X1: the listing's kept files %d | missing %d %s | differ by blob %d %s | files on disk that the listing does not have: %d %s | left-out folders on disk: %s" % (len(keep), len(miss), miss[:5], len(dif), dif[:5], len(extra), extra[:5], [d for d in ("audio", "references", "pipeline/look/bench") if os.path.exists(T + "/" + d)]))
print("X1 %s" % ("MET" if not miss and not dif else "NOT MET")); sys.exit(0 if not miss and not dif else 1)
PY
a=$(git hash-object --no-filters $T/package-lock.json); b=$(git -C $G rev-parse HEAD:package-lock.json); c=$(git hash-object --no-filters $G/package-lock.json)
echo "X2: package-lock.json the export $a | my game tree's HEAD $b | my game tree's file $c"; [ "$a" = "$b" ] && [ "$a" = "$c" ] || { echo "X2 NOT MET: stop, no install"; exit 4; }; echo "X2 MET"
[ -e $T/node_modules ] || ln -s $G/node_modules $T/node_modules
mkdir -p $T/audio; cp $G/audio/FORMAT.json $T/audio/FORMAT.json
python3 -B - <<'PY' || exit 5
import json, os, shutil
G, C = '/tmp/vh/game', '/tmp/vh/tip'; os.makedirs(C + '/references/approved', exist_ok=True); n = 0
for k, v in json.load(open(C + '/config/showcase.json'))['keys'].items():
    assert v['file'].startswith('references/approved/'); shutil.copyfile(G + '/' + v['file'], C + '/' + v['file']); n += 1
print('copies of approved pictures in the export (deleted with it):', len(os.listdir(C + '/references/approved')), 'for', n, 'keys')
PY
cp /tmp/vh/foldswap/proofb29f.mjs /tmp/vh/seam/page_cards.mjs $T/pipeline/mouth/
echo "heads in the export: film $(git hash-object --no-filters $T/public/assets/men/vince-head.film.glb) rough $(git hash-object --no-filters $T/public/assets/men/vince-head.rough.glb) | lights.ts $(git hash-object --no-filters $T/src/world/lights.ts) | rest.ts $(git hash-object --no-filters $T/src/faces/rest.ts)"
cd $T; t0=$(date +%s); npx tsc --noEmit > /tmp/vh/joinrest/tsc.log 2>&1; ec=$?; echo "X3: npx tsc --noEmit exit $ec in $(( $(date +%s) - t0 )) s; lines of its print: $(wc -l < /tmp/vh/joinrest/tsc.log)"; head -8 /tmp/vh/joinrest/tsc.log | cut -c1-220
[ $ec = 0 ] && echo "X3 MET" || echo "X3 NOT MET"
echo "game tree: HEAD $(git -C $G rev-parse HEAD); status [$(git -C $G status --short | tr '\n' ';')] | clone status [$(git -C /home/user/workspace/VR-Poker status --short | tr '\n' ';')]"
echo "AFTER $(TZ=America/Boise date '+%-I:%M:%S %p'): mem avail $(free -m | awk 'NR==2{print $7}') MB; root free $(df -BM / | awk 'NR==2{print $4}'); shm free $(df -BM /dev/shm | awk 'NR==2{print $4}')"
