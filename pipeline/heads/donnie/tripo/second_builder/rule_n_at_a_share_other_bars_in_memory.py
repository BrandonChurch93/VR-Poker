#!/usr/bin/env python3
"""rule_n_at_a_share_other_bars_in_memory.py: a COPY of rule_n_other_bars_in_memory.py (not changed: numbers of it are sent)
with one thing other. Counted IN MEMORY. It writes NO head file; no head file is built; no bar is here; it changes no reader.

    python3 -B rule_n_at_a_share_other_bars_in_memory.py --his HIS.glb --in HEAD.glb --record A.record.json --box x0,y0,x1,y1 [--record B --box ...]
        --scratch DIR [--share 0.8] [--cap 3.24] [--says TEXT] [--out r.json]

THE ONE THING: STEP 1 runs brow_move_arithmetic_one_corner_at_other_shares_as_float32_holds_them.py (as it stands, in this process)
with --shares SHARE --cap CAP and takes the moves of its line "N at SHARE" in place of rule N at three quarters. STEP 2 lays the
moves as that tool does, float32((rest z + move) / 1000), and stops if the moves so rounded are not that tool's own line
"N at SHARE, as float32 holds it" to the last bit. STEP 3 looks at the triangles with a corner moved by THIS rule.
STEPS 2 to 4 are otherwise that tool's:
STEP 2 (bar 4's last line, by sums): points whose z differs from rest; points whose x or y differ (0 by rule); whether the least
        and greatest of the draw's places, which the file's list names, would change (then the list's text, and so the file's
        byte count, could change).
STEP 3 (bar 6's px over 8, as an UPPER count by sums): per seat, the px (1600 x 900) in which a triangle with a moved corner
        makes our front before or after the move, inside and outside the px box given. Not a count of px over 8: colour needs a
        drawing of a file. STATED: with no light casting a shadow.
STEP 4 (bar 5): the two sent by-part readers run inside this process from their own source, not changed on disk, with ONE line
        laid in before their line `res = []`: the SECOND time the head file is opened, the rows of its draw head come back as
        STEP 2's. Counted per part: the values that differ between `standing` and `ruleN` (here: N at SHARE as float32 holds it).
A count is not a file. Bar 7 (the rows on both drawers) reads a drawing of a file in the page and is not counted here.
"""
import argparse, contextlib, gc, hashlib, io, json, os, runpy, struct, subprocess, sys
import numpy as np
ap = argparse.ArgumentParser(); ap.add_argument('--his', required=True); ap.add_argument('--in', dest='inp', required=True); ap.add_argument('--record', action='append', required=True); ap.add_argument('--box', action='append', required=True)
ap.add_argument('--scratch', required=True); ap.add_argument('--share', default='0.8'); ap.add_argument('--cap', default='3.24'); ap.add_argument('--says', default=''); ap.add_argument('--out'); a = ap.parse_args(); assert len(a.box) == len(a.record)
HERE = os.path.dirname(os.path.abspath(__file__)); sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); os.makedirs(a.scratch, exist_ok=True); ARGV0 = list(sys.argv)
def run_in(tool, argv, glob=None, lay=None, log=None):
    p = os.path.join(HERE, tool); src = open(p).read()
    if lay: assert src.count('\nres = []\n') == 1, tool; src = src.replace('\nres = []\n', '\n' + lay + '\nres = []\n')
    g = dict(__name__='__main__', __file__=p); g.update(glob or {}); sys.argv = [p] + argv; buf = io.StringIO()
    with contextlib.redirect_stdout(buf): exec(compile(src, p, 'exec'), g)
    sys.argv = ARGV0; open(os.path.join(a.scratch, log), 'w').write(buf.getvalue()); return g, buf.getvalue()
# STEP 1
g, out1 = run_in('brow_move_arithmetic_one_corner_at_other_shares_as_float32_holds_them.py', ['--his', a.his, '--in', a.inp] + sum((['--record', r] for r in a.record), []) + ['--shares', a.share, '--cap', a.cap, '--out', os.path.join(a.scratch, 'one_corner.json')], log='one_corner.log')
NAME = 'N at %s' % float(a.share); BY = {r[0]: r[1] for r in g['RULES']}; assert NAME in BY and NAME + ', as float32 holds it' in BY, sorted(BY)
MV = BY[NAME].copy(); MV32TOOL = BY[NAME + ', as float32 holds it'].copy(); head = g['head']; I = g['I']; TM = g['TM']; places = g['places']; W, Hh = g['W'], g['Hh']; resN = g['res'][NAME]; res32 = g['res'][NAME + ', as float32 holds it']; G = g['G']; prim = g['prim']; A = G.g['accessors'][prim['attributes']['POSITION']]; HEADPOS = prim['attributes']['POSITION']
print('STEP 1', NAME, 'from the tool in memory, held to', a.cap, 'mm: points moved', resN['pointsMoved'], 'greatest', resN['greatestMoveMm'], 'cells his before ours over 3 mm', [c['hisBeforeOursOver3mm'] for c in resN['fromTheFrontCells'].values()], '; as float32 holds it', [c['hisBeforeOursOver3mm'] for c in res32['fromTheFrontCells'].values()])
# STEP 2
rest32 = (head / 1000.0).astype(np.float32); z32 = np.where(MV > 0, np.float32((head[:, 2] + MV) / 1000.0), rest32[:, 2]).astype(np.float32); new32 = rest32.copy(); new32[:, 2] = z32
assert np.array_equal(np.where(MV > 0, z32.astype(np.float64) * 1000.0 - head[:, 2], 0.0), MV32TOOL), 'the moves as float32 holds them are not the tool\'s own line'
assert np.abs(rest32.astype(np.float64) * 1000.0 - head).max() < 1e-9, 'the rest places are not the file\'s float32'
lo, hi = new32.min(axis=0), new32.max(axis=0); flo, fhi = np.array(A['min'], np.float32), np.array(A['max'], np.float32)
bar4 = dict(pointsWhoseZDiffersFromRest=int((new32[:, 2] != rest32[:, 2]).sum()), pointsWhoseXOrYDiffer=int((new32[:, :2] != rest32[:, :2]).any(axis=1).sum()), pointsOfTheDraw=int(len(head)), trianglesOfTheDraw=int(len(I)),
            greatestMoveAsFloat32Mm=round(float(np.abs(new32[:, 2].astype(np.float64) - rest32[:, 2].astype(np.float64)).max() * 1000.0), 4), listsLeastAndGreatestNow=dict(min=A['min'], max=A['max']),
            leastOrGreatestThatWouldChange=int((lo != flo).sum() + (hi != fhi).sum()), greatestZAfterMm=round(float(hi[2]) * 1000.0, 3), greatestZOfTheListMm=round(float(fhi[2]) * 1000.0, 3))
print('STEP 2 bar 4 by sums:', json.dumps(bar4))
# STEP 3
MVf = (new32[:, 2].astype(np.float64) - rest32[:, 2].astype(np.float64)) * 1000.0; px = {}; TM = np.where((MVf != 0)[I].any(axis=1))[0]; print('STEP 3 triangles with a corner moved by this rule', len(TM))
for s, bx in zip(g['SEATS'], a.box):
    x0, y0, x1, y1 = [int(v) for v in bx.split(',')]; fr = []
    for mv in (np.zeros(len(head)), MVf):
        P1 = head.copy(); P1[:, 2] += mv; F = np.full(W * Hh, np.inf)
        for c0 in range(0, len(TM), 40):
            k, z, ok = s.px(places(P1[I[TM[c0:c0 + 40]]])); np.minimum.at(F, k, z[ok])
        fr.append(np.isfinite(F) & (F <= s.DF + 1e-6))
    u = fr[0] | fr[1]; ys, xs = np.divmod(np.where(u)[0], W); inside = (xs >= x0) & (xs <= x1) & (ys >= y0) & (ys <= y1)
    px['%s at %s' % (os.path.basename(s.rec), s.fov)] = dict(pxBox=[x0, y0, x1, y1], pxWhereAMovedTriangleIsOurFrontBefore=int(fr[0].sum()), after=int(fr[1].sum()), beforeOrAfter=int(u.sum()), insideTheBox=int(inside.sum()), outsideTheBox=int((~inside).sum()),
                                                      thosePxOwnBox=[int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())] if len(xs) else None, outsideAt=[[int(x_), int(y_)] for x_, y_ in zip(xs[~inside][:12], ys[~inside][:12])])
    print('STEP 3 seat', os.path.basename(s.rec), s.fov, json.dumps(px['%s at %s' % (os.path.basename(s.rec), s.fov)]))
del g, G, places, s; gc.collect()
# STEP 4
LAY = ("_oi = Glb.__init__; _oa = Glb.acc; _n = [0]\n"
       "def _init(s, p): _oi(s, p); _n[0] += (p == HOOK_PATH); s._nth = _n[0] if p == HOOK_PATH else 0\n"
       "def _acc(s, i, *x, **y):\n"
       "    o = _oa(s, i, *x, **y)\n"
       "    if getattr(s, '_nth', 0) == 2 and i == HOOK_ACC: assert o.shape == HOOK_NEW.shape; HOOK_SEEN[0] += 1; return HOOK_NEW.astype(o.dtype).copy()\n"
       "    return o\n"
       "Glb.__init__ = _init; Glb.acc = _acc")
def leaves(v, path=''):
    if isinstance(v, dict):
        for k, w in v.items(): yield from leaves(w, path + '/' + str(k))
    elif isinstance(v, list):
        for i, w in enumerate(v): yield from leaves(w, path + '/' + str(i))
    else: yield path, v
bar5 = {}
for tool, key in (('brandons_file_against_a_head_by_part.py', 'hisSeenPointsToOurTriangles'), ('head_against_brandons_file_by_part.py', 'ourPointsToHisNearestPoint')):
    seen = [0]; oj = os.path.join(a.scratch, key + '.json')
    run_in(tool, ['--his', a.his, '--head', 'standing=' + a.inp, '--head', 'ruleN=' + a.inp, '--out', oj], glob=dict(HOOK_PATH=a.inp, HOOK_ACC=HEADPOS, HOOK_NEW=new32.astype(np.float64), HOOK_SEEN=seen), lay=LAY, log=key + '.log')
    R = json.load(open(oj)); hs = R['heads']; assert [h['name'] for h in hs] == ['standing', 'ruleN']; la = dict(leaves({k: v for k, v in hs[0].items() if k not in ('name', 'file')})); lb = dict(leaves({k: v for k, v in hs[1].items() if k not in ('name', 'file')}))
    diff = sorted(p for p in set(la) | set(lb) if la.get(p) != lb.get(p)); byp = {}
    for p in diff:
        seg = p.split('/'); part = next((x for x in seg if x in ('brows', 'lids', 'nose', 'lips', 'chin', 'ears', 'earHisLeft', 'earHisRight', 'hairline')), 'not of a part'); byp.setdefault(part, []).append(dict(at=p, standing=la.get(p), ruleN=lb.get(p)))
    bar5[key] = dict(reader=tool, readerSha256=sha(os.path.join(HERE, tool)), timesTheMovedRowsWereHanded=seen[0], valuesRead=len(la), valuesThatDiffer=len(diff), valuesThatDifferOutsideTheBrows=sum(len(v) for k, v in byp.items() if k != 'brows'), differingByPart={k: len(v) for k, v in byp.items()}, differing=byp)
    print('STEP 4 bar 5', key, ': moved rows handed', seen[0], 'time(s); values read', len(la), '; differ', len(diff), '; by part', json.dumps(bar5[key]['differingByPart']), '; outside the brows', bar5[key]['valuesThatDifferOutsideTheBrows'])
if a.out:
    git = lambda *x_: subprocess.run(['git', '-C', HERE, *x_], capture_output=True, text=True).stdout.strip()
    json.dump(dict(tool='pipeline/heads/donnie/tripo/second_builder/rule_n_at_a_share_other_bars_in_memory.py', share=float(a.share), capMm=float(a.cap), ruleName=NAME + ', as float32 holds it', says=a.says, checkout=dict(commit=git('rev-parse', 'HEAD'), filesThatDifferFromTheCommit=len([l for l in git('status', '--porcelain').split('\n') if l])),
                   his=dict(file=os.path.basename(a.his), sha256=sha(a.his)), **{'in': dict(path=a.inp, sha256=sha(a.inp))}, records=[dict(file=os.path.basename(r), sha256=sha(r), pxBox=b) for r, b in zip(a.record, a.box)],
                   ruleFromTheToolInMemory=dict(pointsMoved=resN['pointsMoved'], greatestMoveMm=resN['greatestMoveMm'], fromTheFrontCells=resN['fromTheFrontCells'], asFloat32HoldsIt=res32), bar4BySums=bar4, bar6PxWhereAMovedTriangleIsDrawn=px, bar5=bar5,
                   bar7='not counted: the rows read a drawing of a file in the page'), open(a.out, 'w'), indent=1)
