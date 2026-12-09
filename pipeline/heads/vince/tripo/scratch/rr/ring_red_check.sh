#!/usr/bin/env bash
# The red check of the eyeballs' ring row (lead's B3121 (3)): the row of tests/faces.head.vince.test.ts "every stored normal
# of a ball faces outward ..., and the only doubled places are the ring at the iris's rim" is run on the pair as it is (it
# must pass) and on ring_red_check.py's copy with one doubled place 0.05 degrees off the ring (it must fail, by the ring's
# own line). Exit 1 unless both read so.
#   bash pipeline/heads/vince/tripo/ring_red_check.sh <folder with the pair and its fit_head.json> <out record json>
# Commit the code first. No still is drawn.
set -uo pipefail
cd "$(dirname "$0")/../../../.."
PAIR="$(readlink -f "${1:?the pair}")"; REC="${2:?the out record}"
export PYTHONDONTWRITEBYTECODE=1
NOW="$(git rev-parse HEAD)"; CH="$(git status --porcelain | wc -l)"; WORK="${RING_RED_WORK:-$(pwd)/out/work/vince_tripo/${NOW:0:8}/ring_red}"; rm -rf "$WORK"; mkdir -p "$WORK"
python3 -B pipeline/heads/vince/tripo/ring_red_check.py "$PAIR" "$WORK/moved" > "$WORK/moved.json" || exit 2
VINCE_HEAD_DIR="$PAIR" NO_COLOR=1 npx vitest run tests/faces.head.vince.test.ts -t "stored normal" > "$WORK/whole.log" 2>&1; A=$?
VINCE_HEAD_DIR="$WORK/moved" NO_COLOR=1 npx vitest run tests/faces.head.vince.test.ts -t "stored normal" > "$WORK/moved.log" 2>&1; B=$?
python3 -B - "$WORK" "$REC" "$NOW" "$CH" "$PAIR" "$A" "$B" <<'P'
import sys, json, re, subprocess
work, rec, now, ch, pair, a, b = sys.argv[1:8]; a = int(a); b = int(b)
lines = lambda f, pat: [l.strip()[:400] for l in open(f, errors="replace") if re.search(pat, l)]
blob = lambda f: subprocess.run(["git", "hash-object", f], capture_output=True, text=True).stdout.strip()
red = lines(f"{work}/moved.log", r"AssertionError"); ring = [l for l in red if "stand on one ring about the axis fitted through them" in l]
ok = a == 0 and b != 0 and len(ring) == 2 and len(red) == 2
out = {"what": "The red check of the eyeballs' ring row (lead's B3121 (3)): the row run on the pair as it is and on a copy with one doubled place of eyeball_L moved off the ring by offDeg, both tiers. The row must pass on the pair and fail on the copy by its ring line and by no other.",
       "commit": now, "changes": "zero +changes" if ch == "0" else f"{ch} +changes", "headMirrored": False,
       "pair": {t: {"gitBlob": blob(f"{pair}/vince-head.{t}.glb")} for t in ("film", "rough")}, "theCopy": json.load(open(f"{work}/moved.json")),
       "onThePair": {"vitestExit": a, "lines": lines(f"{work}/whole.log", r"faces: Vince's|Tests  ")},
       "onTheCopy": {"vitestExit": b, "failures": red, "lines": lines(f"{work}/moved.log", r"faces: Vince's|Tests  ")}, "met": ok}
json.dump(out, open(rec, "w"), indent=1)
print("ring_red_check: on the pair exit", a, "| on the copy exit", b, "|", len(ring), "ring failures of", len(red), "|", "met" if ok else "NOT MET"); sys.exit(0 if ok else 1)
P
