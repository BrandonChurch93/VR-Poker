#!/usr/bin/env python3
"""face104.py (b5820/WORDS_face.md): which way the six lining triangles that hold row 24253 face each of the twelve eyes at the laugh's peak, on the
carried VT102f 20dd89b6 and on the closed scratch trial VT104f aa6c8e56. The lay's own rule (bar4s.py's draw: `back = den >= 0`; a triangle that
is not skin is skipped when back) is computed from each eye by bar4s.py's own projection; and the angle at the triangle's middle between the
drawn face's upright and the line to the eye. No lay, no build, no draw, no file changed; ONE run."""
import sys, math, hashlib, numpy as np
VH = "/dev/shm/mi/vh2"; LIT = "/dev/shm/mi/lit"; ROW = 24253
FILES = (("VT102f", "/dev/shm/mi/vt102/VT102f/vince-head.film.glb", "20dd89b6b85da7e3"), ("VT104f", "/dev/shm/mi/vt104/VT104f/vince-head.film.glb", "aa6c8e56cda7f954"))
E0 = np.array([0, 1.25, 0.898]); C = np.array([0, 1.20, 0.90]); AIM = np.array([-0.859, 1.23, 0.0]); UP = np.array([0, 1.0, 0]); EYES = []
for tag, e in (("E0", E0), ("C", C)):
    f = AIM - e; f /= np.linalg.norm(f); r = np.cross(f, UP); r /= np.linalg.norm(r); EYES += [(tag, e), (tag + "+R20", e + 0.20 * r), (tag + "+L20", e - 0.20 * r), (tag + "+U15", e + 0.15 * UP), (tag + "+D15", e - 0.15 * UP), (tag + "+IN30", e + 0.30 * f)]
src = open("/dev/shm/mi/bar4/bar4s.py").read(); HEAD = src[:src.index('print(f"==== {label}')]
def den_of(Pw, T, eye):
    f = AIM - eye; f /= np.linalg.norm(f); r = np.cross(f, UP); r /= np.linalg.norm(r); u = np.cross(r, f); v = Pw - eye; Z = v @ f; t = math.tan(math.radians(13.3) / 2)
    X = (v @ r / Z / (t * 1280 / 720) + 1) / 2 * 1280; Y = (1 - v @ u / Z / t) / 2 * 720; a, b, c = T[:, 0], T[:, 1], T[:, 2]; return (Y[b] - Y[c]) * (X[a] - X[c]) + (X[c] - X[b]) * (Y[a] - Y[c]), (Z[T] > 0).all(1)
for nm, glb, sh8 in FILES:
    sha = hashlib.sha256(open(glb, "rb").read()).hexdigest(); assert sha.startswith(sh8), f"{nm} reads {sha[:8]}"
    n = {}; sys.argv = ["bar4s.py", "x", glb, f"{VH}/page_weights.laugh.film.placed.json", f"{LIT}/shares_cull/laugh.film.fitted.npz", "asthestill"]; exec(HEAD, n); Pw, T, kind = n["Pw"], n["T"], n["kind"]
    a, b, c = Pw[T[:, 0]], Pw[T[:, 1]], Pw[T[:, 2]]; nrm = np.cross(b - a, c - a); ctr = (a + b + c) / 3; d0, ok0 = den_of(Pw, T, E0); use = ok0 & (np.abs(d0) >= 1e-12)
    agree = float((((nrm * (E0 - a)).sum(1) > 0)[use] == (d0 < 0)[use]).mean()); sgn = 1.0
    if agree < 0.5: sgn = -1.0; agree = 1 - agree
    print(f"face104.py: {nm} {sha[:16]}, the laugh's peak: 'the upright looks to the eye' agrees with the lay's 'not back' on {agree * 100:.3f} in 100 of {int(use.sum())} triangles before E0 (99.9 or more): {'MET' if agree >= 0.999 else 'NOT MET: nothing below is claimed'}")
    if agree < 0.999: continue
    fan = np.where((T == ROW).any(1))[0]; up = sgn * nrm / np.linalg.norm(nrm, axis=1)[:, None]
    for t in fan:
        rows = [int(q) for q in T[t]]; sides = [np.linalg.norm(Pw[rows[i]] - Pw[rows[(i + 1) % 3]]) * 1000 for i in range(3)]; out = []
        for e, eye in EYES:
            d, _ = den_of(Pw, T[t:t + 1], eye); to = eye - ctr[t]; ang = math.degrees(math.acos(float(np.clip(up[t] @ to / np.linalg.norm(to), -1, 1)))); out.append(f"{e} {ang:.1f} {'drawn' if d[0] < 0 else 'NOT drawn'}")
        nd = sum(1 for o in out if o.endswith(" drawn")); print(f"   triangle {int(t)} ({n['KN'][kind[t]]}), rows {rows}, sides {sides[0]:.1f}, {sides[1]:.1f}, {sides[2]:.1f} mm: drawn from {nd} of 12 eyes: " + "; ".join(out))
print("face104.py: angles in degrees between the drawn face's upright and the line to the eye; under 90 is turned to the eye; no lay made, nothing built")
