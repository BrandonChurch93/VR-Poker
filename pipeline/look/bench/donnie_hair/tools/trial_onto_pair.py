#!/usr/bin/env python3
"""A trial copy made from an older pair, laid onto the pair as it now stands (B2216 (4): every trial copy is made from the landed file; when the landed file
moves in something that is not the hair's, the trial's own changes are carried over and nothing else).

  python3 -B trial_onto_pair.py --pair landed_now.glb --trial old_trial.glb --out new_trial.glb --json out.json [--mesh head]

Taken from --trial into a copy of --pair: the point rows `_FLOW` and `_FLOWG` (written in place; the same count and type), and every picture whose bytes differ
(the trial's bytes put in as a new view; the old view is left for tools/drop_unused_views.py). Everything else is the pair's: places, normals, rows, shapes,
materials. STOPS if the two differ in any other attribute or in the rows' list, since then the trial is not a copy of this pair's hair.
"""
import sys, os, json, argparse, hashlib
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'ears_tripo'))
import ear_glbio as g

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--pair', required=True); ap.add_argument('--trial', required=True); ap.add_argument('--out', required=True); ap.add_argument('--json', required=True); ap.add_argument('--mesh', default='head'); a = ap.parse_args()
    sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); J, B = g.load(a.pair); Jt, Bt = g.load(a.trial); _, pr = g.mesh(J, B, a.mesh); _, pt = g.mesh(Jt, Bt, a.mesh); out = {'tool': 'pipeline/look/bench/donnie_hair/tools/trial_onto_pair.py', 'pair': a.pair, 'pairSha256': sha(a.pair), 'trial': a.trial, 'trialSha256': sha(a.trial), 'taken': []}
    if set(pr['attributes']) != set(pt['attributes']): print('STOP: the attributes differ', sorted(set(pr['attributes']) ^ set(pt['attributes']))); sys.exit(2)
    if not np.array_equal(g.acc(J, B, pr['indices']), g.acc(Jt, Bt, pt['indices'])): print('STOP: the rows differ'); sys.exit(2)
    for k in sorted(pr['attributes']):
        x, y = g.acc(J, B, pr['attributes'][k]), g.acc(Jt, Bt, pt['attributes'][k])
        if x.shape != y.shape: print('STOP:', k, 'differs in count'); sys.exit(2)
        if np.array_equal(x, y): continue
        if k not in ('_FLOW', '_FLOWG'): print('STOP:', k, 'differs and is not the strand count'); sys.exit(2)
        g.put(J, B, pr['attributes'][k], y); out['taken'].append({'attribute': k, 'pointsThatDiffered': int((np.abs(x.astype(float) - y.astype(float)).reshape(len(x), -1).max(1) > 0).sum())})
    if len(J.get('images', [])) != len(Jt.get('images', [])): print('STOP: the pictures differ in number'); sys.exit(2)
    for i in range(len(J.get('images', []))):
        v = J['bufferViews'][J['images'][i]['bufferView']]; o = v.get('byteOffset', 0); x = bytes(B[o:o + v['byteLength']]); vt = Jt['bufferViews'][Jt['images'][i]['bufferView']]; ot = vt.get('byteOffset', 0); y = bytes(Bt[ot:ot + vt['byteLength']])
        if x == y: continue
        B.extend(b'\x00' * ((-len(B)) % 4)); J['bufferViews'].append({'buffer': 0, 'byteOffset': len(B), 'byteLength': len(y)}); B.extend(y); J['images'][i]['bufferView'] = len(J['bufferViews']) - 1
        out['taken'].append({'picture': J['images'][i].get('name', str(i)), 'sha256': hashlib.sha256(y).hexdigest()[:16], 'bytes': len(y)})
    g.save(a.out, J, B); out['out'] = a.out; out['outSha256'] = sha(a.out); out['outBytes'] = os.path.getsize(a.out); json.dump(out, open(a.json, 'w'), indent=1); print(out)

if __name__ == '__main__': main()
