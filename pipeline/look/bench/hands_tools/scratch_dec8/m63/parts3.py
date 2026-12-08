import cv2, numpy as np
P='/tmp/wp/hp/t_line/rough/brow_seat.png'
plain = cv2.imread(P).astype(np.float32)
idm = cv2.imread('/tmp/wp/hp/t_parts/id/brow_seat.png').astype(np.float32)
b, g, r = idm[..., 0], idm[..., 1], idm[..., 2]
M = (r > 240) & (b > 230) & (g > 140) & (g < 190)
print("the hands' own pixels (drawn in one flat colour on a fourth still):", int(M.sum()))
Y, X = np.indices(M.shape)
pb, pg, pr = plain[..., 0], plain[..., 1], plain[..., 2]
skin = M & (pr > pb * 1.15)        # of the hands' own pixels, the skin: red over blue in the plain still
cloth = M & ~skin
er = lambda x, k=3: cv2.erode(x.astype(np.uint8), np.ones((k, k), np.uint8)) > 0
box = lambda x0, y0, x1, y1: (X >= x0) & (X < x1) & (Y >= y0) & (Y < y1)
reg = {
 "reaching hand (skin)": er(skin & box(660, 190, 760, 300), 2),
 "other hand at rest (skin)": er(skin & box(380, 600, 700, 765), 2),
 "reaching sleeve, cuff to 80 rows down": er(cloth & box(680, 230, 1360, 330)),
 "reaching sleeve, the next 100 rows": er(cloth & box(680, 330, 1360, 430)),
 "reaching sleeve, the rest to the edge": er(cloth & box(680, 430, 1360, 765)),
 "reaching sleeve, all": er(cloth & box(680, 190, 1360, 765)),
 "other sleeve at rest": er(cloth & box(300, 600, 700, 765)),
}
for k, m in reg.items(): print(f"  {k}: {int(m.sum())} px")
for v in ("plain", "tex", "shadow", "flat"):
    im = cv2.imread(P if v == "plain" else f'/tmp/wp/hp/t_parts/{v}/brow_seat.png').astype(np.float32)
    lum = 0.2126 * im[..., 2] + 0.7152 * im[..., 1] + 0.0722 * im[..., 0]
    print(v + ": " + "; ".join(f"{k.split(',')[0] if False else k} {lum[m].mean():.1f}" for k, m in reg.items()))
vis = plain.copy(); 
for i,(k,m) in enumerate(reg.items()): 
    if i in (0,1,2,3,4,6): vis[m] = vis[m]*0.5 + np.array([[0,0,255],[0,255,255],[0,255,0],[255,255,0],[255,0,0],[0,0,0],[255,0,255]][i])*0.5
cv2.imwrite('/tmp/wp/m63/parts_vis.jpg', cv2.resize(vis.astype(np.uint8), (1000, 563)))
