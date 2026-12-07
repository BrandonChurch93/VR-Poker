#!/usr/bin/env bash
# The stills of step (b) of the table's draws (the lead's B1295 (2), Dec 5, 2026), drawn in ONE clean tree:
# the rough tier, 1280x720, preset hand.before-draw, frame 33 (the frame the shares are read at).
#   cd <the tree to draw> && bash <this file> <name>
# Writes out/work/table_pass40/<name>/<still>.png, each with still.mjs's own .record.json (the tree's short
# commit), and tree.json (the tree's full commit and its parents). The run stops if the tree is not clean before
# or after, or a record says +changes.
# The stills: the three room views with the lamp on (v1, v2, v3), the seat view with the lamp out, and two views
# from 0.42 m over the player's edge of the felt, lamp on: toward his money, the rolls and the ashtray
# (nearl), and toward the dice, the bottle and the lighter (nearr). Two drawings at a time.
set -euo pipefail
NAME="${1:?usage: draw.sh <name>}"
[ -z "$(git status --porcelain)" ] || { echo "draw.sh: the tree is not clean" >&2; git status --short | head >&2; exit 1; }
WORK="out/work/table_pass40/$NAME"
rm -rf "$WORK"; mkdir -p "$WORK"
still() { # name view lamp [place aim fov]
  local more=()
  [ -n "${4:-}" ] && more=(--place "$4" --aim "$5" --fov "$6")
  node src/world/bench/still.mjs --view "$2" --tier rough --format 1280x720 --lamp "$3" --preset hand.before-draw --frame 33 "${more[@]}" --out "$WORK/$1.png" > "$WORK/$1.log" 2>&1 \
    || { echo "draw.sh: $1 failed" >&2; tail -20 "$WORK/$1.log" >&2; return 1; }
}
still v1_lamp1 room.v1 1 & a=$!; still v1_lamp0 room.v1 0 & b=$!; wait $a; wait $b
still v2_lamp1 room.v2 1 & a=$!; still v3_lamp1 room.v3 1 & b=$!; wait $a; wait $b
still nearl_lamp1 room.v1 1 "-0.15,0.98,0.62" "-0.28,0.775,0.26" 40 & a=$!; still nearr_lamp1 room.v1 1 "0.30,0.98,0.62" "0.30,0.775,0.22" 40 & b=$!; wait $a; wait $b
# The same still once more: what two drawings of one tree differ by.
if [ "${2:-}" = again ]; then still v1_lamp1_again room.v1 1; fi
[ -z "$(git status --porcelain)" ] || { echo "draw.sh: the tree changed while drawing" >&2; exit 1; }
if grep -l '+changes' "$WORK"/*.record.json >/dev/null 2>&1; then echo "draw.sh: a record says +changes" >&2; exit 1; fi
# The tree's full commit and its parents, for the sheets' records (still.mjs's own record carries the short one).
python3 - "$WORK" <<PY
import json, subprocess, sys, glob
full = subprocess.check_output(["git", "rev-parse", "HEAD"], text=True).strip()
parents = subprocess.check_output(["git", "rev-list", "--parents", "-n", "1", "HEAD"], text=True).split()[1:]
for f in glob.glob(sys.argv[1] + "/*.record.json"):
    short = json.load(open(f))["commit"]
    assert full.startswith(short), (f, short, full)
json.dump({"commit": full, "parents": parents, "made": subprocess.check_output(["date", "+%b %-d, %Y, %-I:%M %p MT"], env={"TZ": "America/Denver", "PATH": "/usr/bin:/bin"}, text=True).strip()}, open(sys.argv[1] + "/tree.json", "w"), indent=1)
PY
echo "draw.sh: $(ls "$WORK"/*.png | wc -l) stills in $WORK from $(git rev-parse HEAD)"
