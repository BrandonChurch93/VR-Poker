# Outside the repo. B5050 (3): two stills set against each other px by px. A px is APART OVER n when any of its three
# channels differs by more than n. Said by place: the box, the thirds, a 16x9 grid of 170 px cells (2720x1530), darker or lighter.
import hashlib, json, sys
import numpy as np
from PIL import Image

def read(p):
    b = open(p, "rb").read(); im = Image.open(p).convert("RGB")
    a = np.asarray(im).astype(np.int16)
    return a, {"sha256": hashlib.sha256(b).hexdigest()[:12], "bytes": len(b), "size": list(im.size), "meanRGB": [round(float(x), 3) for x in a.reshape(-1, 3).mean(0)]}

def apart(a, b, mask=None):
    if a.shape != b.shape: return {"sizesDiffer": [list(a.shape), list(b.shape)]}
    d = np.abs(a - b).max(2); H, W = d.shape
    r = {"px": int(H * W), "pxAnyApart": int((d > 0).sum()), "pxOver8": int((d > 8).sum()), "pxOver32": int((d > 32).sum()), "pxOver64": int((d > 64).sum()), "meanApart": round(float(d.mean()), 4), "most": int(d.max())}
    r["over8PerCent"] = round(100.0 * r["pxOver8"] / (H * W), 4); r["over32PerCent"] = round(100.0 * r["pxOver32"] / (H * W), 4)
    W3 = W // 3; s = a.sum(2) - b.sum(2)
    for th in (8, 32):
        m = d > th
        if m.any():
            ys, xs = np.where(m); r[f"boxOver{th}"] = [int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())]
            r[f"over{th}FirstDarker"] = int((s[m] < 0).sum()); r[f"over{th}FirstLighter"] = int((s[m] > 0).sum())
            r[f"over{th}ByThirdLeftMidRight"] = [int(m[:, :W3].sum()), int(m[:, W3:2 * W3].sum()), int(m[:, 2 * W3:].sum())]
    C = 170; gy, gx = H // C, W // C
    if gy and gx:
        g8 = (d > 8)[:gy * C, :gx * C].reshape(gy, C, gx, C).sum((1, 3)); g32 = (d > 32)[:gy * C, :gx * C].reshape(gy, C, gx, C).sum((1, 3))
        r["gridOver8_cells170_rowsTopDown"] = [[int(v) for v in row] for row in g8]
        r["gridOver32_cells170_rowsTopDown"] = [[int(v) for v in row] for row in g32]
        r["cellPx"] = C * C; r["cells"] = int(gy * gx); r["worstCellOver8"] = int(g8.max()); r["worstCellOver8PerCent"] = round(100.0 * int(g8.max()) / (C * C), 3)
        yy, xx = np.unravel_index(int(g8.argmax()), g8.shape); r["worstCellAt_colRow_from1"] = [int(xx) + 1, int(yy) + 1]
        r["cellsOver10PerCent"] = int((g8 > 0.10 * C * C).sum()); r["cellsOver1PerCent"] = int((g8 > 0.01 * C * C).sum()); r["cellsWithAny"] = int((g8 > 0).sum())
    if mask:
        # the picture of where: black = within 8, grey = over 8, white = over 32, red = over 64
        pal = np.zeros((H, W, 3), np.uint8); pal[d > 8] = (110, 110, 110); pal[d > 32] = (255, 255, 255); pal[d > 64] = (255, 40, 40)
        Image.fromarray(pal).convert("P", palette=Image.ADAPTIVE, colors=4).save(mask, optimize=True)
    return r

def run(stills, outdir, pairs=None):
    A = {}; o = {"stills": {}, "apart": {}}
    for k, p in stills.items():
        A[k], o["stills"][k] = read(p)
    P = pairs or [("eglA.first", "soft.first", "mask.egl-soft.png"), ("eglA.first", "mine.software", "mask.egl-mine.png"), ("soft.first", "mine.software", "mask.soft-mine.png"),
         ("eglA.second", "eglA.first", None), ("eglA.third", "eglA.first", None), ("eglB.first", "eglA.first", None)]
    for x, y, m in P:
        key = f"{x} | {y}"
        if x not in A or y not in A: o["apart"][key] = "one is not there"; continue
        o["apart"][key] = apart(A[x], A[y], f"{outdir}/{m}" if m else None)
    return o

if __name__ == "__main__":
    a, ia = read(sys.argv[1]); b, ib = read(sys.argv[2])
    print(json.dumps({"a": ia, "b": ib, "apart": apart(a, b, sys.argv[3] if len(sys.argv) > 3 else None)}))
