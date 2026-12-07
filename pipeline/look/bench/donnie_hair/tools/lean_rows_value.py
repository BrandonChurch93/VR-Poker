"""ONE CAUSE, a trial copy: a point row _FLOWLEAN (the weight of the strand tile's lean; tools/game_three_views.mjs --strandTile reads it, 1 where absent) that stands
at one value on the points of a named list of rows and at 1 on every other point (B2173 (5), Donnie: the sideburn's lines). Nothing is bound; no point, row, texel or
unwrapping changes.

  python3 -B lean_rows_value.py --head head.glb --rowsJson made.json --lean 0.6 [--out trial.glb] --json out.json [--mesh head]

--rowsJson: a json of tools/dent_px_whose.py (its `rows`, each with its three `points`). Every point that is a corner of one of the rows takes --lean; the page mixes
the row's value between a row's corners, so the rows that share a corner with the named rows run from --lean to 1 across themselves. Without --out nothing is written
(the counts alone). TOLD: the points set, the rows of the mesh that hold at least one set point and are not named (the ramp), the row's bytes as written (float32 on
all points) and RECKONED as one byte on the set points alone, the file's bytes.
"""
import sys, os, json, argparse, hashlib
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'ears_tripo'))
import ear_glbio as g

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--head', required=True); ap.add_argument('--rowsJson', required=True); ap.add_argument('--lean', type=float, required=True); ap.add_argument('--out'); ap.add_argument('--json', required=True); ap.add_argument('--mesh', default='head'); a = ap.parse_args()
    J, B = g.load(a.head); mi, pr = g.mesh(J, B, a.mesh)
    if '_FLOWLEAN' in pr['attributes']: print('STOP: the head carries a point row _FLOWLEAN already'); sys.exit(2)
    n = J['accessors'][pr['attributes']['POSITION']]['count']; T = g.acc(J, B, pr['indices']).reshape(-1, 3).astype(np.int64); rows = json.load(open(a.rowsJson))['rows']
    pts = np.unique(np.array([q['points'] for q in rows], dtype=np.int64)); named = {tuple(sorted(q['points'])) for q in rows}; isset = np.zeros(n, bool); isset[pts] = True
    touch = isset[T].any(1); ramp = int(sum(1 for t in T[touch] if tuple(sorted(int(v) for v in t)) not in named)); row = np.ones(n, np.float32); row[pts] = a.lean
    out = {'tool': 'pipeline/look/bench/donnie_hair/tools/lean_rows_value.py', 'head': os.path.basename(a.head), 'headSha256': hashlib.sha256(open(a.head, 'rb').read()).hexdigest(), 'headBytes': os.path.getsize(a.head), 'rowsJson': os.path.basename(a.rowsJson), 'rowsNamed': len(rows),
           'lean': a.lean, 'pointsOfTheMesh': int(n), 'pointsSet': int(len(pts)), 'rowsNotNamedThatHoldASetPoint_theRamp': ramp, 'rowBytes_asWritten_float32OnAllPoints': int(row.nbytes), 'rowBytes_reckoned_oneByteOnTheSetPointsAlone': int(len(pts)), 'aTrialCopy_boundNowhere': True}
    if a.out:
        B2 = bytearray(B); B2.extend(b'\x00' * ((-len(B2)) % 4)); J['bufferViews'].append({'buffer': 0, 'byteOffset': len(B2), 'byteLength': int(row.nbytes), 'target': 34962}); B2.extend(row.tobytes())
        J['accessors'].append({'bufferView': len(J['bufferViews']) - 1, 'componentType': 5126, 'count': int(n), 'type': 'SCALAR', 'min': [float(row.min())], 'max': [float(row.max())]}); pr['attributes']['_FLOWLEAN'] = len(J['accessors']) - 1; g.save(a.out, J, B2)
        out.update({'out': os.path.basename(a.out), 'outSha256': hashlib.sha256(open(a.out, 'rb').read()).hexdigest(), 'outBytes': os.path.getsize(a.out), 'bytesMore': os.path.getsize(a.out) - os.path.getsize(a.head)})
    else: out['nothingWritten'] = True
    json.dump(out, open(a.json, 'w'), indent=1); print(json.dumps(out))

if __name__ == '__main__': main()
