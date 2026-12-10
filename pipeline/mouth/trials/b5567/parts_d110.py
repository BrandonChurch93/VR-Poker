#!/usr/bin/env python3
# parts_d110.py (B5567 (2), third read, beside the lit draws; a SUM, no draw): at the face D1.10 frame 25, close (13.3 degrees), on the px where the
# lit draws differ (x 816..825, y 370..382 laid, 8 x 8 cells a px), what is nearest in the base (30fd4eeb) and in the made file VT96f (fa3640d3):
# wallsum.py's own lay and names. The face is laid as the lit draw had it: the file's weights of that frame alone over the head at rest.
import sys, json, numpy as np
W = "/home/user/workspace/VR-Poker/pipeline/mouth/trials/b5545/wall/wallsum.py"; src = open(W).read().split("def read(P, say):")[0]
sys.argv = ["wallsum.py", "/dev/shm/mi/vt96/made/vince-head.film.glb", "/dev/shm/mi/vh2/page_weights.rest.film.placed.json", "asthestill", "viseme_aa", "--loop", "74"]; exec(src)
gb = M.load("/dev/shm/mi/vt94/made/vince-head.film.glb"); mix = json.load(open("/dev/shm/mi/vt96/owed/mix.D1.10.f25.json")); S = 8; box = (816, 370, 825, 382)
NAME = {-1: "nothing", 0: "skin that shows", 1: "skin behind the lips", 2: "upper teeth", 3: "lower teeth", 4: "gums", 5: "tongue", 6: "lining", 7: "hair or brow"}
for tag, gg in (("base", gb), ("made", g)):
    for wn, ww in (("the frame's weights alone (as drawn)", mix), ("the page's rest weights and the frame's over them", {**dict(d["shapes"]), **mix})):
        K, tid, zf, zs, zb = lay(M.posed(gg, ww), 13.3, S, box); K = K.astype(int); lin = K == 6; C = lin.reshape(lin.shape[0] // S, S, lin.shape[1] // S, S).sum((1, 3)); ys, xs = np.nonzero(C > 0)
        behind = lin & (zs < 1e8); gap = (zf[lin] - zs[lin]) * 1000 if lin.any() else np.array([0.0])
        print(f"{tag}, {wn}: cells by what is nearest: " + ", ".join(f"{NAME[int(q)]} {int((K == q).sum())}" for q in np.unique(K)) + f"; px with a lining cell nearest: {len(xs)} ({C.sum() / S / S:.2f} px in area; half or more on {int((C >= S * S // 2).sum())} px)" + (f", x {xs.min() + box[0]}..{xs.max() + box[0]}, y {ys.min() + box[1]}..{ys.max() + box[1]}; the lining there lies before the nearest showing skin by {-gap.max():.2f} to {-gap.min():.2f} mm; its triangles {np.unique(tid[lin]).tolist()}" if len(xs) else ""))
