#!/usr/bin/env python3
"""which_points_seen_from_the_front_change_under_rule_n_at_a_share.py: a count IN MEMORY. It writes NO head file; no head file is
built; no bar is here; it changes no reader.

    python3 -B which_points_seen_from_the_front_change_under_rule_n_at_a_share.py --his HIS.glb --in HEAD.glb --record A.record.json [--record B]
        --scratch DIR [--share 0.8] [--cap 3.24] [--was N] [--says TEXT] [--out r.json]

WHY: job 1237 (rule_n_at_a_share_other_bars_in_memory.py) read ONE value of no part that differs between the standing film and
rule N at 0.8 as float32 holds it: head_against_brandons_file_by_part.py's /pointsSeenFromTheFront/head, 7,118 against 7,117.
Which point, and where it stands, was not counted. This tool says it.

STEP 1. brow_move_arithmetic_one_corner_at_other_shares_as_float32_holds_them.py is run inside this process as it stands, with
        --shares SHARE --cap CAP; the moves of its line "N at SHARE" are laid as float32((rest z + move) / 1000) and must be
        its own line "N at SHARE, as float32 holds it" to the last bit, or this stops (as job 1237's tool does).
STEP 2. head_against_brandons_file_by_part.py is run inside this process as it stands on the file (`standing` alone); its own
        Glb, zbuffer and seen are then taken from its memory and used, not copied: every triangle of every draw at its node's
        place on the reader's grid of 0.5 mm keeping the frontmost z; a point is seen if it stands within 0.75 mm of the
        frontmost z of its cell. Once with the file's rows, once with the head draw's rows as STEP 1's.
        The count for the file's rows must be the reader's own printed count, or this stops. The count for the moved rows is
        printed beside --was (job 1237's number), same or not.
STEP 3. The points of the draw head whose "seen" differs between the two, each way: its row, its place at rest (mm), its move,
        whether it stands inside the brows' box of that reader (12 <= |x| <= 70, 12 <= y <= 34), the frontmost z of its cell
        before and after, and how far it stands behind that frontmost z before and after.
A count is not a file. It says nothing of how a head looks.
"""
import argparse, contextlib, gc, hashlib, io, json, os, subprocess, sys
import numpy as np
ap = argparse.ArgumentParser(); ap.add_argument('--his', required=True); ap.add_argument('--in', dest='inp', required=True); ap.add_argument('--record', action='append', required=True); ap.add_argument('--scratch', required=True)
ap.add_argument('--share', default='0.8'); ap.add_argument('--cap', default='3.24'); ap.add_argument('--was', type=int); ap.add_argument('--says', default=''); ap.add_argument('--out'); a = ap.parse_args()
HERE = os.path.dirname(os.path.abspath(__file__)); sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); os.makedirs(a.scratch, exist_ok=True); ARGV0 = list(sys.argv)
def run_in(tool, argv, log):
    p = os.path.join(HERE, tool); src = open(p).read(); g = dict(__name__='__main__', __file__=p); sys.argv = [p] + argv; buf = io.StringIO()
    with contextlib.redirect_stdout(buf): exec(compile(src, p, 'exec'), g)
    sys.argv = ARGV0; open(os.path.join(a.scratch, log), 'w').write(buf.getvalue()); return g
# STEP 1
T1 = 'brow_move_arithmetic_one_corner_at_other_shares_as_float32_holds_them.py'
g = run_in(T1, ['--his', a.his, '--in', a.inp] + sum((['--record', r] for r in a.record), []) + ['--shares', a.share, '--cap', a.cap, '--out', os.path.join(a.scratch, 'one_corner.json')], 'one_corner.log')
NAME = 'N at %s' % float(a.share); BY = {r[0]: r[1] for r in g['RULES']}; assert NAME in BY and NAME + ', as float32 holds it' in BY, sorted(BY)
MV = BY[NAME].copy(); MV32TOOL = BY[NAME + ', as float32 holds it'].copy(); head = g['head'].copy(); HEADPOS = g['prim']['attributes']['POSITION']; cells = [c['hisBeforeOursOver3mm'] for c in g['res'][NAME + ', as float32 holds it']['fromTheFrontCells'].values()]
rest32 = (head / 1000.0).astype(np.float32); assert np.abs(rest32.astype(np.float64) * 1000.0 - head).max() < 1e-9, 'the rest places are not the float32 of the file'
z32 = np.where(MV > 0, np.float32((head[:, 2] + MV) / 1000.0), rest32[:, 2]).astype(np.float32); new32 = rest32.copy(); new32[:, 2] = z32
assert np.array_equal(np.where(MV > 0, z32.astype(np.float64) * 1000.0 - head[:, 2], 0.0), MV32TOOL), 'the moves as float32 holds them are not the line of the tool'
print('STEP 1', NAME, 'as float32 holds it, held to', a.cap, 'mm: points moved', int((MV > 0).sum()), '; cells his before ours over 3 mm', cells)
del g, BY; gc.collect()
# STEP 2
T2 = 'head_against_brandons_file_by_part.py'; oj = os.path.join(a.scratch, 'by_part_standing.json')
r = run_in(T2, ['--his', a.his, '--head', 'standing=' + a.inp, '--out', oj], 'by_part_standing.log')
Glb, zbuffer, seen = r['Glb'], r['zbuffer'], r['seen']; CELL, GX0, GY0, GW, GH = r['CELL'], r['GX0'], r['GY0'], r['GW'], r['GH']
own = json.load(open(oj))['heads'][0]['pointsSeenFromTheFront']['head']
G = Glb(a.inp); m = G.mesh('head'); assert m['primitives'][0]['attributes']['POSITION'] == HEADPOS, 'not the same draw'
P0 = G.acc(HEADPOS) * 1000.0; P1 = new32.astype(np.float64) * 1000.0; assert P0.shape == P1.shape and np.array_equal(P0[:, :2], P1[:, :2])
def all_triangles(Phead):
    out = []
    for n in G.g['nodes']:
        if 'mesh' not in n: continue
        off = np.array(n.get('translation', [0, 0, 0])) * 1000.0
        for q in G.g['meshes'][n['mesh']]['primitives']:
            pos = Phead if q['attributes']['POSITION'] == HEADPOS else G.acc(q['attributes']['POSITION']) * 1000.0
            out.append((pos + off)[G.acc(q['indices']).astype(int).reshape(-1, 3)])
    return np.vstack(out)
zb0 = zbuffer(all_triangles(P0)); zb1 = zbuffer(all_triangles(P1)); s0 = seen(P0, zb0); s1 = seen(P1, zb1)
assert int(s0.sum()) == own, ('the count for the rows of the file is not the count of the reader', int(s0.sum()), own)
print('STEP 2 points of the draw head seen from the front: the file', int(s0.sum()), '(the reader printed', own, '); with the moved rows', int(s1.sum()), '; job 1237 printed', a.was, '; the same', (int(s1.sum()) == a.was) if a.was is not None else None)
# STEP 3
cx = np.clip(np.rint((P0[:, 0] - GX0) / CELL).astype(int), 0, GW - 1); cy = np.clip(np.rint((P0[:, 1] - GY0) / CELL).astype(int), 0, GH - 1)
inbox = (np.abs(P0[:, 0]) >= 12) & (np.abs(P0[:, 0]) <= 70) & (P0[:, 1] >= 12) & (P0[:, 1] <= 34); mv = P1[:, 2] - P0[:, 2]; rows = []
for i in np.where(s0 != s1)[0]:
    rows.append(dict(row=int(i), restMm=[round(float(v), 2) for v in P0[i]], moveMm=round(float(mv[i]), 3), seenBefore=bool(s0[i]), seenAfter=bool(s1[i]), insideTheBrowsBox=bool(inbox[i]),
                     frontmostZOfItsCellBeforeMm=round(float(zb0[cy[i], cx[i]]), 3), frontmostZOfItsCellAfterMm=round(float(zb1[cy[i], cx[i]]), 3),
                     behindTheFrontmostBeforeMm=round(float(zb0[cy[i], cx[i]] - P0[i, 2]), 3), behindTheFrontmostAfterMm=round(float(zb1[cy[i], cx[i]] - P1[i, 2]), 3)))
    print('STEP 3', json.dumps(rows[-1]))
summ = dict(seenToNotSeen=int((s0 & ~s1).sum()), notSeenToSeen=int((~s0 & s1).sum()), ofThoseMoved=int(((s0 != s1) & (mv != 0)).sum()), ofThoseInsideTheBrowsBox=int(((s0 != s1) & inbox).sum()),
            seenInsideTheBrowsBoxBefore=int((s0 & inbox).sum()), seenInsideTheBrowsBoxAfter=int((s1 & inbox).sum()), cellsWhoseFrontmostZDiffers=int((zb0 != zb1).sum()))
print('STEP 3 in sum:', json.dumps(summ))
if a.out:
    git = lambda *x_: subprocess.run(['git', '-C', HERE, *x_], capture_output=True, text=True).stdout.strip()
    json.dump(dict(tool='pipeline/heads/donnie/tripo/second_builder/which_points_seen_from_the_front_change_under_rule_n_at_a_share.py', says=a.says, share=float(a.share), capMm=float(a.cap), ruleName=NAME + ', as float32 holds it',
                   checkout=dict(commit=git('rev-parse', 'HEAD'), filesThatDifferFromTheCommit=len([l for l in git('status', '--porcelain').split('\n') if l])), his=dict(file=os.path.basename(a.his), sha256=sha(a.his)),
                   **{'in': dict(path=a.inp, sha256=sha(a.inp))}, toolsRunInside={t: sha(os.path.join(HERE, t)) for t in (T1, T2)}, pointsMoved=int((MV > 0).sum()), cellsHisBeforeOursOver3mm=cells,
                   pointsOfTheDrawHeadSeenFromTheFront=dict(theFile=int(s0.sum()), theReadersOwn=own, withTheMovedRows=int(s1.sum()), job1237Printed=a.was), pointsWhoseSeenDiffers=rows, inSum=summ), open(a.out, 'w'), indent=1)
