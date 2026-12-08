#!/usr/bin/env python3
"""pick_form.py <folder with the pair> <folder to write> <out json> [<json of the form's numbers>]

A trial on a pair that is already built (lead's B3757 (3)(b), B3779 (4)): the toothpick's form alone, on the same 60
points and the same triangles (five rings of twelve; the two end fans). The stick keeps its inner end's place, its
middle line and its thickest width; the rings are set anew along that line:
  ring 0 and ring 1 (the inner end and its chamfer) as they stand;
  ring 2 at evenTo of the length, at the full width: the stick is even from the chamfer to there;
  ring 3 at shoulderAt of the length, at shoulderShare of the full radius;
  ring 4 at the outer end, at tipShare of the full radius: a blunt point, closed by its fan as before.
lengthMm, where it is a number, is the stick's new length from the inner end's ring to the outer end's ring; the outer
end goes out along the middle line and the inner end stays. Not given: the length stays. innerOnMm (lead's B3803 (3)),
where it is over 0: ring 0 and ring 1 are carried on inward along the same middle line by that many mm, each at its own
width, so the even part runs on under the upper teeth; lengthMm and the three rings of the outer part are still counted
from where the inner end's ring stood, so the outer part and the thickness stand as without it. The normals are set anew
from the form (square to the middle line, leaning by the slope of the ring's own side; the two end rings as they
leaned). The node's rest place and extras.rideM are not touched: where the stick rides and how it is posed is the faces'
owner's. Nothing else of the file is written: no point, shape, colour, triangle or picture of the head, no other node.
The file's JSON is written as it was (compact); POSITION's min and max change, so its length may change by their
digits: where it comes out shorter it is filled with spaces to the old length (the bytes stay), where longer the
record says by how many bytes."""
import json, os, struct, subprocess, sys
import numpy as np
src, dst, outp = sys.argv[1:4]
C = {"lengthMm": None, "evenTo": 0.8, "shoulderAt": 0.94, "shoulderShare": 0.667, "tipShare": 0.25, "innerOnMm": 0}
if len(sys.argv) > 4: C = {**C, **json.loads(sys.argv[4])}
here = os.path.dirname(os.path.abspath(__file__)); git = lambda *a: subprocess.run(["git", "-C", os.environ.get("PICK_FORM_REPO", here), *a], capture_output=True, text=True).stdout.strip()
os.makedirs(dst, exist_ok=True); blob = lambda p: subprocess.check_output(["git", "hash-object", p], text=True).strip()
rec = {"what": __doc__.split("\n", 2)[2].strip().replace("\n", " "), "commit": git("rev-parse", "HEAD"), "changes": "zero +changes" if not git("status", "--porcelain") else "+changes", "headMirrored": False, "form": dict(C), "tiers": {}}
for t in ("film", "rough"):
    p = os.path.join(src, "vince-head.%s.glb" % t); raw = open(p, "rb").read(); jl = struct.unpack("<I", raw[12:16])[0]; txt = raw[20:20 + jl]; j = json.loads(txt); bin_ = bytearray(raw[20 + jl + 8:])
    assert json.dumps(j, separators=(",", ":")).encode() == txt.rstrip(b" "), "the file's JSON is not written compact: not this tool's to write back"
    n = [x for x in j["nodes"] if x.get("name") == "toothpick"][0]; pr = j["meshes"][n["mesh"]]["primitives"][0]; aP = j["accessors"][pr["attributes"]["POSITION"]]; aN = j["accessors"][pr["attributes"]["NORMAL"]]
    off = lambda a: j["bufferViews"][a["bufferView"]].get("byteOffset", 0) + a.get("byteOffset", 0)
    P = np.frombuffer(bytes(bin_), "<f4", aP["count"] * 3, off(aP)).reshape(-1, 3).astype(float); N = np.frombuffer(bytes(bin_), "<f4", aN["count"] * 3, off(aN)).reshape(-1, 3).astype(float)
    assert len(P) == 60, "the stick is not 60 points"
    c = P - P.mean(0); ax = np.linalg.svd(c, full_matrices=False)[2][0]; s = c @ ax; r = np.linalg.norm(c - np.outer(s, ax), axis=1)
    if r[s < 0].mean() < r[s > 0].mean(): s = -s                                    # s runs from the blunt inner end to the point
    key = np.round(s, 5); rings = [np.where(key == k)[0] for k in np.unique(key)]; assert len(rings) == 5 and all(len(q) == 12 for q in rings), "the stick is not five rings of twelve"
    cen = np.array([P[q].mean(0) for q in rings]); o = cen[0]; ax = cen[-1] - cen[0]; L0 = float(np.linalg.norm(ax)); ax /= L0
    s = (P - o) @ ax; rad = (P - o) - np.outer(s, ax); rl = np.linalg.norm(rad, axis=1); xs0 = np.array([s[q].mean() for q in rings]); rs0 = np.array([rl[q].mean() for q in rings]); full = float(rs0.max())
    L = L0 if C["lengthMm"] is None else C["lengthMm"] * 1e-3
    on = C["innerOnMm"] * 1e-3; xs = np.array([xs0[0] - on, xs0[1] - on, C["evenTo"] * L, C["shoulderAt"] * L, L]); rs = np.array([rs0[0], rs0[1], full, C["shoulderShare"] * full, C["tipShare"] * full])
    assert (np.diff(xs) > 0).all(), "the rings do not stand in their order along the stick"
    Q = P.copy(); M = N.copy()
    for k, q in enumerate(rings):
        u = rad[q] / rl[q][:, None]; Q[q] = o + xs[k] * ax + u * rs[k]
        if 0 < k < 4:                                                               # a side ring's normal: square to the line, leaning by the mean slope of the two sides it stands between
            sl = 0.5 * ((rs[k] - rs[k - 1]) / (xs[k] - xs[k - 1]) + (rs[k + 1] - rs[k]) / (xs[k + 1] - xs[k])); m = u - sl * ax; M[q] = m / np.linalg.norm(m, axis=1)[:, None]
    q32 = Q.astype("<f4"); bin_[off(aP):off(aP) + q32.nbytes] = q32.tobytes(); m32 = M.astype("<f4"); bin_[off(aN):off(aN) + m32.nbytes] = m32.tobytes()
    aP["min"] = [float(x) for x in q32.min(0)]; aP["max"] = [float(x) for x in q32.max(0)]
    new = json.dumps(j, separators=(",", ":")).encode(); bare = len(new); new += b" " * max(jl - len(new), -len(new) % 4)
    outb = raw[:8] + struct.pack("<I", 12 + 8 + len(new) + 8 + len(bin_)) + struct.pack("<I", len(new)) + b"JSON" + new + struct.pack("<I", len(bin_)) + b"BIN\x00" + bytes(bin_); f = os.path.join(dst, "vince-head.%s.glb" % t); open(f, "wb").write(outb)
    fine = np.linspace(xs[0], L, 2001); wf = 2 * np.interp(fine, xs, rs); w0 = 2 * np.interp(np.linspace(0, L0, 2001), xs0, rs0)
    rec["tiers"][t] = {"gitBlobBeforeAndAfter": [blob(p), blob(f)], "bytesBeforeAndAfter": [len(raw), len(outb)], "jsonBytesBeforeAndAfter": [jl, len(new)], "jsonBytesWithoutTheSpacesAtItsEnd": [len(txt.rstrip(b" ")), bare], "theSticksPoints": int(len(P)),
                       "ringsBefore": [{"alongMm": round(a * 1e3, 2), "widthMm": round(2 * b * 1e3, 2)} for a, b in zip(xs0, rs0)], "ringsAfter": [{"alongMm": round(a * 1e3, 2), "widthMm": round(2 * b * 1e3, 2)} for a, b in zip(xs, rs)],
                       "lengthBeforeAndAfterMm": [round(L0 * 1e3, 2), round(L * 1e3, 2)], "theInnerEndCarriedOnMm": round(on * 1e3, 2), "fromEndToEndAfterMm": round((L + on) * 1e3, 2), "greatestWidthBeforeAndAfterMm": [round(2 * full * 1e3, 2), round(float(wf.max()) * 1e3, 2)],
                       "shareOfTheLengthAtTheFullWidthBeforeAndAfter": [round(float((w0 >= 0.98 * w0.max()).mean()), 3), round(float((wf >= 0.98 * wf.max()).mean()), 3)],
                       "widthAtQuarterHalfThreeQuartersNineTenthsOfTheLengthMm": {"before": [round(float(np.interp(x * L0, xs0, rs0)) * 2e3, 2) for x in (0.25, 0.5, 0.75, 0.9)], "after": [round(float(np.interp(xs[0] + x * (L - xs[0]), xs, rs)) * 2e3, 2) for x in (0.25, 0.5, 0.75, 0.9)]},
                       "theInnerEndsRingMovedMm": round(float(np.linalg.norm(Q[rings[0]] - P[rings[0]], axis=1).max()) * 1e3, 4), "theOuterEndMovedOutMm": round((L - L0) * 1e3, 2), "restPlaceAndRides": "as they were (not written)",
                       "bytesOfTheBinaryPartThatDiffer": int(sum(x != y for x, y in zip(raw[20 + jl + 8:], bytes(bin_)))), "bytesOfTheBinaryPartThatHoldTheSticksPointsAndNormals": int(q32.nbytes + m32.nbytes)}
    print(t, json.dumps(rec["tiers"][t]))
json.dump(rec, open(outp, "w"), indent=1)
