#!/usr/bin/env python3
"""dotlog.py <pose.json> x,y [x,y ...]: a trial of ONE cause for the single-sample dots. MEASURED beside it (rg on the shader text the page compiled,
<out>/plain/rough.program*.frag.glsl): the game's programs write the depth themselves, gl_FragDepth = log2(vFragDepth) * logDepthBufFC * 0.5, from a
varying that is not marked centroid. A drawer with samples then gives every covered sample of a px ONE depth, the triangle's plane read at the px's
middle, also where the middle lies outside the triangle. This tool computes that: for each named px and each of the four sample places (STATED as the
usual ones of a 4-sample drawer), the front triangles of the head's draw that cover the sample, each with its true depth at the sample and its plane's
depth at the px's middle (what the program writes); it prints the first by the true depth and the first by the written depth. Judges nothing."""
import sys, json, base64, numpy as np
J = json.load(open(sys.argv[1])); eye, aim, fov, W, H = np.array(J['eye'], float), np.array(J['aim'], float), J['fov'], J['W'], J['H']
f = aim - eye; f /= np.linalg.norm(f); r = np.cross(f, [0, 1, 0]); r /= np.linalg.norm(r); u = np.cross(r, f); t = np.tan(np.radians(fov) / 2)
def proj(P): d = P - eye; z = d @ f; return np.stack([W / 2 + (d @ r) / z / t * (H / 2), H / 2 - (d @ u) / z / t * (H / 2)], 1), z
dec = lambda b, ty: np.frombuffer(base64.b64decode(b), ty)
head = next(m for m in J['pose'] if m['part'])
Pw = dec(head['world'], np.float32).reshape(-1, 3).astype(float); I = dec(head['index'], np.uint32).reshape(-1, 3).astype(int); part = dec(head['part'], np.float32).round().astype(int)
I = I[(I[:, 0] != I[:, 1]) & (I[:, 1] != I[:, 2]) & (I[:, 0] != I[:, 2])]
q, z = proj(Pw); a, b, c = q[I[:, 0]], q[I[:, 1]], q[I[:, 2]]; area2 = (b[:, 0] - a[:, 0]) * (c[:, 1] - a[:, 1]) - (b[:, 1] - a[:, 1]) * (c[:, 0] - a[:, 0])
skin = (part[I] == 0).all(1); near = skin & (np.abs(a - np.array([640, 400])).max(1) < 60); sign = 1 if (area2[near] > 0).sum() > (area2[near] < 0).sum() else -1; front = area2 * sign > 0
ok = front & (np.abs(area2) > 1e-12); T = np.nonzero(ok)[0]; A, B, C = a[T], b[T], c[T]; d = area2[T]; zA, zB, zC = z[I[T, 0]], z[I[T, 1]], z[I[T, 2]]
def bary(px, py):
    w0 = ((B[:, 0] - px) * (C[:, 1] - py) - (B[:, 1] - py) * (C[:, 0] - px)) / d; w1 = ((C[:, 0] - px) * (A[:, 1] - py) - (C[:, 1] - py) * (A[:, 0] - px)) / d; return w0, w1, 1 - w0 - w1
tot = {"px": 0, "samples": 0, "pieceFirstByWritten": 0, "pieceFirstByTrue": 0}
import os
G = int(os.environ.get("GRID", "0"))
if G:
    # GRID=n: the same at n x n places of each px instead of the four STATED ones: at how many places the piece is first by each depth, and which triangles.
    for k in sys.argv[2:]:
        x, y = [int(v) for v in k.split(',')]; m0, m1, m2 = bary(x + .5, y + .5); inv_m = m0 / zA + m1 / zB + m2 / zC; nt = nw = 0; tri = {}
        for gy in range(G):
            for gx in range(G):
                w0, w1, w2 = bary(x + (gx + .5) / G, y + (gy + .5) / G); cov = np.nonzero((w0 >= 0) & (w1 >= 0) & (w2 >= 0))[0]
                if not len(cov): continue
                true = 1 / (w0[cov] / zA[cov] + w1[cov] / zB[cov] + w2[cov] / zC[cov]); wr = np.where(inv_m[cov] > 0, 1 / np.where(inv_m[cov] > 0, inv_m[cov], 1), np.inf)
                it, iw = int(np.argmin(true)), int(np.argmin(wr)); tt, tw = int(T[cov[it]]), int(T[cov[iw]])
                nt += bool((part[I[tt]] > 0).any())
                if (part[I[tw]] > 0).any():
                    nw += 1; e = tri.setdefault(tw, [0, 0.0, part[I[tw]].tolist()]); e[0] += 1; e[1] = max(e[1], 1000 * (true[iw] - true[it]))
        print(f"px {x},{y}: of {G * G} places the piece is first at {nt} by the true depth and at {nw} by the written depth; by the written depth: " + ("; ".join(f"triangle {t_} parts {e[2]} at {e[0]} places, truly up to {e[1]:.1f} mm behind the first" for t_, e in sorted(tri.items())) or "none"))
    sys.exit(0)
for k in sys.argv[2:]:
    x, y = [int(v) for v in k.split(',')]; tot["px"] += 1; m0, m1, m2 = bary(x + .5, y + .5); inv_m = m0 / zA + m1 / zB + m2 / zC; line = []
    for nm, ox, oy in (("s1", .375, .125), ("s2", .875, .375), ("s3", .125, .625), ("s4", .625, .875)):
        w0, w1, w2 = bary(x + ox, y + oy); cov = np.nonzero((w0 >= 0) & (w1 >= 0) & (w2 >= 0))[0]; tot["samples"] += 1
        if not len(cov): line.append(f"{nm}: nothing of the head"); continue
        true = 1 / (w0[cov] / zA[cov] + w1[cov] / zB[cov] + w2[cov] / zC[cov]); wr = np.where(inv_m[cov] > 0, 1 / np.where(inv_m[cov] > 0, inv_m[cov], 1), np.inf)
        it, iw = int(np.argmin(true)), int(np.argmin(wr)); tt, tw = int(T[cov[it]]), int(T[cov[iw]]); pt, pw_ = bool((part[I[tt]] > 0).any()), bool((part[I[tw]] > 0).any())
        tot["pieceFirstByTrue"] += pt; tot["pieceFirstByWritten"] += pw_
        s = f"{nm}: first by the true depth triangle {tt} ({'piece, parts ' + str(part[I[tt]].tolist()) if pt else 'skin'}); first by the written depth triangle {tw} ({'piece, parts ' + str(part[I[tw]].tolist()) if pw_ else 'skin'})"
        if tw != tt:
            inside = bool(m0[cov[iw]] >= 0 and m1[cov[iw]] >= 0 and m2[cov[iw]] >= 0)
            s += f": its true depth at the sample {1000 * (true[iw] - true[it]):.2f} mm behind the first, its plane at the px's middle {1000 * (true[it] - wr[iw]):.2f} mm before it; the middle lies {'inside' if inside else 'outside'} that triangle; its points {I[tw].tolist()}"
        line.append(s)
    print(f"px {x},{y}:"); [print("   " + s) for s in line]
print(tot)
