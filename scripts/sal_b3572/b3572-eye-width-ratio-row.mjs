// B3572 (4) red-first row #3: L/R rendered eye width ratio (tz4 line 15)
// Bar: <= 1.05 (Copy F1 reads 1.01..1.02; current renders read 1.09..1.17 -> RED).
import { execFileSync } from "node:child_process";
const img = process.argv[2];
const isCopy = process.argv.includes("--copy");
const py = `
import sys, json, numpy as np
from PIL import Image
arr = np.asarray(Image.open(sys.argv[1]).convert("RGB"), dtype=np.float32)
is_copy = sys.argv[2] == "1"
L = 0.2126*arr[...,0] + 0.7152*arr[...,1] + 0.0722*arr[...,2]
mx = arr.max(axis=-1); mn = arr.min(axis=-1)
S = np.where(mx > 0, (mx - mn)/np.maximum(mx, 1e-6), 0.0)
R, G = arr[...,0], arr[...,1]
boxes = ((160,235,172,202),(352,425,168,198)) if is_copy else ((195,295,190,250),(360,460,190,250))
ws = {}
for name, (x0,x1,y0,y1) in zip(("L","R"), boxes):
    subL, subS, subR, subG = L[y0:y1+1,x0:x1+1], S[y0:y1+1,x0:x1+1], R[y0:y1+1,x0:x1+1], G[y0:y1+1,x0:x1+1]
    if is_copy:
        raw = ((subS < 0.27) & (subL > 75)) | ((subL < 75) & (subS < 0.75)) | ((subL > 205) & (subS < 0.15))
    else:
        raw = ((subR > 220) & (subG > 145) & (subS > 0.33)) | ((subS <= 0.33) & (subL > 110)) | (subL < 75) | ((subS < 0.50) & (subR < 215) & (subL >= 75))
    H, W = raw.shape
    cy0, cy1, cx0, cx1 = H//4, 3*H//4, W//4, 3*W//4
    idx = int(np.argmin(subL[cy0:cy1, cx0:cx1]))
    sy, sx = cy0 + idx // (cx1-cx0), cx0 + idx % (cx1-cx0)
    vis = np.zeros_like(raw, dtype=bool); q = [(sy, sx)]; vis[sy, sx] = True
    while q:
        y, x = q.pop()
        for dy, dx in ((-1,0),(1,0),(0,-1),(0,1)):
            ny, nx = y+dy, x+dx
            if 0 <= ny < H and 0 <= nx < W and not vis[ny,nx] and raw[ny,nx]:
                vis[ny,nx] = True; q.append((ny,nx))
    cols = np.where(vis.any(axis=0))[0]
    c0, c1 = int(cols[0]), int(cols[-1])
    y0c = float(np.where(vis[:,c0])[0].mean()); y1c = float(np.where(vis[:,c1])[0].mean())
    ws[name] = round(float(np.hypot(c1 - c0, y1c - y0c)), 1)
print(json.dumps({"WL": ws["L"], "WR": ws["R"], "ratio": round(ws["L"]/max(ws["R"],1e-6), 3)}))
`;
const out = JSON.parse(execFileSync("python3", ["-c", py, img, isCopy ? "1" : "0"], { encoding: "utf8" }).trim());
const ok = out.ratio <= 1.05;
console.log(`${ok ? "PASS" : "RED "} eyeWidthRatio L/R=${out.ratio} (L=${out.WL}px R=${out.WR}px, bar <= 1.05)  ${img}`);
process.exit(ok ? 0 : 1);
