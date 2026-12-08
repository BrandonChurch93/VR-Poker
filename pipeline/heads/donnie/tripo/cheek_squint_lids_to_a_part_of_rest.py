#!/usr/bin/env python3
"""cheek_squint_lids_to_a_part_of_rest.py: a TRIAL on a COPY of a head file under /tmp (B3247 (4), the eye's dark size: the lids' part).
The lids' closing in the laugh is brought to a named upper drop and lower rise of the rest opening, read the measurer's way (eye_rows.py,
0.1 mm step), inside B1231's bars (ratio 0.495 to 0.695, lower rise 0.17 or more, upper drop 0.27 or less, lower not less than upper).

    python3 -B cheek_squint_lids_to_a_part_of_rest.py --glb IN.glb --laugh-up 0.155 --laugh-low 0.19 --out /tmp/x/OUT.glb [--report r.json]

It is lids_close.py's own way (B1252, B1277 (2)), run toward less closing, and written in place so the draw's other arrays (_FLOW, _FLOWG,
_PART, normals, colours) stay byte for byte: each side's cheekSquint takes a part a_up of the same side's eyeBlink move at the points
the blink takes DOWN (the upper lid, its rim and lining) and a part a_low at the points the blink takes UP (the lower lid); a part
under 0 takes the blink's move OUT of cheekSquint. The blink's move slides the lids over the ball, so the taken move does too. a_up and
a_low are found for each eye so that the laugh of --faces reads --laugh-up and --laugh-low.
A point the blink moves that cheekSquint's sparse list does not hold is left as it is when its change is under --leave-under-mm (0.01),
and counted; a greater one stops the tool.
WRITES: the POSITION moves of cheekSquintLeft and cheekSquintRight of the draw 'head'. Nothing else: no point at rest, no normal (B3209),
no colour, no triangle, no other shape, no other draw. It stops if the result leaves B1231's bars for the laugh, the smile or the scowl.
What it cannot say: what a px shows from the seat (a still and its readers say that).
"""
import argparse, hashlib, json, os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); sys.dont_write_bytecode = True
import glbio, eye_rows
ap = argparse.ArgumentParser(); ap.add_argument('--glb', required=True); ap.add_argument('--out', required=True); ap.add_argument('--report')
ap.add_argument('--faces', default=os.path.join(os.path.dirname(os.path.abspath(__file__)), 'faces_of_the_tests.json'))
ap.add_argument('--laugh-up', type=float, required=True); ap.add_argument('--laugh-low', type=float, required=True); ap.add_argument('--soft', type=float, default=0.3); ap.add_argument('--rounds', type=int, default=10); ap.add_argument('--leave-under-mm', type=float, default=0.01)
a = ap.parse_args()
if not os.path.abspath(a.out).startswith('/tmp/'): sys.exit('copies go under /tmp only')
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
faces = json.load(open(a.faces)); M = eye_rows.load(a.glb); H = M['head']; names = H['names']; S = H['S']; S0 = np.array(S, copy=True); rep = dict(tool='pipeline/heads/donnie/tripo/cheek_squint_lids_to_a_part_of_rest.py', read=dict(file=os.path.basename(a.glb), sha256=sha(a.glb)), laughUpperDrop=a.laugh_up, laughLowerRise=a.laugh_low, eyes={})
def reading(E, rt, rb, w):
    t, b = eye_rows.column(E, M, eye_rows.posed(H, w)); ro = rt - rb
    return (rt - t) / ro, (b - rb) / ro, (t - b) / ro
new = {}
for side, word in (('L', 'Left'), ('R', 'Right')):
    E = eye_rows.eye(M, side, 0.0001, whole=False); rt, rb = eye_rows.column(E, M, H['P']); ro = rt - rb
    ib, ic = names.index('eyeBlink' + word), names.index('cheekSquint' + word); blink = S[ib].copy(); dy = blink[:, 1] * 1000.0
    U = blink * np.clip(-dy / a.soft, 0, 1)[:, None]; L = blink * np.clip(dy / a.soft, 0, 1)[:, None]; c0 = S[ic].copy()
    before = {f: [round(float(v), 4) for v in reading(E, rt, rb, faces[f])] for f in ('laugh', 'smile', 'scowl')}; au = al = 0.0; up0, low0, _ = reading(E, rt, rb, faces['laugh'])
    S[ic] = c0 + 0.1 * U + 0.1 * L; up1, low1, _ = reading(E, rt, rb, faces['laugh']); gu = max((up1 - up0) / 0.1, 0.05); gl = max((low1 - low0) / 0.1, 0.05)
    for _ in range(a.rounds):
        S[ic] = c0 + au * U + al * L; up, low, _r = reading(E, rt, rb, faces['laugh'])
        if abs(up - a.laugh_up) < 0.004 and abs(low - a.laugh_low) < 0.004: break
        au += (a.laugh_up - up) / gu; al += (a.laugh_low - low) / gl
    S[ic] = c0 + au * U + al * L; new[ic] = S[ic].copy()
    rep['eyes'][side] = dict(restOpenMm=round(ro * 1000, 2), partOfTheBlinkUpperLid=round(au, 4), partOfTheBlinkLowerLid=round(al, 4), pointsUpper=int((np.linalg.norm(U, axis=1) > 1e-6).sum()), pointsLower=int((np.linalg.norm(L, axis=1) > 1e-6).sum()),
                             pointsWhoseMoveChanged=int((np.linalg.norm(S[ic] - c0, axis=1) > 1e-9).sum()), mostChangeMm=round(float(np.linalg.norm(S[ic] - c0, axis=1).max()) * 1000, 3),
                             upperDrop_lowerRise_ratio_at01mm=dict(before=before, after={f: [round(float(v), 4) for v in reading(E, rt, rb, faces[f])] for f in ('laugh', 'smile', 'scowl')}))
J, B = glbio.load(a.glb); B = bytearray(B); mi, pr = glbio.mesh(J, B, 'head')
for ic, arr in new.items():   # into the shape's own sparse list in place; a point the shape does not list stops the tool
    k = names[ic]; ac = J['accessors'][pr['targets'][ic]['POSITION']]; ch = np.nonzero(np.abs(arr - S0[ic]).max(1) > 1e-9)[0]
    if 'sparse' not in ac or 'bufferView' in ac: sys.exit(f'{k}: its moves are not a sparse list alone; this tool does not write that form')
    sp = ac['sparse']; vi = J['bufferViews'][sp['indices']['bufferView']]; vv = J['bufferViews'][sp['values']['bufferView']]
    idx = np.frombuffer(bytes(B), np.dtype(glbio.CT[sp['indices']['componentType']]), sp['count'], vi.get('byteOffset', 0) + sp['indices'].get('byteOffset', 0)).astype(np.int64)
    voff = vv.get('byteOffset', 0) + sp['values'].get('byteOffset', 0); val = np.frombuffer(bytes(B), '<f4', sp['count'] * 3, voff).reshape(-1, 3).copy()
    where = {int(q): j for j, q in enumerate(idx)}; miss = [int(q) for q in ch if int(q) not in where]; most = float(np.abs(arr[miss] - S0[ic][miss]).max()) * 1000 if miss else 0.0
    if miss and most > a.leave_under_mm: sys.exit(f'{k}: {len(miss)} of {len(ch)} points to change are not in its sparse list (the first {miss[:5]}; the greatest change among them {most:.3f} mm)')
    rep['eyes'][k[-4:] == 'Left' and 'L' or 'R']['pointsNotInTheShapesListLeftAsTheyAre'] = dict(points=len(miss), greatestChangeLeftOutMm=round(most, 4)); ch = [q for q in ch if int(q) in where]
    for q in ch: val[where[int(q)]] = arr[q].astype('<f4')
    B[voff:voff + val.nbytes] = val.astype('<f4').tobytes()
    if 'min' in ac:
        lo = np.minimum(val.min(0), 0 if sp['count'] < ac['count'] else np.inf); hi = np.maximum(val.max(0), 0 if sp['count'] < ac['count'] else -np.inf)
        ac['min'] = [float(v) for v in lo]; ac['max'] = [float(v) for v in hi]
glbio.save(a.out, J, bytes(B)); rows = eye_rows.rows(eye_rows.load(a.out), faces); rep['rowsAfter'] = rows; rep['wrote'] = dict(file=a.out, sha256=sha(a.out), bytes=os.path.getsize(a.out))
out = []
for f, bars in eye_rows.BARS.items():
    for side, e in rows[f].items():
        for step, r in e.items():
            lo, hi = bars['ratio']
            if not lo <= r['ratio'] <= hi: out.append(f'{f} {side} {step} ratio {r["ratio"]}')
            if 'lowerRise' in bars and r['lowerRise'] < bars['lowerRise'][0]: out.append(f'{f} {side} {step} lowerRise {r["lowerRise"]}')
            if 'upperDrop' in bars and r['upperDrop'] > bars['upperDrop'][1]: out.append(f'{f} {side} {step} upperDrop {r["upperDrop"]}')
            if f == 'laugh' and r['lowerRise'] < r['upperDrop']: out.append(f'{f} {side} {step} lower {r["lowerRise"]} under upper {r["upperDrop"]}')
rep['outsideB1231sBars'] = out
if out: os.remove(a.out); sys.exit('outside B1231\'s bars, nothing written: ' + '; '.join(out))
if a.report: json.dump(rep, open(a.report, 'w'), indent=1)
for s, e in rep['eyes'].items(): print(s, 'parts of the blink', e['partOfTheBlinkUpperLid'], e['partOfTheBlinkLowerLid'], 'points changed', e['pointsWhoseMoveChanged'], 'most', e['mostChangeMm'], 'mm', e['upperDrop_lowerRise_ratio_at01mm'])
print('wrote', a.out, rep['wrote']['sha256'], rep['wrote']['bytes'], 'B')
