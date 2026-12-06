#!/bin/bash
# edge_seat.sh <dir with vince-head.film.glb (and .rough.glb)> <out dir> [tier=film] [game worktree=/tmp/vh/join] [laugh's weights json]
# The lower lid's edge from the seat at 6x at rest, in the laugh and in the smile with the eyes' dart at 0 (lead's B1527 (8):
# the stand-off of the lid's edge along the eye, read from the seat): the game page of a scratch worktree of the heads' merge
# draws the head turned to the seat and dumps its points; edge_seat.py reads the edge through the picture's camera. A bench
# read, not a proof: it writes nothing into the tree. The laugh wears openingShape.poses.laugh unless a json {shape: weight} is given.
D=$1; O=$2; T=${3:-film}; GAME=${4:-/tmp/vh/join}; LW=${5:-}; HERE="$(cd "$(dirname "$0")" && pwd)"; mkdir -p $O
python3 - $O/faces.json "$HERE" "$LW" <<'P'
import json, sys
sys.dont_write_bytecode = True; sys.path.insert(0, sys.argv[2]); import eye_turn
T = json.load(open(sys.argv[2] + '/tripo.json')); M = T['openingProof']; W = dict(T['fit']['openingShape']['poses'])
if sys.argv[3]:
    W['laugh'] = json.load(open(sys.argv[3]))
f = {'rest': {'shapes': {}, 'eyes': eye_turn.turns({}), 'gameTurn': {'yawDeg': M['turnDeg'], 'pitchDeg': 0, 'neckShare': M['neckShare']}, 'dump': True}}
for k in ('laugh', 'smile'):
    w = {n: (0.0 if n in ('eyeLookInRight', 'eyeLookOutLeft') else v) for n, v in W[k].items()}
    f[k] = {'shapes': w, 'eyes': eye_turn.turns(w), 'gameTurn': {'yawDeg': M['turnDeg'], 'pitchDeg': 0, 'neckShare': M['neckShare']}, 'dump': True}
json.dump(f, open(sys.argv[1], 'w')); json.dump({k: v['shapes'] for k, v in f.items() if k != 'rest'}, open(sys.argv[1][:-10] + 'weights.json', 'w'))
P
M=$(python3 -c "import json; M = json.load(open('$HERE/tripo.json'))['openingProof']; print(','.join(repr(v) for v in M['aimHeadM']), M['fovDeg'])"); AIM=${M% *}; FOV=${M#* }
cp $HERE/holes.mjs $GAME/src/world/bench/holes.mjs; cp $D/vince-head.film.glb $GAME/public/assets/men/vince-head.film.glb; [ -f $D/vince-head.rough.glb ] && cp $D/vince-head.rough.glb $GAME/public/assets/men/vince-head.rough.glb
cd $GAME; node src/world/bench/holes.mjs --tier $T --litonly 1 --place 0,1.2,0.9 --aim -0.83,1.285,0.0 --fov 16.67 --name seat3x --place2 0,1.2,0.9 --aim2head $AIM --aim2follows 1 --fov2 $FOV --name2 eyes6x --out $O --faces "$(cat $O/faces.json)" > $O/page.log 2>&1
for s in left right; do python3 $HERE/edge_seat.py $D/vince-head.$T.glb $O $T $s $AIM > $O/edge.$s.json 2> $O/edge.$s.err; done
