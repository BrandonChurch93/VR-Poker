#!/bin/bash
# boxes.sh <laugh stills' label> <spoken stills' label>: the readers' boxes of sheet m353 (rows 7, 5, 3, 1, as b4603/boxparts.m353.vt69.txt) printed by part
# on the four close stills of one head pair in /tmp/mouth-proof/vparts/<label>/. The cells' crops are the sheet's own (rows 1 and 3: 170,485,770,755;
# row 5: 268,535,868,805; row 7: 267,534,867,804).
L=$1; S=$2; V=/tmp/mouth-proof/vparts; B=/home/user/workspace/VR-Poker/pipeline/mouth/trials/b4603/boxparts.py
python3 $B $V/$S/vince_rough_seat6_C610f14.png $V/$S/vince_rough_seat6_C610f14.parts.png 267,534,867,804 "rough, spoken frame, close (m353 row 7)" \
  "slit between the two middle upper teeth=299..299,72..81:all" "slit, one column either side=298..300,72..81:all" "dark over the tops of the middle upper teeth=290..306,50..53:dark" \
  "red at the left corner=117..133,103..115:red" "red at the right corner=466..482,90..100:red" "red at the right corner, upper=470..483,77..88:red" \
  "dark lines along the pad's edge, right=390..400,154..174:dark" "dark lines along the pad's edge, left=197..215,165..175:dark"
python3 $B $V/$S/vince_film_seat6_C610f14.png $V/$S/vince_film_seat6_C610f14.parts.png 268,535,868,805 "film, spoken frame, close (m353 row 5)" \
  "red strips at the left corner=115..135,105..140:red" "red plane at the left corner=128..180,125..173:red" "red band across the upper left teeth=138..215,55..82:red" \
  "red patch under the lower teeth=277..318,210..218:red" "notch in the lip edge at the right=453..463,118..125:all"
python3 $B $V/$L/vince_rough_seat6_laugh.png $V/$L/vince_rough_seat6_laugh.parts.png 170,485,770,755 "rough, laugh, close (m353 row 3)" \
  "stair-stepped edge of the upper lip=410..470,78..90:all" "near-black ticks beside the right corner=549..550,78..84:dark" "near black beside the right corner=540..553,54..75:dark" \
  "orange-red band along the lower lip's inner edge=40..160,45..150:red"
python3 $B $V/$L/vince_film_seat6_laugh.png $V/$L/vince_film_seat6_laugh.parts.png 170,485,770,755 "film, laugh, close (m353 row 1)" \
  "red strips at the left corner=37..70,41..76:red" "red three-cornered plane at the left corner=55..100,60..90:red" "right corner=480..556,45..95:red" \
  "pale sliver beside a slit at the right corner end=540..556,45..75:all"
