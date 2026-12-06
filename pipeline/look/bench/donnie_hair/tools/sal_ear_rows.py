"""The rows of the ear piece in a head file whose rows stand in another order than the file the piece was last counted in.

  python3 -B sal_ear_rows.py <head.glb to read> <head.glb where the piece's rows are known> --ears firstRow,count [--mm 0.05] --out rows.json

A row of the first file is the piece's when all three of its points lie within --mm of a point of the piece's rows in the second file.
Written: {"rows": [...]} with the counts (points matched, rows found against rows known)."""
import sys, os, json, argparse, hashlib, numpy as np
from scipy.spatial import cKDTree
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'ears_tripo')); import ear_glbio as g
ap = argparse.ArgumentParser(); ap.add_argument('glb'); ap.add_argument('known'); ap.add_argument('--ears', required=True); ap.add_argument('--mm', type=float, default=0.05); ap.add_argument('--out', required=True); a = ap.parse_args()
r0, n = [int(v) for v in a.ears.split(',')]; J, B = g.load(a.glb); A = g.read_mesh(J, B, 'head'); J2, B2 = g.load(a.known); K = g.read_mesh(J2, B2, 'head')
pp = np.unique(K['T'][r0:r0 + n]); d, _ = cKDTree(K['P'][pp] * 1000).query(A['P'] * 1000); near = d < a.mm; rows = np.where(near[A['T']].all(1))[0]
o = dict(file=os.path.basename(a.glb), sha256=hashlib.sha256(open(a.glb, 'rb').read()).hexdigest(), known=os.path.basename(a.known), knownSha256=hashlib.sha256(open(a.known, 'rb').read()).hexdigest(), knownRows=[r0, n], withinMm=a.mm,
         piecePointsKnown=int(len(pp)), pointsMatched=int(near.sum()), rowsFound=int(len(rows)), headRows=int(len(A['T'])), headPoints=int(len(A['P'])), rows=[int(r) for r in rows])
json.dump(o, open(a.out, 'w')); print({k: v for k, v in o.items() if k != 'rows'})
