#!/usr/bin/env bash
# The hair's builder's hairline step on the rough file (lead's B1889 (3), B1903 (3)); hairline_step.json says which of his
# files at which of his commits. Run after fit_head.py:
#   bash pipeline/heads/vince/tripo/hairline_step.sh <a tree of his branch at hisCommit, outside this tree> <Brandon's file, outside this tree> <rough file in> <rough file out> <record out>
# hairline_points.py runs first on the file in (hairline_step.json's pointsMovedFirst; lead's B2063 (5)).
# Stops unless his tree says it is at hisCommit (a file .at holding the full hash, or git's HEAD there), his step ends
# with 0 and his row HS ends with 0 on the file it wrote. The record holds his step's and his row's own print.
set -euo pipefail
cd "$(dirname "$0")/../../../.."
HIS="${1:?his tree}"; SRC="${2:?his file}"; IN="${3:?rough in}"; OUT="${4:?rough out}"; REC="${5:?record out}"
export PYTHONDONTWRITEBYTECODE=1
J=pipeline/heads/vince/tripo/hairline_step.json
q() { python3 -c "import json,sys; v=json.load(open('$J'))[sys.argv[1]]; print(' '.join(v) if isinstance(v, list) else v)" "$1"; }
WANT="$(q hisCommit)"; AT="$( [ -f "$HIS/.at" ] && cat "$HIS/.at" || git -C "$HIS" rev-parse HEAD )"
[ "$AT" = "$WANT" ] || { echo "his tree is at $AT, not at $WANT" >&2; exit 2; }
U="$HIS/$(q under)"; ARR="$(mktemp -d)"; trap 'rm -rf "$ARR"' EXIT
python3 -B "$U/$(q load)" "$SRC" "$ARR/his" > "$ARR/load.log" 2>&1
python3 -B pipeline/heads/vince/tripo/hairline_points.py "$IN" "$ARR/moved.glb" "$J" > "$ARR/points.json" || { echo "hairline_points.py stopped" >&2; exit 3; }
python3 -B "$U/$(q step)" $(q flags) --texelsAMm "$(q texelsAMm)" --head "$ARR/moved.glb" --out "$ARR/out.glb" --rows "$U/$(q rowsFile)" --his "$ARR/his" --frames "$U/$(q frames)" --key "$(q key)" --kinds "$U/$(q kinds)" --hisNormal "$ARR/his/image2.png" --json "$ARR/step.json" > "$ARR/step.log" 2>&1 || { tail -5 "$ARR/step.log" >&2; exit 3; }
ROW=0; python3 -B "$U/$(q row)" --head "$ARR/out.glb" --rows "$U/$(q rowsFile)" > "$ARR/row.json" 2> "$ARR/row.err" || ROW=$?
python3 -B "$U/$(q row)" --head "$IN" --rows "$U/$(q rowsFile)" > "$ARR/row.in.json" 2> /dev/null || true
cp "$ARR/out.glb" "$OUT"
python3 - "$J" "$ARR" "$IN" "$OUT" "$REC" "$ROW" "$SRC" <<'P'
import hashlib, json, os, subprocess, sys
j, arr, fin, fout, rec, row, src = sys.argv[1:8]
def sha(p): return hashlib.sha256(open(p, 'rb').read()).hexdigest()
def blob(p): return subprocess.run(['git', 'hash-object', p], capture_output=True, text=True).stdout.strip()
def load(p):
    try: return json.load(open(p))
    except Exception: return None
C = json.load(open(j)); now = subprocess.run(['git', 'rev-parse', 'HEAD'], capture_output=True, text=True).stdout.strip()
ch = len(subprocess.run(['git', 'status', '--porcelain'], capture_output=True, text=True).stdout.splitlines())
R = {'what': C['note'], 'commit': now, 'changes': 'zero +changes' if ch == 0 else f'+{ch} changes', 'hisCommit': C['hisCommit'], 'hisBranch': C['hisBranch'],
     'ran': [f"python3 -B {C['under']}/{C['load']} <Brandon's file> <arrays>", "python3 -B pipeline/heads/vince/tripo/hairline_points.py <in> <moved> pipeline/heads/vince/tripo/hairline_step.json", f"python3 -B {C['under']}/{C['step']} {' '.join(C['flags'])} --texelsAMm {C['texelsAMm']} --head <moved> --out <out> --rows {C['under']}/{C['rowsFile']} --his <arrays> --frames {C['under']}/{C['frames']} --key {C['key']} --kinds {C['under']}/{C['kinds']} --hisNormal <arrays>/image2.png",
             f"python3 -B {C['under']}/{C['row']} --head <out> --rows {C['under']}/{C['rowsFile']}"],
     'brandonsFile': {'sha256': sha(src), 'bytes': os.path.getsize(src), 'inGit': False},
     'in': {'sha256': sha(fin), 'bytes': os.path.getsize(fin), 'blob': blob(fin)}, 'out': {'sha256': sha(fout), 'bytes': os.path.getsize(fout), 'blob': blob(fout)},
     'pointsMovedFirst': load(f'{arr}/points.json'), 'moved': {'sha256': sha(f'{arr}/moved.glb'), 'bytes': os.path.getsize(f'{arr}/moved.glb')},
     'hisStepsPrint': load(f'{arr}/step.json'), 'hisRowHS': {'exit': int(row), 'onTheFileOut': load(f'{arr}/row.json'), 'onTheFileIn': load(f'{arr}/row.in.json')}}
json.dump(R, open(rec, 'w'), indent=1); open(rec, 'a').write('\n')
s = R['hisStepsPrint'] or {}
print(f"hairline step: {fin} {R['in']['bytes']} B -> {fout} {R['out']['bytes']} B sha256 {R['out']['sha256'][:8]}; points {s.get('pointsBefore')} -> {s.get('pointsAfter')}; his row HS exit {row}")
P
exit $ROW
