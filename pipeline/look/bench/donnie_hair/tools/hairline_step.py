#!/usr/bin/env python3
"""The hairline step for a rough head: the named all-hair rows of the hairline are laid flat anew in texels under no row,
at --texelsAMm, their colour read from Brandon's hair's points only and his relief baked at the same texels.
It is hairline_island.py and then hairline_bind.py, with the lines hl14 was made by, and nothing else;
with --fadeMm W, hairline_border_fade.py stands between the two (row GL: the island fades to the look outside it within W mm of its border toward all-hair rows).

  python3 -B hairline_step.py --head head.rough.glb --out out.glb --rows rows.json --his ARRAYS --frames frames.json --key vince.rough
          --kinds kinds.tri.npz --hisNormal ARRAYS/image2.png [--json step.json] [--texelsAMm 1.4] [--margin 2] [--hairNotSkin] [--fadeMm W [--fadeNormalTo flat|outside]]

--rows: a json with "rows" (the row numbers) and "rowPlacesMm" (each row's three corners in the file's frame, mm). The step stops
if the head's rows do not lie at those places within 0.01 mm: the rows were found by a still of one mesh and must be found anew for another.
It writes no file but --out and --json (the patch lies in a folder of its own that is removed). It changes no file handed to it.
"""
import sys, os, json, argparse, subprocess, tempfile, hashlib, shutil
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'ears_tripo'))
import ear_glbio as g

def rows_of(path, head, mesh='head'):
    R = json.load(open(path)); rows = np.array(R['rows'], np.int64); M = g.read_mesh(*g.load(head), mesh)
    off = float(np.abs(M['P'][M['T'][rows]] * 1000 - np.array(R['rowPlacesMm'], float).reshape(-1, 3, 3)).max()) if rows.max() < len(M['T']) else float('inf')
    return rows, off, M

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--head', required=True); ap.add_argument('--out', required=True); ap.add_argument('--rows', required=True); ap.add_argument('--his', required=True); ap.add_argument('--frames', required=True); ap.add_argument('--key', required=True)
    ap.add_argument('--kinds', required=True); ap.add_argument('--hisNormal', required=True); ap.add_argument('--json'); ap.add_argument('--texelsAMm', default='1.4'); ap.add_argument('--margin', default='2'); ap.add_argument('--mesh', default='head'); ap.add_argument('--hairNotSkin', action='store_true', help='his hair points whose own colour is skin colour are left out (hairline_island.py --hairNotSkin)'); ap.add_argument('--fadeMm', type=float, default=0, help='hairline_border_fade.py on the patch before it is bound'); ap.add_argument('--fadeNormalTo', default='flat', choices=('flat', 'outside')); ap.add_argument('--bakeLeanCap', default='0', help='handed to hairline_island.py --bakeLeanCap (B1987 (1)); 0: the old rule'); a = ap.parse_args()
    rows, off, M = rows_of(a.rows, a.head, a.mesh)
    if off > 1e-2: print('STOP: the rows of %s do not lie on this head (largest gap %.3f mm): find the rows anew' % (a.rows, off)); sys.exit(2)
    tmp = tempfile.mkdtemp(prefix='hairline_step_'); py = [sys.executable, '-B']
    try:
        r1 = subprocess.run(py + [os.path.join(HERE, 'hairline_island.py'), '--head', a.head, '--mesh', a.mesh, '--his', a.his, '--frames', a.frames, '--key', a.key, '--rows', ','.join(str(int(r)) for r in rows), '--colour', 'his', '--kinds', a.kinds,
                                  '--bake', '--hisNormal', a.hisNormal, '--texelsAMm', a.texelsAMm, '--margin', a.margin, '--vacated'] + (['--bakeLeanCap', a.bakeLeanCap] if float(a.bakeLeanCap) > 0 else []) + (['--hairNotSkin'] if a.hairNotSkin else []) + ['--patch', os.path.join(tmp, 'patch.npz'), '--json', os.path.join(tmp, 'island.json')], capture_output=True, text=True)
        if r1.returncode: print(r1.stdout[-2000:], r1.stderr[-2000:]); sys.exit(3)
        fade = None
        if a.fadeMm > 0:
            r15 = subprocess.run(py + [os.path.join(HERE, 'hairline_border_fade.py'), '--head', a.head, '--mesh', a.mesh, '--patch', os.path.join(tmp, 'patch.npz'), '--out', os.path.join(tmp, 'patch.faded.npz'), '--fadeMm', str(a.fadeMm), '--normalTo', a.fadeNormalTo, '--json', os.path.join(tmp, 'fade.json')], capture_output=True, text=True)
            if r15.returncode: print(r15.stdout[-2000:], r15.stderr[-2000:]); sys.exit(5)
            fade = json.load(open(os.path.join(tmp, 'fade.json'))); os.replace(os.path.join(tmp, 'patch.faded.npz'), os.path.join(tmp, 'patch.npz'))
        r2 = subprocess.run(py + [os.path.join(HERE, 'hairline_bind.py'), '--head', a.head, '--mesh', a.mesh, '--patch', os.path.join(tmp, 'patch.npz'), '--out', a.out, '--json', os.path.join(tmp, 'bind.json')], capture_output=True, text=True)
        if r2.returncode: print(r2.stdout[-2000:], r2.stderr[-2000:]); sys.exit(4)
        isl = json.load(open(os.path.join(tmp, 'island.json'))); bind = json.load(open(os.path.join(tmp, 'bind.json'))); psha = hashlib.sha256(open(os.path.join(tmp, 'patch.npz'), 'rb').read()).hexdigest()
    finally:
        shutil.rmtree(tmp, ignore_errors=True)
    sha = lambda f: hashlib.sha256(open(f, 'rb').read()).hexdigest()
    out = {'tool': 'pipeline/look/bench/donnie_hair/tools/hairline_step.py', 'head': os.path.basename(a.head), 'headSha256': sha(a.head), 'headBytes': os.path.getsize(a.head), 'rowsFile': os.path.basename(a.rows), 'rows': int(len(rows)),
           'rowsLargestGapMm': round(off, 4), 'texelsAMm': float(a.texelsAMm), 'margin': int(a.margin), 'hairNotSkin': bool(a.hairNotSkin), 'bakeLeanCapDeg': float(a.bakeLeanCap), 'patchSha256': psha, 'out': os.path.basename(a.out), 'outSha256': sha(a.out), 'outBytes': os.path.getsize(a.out),
           'pointsBefore': bind.get('pointsBefore'), 'pointsMore': bind.get('pointsMore'), 'pointsAfter': bind.get('pointsAfter'), 'triangles': bind.get('triangles'), 'bytesMore': bind.get('bytesMore'), 'fadeMm': a.fadeMm, 'fade': fade, 'island': isl, 'bind': bind}
    if a.json: json.dump(out, open(a.json, 'w'), indent=1)
    print(json.dumps({k: out[k] for k in ('headSha256', 'rows', 'patchSha256', 'outSha256', 'outBytes', 'pointsBefore', 'pointsMore', 'pointsAfter', 'triangles', 'bytesMore')}, indent=1))

if __name__ == '__main__': main()
