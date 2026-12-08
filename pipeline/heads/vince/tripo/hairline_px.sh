#!/usr/bin/env bash
# The rows of the front hairline on the rough head (lead's B2063 (5), B2091 (2), (3), B2101 (4)); hairline_px.json says
# which views, boxes and bars, and which of the hair's builder's files at which of his commits (none is copied into this tree).
#   bash pipeline/heads/vince/tripo/hairline_px.sh <scratch worktree of the game> <a tree of his branch at hisCommit, outside this tree> <Brandon's file> <out json> name=rough.glb [name=rough.glb ..]
# Draws Brandon's file and each rough file named in four views (two through his game_three_views.mjs, two through holes.mjs
# with the game's bone turn) and reads rows GD, MO2 and HD with hairline_px.py. Commit the code first: the rows name the commit
# and its count of changes. Two render processes at a time. Exit 1 if a counted reading is not met.
set -uo pipefail
cd "$(dirname "$0")/../../../.."
GAME="${1:?the scratch worktree}"; HIS="${2:?his tree}"; SRC="${3:?his file}"; OUT="${4:?the out json}"; shift 4
export PYTHONDONTWRITEBYTECODE=1
ROOT="$(pwd)"; NOW="$(git rev-parse HEAD)"; CH="$(git status --porcelain | wc -l)"; WORK="$ROOT/out/work/vince_tripo/${NOW:0:8}/hairline_px"; rm -rf "$WORK"; mkdir -p "$WORK"
HERE=pipeline/heads/vince/tripo; J=$HERE/hairline_px.json
q() { python3 -c "
import json,sys
v=json.load(open('$J'))
for k in sys.argv[1].split('.'): v=v[k]
print(' '.join(v) if isinstance(v, list) else (json.dumps(v) if isinstance(v, dict) else v))" "$1"; }
WANT="$(q hisCommit)"; AT="$( [ -f "$HIS/.at" ] && cat "$HIS/.at" || git -C "$HIS" rev-parse HEAD )"
[ "$AT" = "$WANT" ] || { echo "his tree is at $AT, not at $WANT" >&2; exit 2; }
U="$HIS/$(q under)"; GAMEC="$(git -C "$GAME" rev-parse HEAD)"
# Brandon's file in the head file's frame (his tools). It is made in a scratch folder OUTSIDE this tree (his game_three_views.mjs
# takes --his from nowhere else) and removed at the end.
TMPD="$(mktemp -d)"; trap 'rm -rf "$TMPD"' EXIT; HISGLB="$TMPD/his.inframe.glb"
python3 -B "$U/$(q hisFileInFrame.load)" "$SRC" "$TMPD/arrays" > "$WORK/load.log" 2>&1 || { tail -3 "$WORK/load.log" >&2; exit 2; }
python3 -B "$U/$(q hisFileInFrame.glb)" --arrays "$TMPD/arrays" --frames "$U/$(q hisFileInFrame.frames)" --key "$(q hisFileInFrame.key)" --out "$HISGLB" > "$WORK/inframe.log" 2>&1 || { tail -3 "$WORK/inframe.log" >&2; exit 2; }
rm -rf "$TMPD/arrays"
[ "$(sha256sum "$HISGLB" | cut -c1-64)" = "$(q hisFileInFrame.sha256)" ] || { echo "Brandon's file in the head's frame is not the file the cfg names" >&2; exit 2; }
HEADS=""; LAST=""; for k in "$@"; do n="${k%%=*}"; f="$(readlink -f "${k#*=}")"; HEADS="$HEADS${HEADS:+,}$n=$f"; LAST="$f"; mkdir -p "$WORK/$n"; done
mkdir -p "$WORK/his"
# at rest, his tool: one opening of the page for the heads, one for his file (one after the other: two servers of one tree started at once did not both come up)
node "$U/$(q restViews.tool)" --root "$GAME" $(q restViews.args) --heads "$HEADS" --out "$WORK/rest" > "$WORK/rest.log" 2>&1
node "$U/$(q restViews.tool)" --root "$GAME" $(q restViews.args) --heads "last=$LAST" --his "$HISGLB" --out "$WORK/resthis" > "$WORK/resthis.log" 2>&1
[ -f "$WORK/resthis/his.rough.x3.rest.rest.png" ] || { tail -12 "$WORK/resthis.log" >&2; exit 2; }
# the bone turn, holes.mjs: each head in turn as the game tree's rough file, then his file with the last head in place for the frame
cp $HERE/holes.mjs "$GAME/src/world/bench/holes.mjs"; FACE="$(q boneTurn.face)"; SHOT="$(q boneTurn.shot)"; RAWF="$(q boneTurn.rawframe)"
for k in "$@"; do n="${k%%=*}"; f="$(readlink -f "${k#*=}")"
  rm -f "$GAME/public/assets/men/vince-head.rough.glb"; cp "$f" "$GAME/public/assets/men/vince-head.rough.glb"
  (cd "$GAME" && node src/world/bench/holes.mjs $SHOT --out "$WORK/bt.$n" --faces "$FACE" > "$WORK/bt.$n.log" 2>&1)
done
(cd "$GAME" && node src/world/bench/holes.mjs $SHOT --out "$WORK/bt.his" --faces "$FACE" --raw "$HISGLB" --rawframe "$RAWF" > "$WORK/bt.his.log" 2>&1)
rm -f "$HISGLB"
for n in his "${@%%=*}"; do
  if [ "$n" = his ]; then r="$WORK/resthis/his"; else r="$WORK/rest/$n"; fi
  for c in x3 x1; do cp "$r.rough.$c.rest.rest.png" "$WORK/$n/$c.png" || exit 2; done
  cp "$WORK/bt.$n/rough.rest.at26p3.lit.png" "$WORK/$n/bt26.png" || exit 2; cp "$WORK/bt.$n/rough.rest.at70.lit.png" "$WORK/$n/bt70.png" || exit 2
done
HD=""; for k in "$@"; do n="${k%%=*}"; HD="$HD${HD:+,}$n=$WORK/$n"; done
python3 $HERE/hairline_px.py --cfg $J --his "$WORK/his" --heads "$HD" --dent "$U/$(q GD.reader)" --half "$U/$(q HD.reader)" --x5 "$U/$(q MO2.x5)" --work "$WORK" --json "$WORK/rows.json"; RC=$?
python3 - "$WORK/rows.json" "$OUT" "$NOW" "$CH" "$GAMEC" "$WANT" "$(sha256sum "$SRC" | cut -c1-64)" "$@" <<'P'
import json, subprocess, sys, hashlib
rows, out, now, ch, gamec, his, src = sys.argv[1:8]; R = json.load(open(rows))
R = {"what": R.pop("what"), "drawnFromCommit": now, "changesInTheTree": int(ch), "gameTreesCommit": gamec, "theHeadsCommitDrawnOn": gamec, "hisCommit": his, "headMirrored": False,
     "brandonsFile": {"sha256": src, "inGit": False},
     "heads": {k.split("=", 1)[0]: {"blob": subprocess.run(["git", "hash-object", k.split("=", 1)[1]], capture_output=True, text=True).stdout.strip(), "sha256": hashlib.sha256(open(k.split("=", 1)[1], "rb").read()).hexdigest()} for k in sys.argv[8:]}, **R}
json.dump(R, open(out, "w"), indent=1); open(out, "a").write("\n")
P
exit $RC
