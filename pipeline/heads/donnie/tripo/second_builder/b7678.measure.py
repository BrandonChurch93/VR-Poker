# B7678 4, 6: a reading of kept px; NO read of the copy (P3's numbers come from b7673_measure.reads.json). Pushed BEFORE it is run.
# FLOOR: px with any channel changed by more than 2 of 255 between R1 and R2 (kept; they differ on his head alone), outside his
# head's box (rows 385 to 683, cols 887 to 1105) and inside it: F1's floor (B7678 4: counted first).
# Per still given: F1 (that count against A, outside the box; and inside), levels, H, clipped (cheek, patch, all skin) by b7610's
# model (lines 14 to 41), and the three-channel table of b7673.measure.py (red over green, blue over green, Lab, chroma, hue, step).
# usage: python3 b7678.measure.py <fit.npz> <out.json> A=<still> FLOOR=<R1>,<R2> READS=<b7673_measure.reads.json> [S=name:path,...]
import os, sys, json
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "b7610.driver.py")).read().split("\n")
exec("\n".join(src[13:41]))
R = json.load(open(arg["READS"])); p3 = R["P3's own"]
M = np.array([[0.4124564, 0.3575761, 0.1804375], [0.2126729, 0.7151522, 0.0721750], [0.0193339, 0.1191920, 0.9503041]]); WP = np.array([0.95047, 1.0, 1.08883])
def lab(l):
    t = (M @ l) / WP; f = np.where(t > 216 / 24389, np.cbrt(t), (24389 / 27 * t + 16) / 116); return np.array([116 * f[1] - 16, 500 * (f[0] - f[1]), 200 * (f[1] - f[2])])
box = np.zeros(A.shape[:2], bool); box[385:684, 887:1106] = True
def moved(X, Y):
    d = (np.abs(X - Y) > 2).any(2); return {"outside his head's box": int((d & ~box).sum()), "inside it": int((d & box).sum()), "inside it, not his skin set": int((d & box & ~skin).sum())}
out = {"what": "B7678 4, 6: X1, X2 read from kept px beside P3's own numbers; the copy not opened"}
f1, f2 = arg["FLOOR"].split(","); out["F1's floor: R1 against R2"] = moved(rd(f1), rd(f2)); print("FLOOR", json.dumps(out["F1's floor: R1 against R2"]))
out["stills"] = {}
for name, path in [tuple(s.split(":", 1)) for s in arg.get("S", "").split(",") if s]:
    S = rd(path); o = {"F1: against A": moved(S, A), "skin clipped": int(((S >= 254).any(2) & skin).sum())}
    for k, m in sets.items():
        a = S[m]; l = lin(a); mm = l.mean(0); Lb = lab(mm); pre = backl(l).mean(0); dd = Lb - np.array(p3[k]["Lab"])
        o[k] = {"px": int(len(a)), "clipped": int((a >= 254).any(1).sum()), "level": round(float(pre @ W), 4), "level over P3's": round(float(pre @ W) / p3[k]["level"], 3),
                "red over green, over P3's": round(float(mm[0] / mm[1]) / p3[k]["red over green"], 3), "blue over green, over P3's": round(float(mm[2] / mm[1]) / p3[k]["blue over green"], 3),
                "Lab": [round(float(v), 2) for v in Lb], "chroma": round(float(np.hypot(Lb[1], Lb[2])), 1), "hue deg": round(float(np.degrees(np.arctan2(Lb[2], Lb[1]))), 1),
                "step to P3's: whole, lightness, colour alone": [round(float(np.linalg.norm(dd)), 1), round(float(dd[0]), 1), round(float(np.hypot(dd[1], dd[2])), 1)]}
    o["patch over cheek"] = round(o["PATCH"]["level"] / o["CHEEK"]["level"], 3)
    d = np.array(o["PATCH"]["Lab"]) - np.array(o["CHEEK"]["Lab"]); o["patch to cheek: whole, lightness"] = [round(float(np.linalg.norm(d)), 1), round(float(d[0]), 1)]
    out["stills"][name] = o; print(name, json.dumps(o))
json.dump(out, open(fout, "w"), indent=1)
