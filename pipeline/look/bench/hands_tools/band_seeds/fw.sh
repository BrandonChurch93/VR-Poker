#!/bin/bash
A=/tmp/appr; S=/tmp/wp/st_833
PR='1380,1000,2000,1530|1590,1175,1680,1500|poly:1500,1192;1678,1138;1716,1192;1756,1294;1850,1372;1915,1525;1588,1525;1585,1440;1545,1330'
PL='700,690,1380,1530|1250,800,1050,1200|poly:1168,808;1258,854;1186,1000;1045,1250;945,1250;945,1160;825,1145;1000,960'
cd /tmp/wp/thr2; PYTHONDONTWRITEBYTECODE=1 nice -n 19 python3 fold_width.py \
 "$A/H3.png|copy H3|150,950,520,1536|335,1130,335,1500|160,1118,500,1118" \
 "$A/H4.png|copy H4|778,897,1137,1536|960,1090,960,1500|790,1062,1120,1062" \
 "$A/H5.png|copy H5 right|2150,1150,2720,1530|2230,1345,2700,1385|2222,1200,2185,1490" \
 "$A/H5.png|copy H5 left (W set 280)|0,1150,560,1530|330,1400,60,1520|305,1285,400,1470||280" \
 "$S/whole_s1987_f0833_rough_2720x1530.png|ours rough right|$PR" \
 "$S/whole_s1987_f0833_rough_2720x1530.png|ours rough left|$PL" \
 "$S/whole_s1987_f0833_film_2720x1530.png|ours film right|$PR" \
 "$S/whole_s1987_f0833_film_2720x1530.png|ours film left|$PL" > t_fold_width.txt 2>&1
rm -rf /tmp/wp/thr2/__pycache__ /tmp/wp/band/__pycache__; touch /tmp/wp/thr2/fw.done
