#!/usr/bin/env python3
"""brows_a_rule_by_places_other_bars_in_memory.py: a COPY of rule_n_other_bars_in_memory.py (not changed: numbers of it are sent)
with one thing other: the moves are not rule N's but those of ONE rule of brow_a_factor_for_each_moved_place_against_bars_2_3_4_6_
and_the_line_over_1_mm.py (--base KIND:SHARE, --cap, --rule NAME=place:factor,...). IN MEMORY; it writes NO head file; no head
file is built; no bar is here; it changes no reader. A count is not a file.

    python3 -B brows_a_rule_by_places_other_bars_in_memory.py --his HIS.glb --in ROUGH.glb --record A.record.json --box x0,y0,x1,y1
        --record B.record.json --box ... --base N:1.0 --cap 3.0 --rule NAME=place:factor,... --scratch DIR [--says TEXT] [--out r.json]

STEP 1. The place tool is run inside this process as it stands; the rule's moves are made again from its memory (its base, its
        places, its held()) and must show the rows moved and the greatest move the tool itself printed for the rule.
STEP 2. The moves as a file would hold them: float32(rest z + move), as in the copied tool. NEW, STEP 2b: with those float32
        moves the place tool's own counts are made again (the seat px, the front cells, the turned triangles, bar 1's further
        counts) and laid by its own beside() against bars 1, 2, 3, 4, 6's counted lines and the line over 1 mm. Also counted:
        places whose rows hold unlike z in float32 after the move though they held one z at rest.
STEP 3. The px where a triangle with a moved corner is drawn, per seat, inside and outside the px box given: as the copied tool.
STEP 4 (bar 5). The two sent by-part readers run inside this process from their own source with the moved rows handed to their
        second head, as the copied tool; counted per part: the values that differ from standing.
        SAID HERE (B6221 (1)): brandons_file_against_a_head_by_part.py takes the six nearest ROWS and does not hold which where
        rows stand twice at one place; a value that differs in a part where no row moved can be that reader's ties.
Bar 7 (the rows on both drawers) and bar 6's px over 8 read a drawing of a file and are not counted here.
"""
import argparse, contextlib, gc, hashlib, io, json, os, runpy, struct, subprocess, sys
import numpy as np
ap = argparse.ArgumentParser(); ap.add_argument('--his', required=True); ap.add_argument('--in', dest='inp', required=True); ap.add_argument('--record', action='append', required=True); ap.add_argument('--box', action='append', required=True)
ap.add_argument('--scratch', required=True); ap.add_argument('--base', default='N:1.0'); ap.add_argument('--cap', type=float, default=3.0); ap.add_argument('--rule', required=True); ap.add_argument('--says', default=''); ap.add_argument('--out'); a = ap.parse_args(); assert len(a.box) == len(a.record)
HERE = os.path.dirname(os.path.abspath(__file__)); sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); os.makedirs(a.scratch, exist_ok=True); ARGV0 = list(sys.argv)
def run_in(tool, argv, glob=None, lay=None, log=None):
    p = os.path.join(HERE, tool); src = open(p).read()
    if lay: assert src.count('\nres = []\n') == 1, tool; src = src.replace('\nres = []\n', '\n' + lay + '\nres = []\n')
    g = dict(__name__='__main__', __file__=p); g.update(glob or {}); sys.argv = [p] + argv; buf = io.StringIO()
    with contextlib.redirect_stdout(buf): exec(compile(src, p, 'exec'), g)
    sys.argv = ARGV0; open(os.path.join(a.scratch, log), 'w').write(buf.getvalue()); return g, buf.getvalue()
# STEP 1
PLACE_TOOL = 'brow_a_factor_for_each_moved_place_against_bars_2_3_4_6_and_the_line_over_1_mm.py'; RNAME, RBODY = a.rule.split('=', 1)
g, out1 = run_in(PLACE_TOOL, ['--his', a.his, '--in', a.inp] + sum((['--record', r] for r in a.record), []) + ['--base', a.base, '--cap', str(a.cap), '--rule', a.rule, '--out', os.path.join(a.scratch, 'place_rule.json')], log='place_rule.log')
head = g['head']; I = g['I']; TM = g['TM']; places = g['places']; W, Hh = g['W'], g['Hh']; resN = g['res'][RNAME]; G = g['G']; prim = g['prim']; A = G.g['accessors'][prim['attributes']['POSITION']]; HEADPOS = prim['attributes']['POSITION']
FAC = {k_: float(v_) for k_, v_ in (p_.split(':') for p_ in RBODY.split(','))}; f_ = np.full(len(head), FAC.get('rest', 1.0))
for k_, v_ in FAC.items():
    if k_ != 'rest': f_[g['place'] == g['NAME'][int(k_)]] = v_
MV = g['held'](np.minimum(g['MVB'] * f_, a.cap)); assert int((MV > 0).sum()) == resN['pointsMoved'] and round(float(MV.max()), 4) == resN['greatestMoveMm'], 'the moves made again are not the rule the tool counted'
print('STEP 1 rule', RNAME, 'from the place tool in memory: rows moved', resN['pointsMoved'], 'greatest', resN['greatestMoveMm'], 'bars red', resN['barsRedByTheCount'], 'line cells over', resN['theLineCellsOverStanding'], 'line', json.dumps(resN['theLinePxOver1mmEitherWay']), 'bar 3', [c['hisBeforeOursOver3mm'] for c in resN['fromTheFrontCells'].values()])
# STEP 2
rest32 = (head / 1000.0).astype(np.float32); z32 = (rest32[:, 2].astype(np.float64) + MV / 1000.0).astype(np.float32); new32 = rest32.copy(); new32[:, 2] = z32
assert np.abs(rest32.astype(np.float64) * 1000.0 - head).max() < 1e-9, 'the rest places are not the file\'s float32'
lo, hi = new32.min(axis=0), new32.max(axis=0); flo, fhi = np.array(A['min'], np.float32), np.array(A['max'], np.float32)
bar4 = dict(pointsWhoseZDiffersFromRest=int((new32[:, 2] != rest32[:, 2]).sum()), pointsWhoseXOrYDiffer=int((new32[:, :2] != rest32[:, :2]).any(axis=1).sum()), pointsOfTheDraw=int(len(head)), trianglesOfTheDraw=int(len(I)),
            greatestMoveAsFloat32Mm=round(float(np.abs(new32[:, 2].astype(np.float64) - rest32[:, 2].astype(np.float64)).max() * 1000.0), 4), listsLeastAndGreatestNow=dict(min=A['min'], max=A['max']),
            leastOrGreatestThatWouldChange=int((lo != flo).sum() + (hi != fhi).sum()), greatestZAfterMm=round(float(hi[2]) * 1000.0, 3), greatestZOfTheListMm=round(float(fhi[2]) * 1000.0, 3))
print('STEP 2 bar 4 by sums:', json.dumps(bar4))
# STEP 3
MVf = (new32[:, 2].astype(np.float64) - rest32[:, 2].astype(np.float64)) * 1000.0; px = {}
# STEP 2b
BK = g['BK']; pl_ = g['place']; seat32 = {g['fov_key'](s_): s_.read(MVf)[0] for s_ in g['SEATS']}; moved32 = MVf > 0
r32 = dict(factors=FAC, pointsMoved=int(moved32.sum()), pointsMovedOutsideTheBrowsBoxes=int((moved32 & ~g['inbx']).sum()), greatestMoveMm=round(float(MVf.max()), 4), turnedOverInTheSevenStates=g['turned'](MVf), bar1More=g['more'](MVf), fromTheFrontCells=g['front_cells'](MVf), fromTheSeatPx=seat32,
           theLinePxOver1mmEitherWay={k_: {b_: seat32[k_][b_]['hisNearerOver1mm'] + seat32[k_][b_]['oursNearerOver1mm'] for b_ in BK} for k_ in ('26.3', '13.3')})
zr = rest32[:, 2].astype(np.float64); zn = new32[:, 2].astype(np.float64); np_ = int(pl_.max()) + 1; hi_r = np.full(np_, -1e9); lo_r = np.full(np_, 1e9); hi_n = np.full(np_, -1e9); lo_n = np.full(np_, 1e9)
np.maximum.at(hi_r, pl_, zr); np.minimum.at(lo_r, pl_, zr); np.maximum.at(hi_n, pl_, zn); np.minimum.at(lo_n, pl_, zn)
r32['placesWhoseRowsHoldUnlikeZAfterThoughOneZAtRest'] = int(((hi_n > lo_n) & (hi_r == lo_r)).sum()); r32['placesWhoseRowsHoldUnlikeZAtRest'] = int((hi_r > lo_r).sum())
r32['greatestMoveAsFloat32HoldsItUnroundedMm'] = float(MVf.max()); r32['rowsWhoseMoveAsFloat32HoldsItIsOver3mm'] = int((MVf > 3.0).sum()); g['beside'](r32); print('STEP 2b as float32 holds the moves: greatest unrounded %.9f mm; rows over 3 mm %d' % (MVf.max(), int((MVf > 3.0).sum()))); g['say'](RNAME + ' as float32', r32); print('   places whose rows hold unlike z after though one z at rest', r32['placesWhoseRowsHoldUnlikeZAfterThoughOneZAtRest'], '; unlike z at rest', r32['placesWhoseRowsHoldUnlikeZAtRest'], '; bar 1 more', json.dumps(r32['bar1More'])[:400])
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
    run_in(tool, ['--his', a.his, '--head', 'standing=' + a.inp, '--head', 'placeRule=' + a.inp, '--out', oj], glob=dict(HOOK_PATH=a.inp, HOOK_ACC=HEADPOS, HOOK_NEW=new32.astype(np.float64), HOOK_SEEN=seen), lay=LAY, log=key + '.log')
    R = json.load(open(oj)); hs = R['heads']; assert [h['name'] for h in hs] == ['standing', 'placeRule']; la = dict(leaves({k: v for k, v in hs[0].items() if k not in ('name', 'file')})); lb = dict(leaves({k: v for k, v in hs[1].items() if k not in ('name', 'file')}))
    diff = sorted(p for p in set(la) | set(lb) if la.get(p) != lb.get(p)); byp = {}
    for p in diff:
        seg = p.split('/'); part = next((x for x in seg if x in ('brows', 'lids', 'nose', 'lips', 'chin', 'ears', 'earHisLeft', 'earHisRight', 'hairline')), 'not of a part'); byp.setdefault(part, []).append(dict(at=p, standing=la.get(p), placeRule=lb.get(p)))
    bar5[key] = dict(reader=tool, readerSha256=sha(os.path.join(HERE, tool)), timesTheMovedRowsWereHanded=seen[0], valuesRead=len(la), valuesThatDiffer=len(diff), valuesThatDifferOutsideTheBrows=sum(len(v) for k, v in byp.items() if k != 'brows'), differingByPart={k: len(v) for k, v in byp.items()}, differing=byp)
    print('STEP 4 bar 5', key, ': moved rows handed', seen[0], 'time(s); values read', len(la), '; differ', len(diff), '; by part', json.dumps(bar5[key]['differingByPart']), '; outside the brows', bar5[key]['valuesThatDifferOutsideTheBrows'])
if a.out:
    git = lambda *x_: subprocess.run(['git', '-C', HERE, *x_], capture_output=True, text=True).stdout.strip()
    json.dump(dict(tool='pipeline/heads/donnie/tripo/second_builder/brows_a_rule_by_places_other_bars_in_memory.py', base=a.base, capMm=a.cap, rule=a.rule, says=a.says, checkout=dict(commit=git('rev-parse', 'HEAD'), filesThatDifferFromTheCommit=len([l for l in git('status', '--porcelain').split('\n') if l])),
                   his=dict(file=os.path.basename(a.his), sha256=sha(a.his)), **{'in': dict(path=a.inp, sha256=sha(a.inp))}, records=[dict(file=os.path.basename(r), sha256=sha(r), pxBox=b) for r, b in zip(a.record, a.box)],
                   theRuleFromThePlaceToolInMemoryFloat64=resN, theRuleAsFloat32HoldsItsMoves=r32, bar4BySums=bar4, bar6PxWhereAMovedTriangleIsDrawn=px, bar5=bar5,
                   bar7='not counted: the rows read a drawing of a file in the page'), open(a.out, 'w'), indent=1)
