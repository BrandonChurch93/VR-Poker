#!/usr/bin/env python3
"""skin_part.py: does a head file's skin PART or TURN OVER at a face? Read from the file's own points (reads only; numpy, glbio). No score.

  python3 skin_part.py HEAD.glb [--face '{"viseme_aa":1,"jawOpen":0.749}'] [--join-mm 0.001] [--report r.json]

The draw 'head' (skin and hair; the hair is _PART 6 where the file says so and is left out).
PARTING. Points of the skin that stand at one place at rest (within --join-mm) are edge-joined: the file holds them twice or more because the
picture's unwrapping or the normals differ there, and the skin is whole only while they move as one. Said: how many such groups the skin
has, how many of them the face parts by more than 0.01 mm, the greatest parting in mm with its place at rest and in the face, and the
partings over 0.5 mm listed (place at rest, mm).
OPEN EDGES. A triangle's side that no other triangle of the skin shares, after the edge-joined points are counted as one: the skin's own
rims (the lips' rim to the mouth's inside, the lids' rims, the neck's foot, where the hair meets). Said: how many, and of them how many
lie within the box --box (default the mouth and chin: |x| <= 60, y from -180 to -60, z over -40, at rest); these are not partings, they are
where the file's skin ends and another draw is meant to stand behind.
TURNED OVER. A skin triangle whose own normal in the face points more than 90 degrees away from its normal at rest (the skin folded
through itself there; a one-sided material then shows nothing from the front). Said: how many, their area in mm2 at rest, and their box at rest.
LONG. A skin triangle whose longest side in the face is over 3 times its longest side at rest: how many, and their box at rest.
"""
import json, sys, numpy as np, glbio
av = sys.argv[1:]
def opt(k, d):
    if k in av:
        i = av.index(k); v = av[i + 1]; del av[i:i + 2]; return v
    return d
face = json.loads(opt('--face', '{"viseme_aa":1,"jawOpen":0.749}')); join = float(opt('--join-mm', 0.001)); rep = opt('--report', None)
bx = [float(v) for v in opt('--box', '60,-180,-60,-40').split(',')]
J, B = glbio.load(av[0]); m = [m for m in J['meshes'] if m.get('name') == 'head'][0]; pr = m['primitives'][0]; nm = (m.get('extras') or {}).get('targetNames') or []
P = np.asarray(glbio.acc(J, B, pr['attributes']['POSITION']), float) * 1000.0; D = np.zeros_like(P); miss = []
for k, w in face.items():
    if k in nm: D += w * np.asarray(glbio.acc(J, B, pr['targets'][nm.index(k)]['POSITION']), float) * 1000.0
    else: miss.append(k)
part = np.asarray(glbio.acc(J, B, pr['attributes']['_PART'])).reshape(-1) if '_PART' in pr['attributes'] else None
F = np.asarray(glbio.acc(J, B, pr['indices'])).reshape(-1, 3).astype(np.int64); skin = np.ones(len(P), bool) if part is None else part != 6; F = F[skin[F].all(1)]
Q = P + D; key = np.round(P / join).astype(np.int64); _, inv = np.unique(key, axis=0, return_inverse=True); inv = inv.reshape(-1)
used = np.zeros(len(P), bool); used[F.reshape(-1)] = True; groups = {}
for i in np.nonzero(used)[0]: groups.setdefault(int(inv[i]), []).append(int(i))
multi = [g for g in groups.values() if len(g) > 1]; parts = []
for g in multi:
    q = Q[g]; d = float(np.sqrt(((q[:, None] - q[None]) ** 2).sum(2)).max())
    if d > 0.01: parts.append((d, g))
parts.sort(key=lambda t: -t[0]); f = lambda v: np.round(v, 2).tolist()
E2 = np.sort(np.stack([inv[F[:, [0, 1]]], inv[F[:, [1, 2]]], inv[F[:, [2, 0]]]], 1).reshape(-1, 2), axis=1); mid = (P[F[:, [0, 1, 2]]] + P[F[:, [1, 2, 0]]]).reshape(-1, 3) / 2
u, idx, cnt = np.unique(E2, axis=0, return_index=True, return_counts=True); om = mid[idx[cnt == 1]]
inbox = (np.abs(om[:, 0]) <= bx[0]) & (om[:, 1] >= bx[1]) & (om[:, 1] <= bx[2]) & (om[:, 2] > bx[3])
n0 = np.cross(P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]]); n1 = np.cross(Q[F[:, 1]] - Q[F[:, 0]], Q[F[:, 2]] - Q[F[:, 0]]); turned = (n0 * n1).sum(1) < 0
side = lambda X: np.max(np.stack([np.linalg.norm(X[F[:, a]] - X[F[:, b]], axis=1) for a, b in ((0, 1), (1, 2), (2, 0))], 1), 1); long = side(Q) > 3 * side(P)
box = lambda msk: [f(P[F[msk]].reshape(-1, 3).min(0)), f(P[F[msk]].reshape(-1, 3).max(0))] if msk.any() else None
R = dict(tool='pipeline/heads/donnie/tripo/skin_part.py', file=av[0], face=face, shapesNotInTheFile=miss, skinTriangles=int(len(F)), joinMm=join,
         edgeJoinedGroups=len(multi), groupsTheFaceParts=len(parts), greatestPartingMm=round(parts[0][0], 3) if parts else 0.0,
         greatestPartingAtRest=f(P[parts[0][1][0]]) if parts else None, greatestPartingInFace=f(Q[parts[0][1]]) if parts else None,
         partingsOverHalfMm=[dict(mm=round(d, 2), atRest=f(P[g[0]]), points=g) for d, g in parts if d > 0.5][:200], partingsOverHalfMmCount=sum(1 for d, g in parts if d > 0.5),
         openEdges=int((cnt == 1).sum()), openEdgesInTheBox=int(inbox.sum()), box=bx, openEdgesInTheBoxSpan=[f(om[inbox].min(0)), f(om[inbox].max(0))] if inbox.any() else None,
         trianglesTurnedOver=int(turned.sum()), turnedAreaMm2AtRest=round(float(np.linalg.norm(n0[turned], axis=1).sum() / 2), 1), turnedBoxAtRest=box(turned),
         trianglesLong=int(long.sum()), longBoxAtRest=box(long))
print({k: v for k, v in R.items() if k not in ('partingsOverHalfMm',)}); [print('  ', r) for r in R['partingsOverHalfMm'][:12]]
if rep: json.dump(R, open(rep, 'w'), indent=1)
