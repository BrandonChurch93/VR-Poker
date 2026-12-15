# B8017 4 (b): THE FELT LAMP'S GATE LAID IN MY SUM, FOR THE UNDER'S BOX AT REST, BY FILE ON KEPT STILLS. Rule and F436 in
# B8017_4_B_0_...md, pushed BEFORE this is run. It starts nothing, makes no head, opens no copy, writes only its json.
# b7984.knee.py's own lines are kept down to its "SUMT" line (the loader, the way back before tone, the knee's undo); the pick of
# the under's px is b7984.knee.py's own (Z's red under 0.75 of the twin's, the largest patch, 3 px in).
# THE GATE BY FILE (src/world/lights.ts l.1504 at 07307998, Donnie's numbers l.160 to l.166): added to the indirect diffuse:
#   paint (graded) * lamp colour * 0.14 * S,  S = hfShadow * hfFelt * hfDownCap * hfPitchCap * hfMouthOut, each 0 to 1;
#   hfShadow = smoothstep(0.24, 0.015, lightness of the direct diffuse) (1 where it is dark, 0 from 0.24 up).
# The lamp's colour: config/look.json l.9 "#ffe6c2", made linear as three's Color does. The graded paint: the medians of
# b7984_mask.reads.json (the twin's paint 8 bit; Z's over it; the mask's median on Z). Scale: px before tone = the shader's sum
# times 1 (on rough NOT CHECKED). NOT READ here: hfFelt, hfDownCap, hfPitchCap by place (they need the normals in the world).
# It prints: the px; the twin's and Z's medians before tone; "the light" = px over graded paint, by channel, beside the lamp's
# colour; the lift = (Z over the twin by the stills) over (Z over the twin by the sum); the share of Z's px the gate must add
# (1 - 1 / lift, if it adds nothing on the twin); the most it can add at S = 1; so the S it would need; and hfShadow as the
# px's WHOLE lightness would give it (the direct part is less, so the true hfShadow is this or more).
import os, sys
here = os.path.dirname(os.path.abspath(__file__)); k5 = open(os.path.join(here, "b7984.knee.py")).read().split("\n")
a0_ = next(i for i, l in enumerate(k5) if l.startswith("import os, sys")); a1_ = next(i for i, l in enumerate(k5) if l.startswith("SUMT"))
exec("\n".join(k5[a0_:a1_]))
mk = _json.load(open(os.path.join(here, "b7984_mask.reads.json")))["under (red marked)"]
slin = lambda s: np.where(np.asarray(s, float) / 255.0 <= 0.04045, np.asarray(s, float) / 255.0 / 12.92, ((np.asarray(s, float) / 255.0 + 0.055) / 1.055) ** 2.4)
G_ = np.array([1.92, 2.48, 2.28]); Wl_ = np.array([0.2126, 0.7152, 0.0722]); LAMP = slin([0xff, 0xe6, 0xc2]); STR = 0.14
Dt = slin(mk["the twin's paint, 8 bit, median r, g, b"]) * G_
mz_ = mk["THE MASK on Z's paint (10th, median, 90th); in 100 of texels under 0.99"][0][1]
Dz = slin(mk["the twin's paint, 8 bit, median r, g, b"]) * np.array(mk["Z's paint over the twin's, linear, median r, g, b"]) * (1 + (G_ - 1) * mz_)
SUMR = np.array([mk["GRADED PAINT, Z over the twin, by texel: red (10th, median, 90th)"][1], mk["green"][1], mk["blue"][1]])
ci_ = 0; ratio = pz[:, :, ci_] / np.maximum(pt[:, :, ci_], 1e-9); pk = okp & (ratio < 0.75) & unb
n_, lab, st, cen = cv2.connectedComponentsWithStats(pk.astype(np.uint8), connectivity=8); big = (lab == (1 + int(np.argmax(st[1:, cv2.CC_STAT_AREA]))))
inn = cv2.distanceTransform(big.astype(np.uint8), cv2.DIST_L2, 3) >= 3
T_, Z_ = pt[inn], pz[inn]; f4 = lambda v: [round(float(t), 4) for t in np.asarray(v).ravel()]
sh = lambda Y: 1 - (lambda t: t * t * (3 - 2 * t))(np.clip((Y - 0.015) / (0.24 - 0.015), 0, 1))
out = {"what": "B8017 4 (b): the felt lamp's gate laid in my sum for the under's box at rest; scale one; S by place NOT READ", "px": int(inn.sum())}
for tag, m_ in (("as drawn", None), ("the lip knee undone at mask 1 on both", 1.0)):
    t_, z_ = (T_, Z_) if m_ is None else (kn_undo(T_, m_)[0], kn_undo(Z_, m_)[0])
    R = np.median(z_ / np.maximum(t_, 1e-9), 0); lift = R / SUMR; need = 1 - 1 / lift; mt, mz2 = np.median(t_, 0), np.median(z_, 0)
    most = Dz * LAMP * STR / mz2; Yt, Yz = t_ @ Wl_, z_ @ Wl_
    o = {"the twin's px before tone, median r, g, b; Z's": [f4(mt), f4(mz2)],
         "the graded paint, median r, g, b: the twin; Z": [f4(Dt), f4(Dz)],
         "the light = px over graded paint, r, g, b: on the twin; on Z; each over its red; the lamp's colour over its red": [f4(mt / Dt), f4(mz2 / Dz), f4((mt / Dt) / (mt / Dt)[0]), f4((mz2 / Dz) / (mz2 / Dz)[0]), f4(LAMP / LAMP[0])],
         "Z over the twin by the stills, median r, g, b; by the sum; THE LIFT = stills over sum": [f4(R), f4(SUMR), f4(lift)],
         "the share of Z's px the gate must add, by channel (1 - 1 / lift)": f4(need),
         "the most the gate can add at S = 1, as a share of Z's px, by channel (graded paint * lamp * 0.14 / px)": f4(most),
         "so the S it needs, by channel (if it adds nothing on the twin)": f4(need / most),
         "the px's WHOLE lightness before tone (10th, median, 90th): the twin; Z": [f4(np.percentile(Yt, [10, 50, 90])), f4(np.percentile(Yz, [10, 50, 90]))],
         "hfShadow as the WHOLE lightness gives it (median; in 100 of px where it is over 0): the twin; Z": [[round(float(np.median(sh(Yt))), 4), round(100.0 * float((sh(Yt) > 0).mean()), 1)], [round(float(np.median(sh(Yz))), 4), round(100.0 * float((sh(Yz) > 0).mean()), 1)]]}
    out[tag] = o; print(tag, "|", _json.dumps(o))
_json.dump(out, open(sys.argv[2], "w"), indent=1)
