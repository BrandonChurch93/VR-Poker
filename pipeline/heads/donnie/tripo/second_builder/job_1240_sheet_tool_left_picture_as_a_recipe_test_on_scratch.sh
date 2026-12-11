#!/bin/bash
# a TEST of the new sheet tool on scratch: the ear sheet's rows with each left picture given as a recipe (name and box), no file
# the test sheet, its key and its record stay on /dev/shm; nothing is sent to anyone; no head file written; nothing named or placed
S=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo/second_builder; G=/dev/shm/g/b7/rs; rm -rf $G; mkdir -p $G
cd $S
T=sheet_rows_by_an_even_lot_left_picture_as_a_recipe.py
python3 -B - <<'PY'
import json
r = json.load(open('/dev/shm/g/earsheet/sheet_rows.json')); G = '/dev/shm/g/b7/rs/'
for x in r:
    if 'left' in x: x['left'] = dict(picture='VR Poker - R4 F3 - 2400x1792.png', box=x['left']['box'], says='the approved picture F3, named and not drawn')
json.dump(r, open(G + 'rows.recipe.json', 'w'))
b = json.loads(json.dumps(r)); b[0]['left']['still'] = '/tmp/ap/F3.png'; json.dump(b, open(G + 'rows.left_holds_a_file.json', 'w'))
c = json.loads(json.dumps(r)); k = list(c[0]['cells'])[0]; c[0]['cells'][k] = '/tmp/ap/F3.png'; json.dump(c, open(G + 'rows.a_cell_is_the_copy.json', 'w'))
PY
echo "== 1. the rows with recipes"
python3 -B $T --rows $G/rows.recipe.json --key $G/KEY.json --record $G/record.json --recipe $G/recipe.txt --out $G/test_sheet.png --says "a test on scratch, sent to no one" 2>&1 | cut -c1-300; echo "exit ${PIPESTATUS[0]}"
echo "== the recipe"; cat $G/recipe.txt | cut -c1-200
echo "== 2. a left that holds a file: the tool must stop"
python3 -B $T --rows $G/rows.left_holds_a_file.json --key $G/K2.json --record $G/r2.json --recipe $G/c2.txt --out $G/t2.png --says "must stop" 2>&1 | tail -1 | cut -c1-200; echo "exit ${PIPESTATUS[0]}; sheet written: $(ls $G/t2.png 2>/dev/null | wc -l)"
echo "== 3. a cell that is the /tmp copy: the tool must stop"
python3 -B $T --rows $G/rows.a_cell_is_the_copy.json --key $G/K3.json --record $G/r3.json --recipe $G/c3.txt --out $G/t3.png --says "must stop" 2>&1 | tail -1 | cut -c1-200; echo "exit ${PIPESTATUS[0]}; sheet written: $(ls $G/t3.png 2>/dev/null | wc -l)"
echo "== 4. px of the /tmp copy of F3 in the test sheet (blocks found of blocks tried)"
printf '%s\t%s\t%s\n' "$G/test_sheet.png" "scratch__" "test_sheet.png" > $G/list.txt
python3 -B px_of_a_tmp_copy_of_f3_in_pushed_pictures.py $G/list.txt /tmp/ap/F3.png 2>&1 | cut -c1-200; echo "exit ${PIPESTATUS[0]}"
rm -rf __pycache__
