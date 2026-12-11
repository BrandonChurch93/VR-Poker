#!/bin/bash
S=/tmp/wp/thr2/ow_film
PR='1380,1000,2000,1530|1590,1175,1680,1500|poly:1500,1192;1678,1138;1716,1192;1756,1294;1850,1372;1915,1525;1588,1525;1585,1440;1545,1330'
PL='700,690,1380,1530|1250,800,1050,1200|poly:1168,808;1258,854;1186,1000;1045,1250;945,1250;945,1160;825,1145;1000,960'
cd /tmp/wp/thr2; PYTHONDONTWRITEBYTECODE=1 nice -n 19 python3 fold_width.py \
 "$S/as_it_stands.png|as it stands, right|$PR" "$S/as_it_stands.png|as it stands, left|$PL" \
 "$S/g1.png|the picture built outside as it stands, right|$PR" "$S/g1.png|the picture built outside as it stands, left|$PL" \
 "$S/g0.png|the broad colour field out, right|$PR" "$S/g0.png|the broad colour field out, left|$PL" > t_fold_width_g0_film.txt 2>&1
rm -rf /tmp/wp/thr2/__pycache__ /tmp/wp/band/__pycache__; touch /tmp/wp/thr2/fw2f.done
