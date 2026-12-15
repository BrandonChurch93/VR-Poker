# B8017 4 (c), W4: THE UNDER'S PX BY HOW DEEP THEY LIE IN THE PATCH, ON THE KEPT ROUGH STILLS AT REST. Rule and F438 in
# B8017_4_C_0_...md, pushed BEFORE this is run. It starts nothing, writes only its json. b7984.knee.py's own lines down to its
# "SUMT" line (the loader, the way back before tone); the pick of the patch as b7984.knee.py's (Z's red under 0.75 of the twin's,
# the largest patch). For each depth (the px's distance to the patch's edge, in px: 1 to 2, 2 to 3, 3 to 4, 4 to 5, 5 and over):
# the px, and Z over the twin BEFORE TONE as drawn, median r, g, b. If a bleed of the twin's texels over the patch's edge made
# the under's green, green would fall toward the sum's 0.89 and red toward the paint's 0.50 as the px lie deeper.
import os, sys
here = os.path.dirname(os.path.abspath(__file__)); k5 = open(os.path.join(here, "b7984.knee.py")).read().split("\n")
a0_ = next(i for i, l in enumerate(k5) if l.startswith("import os, sys")); a1_ = next(i for i, l in enumerate(k5) if l.startswith("SUMT"))
exec("\n".join(k5[a0_:a1_]))
ratio = pz[:, :, 0] / np.maximum(pt[:, :, 0], 1e-9); pk = okp & (ratio < 0.75) & unb
n_, lab, st, cen = cv2.connectedComponentsWithStats(pk.astype(np.uint8), connectivity=8); big = (lab == (1 + int(np.argmax(st[1:, cv2.CC_STAT_AREA]))))
dist = cv2.distanceTransform(big.astype(np.uint8), cv2.DIST_L2, 3)
out = {"what": "B8017 4 (c) W4: the under's px at rest by depth in the patch: Z over the twin before tone as drawn", "the deepest px lies, px in": round(float(dist.max()), 2)}
for lo, hi in ((1, 2), (2, 3), (3, 4), (4, 5), (5, 99)):
    sel = big & (dist >= lo) & (dist < hi)
    o = {"px": int(sel.sum())}
    if sel.any(): o["Z over the twin BEFORE TONE as drawn, median r, g, b"] = [round(float(t), 4) for t in np.median(pz[sel] / np.maximum(pt[sel], 1e-9), 0)]
    out["%d to %s px in" % (lo, "under %d" % hi if hi < 99 else "over")] = o; print(lo, hi, "|", _json.dumps(o))
_json.dump(out, open(sys.argv[2], "w"), indent=1)
