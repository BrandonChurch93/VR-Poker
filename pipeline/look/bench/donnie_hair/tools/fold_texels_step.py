#!/usr/bin/env python3
"""The fold's texels step for a rough head (B2487 (2), B2501 (1); the kind nc1): on the edges a spec names, the texels of the head's NORMAL picture that stand on
the WRONG SIDE of a fold between two all-hair rows take the value of the nearest texel of their OWN row. It is normal_crease_texels.py with --edges and --out, then
two_heads_differ.py, and nothing else. A step of the hair's pass, laid on the head's builder's file AFTER his bake; his bake is not changed.

  python3 -B fold_texels_step.py --head head.rough.glb --out out.glb --spec fold_texels_step.donnie.json [--json step.json]

--spec: a json with "edges" (each: "points" the edge's two point numbers, "placesMm" their two places in the file's frame, mm), "foldOverDeg", "reachTexels",
"texelsExpected". THE STEP STOPS and writes no --out if
  - a point of an edge does not lie at its place within 0.01 mm (the edge was found on one mesh and must be found anew on another), or
  - the texels changed are not "texelsExpected", or
  - anything but the normal picture differs between --head and the result (two_heads_differ.py: every attribute, the rows' list, every shape, the other pictures,
    materials, samplers, nodes and the other meshes the same).
It prints THE ONE LINE the head's builder reads: `two_heads_differ: N px of the normal picture, nothing else`.
It writes no file but --out and --json (its work lies in a folder of its own that is removed). It changes no file handed to it.
"""
import sys, os, json, argparse, subprocess, tempfile, hashlib, shutil
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'ears_tripo'))
import ear_glbio as g

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--head', required=True); ap.add_argument('--out', required=True); ap.add_argument('--spec', required=True); ap.add_argument('--json'); ap.add_argument('--mesh', default='head'); a = ap.parse_args()
    sha = lambda f: hashlib.sha256(open(f, 'rb').read()).hexdigest(); S = json.load(open(a.spec)); M = g.read_mesh(*g.load(a.head), a.mesh); P = M['P'] * 1000.0; off = 0.0
    for e in S['edges']:
        pts = [int(p) for p in e['points']]
        if max(pts) >= len(P): print('STOP: this head has no point %d: find the edge anew' % max(pts)); sys.exit(2)
        off = max(off, float(np.abs(P[pts] - np.array(e['placesMm'], float)).max()))
    if off > 1e-2: print('STOP: the edges of %s do not lie on this head (largest gap %.3f mm): find the edges anew' % (a.spec, off)); sys.exit(2)
    tmp = tempfile.mkdtemp(prefix='fold_texels_step_'); py = [sys.executable, '-B']; names = ','.join('%d-%d' % tuple(sorted(int(p) for p in e['points'])) for e in S['edges'])
    try:
        made = os.path.join(tmp, 'made.glb')
        r1 = subprocess.run(py + [os.path.join(HERE, 'normal_crease_texels.py'), '--head', a.head, '--mesh', a.mesh, '--fold', str(S['foldOverDeg']), '--reach', str(S['reachTexels']), '--edges', names, '--out', made, '--json', os.path.join(tmp, 'texels.json')], capture_output=True, text=True)
        if r1.returncode: print(r1.stdout[-2000:], r1.stderr[-2000:]); sys.exit(3)
        tex = json.load(open(os.path.join(tmp, 'texels.json'))); tr = tex['trial']
        r2 = subprocess.run(py + [os.path.join(HERE, 'two_heads_differ.py'), '--a', a.head, '--b', made, '--mesh', a.mesh, '--json', os.path.join(tmp, 'differ.json')], capture_output=True, text=True)
        if r2.returncode: print(r2.stdout[-2000:], r2.stderr[-2000:]); sys.exit(4)
        d = json.load(open(os.path.join(tmp, 'differ.json'))); mat = g.load(a.head)[0]
        prim = [x for x in mat['meshes'] if x['name'] == a.mesh][0]['primitives'][0]; nimg = mat['images'][mat['textures'][mat['materials'][prim['material']]['normalTexture']['index']]['source']].get('name')
        notSame = [k for k, v in d['attributes'].items() if not v.get('same')] + ['shape ' + k for k in d['shapes']['differ']] + ['picture ' + k for k, v in d['pictures'].items() if not v.get('same') and k != nimg]
        notSame += [k for k in ('materialsTheSame', 'samplersAndTexturesTheSame', 'nodesTheSame') if not d.get(k)] + ['mesh ' + k for k, v in d['otherMeshes'].items() if v != 'the same']
        if d['shapes']['countA'] != d['shapes']['countB'] or not d['shapes']['namesTheSame'] or d['points'][0] != d['points'][1]: notSame.append('the shapes or the points count')
        px = d['pictures'].get(nimg, {}).get('pxThatDiffer', 0)
        if notSame: print('STOP: more than the normal picture differs: %s' % ', '.join(notSame)); sys.exit(5)
        if px != int(S['texelsExpected']) or tr['texelsChanged'] != px: print('STOP: %d px of the normal picture differ (the tool changed %d), the spec expects %d' % (px, tr['texelsChanged'], int(S['texelsExpected']))); sys.exit(6)
        shutil.copyfile(made, a.out)
    finally:
        shutil.rmtree(tmp, ignore_errors=True)
    line = 'two_heads_differ: %d px of the normal picture, nothing else' % px
    out = {'tool': 'pipeline/look/bench/donnie_hair/tools/fold_texels_step.py', 'head': os.path.basename(a.head), 'headSha256': sha(a.head), 'headBytes': os.path.getsize(a.head), 'spec': os.path.basename(a.spec), 'specSha256': sha(a.spec), 'edges': names,
           'edgesLargestGapMm': round(off, 4), 'foldOverDeg': S['foldOverDeg'], 'reachTexels': S['reachTexels'], 'texelsExpected': int(S['texelsExpected']), 'texelsChanged': tr['texelsChanged'], 'texelsSetFromTheirOwnRow': tr['texelsSetFromTheirOwnRow'],
           'texelsSetToTheRowsLean': tr['texelsSetToTheRowsLean'], 'farthestTakenFromTexels': tr['farthestTakenFromTexels'], 'theNormalPicture': nimg, 'pxBox_x0_y0_x1_y1': d['pictures'][nimg].get('pxBox_x0_y0_x1_y1'), 'theNormalPictureIsNowPng': True,
           'theOneLine': line, 'everythingElseTheSame': True, 'out': os.path.basename(a.out), 'outSha256': sha(a.out), 'outBytes': os.path.getsize(a.out), 'named': tex['named']}
    if a.json: json.dump(out, open(a.json, 'w'), indent=1)
    print(json.dumps({k: out[k] for k in ('headSha256', 'edges', 'texelsChanged', 'texelsSetFromTheirOwnRow', 'farthestTakenFromTexels', 'pxBox_x0_y0_x1_y1', 'outSha256', 'outBytes')}, indent=1)); print(line)

if __name__ == '__main__': main()
