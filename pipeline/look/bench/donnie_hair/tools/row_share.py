"""The largest share of the colour picture that any one of a list of rows covers, in thousandths (Vince's head's builder's row of B1726 (2) has a bar of 1.000;
this is my own reckoning of that number from a head file's unwrapping, not his row). A reading; nothing is made.

  python3 -B row_share.py --rows rows.json --heads 'name=head.glb[,name=head.glb...]' [--json out.json]

A row's share: the area of its three points in the picture's own 0-to-1 square. Told for each head: the largest of the listed rows, which row it is, and all
points of the file over all its meshes.
"""
import sys, os, json, argparse, hashlib
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'ears_tripo'))
import ear_glbio as g

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--rows', required=True); ap.add_argument('--heads', required=True); ap.add_argument('--json'); a = ap.parse_args(); R = json.load(open(a.rows))['rows']; out = {'tool': 'pipeline/look/bench/donnie_hair/tools/row_share.py', 'rowsFile': os.path.basename(a.rows), 'rows': len(R), 'heads': {}}
    for s in a.heads.split(','):
        name, f = s.split('=', 1); J, B = g.load(f); M = g.read_mesh(J, B, 'head'); uv = M['UV'].astype(float)[M['T']]; ar = 0.5 * np.abs((uv[:, 1, 0] - uv[:, 0, 0]) * (uv[:, 2, 1] - uv[:, 0, 1]) - (uv[:, 2, 0] - uv[:, 0, 0]) * (uv[:, 1, 1] - uv[:, 0, 1])); k = int(np.argmax(ar[R]))
        out['heads'][name] = {'head': os.path.basename(f), 'headSha256': hashlib.sha256(open(f, 'rb').read()).hexdigest(), 'bytes': os.path.getsize(f), 'largestRow': int(R[k]), 'itsShareInThousandths': round(float(ar[R].max() * 1000), 3), 'pointsOfTheFile_allMeshes': int(sum(J['accessors'][p['attributes']['POSITION']]['count'] for m in J['meshes'] for p in m['primitives']))}
    if a.json: json.dump(out, open(a.json, 'w'), indent=1)
    print(json.dumps(out['heads'], indent=0))

if __name__ == '__main__': main()
