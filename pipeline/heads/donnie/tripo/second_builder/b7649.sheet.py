#!/usr/bin/env python3
# B7649 6 (b7645.sheet.py with three stills on the sheet: F0, T5, T5B2, and P3's cut on the WHOLE sheet only).
# B7645 5 and 6: a tool that starts NO page. (a) reads kept scratch stills on PATCH and CHEEK (b7610.driver.py's own
# lines 14 to 41 unchanged: its sets from A, its tone): level, linear means, clipped px by channel; the felt light's
# own H from F0 and F10; the lead's straight line. (b) ONE small sheet: the box that holds PATCH and CHEEK (cols 940
# to 1040, rows 520 to 590, with 24 px around it) cut at drawn size from F0 (left) and F10 (right), and P3's two boxes'
# place (cols 1089 to 1202, rows 266 to 355, with 24 px around) from a COPY of P3, each named on the picture.
# TWO files: the one to PUSH carries NO px of P3 (B5986 2, B6164 3: no copy of an approved picture in any commit);
# the one WITH P3's cut goes to a git-ignored folder only.
# usage: python3 b7645.sheet.py <fit.npz> <out.json> A=<still> S=name:path,... P3=<copy> SHEET=<jpg to push> FULL=<jpg, git-ignored>
import os, sys, json, hashlib
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "b7610.driver.py")).read().split("\n")
exec("\n".join(src[13:41]))
from PIL import ImageDraw
out = {"what": "B7649 6: stills read; the sheet", "stills": {}}
def one(S, m):
    a = S[m]; l = lin(a); mm = l.mean(0)
    return {"px": int(len(a)), "clipped": int((a >= 254).any(1).sum()), "in red": int((a[:, 0] >= 254).sum()), "in green": int((a[:, 1] >= 254).sum()), "in blue": int((a[:, 2] >= 254).sum()),
            "level": round(float(backl(l).mean(0) @ W), 4), "H": Hl(l), "linear means": [round(float(v), 5) for v in mm]}
stills = {"A": A}
for s in arg.get("S", "").split(","):
    if s:
        n, p = s.split(":", 1); stills[n] = rd(p)
other = skin & ~PATCH & ~CHEEK
out["sets"] = {"PATCH px": int(PATCH.sum()), "CHEEK px": int(CHEEK.sum()), "skin px": int(skin.sum()), "PATCH inside skin": int((PATCH & skin).sum()), "CHEEK inside skin": int((CHEEK & skin).sum()), "skin outside both": int(other.sum())}
for n, S in stills.items():
    o = {k: one(S, m) for k, m in sets.items()}
    o["skin clipped"] = int(((S >= 254).any(2) & skin).sum()); o["skin outside both, clipped"] = int(((S >= 254).any(2) & other).sum())
    out["stills"][n] = o; print(n, json.dumps(o))
if "F0" in stills and "F10" in stills and "T5" not in stills:
    f0 = out["stills"]["F0"]["PATCH"]; f10 = out["stills"]["F10"]["PATCH"]
    d = [f10["linear means"][i] - f0["linear means"][i] for i in range(3)]
    rise = f10["level"] - f0["level"]; need = (0.3539 - f0["level"]) / rise * 1.40
    def Hat(s): return round((f0["linear means"][0] + d[0] * s / 1.4) / (f0["linear means"][1] + d[1] * s / 1.4), 4)
    out["felt"] = {"rise of level 0.00 to 1.40": round(rise, 4), "strength for P3's 0.3539 on the line": round(need, 3), "times 0.14": round(need / 0.14, 2),
                   "the felt's own H on PATCH (red rise over green rise, linear means of drawn px)": round(d[0] / d[1], 4), "H on the line at that strength": Hat(need), "H on the line at 0.14, 1.40": [Hat(0.14), Hat(1.40)], "P3's H": 1.7922}
    print("felt", json.dumps(out["felt"]))
# the sheet
PAD = 24
def cut(S, c0, c1, r0, r1): return Image.fromarray(np.clip(S[r0 - PAD:r1 + PAD + 1, c0 - PAD:c1 + PAD + 1], 0, 255).astype(np.uint8))
P = rd(arg["P3"])
tiles = [("F0  felt strength 0.00", cut(stills["F0"], 940, 1040, 520, 590)), ("T5  his top at half", cut(stills["T5"], 940, 1040, 520, 590)), ("T5B2  top half, bounce x2", cut(stills["T5B2"], 940, 1040, 520, 590)), ("P3 (a copy)  its boxes' place", cut(P, 1089, 1202, 266, 355))]
def sheet(path, withP3):
    w = sum(max(t.size[0], 215) for _, t in tiles) + 10 * (len(tiles) + 1); h = max(t.size[1] for _, t in tiles) + 56
    im = Image.new("RGB", (w, h), (24, 24, 24)); dr = ImageDraw.Draw(im); x = 10
    for name, t in tiles:
        tw = max(t.size[0], 215)
        if withP3 or not name.startswith("P3"): im.paste(t, (x, 20))
        else:
            dr.rectangle([x, 20, x + t.size[0] - 1, 20 + t.size[1] - 1], outline=(120, 120, 120))
            dr.text((x + 6, 40), "P3's cut is NOT in this file:", fill=(230, 230, 230)); dr.text((x + 6, 54), "no approved px in a commit", fill=(230, 230, 230)); dr.text((x + 6, 68), "(B5986 2, B6164 3).", fill=(230, 230, 230))
            dr.text((x + 6, 90), "patch 0.3539  cheek 0.3963", fill=(230, 230, 230))
        dr.text((x, 4), name, fill=(255, 255, 255)); x += tw + 10
    dr.text((10, h - 30), "drawn size, 1 to 1. box cols 940-1040 rows 520-590 (+24 px). film night.later s3 tick 190, the seat.", fill=(200, 200, 200))
    dr.text((10, h - 16), arg.get("NOTE", "A reading. No bar MET."), fill=(200, 200, 200))
    im.save(path, "JPEG", quality=92)
    return {"path": path, "bytes": os.path.getsize(path), "sha256": hashlib.sha256(open(path, "rb").read()).hexdigest(), "size": list(im.size), "holds px of P3": bool(withP3)}
out["sheet to push"] = sheet(arg["SHEET"], False); out["sheet with P3, git-ignored"] = sheet(arg["FULL"], True)
print(json.dumps(out["sheet to push"])); print(json.dumps(out["sheet with P3, git-ignored"]))
json.dump(out, open(fout, "w"), indent=1)
