#!/bin/bash
# Build Vince's body (film + rough GLBs), verify bit-exact determinism and winding/watertightness,
# and optionally render Cycles stills + action strips.
#
#   bash pipeline/blender/vince/make_body.sh quick   # film + rough GLBs, winding check, determinism check
#   bash pipeline/blender/vince/make_body.sh all     # also standing + seated Cycles stills & action strips
set -euo pipefail
cd "$(dirname "$0")/../../.."
BL=.tools/blender/blender
HERE=pipeline/blender/vince
OUT="${2:-out/work/vince}"
MODE="${1:-quick}"
# The lips' point his sip is aimed at (the lead's rulings B1266, B1310 (2), B1344 (2)): read at build from the
# holds' reader's file, never from a written number. LIPS is that file's path; LIPS_FROM says in words where a
# copy outside the tree came from (the tip it was written out of or made on). Both go into sip_aim.record.json
# beside this script.
#   LIPS=/tmp/lips.measured.json LIPS_FROM="<tip, how made>" bash pipeline/blender/vince/make_body.sh quick
LIPS="${LIPS:-src/scenes/men/lips.measured.json}"
LIPS_FROM="${LIPS_FROM:-the file in this tree}"
if [ ! -f "$LIPS" ]; then
  echo "ERROR: no lips' file at $LIPS (make it with \`npm run men:holds\` on a tree with the holds' reader, or pass LIPS=<a copy>)" >&2
  exit 1
fi

run() {
  "$BL" --background --factory-startup --python-exit-code 1 --python "$HERE/build_body.py" -- \
    config/showcase.json "$HERE/body.json" "$OUT" --lips="$LIPS" "$@" 2>&1 | grep -E "RECORD|Error|Traceback|  File" || true
  return "${PIPESTATUS[0]}"
}

mkdir -p "$OUT"

run --pose=seated --level=film --export --actions="$HERE/actions.json"
run --pose=seated --level=rough --export --actions="$HERE/actions.json"

python3 "$HERE/check_body_winding.py" "$OUT/vince-body.film.glb" "$OUT/vince-body.rough.glb"

# The rough tier's share of the frame (the lead's rulings B373, B412, B419): the parts Blender wrote are packed
# into two meshes and a shadow set (pipeline/blender/rough_pack.mjs, by the plan beside body.json). The parts
# file is kept beside it; public/assets/men/vince-body.rough.glb is a copy of the packed one. The film file is
# not read and not written by the pack.
mv "$OUT/vince-body.rough.glb" "$OUT/vince-body.rough.parts.glb"
node pipeline/blender/rough_pack.mjs "$HERE/rough_pack.json" "$OUT/vince-body.rough.parts.glb" "$OUT/vince-body.rough.glb" --record "$OUT/rough_pack.record.json"

# Determinism check: rebuild film GLB and compare SHA-256
first=$(sha256sum "$OUT/vince-body.film.glb" | cut -d' ' -f1)
run --pose=seated --level=film --export --actions="$HERE/actions.json" > /dev/null
second=$(sha256sum "$OUT/vince-body.film.glb" | cut -d' ' -f1)
echo "{\"first\": \"$first\", \"second\": \"$second\", \"match\": $([ "$first" = "$second" ] && echo true || echo false)}" > "$OUT/same.json"
cat "$OUT/same.json"
if [ "$first" != "$second" ]; then
  echo "FAIL: non-deterministic film GLB!" >&2
  exit 1
fi

# What the sip was aimed at, kept in the tree beside the build (B1310 (2)).
python3 - "$OUT" "$LIPS" "$LIPS_FROM" "$HERE/sip_aim.record.json" <<'PY'
import hashlib, json, sys
out, lips, lips_from, dest = sys.argv[1:5]
sha = lambda p: hashlib.sha256(open(p, "rb").read()).hexdigest()
rec = {
    "about": "Made by pipeline/blender/vince/make_body.sh. Do not edit by hand. Where the right hand of each pose told by the rim (actions.json `rim`) was aimed when the two body files named here were built: the lips' point of the holds' reader's file (src/scenes/men/lips.measured.json, `npm run men:holds`), in his build frame (x his left, -y forward, z up; metres), and the hand's place and turn that followed from it. The lips' file is not copied into this tree (B1310 (2)); `lipsFile` says which one was read.",
    "lipsFile": {"path": lips, "sha256": sha(lips), "from": lips_from},
    "levels": {},
}
heads = json.load(open(lips))["Vince"]
for level in ("rough", "film"):
    r = json.load(open(f"{out}/record.seated.{level}.json"))["actions"]["byRim"]
    rec["levels"][level] = {"body": f"vince-body.{level}.glb", "bodySha256": sha(f"{out}/vince-body.{level}.glb"), "headOfTheLipsFile": heads[level]["head"], "poses": r}
json.dump(rec, open(dest, "w"), indent=2)
open(dest, "a").write("\n")
print("sip_aim.record.json:", json.dumps({k: v["poses"] for k, v in rec["levels"].items()})[:400])
PY

if [ "$MODE" = "all" ]; then
  run --pose=standing --level=film --stills --samples=24
  run --pose=seated --level=film --stills --strips --samples=24 --actions="$HERE/actions.json"
fi

ls -lh "$OUT"/vince-body.*.glb
