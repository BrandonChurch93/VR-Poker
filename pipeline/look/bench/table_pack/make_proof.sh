#!/usr/bin/env bash
# The packer's proofs (the lead's ruling B658, Dec 5, 2026), made from the committed rough files.
#   bash pipeline/look/bench/table_pack/make_proof.sh
# 1. Runs pipeline/table/pack_rough.mjs twice with --keep-shapes and once with --merge-table into
#    out/work/table_pack/ (git-ignored) and writes the sha256 sums of the two runs.
# 2. Copies the three sheets' pictures and the record into this folder.
# 3. Draws the bare page (bare.mjs): the table today, packed and merged; the things today and packed.
# 4. If out/work/table_pack/ holds the pair (draw_pair.sh before, then after with the packed files laid over
#    the two public files in the working tree only), measures it (diff_pair.py) and copies it here.
# 5. write_proof.py writes PROOF.md from those numbers. It commits nothing and changes no public file.
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
HERE="pipeline/look/bench/table_pack"
W="out/work/table_pack"
T="public/models/table/table.rough.glb"
P="public/models/table/table_props.rough.glb"
if [ -n "$(git status --porcelain -- public/models/table)" ]; then echo "make_proof: public/models/table is not as committed; restore it first." >&2; exit 1; fi
mkdir -p "$W/run1" "$W/run2" "$W/merged" "$HERE/sheets" "$HERE/pair" "$HERE/bare"
node pipeline/table/pack_rough.mjs --keep-shapes "$T" "$P" "$W/run1/table.rough.glb" "$W/run1/table_props.rough.glb" --pictures "$W/run1/sheets" --record "$W/run1/record.json" >"$W/run1/log.txt"
node pipeline/table/pack_rough.mjs --keep-shapes "$T" "$P" "$W/run2/table.rough.glb" "$W/run2/table_props.rough.glb" >"$W/run2/log.txt"
node pipeline/table/pack_rough.mjs --merge-table "$T" "$P" "$W/merged/table.rough.glb" "$W/merged/table_props.rough.glb" --record "$W/merged/record.json" >"$W/merged/log.txt"
( cd "$W" && sha256sum run1/table.rough.glb run2/table.rough.glb run1/table_props.rough.glb run2/table_props.rough.glb merged/table.rough.glb merged/table_props.rough.glb ) >"$HERE/sha256.txt"
sha256sum "$T" "$P" >"$HERE/inputs.sha256.txt"
cp "$W"/run1/sheets/* "$HERE/sheets/"
sed "s#$W/##g" "$W/run1/record.json" >"$HERE/record.keep-shapes.json"
sed "s#$W/##g" "$W/merged/record.json" >"$HERE/record.merge-table.json"
cp "$W/run1/log.txt" "$HERE/log.keep-shapes.txt"; cp "$W/merged/log.txt" "$HERE/log.merge-table.txt"
node "$HERE/bare.mjs" --out "$W/bare_table" today="$T" keep="$W/run1/table.rough.glb" merged="$W/merged/table.rough.glb" >"$W/bare_table.txt"
node "$HERE/bare.mjs" --grid --out "$W/bare_props" today="$P" keep="$W/run1/table_props.rough.glb" >"$W/bare_props.txt"
for k in table props; do
  cp "$W/bare_$k/bare.json" "$HERE/bare/$k.json"
  sed -i "s#$(pwd)/##g" "$HERE/bare/$k.json"
  for f in "$W/bare_$k"/*.png; do cp "$f" "$HERE/bare/${k}_$(basename "$f")"; done
done
{
  python3 "$HERE/diff_pair.py" "$W/bare_table/today.png" "$W/bare_table/keep.png" --beside "$HERE/bare/table_today_keep_difference.jpg"
  python3 "$HERE/diff_pair.py" "$W/bare_table/keep.png" "$W/bare_table/merged.png" --beside "$HERE/bare/table_keep_merged_difference.jpg"
  python3 "$HERE/diff_pair.py" "$W/bare_table/today.png" "$W/bare_table/merged.png"
  python3 "$HERE/diff_pair.py" "$W/bare_props/today.png" "$W/bare_props/keep.png" --beside "$HERE/bare/props_today_keep_difference.jpg"
} >"$HERE/bare/differences.jsonl"
if [ -f "$W/before.seat.png" ] && [ -f "$W/after.seat.png" ]; then
  if ! diff -q <(cut -d' ' -f1 "$W/after.inputs.sha256") <(sha256sum "$W/run1/table.rough.glb" "$W/run1/table_props.rough.glb" | cut -d' ' -f1) >/dev/null; then
    echo "make_proof: the 'after' pair in $W was not drawn from this tool's files; draw it again." >&2; exit 1
  fi
  cp "$W/before.seat.png" "$W/after.seat.png" "$HERE/pair/"
  cp "$W/before.seat.png.record.json" "$W/after.seat.png.record.json" "$W/before.3x.png.record.json" "$W/after.3x.png.record.json" "$HERE/pair/"
  cp "$W/before.drawlines.txt" "$W/after.drawlines.txt" "$W/before.drawlines_rough.json" "$W/after.drawlines_rough.json" "$HERE/pair/"
  cp "$W/before.inputs.sha256" "$W/after.inputs.sha256" "$HERE/pair/"
  {
    python3 "$HERE/diff_pair.py" "$W/before.seat.png" "$W/after.seat.png" --beside "$HERE/pair/seat_before_after_difference.jpg"
    python3 "$HERE/diff_pair.py" "$W/before.3x.png" "$W/after.3x.png"
    # The table's part of the 3x picture, as drawn (no enlarging): before | after | difference.
    python3 "$HERE/diff_pair.py" "$W/before.3x.png" "$W/after.3x.png" --crop 300,1080,1700,1080 --beside "$HERE/pair/3x_left_before_after_difference.jpg"
    python3 "$HERE/diff_pair.py" "$W/before.3x.png" "$W/after.3x.png" --crop 1840,1080,1700,1080 --beside "$HERE/pair/3x_right_before_after_difference.jpg"
    if [ -f "$W/before2.seat.png" ]; then python3 "$HERE/diff_pair.py" "$W/before.seat.png" "$W/before2.seat.png"; fi
  } >"$HERE/pair/differences.jsonl"
  python3 - "$W" "$HERE" <<'PY'
import sys
from PIL import Image
w, here = sys.argv[1:]
for side in ("before", "after"):
    Image.open(f"{w}/{side}.3x.png").convert("RGB").save(f"{here}/pair/{side}.3x.jpg", quality=90)
PY
fi
python3 "$HERE/write_proof.py"
echo "make_proof: wrote $HERE"
