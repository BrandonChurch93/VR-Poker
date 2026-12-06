"""Which triangles of the skin by each eye a face turns over in one build and not in another (lead's B1069: turned
triangles do not rise). The rule is pair_opening.py's: a triangle of the head's skin in front of an eyeball's middle and
within 35 mm of it across the face whose facing in the face is against its facing at rest.

    python3 lid_turn.py <the pair before: glb> <the build to read: glb> <faces json, as lid_ball.py takes> [face]

Printed for each eye: the count in each build, the triangles newly turned and no longer turned, and for each newly turned
one (40 at most) its middle from the ball's middle in mm, how far each of its three points stood off the ball at rest, how
far the build moved each along z against the pair in the face, its area and its facing at rest."""
import json, sys, os, numpy as np
sys.dont_write_bytecode = True; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import mouth_read as mr

before, new, faces_p = sys.argv[1:4]; face = sys.argv[4] if len(sys.argv) > 4 else "laugh"
faces = {k: v["shapes"] for k, v in json.load(open(faces_p)).items()}


def rd(glb):
    g = mr.load(glb); h = g["head"]; P = h["P"].astype(float); Tr = h["T"]; Q = mr.posed(g, faces[face])
    nrm = lambda X: np.cross(X[Tr[:, 1]] - X[Tr[:, 0]], X[Tr[:, 2]] - X[Tr[:, 0]])
    return g, P, Tr, Q, (nrm(P) * nrm(Q)).sum(1) < 0, nrm(P)


ga, Pa, Ta, Qa, oa, _ = rd(before); gb, Pb, Tb, Qb, ob, n0 = rd(new)
print("same net", bool(np.array_equal(Ta, Tb)), "| a rest point moved at most mm", round(float(np.abs(Pa - Pb).max() * 1e3), 3), "| face", face)
skin = (gb["head"]["part"][Tb] == 0).all(1)
for s, side in (("L", "left"), ("R", "right")):
    c = np.array(gb["eyeball_" + s]["node"]["translation"]); rad = np.linalg.norm(gb["eyeball_" + s]["P"], axis=1).max(); cen = Pb[Tb].mean(1)
    near = skin & (np.linalg.norm((cen - c)[:, :2], axis=1) < 0.035) & (cen[:, 2] > c[2]) & (np.linalg.norm(n0, axis=1) > 1e-12)
    nw = np.where(near & ob & ~oa)[0]; gone = np.where(near & oa & ~ob)[0]
    print(side, "| turned before", int((near & oa).sum()), "| in this build", int((near & ob).sum()), "| newly", len(nw), "| no longer", len(gone))
    for k in nw[:40]:
        tri = Tb[k]; nz = n0[k] / np.linalg.norm(n0[k])
        print("  middle", np.round((cen[k] - c) * 1e3, 1), "| off the ball at rest", np.round((np.linalg.norm(Pb[tri] - c, axis=1) - rad) * 1e3, 2), "| moved along z", np.round((Qb[tri, 2] - Qa[tri, 2]) * 1e3, 2),
              "| area mm2", round(float(np.linalg.norm(n0[k]) * 5e5), 3), "| facing at rest", np.round(nz, 2))
