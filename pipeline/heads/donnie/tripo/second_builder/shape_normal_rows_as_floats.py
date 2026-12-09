#!/usr/bin/env python3
"""shape_normal_rows_as_floats.py: writes a TRIAL head file (never a head file of the tree) that holds the SAME shape NORMAL
rows as a trial written by shape_normal_rows_signed_bytes.py, as floats in place of signed bytes.

    python3 -B second_builder/shape_normal_rows_as_floats.py --glb STANDING.glb --rows TRIAL_WITH_SIGNED_BYTES.glb --out OUT.glb --report r.json

WHY: the join's pipeline/mouth/fit_mouth.py (tree 01cede1a) reads a normalized signed byte as a whole number (-127 to 127), not
as c/127, and writes the shape's NORMAL back as floats (MEASURED by shape_normals_after_the_fit.py on trial z1). A trial whose
rows are floats is read by it as written.
WHAT IT WRITES into a copy of --glb: for each shape of the draw "head" the NORMAL entry --rows has for it: the same sparse rows
(the same indices in the same order), each part c/127 (not less than -1) as a 32-bit float; shapes that share one accessor in
--rows share one here. No extension is added (--glb's extensionsUsed and extensionsRequired are kept as they are). The new bytes
are added after the file's own. NOTHING ELSE changes. It asserts first that --rows' draw has --glb's points, rest normals,
triangles and shapes' POSITION.
THE REPORT: per shape with rows the rows held and the bytes of its indices and values; the accessors and bufferViews added; the
bytes of both files, the bytes added; and a check read back from the written file: every accessor --glb had reads the same, and
each shape's NORMAL read back equals --rows' as c/127 to the last bit of a 32-bit float. numpy and this folder's glbio.py (one
folder up).
"""
import argparse, hashlib, json, os, subprocess, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); import glbio
ap = argparse.ArgumentParser(); ap.add_argument('--glb', required=True); ap.add_argument('--rows', required=True); ap.add_argument('--out', required=True); ap.add_argument('--report', required=True); a = ap.parse_args()
assert os.path.abspath(a.glb) != os.path.abspath(a.out) and '/references/approved/' not in os.path.abspath(a.out)
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); J, B = glbio.load(a.glb); B = bytearray(B[:J['buffers'][0]['byteLength']]); nacc0 = len(J['accessors']); nview0 = len(J['bufferViews'])
Jt, Bt = glbio.load(a.rows); mi, pr = glbio.mesh(J, B, 'head'); mt, pt = glbio.mesh(Jt, Bt, 'head'); names = J['meshes'][mi]['extras']['targetNames']
assert names == Jt['meshes'][mt]['extras']['targetNames'] and all('NORMAL' not in t for t in pr['targets']) and all('NORMAL' in t for t in pt['targets'])
same2 = lambda x, y: np.array_equal(glbio.acc(J, B, x), glbio.acc(Jt, Bt, y))
assert all(same2(pr['attributes'][k], pt['attributes'][k]) for k in ('POSITION', 'NORMAL')) and same2(pr['indices'], pt['indices']) and all(same2(x['POSITION'], y['POSITION']) for x, y in zip(pr['targets'], pt['targets'])), "--rows' draw is not --glb's"
npts = J['accessors'][pr['attributes']['POSITION']]['count']
def raw_rows(i):
    A = Jt['accessors'][i]; assert A['componentType'] == 5120 and A.get('normalized') and A['type'] == 'VEC3' and 'bufferView' not in A and A['count'] == npts, 'not a sparse row of normalized signed bytes'
    s = A['sparse']; n = s['count']; assert s['indices']['componentType'] == 5123
    vi = Jt['bufferViews'][s['indices']['bufferView']]; vv = Jt['bufferViews'][s['values']['bufferView']]
    idx = np.frombuffer(Bt, '<u2', n, vi.get('byteOffset', 0) + s['indices'].get('byteOffset', 0)); val = np.frombuffer(Bt, 'i1', n * 3, vv.get('byteOffset', 0) + s['values'].get('byteOffset', 0)).reshape(n, 3)
    return idx.copy(), np.maximum(val.astype(np.float32) / np.float32(127.0), np.float32(-1.0)).astype('<f4')
def view(data, align):
    B.extend(b'\x00' * ((-len(B)) % align)); J['bufferViews'].append(dict(buffer=0, byteOffset=len(B), byteLength=len(data))); B.extend(data); return len(J['bufferViews']) - 1
made = {}; rep = []; wrote = {}
for k, t in enumerate(pt['targets']):
    i = t['NORMAL']
    if i not in made:
        idx, val = raw_rows(i); wrote[i] = (idx, val)
        J['accessors'].append(dict(componentType=5126, count=npts, type='VEC3', sparse=dict(count=int(len(idx)), indices=dict(bufferView=view(idx.astype('<u2').tobytes(), 2), componentType=5123), values=dict(bufferView=view(val.tobytes(), 4))))); made[i] = len(J['accessors']) - 1
        if val.any(): rep.append(dict(shape=names[k], rowsHeld=int(len(idx)), bytesOfItsIndicesAndValues=int(len(idx)) * 14))
    pr['targets'][k]['NORMAL'] = made[i]
glbio.save(a.out, J, B)
J2, B2 = glbio.load(a.out); Jo, Bo = glbio.load(a.glb); mi2, pr2 = glbio.mesh(J2, B2, 'head'); same = all(np.array_equal(glbio.acc(Jo, Bo, i), glbio.acc(J2, B2, i)) for i in range(nacc0)); back = True
for k, t in enumerate(pr2['targets']):
    v = np.asarray(glbio.acc(J2, B2, t['NORMAL'])); idx, val = wrote[pt['targets'][k]['NORMAL']]; exp = np.zeros((npts, 3), np.float32); exp[idx] = val; back = back and v.dtype == np.float32 and np.array_equal(v, exp)
root = subprocess.run(['git', 'rev-parse', '--show-toplevel'], capture_output=True, text=True, cwd=os.path.dirname(os.path.abspath(__file__))).stdout.strip()
ck = dict(commit=subprocess.run(['git', '-C', root, 'rev-parse', 'HEAD'], capture_output=True, text=True).stdout.strip(), filesThatDifferFromTheCommit=len(subprocess.run(['git', '-C', root, 'status', '--short'], capture_output=True, text=True).stdout.splitlines())) if root else None
out = dict(tool='pipeline/heads/donnie/tripo/second_builder/shape_normal_rows_as_floats.py', toolSha256=sha(os.path.abspath(__file__)), how=__doc__.split('\n\n', 2)[2].strip(), read=dict(file=os.path.basename(a.glb), sha256=sha(a.glb), bytes=os.path.getsize(a.glb)),
           rowsFrom=dict(file=os.path.basename(a.rows), sha256=sha(a.rows), bytes=os.path.getsize(a.rows)), written=dict(file=os.path.basename(a.out), sha256=sha(a.out), bytes=os.path.getsize(a.out)), bytesAdded=os.path.getsize(a.out) - os.path.getsize(a.glb),
           bytesOverTheFileWithSignedBytes=os.path.getsize(a.out) - os.path.getsize(a.rows), shapes=rep, otherShapesPointingAtTheOneEmptyRow=len(names) - len(rep), accessorsAdded=len(J['accessors']) - nacc0, bufferViewsAdded=len(J['bufferViews']) - nview0,
           extensionsUsed=J.get('extensionsUsed', []), extensionsRequired=J.get('extensionsRequired', []), readBack=dict(everyAccessorTheFileHadReadsTheSame=bool(same), everyShapesNormalReadsAsTheSignedBytesOver127=bool(back)), checkout=ck)
json.dump(out, open(a.report, 'w'), indent=1, allow_nan=False); print(out['written']['sha256'][:8], out['written']['bytes'], 'B, added', out['bytesAdded'], 'over the signed bytes', out['bytesOverTheFileWithSignedBytes'], [(s['shape'], s['rowsHeld']) for s in rep], 'others', out['otherShapesPointingAtTheOneEmptyRow'], out['accessorsAdded'], out['bufferViewsAdded'], out['extensionsRequired'], out['readBack'])
