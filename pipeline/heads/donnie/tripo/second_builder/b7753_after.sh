#!/usr/bin/env bash
# B7753 4: AFTER the start: readings of the start's own stills by tools already pushed (b7709.table.py rides the boxes;
# b7735.table.py reads level, red, patch over cheek; b7743.clip.py counts clipped px; b7735.sheet.py draws the sheet, the
# copy's cell cut from my KEPT sheet of B7669: the copy is NOT opened). It starts nothing. Pushed BEFORE it is run.
set -u
cd "$(dirname "$0")" || exit 9
S=/dev/shm/s1; O=$S/b7753; A=$S/b7308/rest.A.film.night.later.s3.t190.png; FIT=$S/b7328/fit.npz
QF=$(ls $O/QF.QF.*.png 2>/dev/null); QL=$(ls $O/QL.QL.*.png 2>/dev/null); QRL=$(ls $O/QRL.QRL.*.png 2>/dev/null); QR=$(ls $O/QR.QR.*.png 2>/dev/null)
echo "stills: QF [$QF] QL [$QL] QRL [$QRL] QR [$QR]"
B=${QF:-$A}; CH=()
[ -n "$QF" ] && CH+=("qFilmRest=$A>$QF"); [ -n "$QL" ] && CH+=("qFilmLaugh=$B>$QL"); [ -n "$QRL" ] && CH+=("qRoughLaugh=$B>$QRL"); [ -n "$QR" ] && CH+=("qRoughRest=$B>$QR")
[ ${#CH[@]} = 0 ] && { echo "NO still: nothing to read"; exit 4; }
python3 -B b7709.table.py $FIT $O/boxes.json A=$A GROW=25 "${CH[@]}" MASKS=$O/masks.npz || exit 5
QF="$QF" QL="$QL" QRL="$QRL" QR="$QR" python3 -B - <<'PY' || exit 6
import json, os
old = [c for c in json.load(open("b7743_cells.after.json")) if c[0] in ("the page", "reach alone")]
K = {(c[0], c[1], c[2]): c for c in old}; q = []
for tier, pose, env, key in (("film", "rest", "QF", "qFilmRest"), ("film", "laugh", "QL", "qFilmLaugh"), ("rough", "rest", "QR", "qRoughRest"), ("rough", "laugh", "QRL", "qRoughLaugh")):
    if os.environ[env]: q.append(["the one setting", tier, pose, "kept", os.environ[env], key, None, None])
json.dump(old + q, open("b7753_cells.json", "w"), indent=0); json.dump([["the one setting, %s %s" % (c[1], c[2]), c[4], c[5]] for c in q], open("b7753_cells.clip.json", "w"), indent=0)
spec = []; Q = {(c[1], c[2]): c for c in q}
for r, tier in enumerate(("film", "rough")):
    for i, (pose, pw) in enumerate((("rest", "at rest"), ("laugh", "at the laugh"))):
        for j, (st, nm) in enumerate((("the page", "THE PAGE AS IT STANDS"), ("reach alone", "THE REACH ALONE"))):
            c = K[st, tier, pose]; spec.append([r, 3 * i + j, "%s  %s, %s. KEPT" % (tier.upper(), nm, pw), c[4], c[5], st, tier, pose])
        if (tier, pose) in Q:
            c = Q[tier, pose]; spec.append([r, 3 * i + 2, "%s  THE ONE SETTING, %s. DRAWN NOW" % (tier.upper(), pw), c[4], c[5], "the one setting", tier, pose])
json.dump(spec, open("b7753_sheet.spec.json", "w"), indent=0); print(len(q), "cells of the one setting;", len(spec), "cells on the sheet")
PY
MK=$S/b7709/masks.npz,$S/b7735/masks.npz,$S/b7743/masks.npz,$O/masks.npz
python3 -B b7735.table.py $FIT b7753_table.reads.json A=$A READS=b7673_measure.reads.json MASKS=$MK CELLS=b7753_cells.json || exit 7
python3 -B b7743.clip.py $FIT b7753_clip.reads.json A=$A READS=b7673_measure.reads.json MASKS=$O/masks.npz CELLS=b7753_cells.clip.json || exit 8
mkdir -p /home/user/workspace/VR-Poker/deliver/b7753
python3 -B b7735.sheet.py b7753_table.reads.json b7753_sheet.reads.json SPEC=b7753_sheet.spec.json FULL=/home/user/workspace/VR-Poker/deliver/b7753/b7753_sheet.rest_laugh.film_rough.page_reach_one_setting_P3.jpg PUSH=b7753_sheet.rest_laugh.film_rough.page_reach_one_setting.no_px_of_the_copy.jpg MASKS=$MK P3SHEET=/home/user/workspace/VR-Poker/deliver/b7669/b7669_sheet.A_V1_R1_R2_P3.jpg NC=6 NR=2 "TITLE=B7753 3: Donnie from the seat, night.later, seed 3. THE REACH ALONE = reach 5.0, the page's grade. THE ONE SETTING = reach 5.0 and the grade 1.2, 2.579, 2.371 (the least score of a rule pushed before the sum), as a MEASURING TEXT on served copies: no file changed, nothing chosen, nothing named. The page and the reach: KEPT stills. No bar MET." || exit 10
rm -rf __pycache__; echo "after: done"
