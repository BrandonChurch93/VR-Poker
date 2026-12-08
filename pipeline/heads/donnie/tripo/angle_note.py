"""angle_note.py: one note beside the committed sheets that says which angle each was drawn at (reads git's file list and the records; no render).

    python3 angle_note.py --out pipeline/look/bench/donnie_head_tripo/NOTE_the_angle_each_sheet_was_drawn_at.json

Run at the repo's root. Every committed file whose name carries '9_6_degrees' or '4_8_degrees' is listed. For each, the numbers handed to
the camera are READ from its record (every 'fovDeg' in it; a picture takes its own SHEET.record.json; a file with no record of its own
says so and what its name implies). The page hands that number to three's camera.fov, which is the UPRIGHT angle (src/capture/api.ts;
measured by seat_angle.py), so 17 is 17 degrees upright and 8.55 is 8.55 degrees upright, not 9.6 and 4.8. 'Times' is the seat's 70
degrees by the tangents: tan(35) / tan(angle / 2). No committed proof is renamed, redrawn or rewritten by this tool.
"""
import argparse, json, math, os, re, subprocess
ap = argparse.ArgumentParser(); ap.add_argument('--out', required=True); a = ap.parse_args()
times = lambda f: round(math.tan(math.radians(35)) / math.tan(math.radians(f / 2)), 2)
def fovs(o):
    out = set()
    if isinstance(o, dict):
        for k, v in o.items():
            if k == 'fovDeg' and isinstance(v, (int, float)): out.add(float(v))
            else: out |= fovs(v)
    elif isinstance(o, list):
        for v in o: out |= fovs(v)
    return out
files = sorted(f for f in subprocess.check_output(['git', 'ls-files'], text=True).split('\n') if re.search('9_6_degrees|4_8_degrees', f)); rows = []
for f in files:
    says = 9.6 if '9_6_degrees' in f else 4.8; implied = 17.0 if says == 9.6 else 8.55
    rec = f if f.endswith('.record.json') else re.sub(r'\.(png|jpg|json)$', '', f) + '.record.json'
    if os.path.exists(rec) and (f.endswith('.record.json') or not f.endswith('.json')):
        got = sorted(fovs(json.load(open(rec)))); row = dict(file=f, nameSaysDegrees=says, numbersHandedToTheCameraReadFromItsRecord=got, drawnAtUprightDegrees=got, timesTheSeats70DegreesByTheTangents=[times(g) for g in got], readFrom=rec)
    else:
        row = dict(file=f, nameSaysDegrees=says, numbersHandedToTheCameraReadFromItsRecord=None, drawnAtUprightDegrees=[implied], timesTheSeats70DegreesByTheTangents=[times(implied)], readFrom='no record of its own: the angle is what the name implies (9_6 was written for the number 17, 4_8 for 8.55)')
    rows.append(row)
out = dict(tool='pipeline/heads/donnie/tripo/angle_note.py', says="The names below say 'upright angle 9.6 degrees' (3x) or '4.8 degrees' (6x). That was wrong: the number handed to the camera (17 or 8.55) IS the upright angle. Each file keeps its name and its bytes; this note says the angle each was drawn at.",
           measuredBy='pipeline/look/bench/donnie_head_tripo/eye_ring/seat_stills_upright_angle_read_from_the_picture__722a66e5.json (seat_angle.py)', from_now='3x means 26.3 degrees upright and 6x means 13.3 degrees (B1814 (2)); a new sheet names the number handed to the camera and the times',
           files=len(rows), filesWhoseRecordSaysAnotherNumberThanTheNameImplies=[r['file'] for r in rows if r['numbersHandedToTheCameraReadFromItsRecord'] is not None and set(r['numbersHandedToTheCameraReadFromItsRecord']) != {17.0 if r['nameSaysDegrees'] == 9.6 else 8.55}], rows=rows)
json.dump(out, open(a.out, 'w'), indent=1); print(json.dumps({k: out[k] for k in ('files', 'filesWhoseRecordSaysAnotherNumberThanTheNameImplies')}))
