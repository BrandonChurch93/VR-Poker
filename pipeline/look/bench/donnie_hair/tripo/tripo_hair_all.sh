#!/bin/sh
# One man's hair as a piece of its own, both tiers, from the arrays of tripo_load.py and tripo_kinds.py in <work>/<name>/.
#   sh tripo_hair_all.sh <work> <name> <out folder outside git> [film triangles] [rough triangles] [below y] [underTo y] [mm to a unit] [least edge on the rough cut] [footprint of the rough normals in texels]
# One Blender job at a time; about 3 minutes on 4 cores.
set -e
HERE=$(cd "$(dirname "$0")" && pwd); ROOT=$(cd "$HERE/../../../../.." && pwd); B="$ROOT/.tools/blender/blender"
W=$1; N=$2; O=$3; F=${4:-21500}; R=${5:-3450}; BELOW=${6:--1e9}; UNDER=${7:--1e9}; MM=${8:-529.262}; RE=${9:-0.014}; FOOT=${10:-1}; KEPT=$O/${N}_hair.kept.npz
mkdir -p "$O"; python3 "$HERE/tripo_hair_prep.py" --work "$W" --name "$N" --below "$BELOW" --underTo "$UNDER" --kept "$KEPT" > "$W/$N/hair_prep.log"
"$B" -b --python "$HERE/tripo_hair_reduce.py" -- --work "$W" --name "$N" --film "$F" --rough "$R" --roughEdge "$RE" 2>&1 | grep -E "^(HI|MID|hair_)|rror|Traceback"
"$B" -b --python "$HERE/tripo_hair_bake.py" -- --work "$W" --name "$N" --tier film --charts 1 --size 1024 --over 4 2>&1 | grep -E "^(UNWRAP|DRAWN|SAID)|rror|Traceback"
"$B" -b --python "$HERE/tripo_hair_bake.py" -- --work "$W" --name "$N" --tier rough --charts 1 --size 512 --over 4 2>&1 | grep -E "^(UNWRAP|DRAWN|SAID)|rror|Traceback"
python3 "$HERE/tripo_hair_pack.py" --work "$W" --name "$N" --tier film --out "$O" --pictures 1 > "$W/$N/hair_pack_film.log"
python3 "$HERE/tripo_hair_pack.py" --work "$W" --name "$N" --tier rough --out "$O" --pictures 0 --foot "$FOOT" > "$W/$N/hair_pack_rough.log"
python3 "$HERE/tripo_hair_check.py" --work "$W" --name "$N" --hair "$O" --out "$O/${N}_hair.check.json" --mm "$MM"
(cd "$O" && sha256sum "${N}_hair.film.glb" "${N}_hair.rough.glb" > "${N}_hair.SHA256SUMS.txt")
