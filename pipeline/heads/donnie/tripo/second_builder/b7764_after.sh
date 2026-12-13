#!/usr/bin/env bash
# B7764 5: AFTER the one start: the blotch's box ridden to the start's own stills by b7764.blotch.py (pushed 8655223c0; run
# again with OUT=<folder>/after so the scratch heads the start was given are not written over), each forecast of B7764_3 said
# STOOD or FELL by its own bounds (level within 0.04, red within 0.06), the start's records read, the sheet drawn. It starts
# nothing and runs no test. Pushed BEFORE it is run.
set -u
cd "$(dirname "$0")" || exit 9
S=/dev/shm/s1; O=$S/b7764; A=$S/b7308/rest.A.film.night.later.s3.t190.png; FIT=$S/b7328/fit.npz; C=/home/user/workspace/VR-Poker/deliver/b7412/P3.copy.png
SL=$S/b7709/SL.SL.film.night.later.s3.t3671.png; SRL=$S/b7709/SRL.SRL.rough.night.later.s3.t3671.png; SR=$S/b7709/SR.SR.rough.night.later.s3.t190.png
KL=$(ls $O/KL.KL.*.png 2>/dev/null); KRL=$(ls $O/KRL.KRL.*.png 2>/dev/null); KF=$(ls $O/KF.KF.*.png 2>/dev/null); KR=$(ls $O/KR.KR.*.png 2>/dev/null)
echo "stills: KL [$KL] KRL [$KRL] KF [$KF] KR [$KR]"; cat $O/start.time $O/end.time 2>/dev/null; grep -E "exit|ended|s$" $O/start.log | tail -12 | cut -c1-200
CH=("CH.filmRest=$A" "CH.filmLaugh=$A>$SL" "CH.roughLaugh=$A>$SRL" "CH.roughRest=$A>$SR"); CE=("CELL.0.0=FILM  THE PAGE AS IT STANDS, at rest. KEPT|$A|filmRest" "CELL.0.2=FILM  THE PAGE AS IT STANDS, at the laugh. KEPT|$SL|filmLaugh" "CELL.1.0=ROUGH  THE PAGE AS IT STANDS, at rest. KEPT|$SR|roughRest" "CELL.1.2=ROUGH  THE PAGE AS IT STANDS, at the laugh. KEPT|$SRL|roughLaugh")
[ -n "$KL" ] && { CH+=("CH.kFilmLaugh=$A>$KL"); CE+=("CELL.0.3=FILM  THE REPAINT (scratch), at the laugh. NOW|$KL|kFilmLaugh"); }
[ -n "$KRL" ] && { CH+=("CH.kRoughLaugh=$A>$KRL"); CE+=("CELL.1.3=ROUGH  THE REPAINT (scratch), at the laugh. NOW|$KRL|kRoughLaugh"); }
[ -n "$KF" ] && { CH+=("CH.kFilmRest=$A>$KF"); CE+=("CELL.0.1=FILM  THE REPAINT (scratch), at rest. NOW|$KF|kFilmRest"); }
[ -n "$KR" ] && { CH+=("CH.kRoughRest=$A>$KR"); CE+=("CELL.1.1=ROUGH  THE REPAINT (scratch), at rest. NOW|$KR|kRoughRest"); }
mkdir -p $O/after /home/user/workspace/VR-Poker/deliver/b7764
python3 -B b7764.blotch.py $FIT b7764_after.reads.json A=$A TREE=/tmp/w/j3 OUT=$O/after COPY=$C MARKS_A=512,582,956,1042 MARKS_C=255,340,1115,1213 HIS=/tmp/tripo/his.inframe.glb HIS0=/tmp/tripo/donnie_head_tripo_5b6fceb5.glb "${CH[@]}" > $O/after/blotch.out 2>&1 || { echo "blotch tool: exit $?"; tail -5 $O/after/blotch.out; exit 5; }
python3 -B - <<'PY' || exit 6
import json, glob
d = json.load(open("b7764_after.reads.json"))["stills"]; out = {}
F = {"F50": ("kFilmLaugh", "filmLaugh", 0.783, 1.262), "F51": ("kRoughLaugh", "roughLaugh", 0.740, 1.283), "F52": ("kFilmRest", "filmRest", 0.672, 1.487), "F53": ("kRoughRest", "roughRest", 0.674, 1.480)}
for f, (k, k0, fl, fr) in F.items():
    if k not in d: out[f] = "NOT JUDGED: no still"; print(f, out[f]); continue
    l, r = d[k]["each over the copy's same place"]; l0, r0 = d[k0]["each over the copy's same place"]; ok = abs(l - fl) <= 0.04 and abs(r - fr) <= 0.06
    out[f] = {"still": k, "as it stood: level, red": [l0, r0], "forecast": [fl, fr], "measured": [l, r], "off by": [round(l - fl, 3), round(r - fr, 3)], "px": d[k]["px"], "clipped px": d[k]["clipped px (a channel at 255)"], "hop": d[k]["hops"][-1] if d[k]["hops"] else None, "says": "STOOD" if ok else "FELL"}
    print(f, json.dumps(out[f]))
rec = {}
for f in sorted(glob.glob("/dev/shm/s1/b7764/K*.record.json")):
    j = json.load(open(f))
    for R, rr in j.get("runs", {}).items():
        rec[R] = {"scratch": {k: (len(v) if k == "answers" else v) for k, v in (rr.get("scratch") or {}).items()}, "light's text replaced": [a.get("replaced") for a in rr.get("zero", {}).get("answers", [])], "failed": rr.get("failed"), "head answers": [[h.get("bytes"), h.get("sha256"), h.get("status")] for h in j.get("headAnswers", []) if h.get("run") == R], "stills": [[s.get("file", {}).get("file") if isinstance(s.get("file"), dict) else None, s.get("asNamed")] for s in j.get("stills", [])]}
        print(R, json.dumps(rec[R])[:700])
json.dump({"forecasts": out, "records": rec}, open("b7764_after.sum.json", "w"), indent=1)
PY
python3 -B b7764.sheet.py b7764_after.reads.json b7764_sheet.reads.json FULL=/home/user/workspace/VR-Poker/deliver/b7764/b7764_sheet.rest_laugh.film_rough.page_repaint_P3.jpg PUSH=b7764_sheet.rest_laugh.film_rough.page_repaint.no_px_of_the_copy.jpg COPY=$C "${CE[@]}" || exit 7
rm -rf __pycache__; echo "after: done"
