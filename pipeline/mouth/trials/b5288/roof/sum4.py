#!/usr/bin/env python3
"""sum3.py: B5362 (4)(a)'s sum (no build, no draw). From ad91a0d7's lit still ALONE and cells.py's read of which rows paint each sub-px, the lit still
of a file whose hollow rows hold other colours: a px's lit colour in linear light times (its unlit colour with the new rows) / (its unlit colour with
ad91a0d7's rows), a channel each (the light on a px is taken as unchanged; sRGB both ways). Then BARS_n.md's reads on the summed still, w2.py's way.
First its own check: VT93r and VT92r, whose stored rows are read from their files, against the reads of their drawn stills."""
import numpy as np, json, struct, sys
from PIL import Image
W = np.array([0.2126, 0.7152, 0.0722]); LIT = "/dev/shm/mi/lit"; R = "/dev/shm/mi/roof"
def lin(c): c = c / 255.0; return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
def enc(c): return np.where(c <= 0.0031308, c * 12.92, 1.055 * np.clip(c, 0, None) ** (1 / 2.4) - 0.055) * 255.0
def glbcol(p):
    b = open(p, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + n]); o = 20 + n; bn = b[o + 8:]
    m = [x for x in j['meshes'] if x.get('name') == 'head'][0]; pr = m['primitives'][0]
    def acc(i):
        a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]; dt = {5121: 'u1', 5123: '<u2', 5126: '<f4'}[a['componentType']]; nc = {'VEC3': 3, 'VEC4': 4}[a['type']]
        assert not v.get('byteStride') or v['byteStride'] == np.dtype(dt).itemsize * nc
        return np.frombuffer(bn, dt, count=a['count'] * nc, offset=v.get('byteOffset', 0) + a.get('byteOffset', 0)).reshape(a['count'], nc)
    return acc(pr['attributes']['COLOR_0'])[:, :3].astype(float), acc(pr['attributes']['POSITION']).astype(float)
import os
VMODE = os.environ.get("VMODE", "srgb")
def VDEC(c): return lin(c) if VMODE == "srgb" else (c / 255.0) ** float(VMODE) if VMODE != "linear" else c / 255.0
CA, P = glbcol("/dev/shm/mi/v79/VT90Rp/vince-head.rough.glb")
POSE = {}
for p in ("laugh", "wide"):
    C = np.load(f"{R}/{p}.cells.npy"); z = np.load(f"{LIT}/shares_cull/{p}.rough.fitted.npz"); sh = z["share"]; x0, y0, x1, y1 = [int(v) for v in z["box"]]
    A = np.asarray(Image.open(f"{LIT}/vt93_was/vince_rough_cam_{'laugh' if p == 'laugh' else 'aaWidest'}.png").convert("RGB")).astype(float)[y0:y1 + 1, x0:x1 + 1]
    POSE[p] = dict(C=C, sh=sh, box=(x0, y0, x1, y1), A=A, xx=C[:, 0].astype(int) - x0, yy=C[:, 1].astype(int) - y0, rows=C[:, 3:6].astype(int), wq=C[:, 6:9], tex=C[:, 9:12])
def unlit(p, col):
    d = POSE[p]; cv = (d["wq"][:, :, None] * VDEC(col[d["rows"]])).sum(1) * d["tex"]; U = np.zeros(d["A"].shape)
    np.add.at(U, (d["yy"], d["xx"]), cv); return U / 64.0
def summed(p, col):
    d = POSE[p]; Ua = unlit(p, CA); Ub = unlit(p, col); ratio = np.where(Ua > 1e-9, Ub / np.maximum(Ua, 1e-9), 1.0)
    return np.clip(np.round(enc(np.clip(lin(d["A"]) * ratio, 0, 1))), 0, 255)
def reads(p, S):
    d = POSE[p]; sh = d["sh"]; x0, y0, x1, y1 = d["box"]; L = S @ W; op = sh[:, :, 7] + sh[:, :, 8] + sh[:, :, 9] >= 32; top = sh[:, :, 7:10].argmax(2) + 7; v = L[op]
    r = {"n": int(op.sum()), "u35": int((v < 35).sum()), "u70": int((v < 70).sum()), "mid": float(np.median(v)), "lin": float(np.median(L[op & (top == 9)])), "tongue": float(np.median(L[op & (top == 8)]))}
    if p == "laugh":
        xs = np.arange(x0, x1 + 1)[None, :].repeat(L.shape[0], 0); m = op & (top == 9) & (((xs >= 604) & (xs <= 612)) | ((xs >= 650) & (xs <= 658))); r["h3"] = int((S[:, :, 0][m] > 100).sum())
    else:
        xs = np.arange(x0, x1 + 1)[None, :].repeat(L.shape[0], 0); ys = np.arange(y0, y1 + 1)[:, None].repeat(L.shape[1], 1); m = op & (top != 8) & (xs >= 626) & (xs <= 658)
        ya, yb = ys[m].min(), ys[m].max(); e = np.linspace(ya, yb + 1, 4); up = m & (ys >= e[0]) & (ys < e[1]); md = m & (ys >= e[1]) & (ys < e[2]); r["D"] = float(np.median(L[up]) / np.median(L[md])); r["Dparts"] = (float(np.median(L[up])), float(np.median(L[md])))
    return r
def line(nm, col, drawn=None):
    out = {}
    for p in ("laugh", "wide"):
        S = summed(p, col); out[p] = reads(p, S)
        if drawn:
            x0, y0, x1, y1 = POSE[p]["box"]; Dr = np.asarray(Image.open(f"{LIT}/{drawn}/vince_rough_cam_{'laugh' if p == 'laugh' else 'aaWidest'}.png").convert("RGB")).astype(float)[y0:y1 + 1, x0:x1 + 1]
            out[p + "_drawn"] = reads(p, Dr); sh = POSE[p]["sh"]; op = sh[:, :, 7] + sh[:, :, 8] + sh[:, :, 9] >= 32; e = np.abs(S @ W - Dr @ W)[op]; out[p + "_err"] = (float(np.median(e)), float(np.percentile(e, 90)), float(e.max()))
    a, b = out["laugh"], out["wide"]; full = int((col[6165:6208] >= 255).any(1).sum())
    print(f"{nm}: (g1) rows of the hollow's own at the full value {full} (limit 2); the laugh: middle luma {a['mid']:.4f} (limit 41.4488), under 35 {a['u35']} ({a['u35'] / a['n']:.4f}; limit 0.2589), under 70 {a['u70']} ({a['u70'] / a['n']:.4f}; limit 0.8274), (h3) {a['h3']} (limit 19), lining {a['lin']:.1f} under tongue {a['tongue']:.1f}; "
          f"the widest speech: middle luma {b['mid']:.4f} (limit 42.6614), under 35 {b['u35']} ({b['u35'] / b['n']:.4f}; limit 0.1297), under 70 {b['u70']} ({b['u70'] / b['n']:.4f}; limit 0.7306), (d1) D {b['D']:.4f} ({b['Dparts'][0]:.1f} over {b['Dparts'][1]:.1f}; limit 0.8682)")
    if drawn:
        c, e = out["laugh_drawn"], out["wide_drawn"]
        print(f"   the drawn still reads: the laugh middle {c['mid']:.4f}, under 35 {c['u35']}, under 70 {c['u70']}, (h3) {c['h3']}; the widest middle {e['mid']:.4f}, under 35 {e['u35']}, under 70 {e['u70']}, D {e['D']:.4f}")
        print(f"   THE SUM'S MISS: the laugh's middle luma {a['mid'] - c['mid']:+.4f} (limit of the check 0.5); (h3) {a['h3'] - c['h3']:+d} px (limit 0); D {b['D'] - e['D']:+.4f} (limit 0.01); under 35 {a['u35'] - c['u35']:+d} and {b['u35'] - e['u35']:+d} px; under 70 {a['u70'] - c['u70']:+d} and {b['u70'] - e['u70']:+d} px; the widest's middle {b['mid'] - e['mid']:+.4f}; px of the opening, luma off by: middle {out['laugh_err'][0]:.2f}, nine in ten under {out['laugh_err'][1]:.2f}, greatest {out['laugh_err'][2]:.1f} (laugh); {out['wide_err'][0]:.2f}, {out['wide_err'][1]:.2f}, {out['wide_err'][2]:.1f} (widest)")
    return out
if __name__ == "__main__":
    print("THE CHECK (from ad91a0d7's still alone; the made files' rows read from the files):")
    line("ad91a0d7 itself (the sum of no change)", CA, "vt93_was")
    line("VT93r (top 2.05)", glbcol("/dev/shm/mi/vt93/VT93r/vince-head.rough.glb")[0], "vt93_made")
    line("VT92r (top 2.5)", glbcol("/dev/shm/mi/vt92/VT92r/vince-head.rough.glb")[0], "vt92_made")
