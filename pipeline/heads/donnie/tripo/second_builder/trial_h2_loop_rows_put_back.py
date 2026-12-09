# Trial h2 (the lead's B5275 (4); bars J1 to J8 in NOT_MET.md, lever (a)): a TRIAL head file made of trial h1b's with
# the STANDING head's steps put back, in every shape where the two differ, on every row welded to a point of the
# lower half of the lip loop that the mouth's fit reads. Nothing else is written: no rest point, no normal at rest,
# no paint, no ball, no other row. Scratch only; placed nowhere by this tool.
#
#   python3 -B trial_h2_loop_rows_put_back.py --tree <tree with pipeline/mouth> --tier film \
#       --standing <standing head.glb> --trial <h1b head.glb> --out <h2 head.glb> --poses <json> --report <json>
#
# The loop is the fit's own (lip_loop_rows_of_two_heads_and_their_steps.loop_of runs the tree's fit_mouth.py on the
# standing file up to its loop and stops it there). The steps are copied as the float32 numbers they are in the
# standing file, into the trial file's own rows of bytes; the file's size does not change.
import argparse, hashlib, json, os, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from lip_loop_rows_of_two_heads_and_their_steps import loop_of
# the heads' own glbio under a name of its own: the mouth's tree has a glbio too, which its fit must find as `glbio`
import importlib.util
_sp = importlib.util.spec_from_file_location('heads_glbio', os.path.join(HERE, '..', 'glbio.py'))
glbio = importlib.util.module_from_spec(_sp); _sp.loader.exec_module(glbio)

ap = argparse.ArgumentParser()
for k in ('tree', 'tier', 'standing', 'trial', 'out', 'poses', 'report'):
    ap.add_argument('--' + k, required=True)
ap.add_argument('--man', default='donnie')
a = ap.parse_args()
assert os.path.abspath(a.out) not in (os.path.abspath(a.standing), os.path.abspath(a.trial)), 'OUT is an IN'
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
CT = {5121: 'u1', 5123: '<u2', 5125: '<u4'}


def head(path):
    J, B = glbio.load(path); nd = [n for n in J['nodes'] if n.get('name') == 'head'][0]
    m = J['meshes'][nd['mesh']]; p = m['primitives'][0]
    return J, B, p, m['extras']['targetNames']


def where(J, B, ai):
    """Where an accessor's rows of 12 bytes lie: {row: byte offset}. Sparse or whole."""
    ac = J['accessors'][ai]; assert ac['componentType'] == 5126 and ac['type'] == 'VEC3', 'not rows of three floats'
    if 'sparse' in ac:
        assert 'bufferView' not in ac, 'a sparse row over a whole one'
        s = ac['sparse']; vi = J['bufferViews'][s['indices']['bufferView']]; vv = J['bufferViews'][s['values']['bufferView']]
        io = vi.get('byteOffset', 0) + s['indices'].get('byteOffset', 0); off = vv.get('byteOffset', 0) + s['values'].get('byteOffset', 0)
        dt = CT[s['indices']['componentType']]
        idx = np.frombuffer(bytes(B[io:io + s['count'] * np.dtype(dt).itemsize]), dt).astype(int)
        return {int(r): off + i * 12 for i, r in enumerate(idx)}
    bv = J['bufferViews'][ac['bufferView']]; assert bv.get('byteStride', 12) == 12, 'rows not 12 bytes apart'
    off = bv.get('byteOffset', 0) + ac.get('byteOffset', 0)
    return {r: off + r * 12 for r in range(ac['count'])}


fm, got = loop_of(a.tree, a.man, a.tier, a.standing)
Js, Bs, ps, tn = head(a.standing); Jt, Bt, pt, tn2 = head(a.trial); size0 = os.path.getsize(a.trial)
assert tn == tn2, 'the two files do not share shapes'
P = glbio.acc(Js, Bs, ps['attributes']['POSITION']).astype(np.float64); Pt = glbio.acc(Jt, Bt, pt['attributes']['POSITION']).astype(np.float64)
assert np.array_equal(P, Pt), 'the two files differ at rest'
rows = np.array(got['rows']); turn = got['turn']; low = rows[turn >= 0.5]
from scipy.spatial import cKDTree
d, _ = cKDTree(P[low]).query(P); sel = np.where(d < 1e-7)[0]
written = {}; keys = sorted({k for t in pt['targets'] for k in t})
for i, nm in enumerate(tn):
    for key in keys:
        if key not in pt['targets'][i]:
            continue
        assert key in ps['targets'][i], f'{nm} {key}: not in the standing file'
        Ss = glbio.acc(Js, Bs, ps['targets'][i][key]); St = glbio.acc(Jt, Bt, pt['targets'][i][key])
        ch = [int(r) for r in sel if not np.array_equal(Ss[r], St[r])]
        if not ch:
            continue
        at = where(Jt, Bt, pt['targets'][i][key])
        for r in ch:
            assert r in at, f'{nm} {key} row {r}: the trial file holds no bytes for it'
            Bt[at[r]:at[r] + 12] = np.asarray(Ss[r], '<f4').tobytes()
        ac = Jt['accessors'][pt['targets'][i][key]]
        if 'min' in ac or 'max' in ac:
            full = glbio.acc(Jt, Bt, pt['targets'][i][key]); ac['min'] = [float(x) for x in full.min(0)]; ac['max'] = [float(x) for x in full.max(0)]
        written.setdefault(nm, {})[key] = len(ch)
assert written, 'no row to write'
glbio.save(a.out, Jt, Bt)

# read the three files again and say what stands
Jo, Bo, po, tno = head(a.out); Jt, Bt, pt, _ = head(a.trial)
assert tno == tn and os.path.getsize(a.out) == size0, 'OUT is not the trial file in size or shapes'
for k in pt['attributes']:
    assert np.array_equal(glbio.acc(Jo, Bo, po['attributes'][k]), glbio.acc(Jt, Bt, pt['attributes'][k])), f'{k} at rest differs'
assert np.array_equal(glbio.acc(Jo, Bo, po['indices']), glbio.acc(Jt, Bt, pt['indices']))
selset = set(int(x) for x in sel); per = {}
S = {'standing': {}, 'trial': {}, 'out': {}}
for i, nm in enumerate(tn):
    for key in keys:
        if key not in pt['targets'][i]:
            continue
        s_, t_, o_ = (glbio.acc(Js, Bs, ps['targets'][i][key]).astype(np.float64), glbio.acc(Jt, Bt, pt['targets'][i][key]).astype(np.float64),
                      glbio.acc(Jo, Bo, po['targets'][i][key]).astype(np.float64))
        if key == 'POSITION':
            S['standing'][nm], S['trial'][nm], S['out'][nm] = s_, t_, o_
        ot = np.where(np.abs(o_ - t_).max(1) > 0)[0]; os_ = np.where(np.abs(o_ - s_).max(1) > 0)[0]
        assert set(int(x) for x in ot) <= selset, f'{nm} {key}: a row not meant was written'
        assert not (set(int(x) for x in os_) & selset), f'{nm} {key}: a loop row is not the standing one'
        if len(ot) or len(os_):
            per[nm + ' ' + key] = {'rowsOutDiffersFromTheTrialFile': int(len(ot)), 'rowsOutDiffersFromTheStandingFile': int(len(os_)),
                                   'outFromTheStandingFileMostMm': round(float(np.linalg.norm(o_ - s_, axis=1).max()) * 1000, 3) if key == 'POSITION' else None}
lay = lambda W, Sx: P + sum(v * Sx[k] for k, v in W.items() if k in Sx)
poses = json.load(open(a.poses)); at_poses = {}
for pn, W in poses.items():
    if not isinstance(W, dict):
        continue
    xs, xt, xo = lay(W, S['standing']), lay(W, S['trial']), lay(W, S['out'])
    dso = np.linalg.norm(xo - xs, axis=1); dto = np.linalg.norm(xo - xt, axis=1)
    at_poses[pn] = {'pointsOver0.001MmFromTheStandingFile': int((dso > 1e-6).sum()), 'mostFromTheStandingFileMm': round(float(dso.max()) * 1000, 3),
                    'pointsOver0.001MmFromTheTrialFile': int((dto > 1e-6).sum()), 'mostFromTheTrialFileMm': round(float(dto.max()) * 1000, 3)}
# the fit's reading of the loop's lower half, as lip_loop_rows_... reads it
fit = json.load(open(os.path.join(a.tree, 'pipeline', 'mouth', 'fit', a.man + '.json'))); fit = {**fit, **fit.get(a.tier, {})}
k5 = np.ones(5) / 5.0; o5 = np.argsort(P[low][:, 0]); sm = lambda v: np.convolve(np.pad(v, 2, mode='edge'), k5, mode='valid'); c = len(low) // 2
reads = {nm: {w: round(float(sm(S[w][nm][low][o5, 1])[c]) * 1000, 3) for w in ('standing', 'trial', 'out')} for nm in fit.get('lowerRowBowsWithLipIn', {})}
rep = {'tool': os.path.basename(__file__), 'toolSha256': sha(__file__), 'tree': a.tree, 'tier': a.tier,
       'says': 'MEASURED on the three files. A trial file in scratch; placed nowhere; no look is judged here.',
       'standing': {'file': os.path.basename(a.standing), 'sha256': sha(a.standing)}, 'trial': {'file': os.path.basename(a.trial), 'sha256': sha(a.trial)},
       'out': {'file': os.path.basename(a.out), 'sha256': sha(a.out), 'bytes': os.path.getsize(a.out)},
       'lipLoop': {'points': int(len(rows)), 'lowerHalf': int(len(low)), 'rowsWeldedToTheLowerHalf': int(len(sel))},
       'rowsWrittenByShape': written, 'restAndIndicesAndEveryOtherAttributeAsInTheTrialFile': True,
       'byShape': per, 'atPoses': at_poses, 'lipsEdgeYAtTheLowerHalfsMiddlePointMm': reads}
json.dump(rep, open(a.report, 'w'), indent=1)
print(json.dumps({'out': rep['out'], 'rowsWrittenByShape': written, 'lipLoop': rep['lipLoop']}))
