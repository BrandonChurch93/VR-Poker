# B7664 5: a quick reckoning before the start (starts no page; kept scratch stills only; no copy of P3 read).
import os, sys, json
here = "/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo/second_builder"
sys.argv = ["x", "/dev/shm/s1/b7328/fit.npz", "/dev/shm/s1/b7664/quick.json", "A=/dev/shm/s1/b7308/rest.A.film.night.later.s3.t190.png"]
src = open(os.path.join(here, "b7610.driver.py")).read().split("\n"); exec("\n".join(src[13:41]))
P = "/dev/shm/s1/"
st = {"F0": P + "b7638/F0.F0.film.night.later.s3.t190.png", "F10": P + "b7638/F10.F10.film.night.later.s3.t190.png", "T5": P + "b7649/T5.T5.film.night.later.s3.t190.png",
      "Q1": P + "b7659/Q1.Q1.film.night.later.s3.t190.png", "T": P + "b7355/rest.T.film.night.later.s3.t190.png", "W": P + "b7591/rest.W.film.night.later.s3.t190.png", "L20": P + "b7610/L20.L20.film.night.later.s3.t190.png"}
img = {k: rd(v) for k, v in st.items()}; img["A"] = A
pre = {k: {n: backl(lin(v[m])) for n, m in sets.items()} for k, v in img.items()}
clipc = lambda p: int((np.round(np.where(fwd(p) <= 0.0031308, fwd(p) * 12.92, 1.055 * fwd(p) ** (1 / 2.4) - 0.055) * 255) >= 254).any(1).sum())
out = {}
for n in sets:
    o = {k: round(float(pre[k][n].mean(0) @ W), 4) for k in pre}
    f = (pre["F10"][n] - pre["F0"][n]) / 1.4; fa = (pre["A"][n] - pre["F0"][n]) / 0.14
    cl = (img["F10"][sets[n]] >= 254).any(1); f[cl] = np.maximum(f[cl], fa[cl])
    o["felt per unit strength, level"] = round(float(f.mean(0) @ W), 4); o["felt's linear means per unit"] = [round(float(v), 4) for v in f.mean(0)]
    top05 = 2 * (pre["T5"][n] - pre["T"][n]); gain = 2 * (pre["Q1"][n] - pre["T5"][n])
    o["top full at 0.05, level"] = round(float(top05.mean(0) @ W), 4); o["reach's gain 0.05 to 0.5, top full, level"] = round(float(gain.mean(0) @ W), 4)
    o["checks: clipped reckoned A, F10, T5, Q1"] = [clipc(pre[k][n]) for k in ("A", "F10", "T5", "Q1")]
    # the strength alone on Q1's state, felt taken as at the shipped state times k (k: the shadow gate's change, 0.6, 0.8, 1.0)
    for base in ("Q1", "T5"):
        for k in (0.6, 0.8, 1.0):
            o["%s + felt x%.1f: level; clipped at s 0.5, 0.7, 1.0, 1.4, 2.0" % (base, k)] = [[round(float((pre[base][n] + (s - 0.14) * k * f).mean(0) @ W), 4), clipc(pre[base][n] + (s - 0.14) * k * f)] for s in (0.5, 0.7, 1.0, 1.4, 2.0)]
    out[n] = o; print(n, json.dumps(o, indent=0).replace("\n", " "))
json.dump(out, open(fout, "w"), indent=1)
