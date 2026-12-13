#!/usr/bin/env python3
# B7669 6, 7: a reckoning before the start. Starts NO page; reads kept scratch stills only; NO copy of P3 is read.
# (ii) what his top at half does outside the two boxes: A against T5 over all his skin, his skin outside both boxes,
#      and the px outside his skin that change by more than 2 of 255 (how many, where, by bands of 100 rows).
# (iii) the patch from the seat at drawn size: px, its box, and how far its mean colour stands from the cheek's (CIE76
#      on the mean drawn colours; about 2.3 is a just-seen step) in A, T5, Q1, V1, V2.
# (iv) the red eased in the head's colour, RECKONED on V1: every px of his skin before tone (my tone model) times a
#      factor a channel, then the tone again: PATCH and CHEEK level, H, clipped, patch over cheek. It takes the grade's
#      mask as 1 on all his skin (it is 0.94 on PATCH, 0.99 on CHEEK) and the shine as none: so these are forecasts.
import os, sys, json
here = os.path.dirname(os.path.abspath(__file__))
sys.argv = ["x", "/dev/shm/s1/b7328/fit.npz", os.path.join(here, "b7669_quick.reckon.json"), "A=/dev/shm/s1/b7308/rest.A.film.night.later.s3.t190.png"]
src = open(os.path.join(here, "b7610.driver.py")).read().split("\n"); exec("\n".join(src[13:41]))
P = "/dev/shm/s1/"; P3v = {"PATCH": (0.3539, 1.7922), "CHEEK": (0.3963, 1.8205)}
st = {"T5": P + "b7649/T5.T5.film.night.later.s3.t190.png", "Q1": P + "b7659/Q1.Q1.film.night.later.s3.t190.png", "V1": P + "b7664/V1.V1.film.night.later.s3.t190.png", "V2": P + "b7664/V2.V2.film.night.later.s3.t190.png"}
img = {"A": A}; img.update({k: rd(v) for k, v in st.items()})
def lab(rgb):
    l = lin(np.asarray(rgb, float)); x, y, z = l @ np.array([[0.4124, 0.3576, 0.1805], [0.2126, 0.7152, 0.0722], [0.0193, 0.1192, 0.9505]]).T / np.array([0.95047, 1.0, 1.08883])
    f = lambda t: t ** (1 / 3) if t > 0.008856 else 7.787 * t + 16 / 116
    return np.array([116 * f(y) - 16, 500 * (f(x) - f(y)), 200 * (f(y) - f(z))])
tosr = lambda p: np.round(np.where(p <= 0.0031308, p * 12.92, 1.055 * np.clip(p, 0, 1) ** (1 / 2.4) - 0.055) * 255)
out = {}
# (ii)
other = skin & ~PATCH & ~CHEEK; d = np.abs(img["A"] - img["T5"]).max(2); ch = (d > 2) & ~skin; rows, cols = np.nonzero(ch)
lv = lambda S, m: round(float(backl(lin(S[m])).mean(0) @ W), 4)
out["ii"] = {"all his skin px": int(skin.sum()), "level A, T5": [lv(img["A"], skin), lv(img["T5"], skin)], "clipped A, T5": [int(((img["A"] >= 254).any(2) & skin).sum()), int(((img["T5"] >= 254).any(2) & skin).sum())],
             "skin outside both boxes: px; level A, T5": [int(other.sum()), lv(img["A"], other), lv(img["T5"], other)],
             "skin's box rows, cols": [int(np.nonzero(skin)[0].min()), int(np.nonzero(skin)[0].max()), int(np.nonzero(skin)[1].min()), int(np.nonzero(skin)[1].max())],
             "px outside his skin that change by more than 2": int(ch.sum()), "their box rows, cols": [int(rows.min()), int(rows.max()), int(cols.min()), int(cols.max())] if len(rows) else None,
             "by bands of 100 rows from 0": [int(ch[r:r + 100].sum()) for r in range(0, 1080, 100)], "their mean drawn change, A less T5": [round(float(v), 2) for v in (img["A"][ch] - img["T5"][ch]).mean(0)] if len(rows) else None,
             "level of those px A, T5": [lv(img["A"], ch), lv(img["T5"], ch)] if len(rows) else None}
print("ii", json.dumps(out["ii"]))
# (iii)
pr, pc = np.nonzero(PATCH); out["iii"] = {"PATCH px": int(PATCH.sum()), "its box rows, cols": [int(pr.min()), int(pr.max()), int(pc.min()), int(pc.max())], "share of the frame": round(float(PATCH.sum()) / (A.shape[0] * A.shape[1]), 5), "stills": {}}
for k, S in img.items():
    a, b = S[PATCH].mean(0), S[CHEEK].mean(0); la, lb = lab(a), lab(b)
    out["iii"]["stills"][k] = {"PATCH mean drawn": [round(float(v), 1) for v in a], "CHEEK mean drawn": [round(float(v), 1) for v in b], "step between them, CIE76": round(float(np.linalg.norm(la - lb)), 1), "in lightness": round(float(la[0] - lb[0]), 1), "in colour alone": round(float(np.linalg.norm(la[1:] - lb[1:])), 1)}
    print("iii", k, json.dumps(out["iii"]["stills"][k]))
print("iii", json.dumps({k: v for k, v in out["iii"].items() if k != "stills"}))
# (iv)
pre = backl(lin(img["V1"])); out["iv"] = {}
for f in [(1, 1, 1), (0.9, 1, 1), (0.8, 1, 1), (0.75, 1, 1), (0.7, 1, 1), (0.9, 1.08, 1.08), (0.85, 1.12, 1.12), (0.8, 1.15, 1.15), (0.8, 1.2, 1.2), (0.75, 1.2, 1.2), (0.75, 1.25, 1.25), (0.7, 1.25, 1.25), (1, 1.3, 1.3), (1, 1.4, 1.4)]:
    S = img["V1"].copy(); S[skin] = tosr(fwd(pre[skin] * np.array(f))); o = {}
    for n, m in sets.items():
        l = lin(S[m]); o[n] = [round(float(backl(l).mean(0) @ W) / P3v[n][0], 3), round(Hl(l) / P3v[n][1], 3), int((S[m] >= 254).any(1).sum())]
    o["P/C"] = round(o["PATCH"][0] * P3v["PATCH"][0] / (o["CHEEK"][0] * P3v["CHEEK"][0]), 3); o["skin clipped"] = int(((S >= 254).any(2) & skin).sum())
    out["iv"]["%.2f, %.2f, %.2f" % f] = o; print("iv", f, json.dumps(o))
json.dump(out, open(fout, "w"), indent=1)
