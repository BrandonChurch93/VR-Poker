# FORECAST.B7684.5 (men_builder, 7:33 AM MT, Dec 13): the fourth read of B7684 7 (i), pushed before it

Miss of FORECAST.B7684.3 first: none in kind; make_body.sh l.56 calls the tool with --record "$OUT/rough_pack.record.json"; what OUT is was not on the lines printed.

Reading only. Named now and no other:
- pipeline/blender/donnie/make_body.sh: ONE rg -n for "OUT=", the first 3 lines (cut at 200).
- Then names only, no file opened: ONE ls of the one path <OUT>/rough_pack.record.json, with OUT as that line sets it (1 line: the name, or that it is not there).
- If it is there, it is named in FORECAST.B7684.6 before it is opened. If it is not there, the pack's record is NOT READ and said so; nothing is run to make it.

Forecast: OUT is src/scenes/donnie/built (weakly) and the record is NOT there (my listing of 7:30 AM named no such file under src/scenes/donnie), 70 in 100.
