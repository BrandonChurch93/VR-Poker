# line_points.py: a read, no build. The lips' line at rest in the placed head's own points: its two ends and its middle, straight on and as a camera
# at 0.44 m from the point between the eyes (1 cm under it, along the head's forward axis; the faces' owner's close camera of sheet m482) draws them.
# The line's own points are those of extras.skinBehindTheLips, part 0, that share a triangle with skin (part 0) not behind the lips (corner_line.py's rule).
# Usage: python3 -B line_points.py <folder with vince-head.{film,rough}.glb>
import sys, json, struct, numpy as np
DT = {5126: "<f4", 5121: "u1", 5123: "<u2", 5125: "<u4"}; W = {"SCALAR": 1, "VEC3": 3, "VEC4": 4, "VEC2": 2}
for tier in ['film', 'rough']:
    raw = open(f'{sys.argv[1]}/vince-head.{tier}.glb', 'rb').read(); jl = struct.unpack_from("<I", raw, 12)[0]; g = json.loads(raw[20:20 + jl]); b0 = 20 + jl + 8
    head = [n for n in g["nodes"] if n.get("name") == "head"][0]; mesh = g["meshes"][head["mesh"]]; pr = mesh["primitives"][0]; ex = {**head.get("extras", {}), **mesh.get("extras", {})}
    def dense(i):
        ac = g["accessors"][i]; bv = g["bufferViews"][ac["bufferView"]]
        return np.frombuffer(raw, DT[ac["componentType"]], ac["count"] * W[ac["type"]], b0 + bv.get("byteOffset", 0) + ac.get("byteOffset", 0)).reshape(-1, W[ac["type"]])
    P = dense(pr["attributes"]["POSITION"]).astype(float); part = dense(pr["attributes"]["_PART"]).ravel().round().astype(int); tris = dense(pr["indices"]).reshape(-1, 3).astype(int)
    S = np.zeros(len(P), bool); S[ex['skinBehindTheLips']] = True
    line = np.zeros(len(P), bool)
    for t in tris:
        if (part[t] == 0).all() and S[t].any() and (~S[t]).any(): line[t[S[t]]] = True
    L = P[line]; eb = {n['name']: np.array(n['translation']) for n in g['nodes'] if n.get('name', '').startswith('eyeball_')}
    E = (eb['eyeball_L'] + eb['eyeball_R']) / 2; T = E + np.array([0, -0.01, 0]); C = T + np.array([0, 0, 0.44])
    xl, xr = L[:, 0].min(), L[:, 0].max(); xm = (xl + xr) / 2; wd = xr - xl
    def at(x0, r=0.004):
        s = L[np.abs(L[:, 0] - x0) <= r]; return s.mean(0), len(s)
    a, na = at(xl); b, nb = at(xr); m, nm = at(xm)
    print(f'{tier}: the line\'s own points {line.sum()}; x {xl * 1000:.1f} to {xr * 1000:.1f} mm, width {wd * 1000:.1f} mm; the point between the eyes ({E[0] * 1000:.1f}, {E[1] * 1000:.1f}, {E[2] * 1000:.1f}) mm; eyeballs {np.linalg.norm(eb["eyeball_L"] - eb["eyeball_R"]) * 1000:.1f} mm apart')
    print(f'  end at -x: mean of {na} points within 4 mm: y {a[1] * 1000:.1f}, z {a[2] * 1000:.1f} mm; middle: {nm} points: y {m[1] * 1000:.1f}, z {m[2] * 1000:.1f}; end at +x: {nb} points: y {b[1] * 1000:.1f}, z {b[2] * 1000:.1f}')
    print(f'  the line lies {(E[1] - 0.01 - m[1]) * 1000:.1f} mm under the camera\'s aim at its middle; its ends lie {(m[2] - a[2]) * 1000:.1f} and {(m[2] - b[2]) * 1000:.1f} mm behind its middle')
    print(f'  STRAIGHT ON (no perspective, along the head\'s forward axis): ends above the middle by {(a[1] - m[1]) / wd:+.4f} (-x) and {(b[1] - m[1]) / wd:+.4f} (+x) of the width')
    for D in (0.44, 1.0, 2.0, 4.0):
        Cc = T + np.array([0, 0, D]); pj = lambda p: np.array([(p[0] - Cc[0]) / (Cc[2] - p[2]), (p[1] - Cc[1]) / (Cc[2] - p[2])])
        pa, pb, pm = pj(a), pj(b), pj(m); w = pb[0] - pa[0]
        print(f'  CAMERA at {D:.2f} m on that axis, aimed 1 cm under the point between the eyes: ends above the middle by {(pa[1] - pm[1]) / w:+.4f} (-x) and {(pb[1] - pm[1]) / w:+.4f} (+x) of the drawn width')
