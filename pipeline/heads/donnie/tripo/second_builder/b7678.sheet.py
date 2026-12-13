# B7678 5: b7669.sheet.py with ONE change: P3's two tiles are CUT FROM MY KEPT SHEET (P3SHEET=<the git-ignored whole sheet of B7669>,
# its tiles at 2434,34 162x138 and 2434,349 648x552), NOT from the copy: B7678 grants no new read of the copy. No P3= argument.
# The lines below still say how b7669's tool worked; where they name P3= they are superseded by the two lines above.
#!/usr/bin/env python3
# B7669 7 (b7659.sheet.py with the top row changed: his WHOLE HEAD from the seat at drawn size, rows 385 to 683, cols
# 887 to 1105; the close row, four times, as before). B7659 5: a tool that starts NO page. (a) reads kept scratch stills on PATCH and CHEEK (b7610.driver.py's own lines
# 14 to 41 unchanged: its sets from A, its tone): level, H, clipped px by channel, each beside P3's own (PATCH 0.3539,
# H 1.7922; CHEEK 0.3963, H 1.8205; 0 clipped: item 322). (b) ONE sheet, each tile at drawn size (top row) and at four
# times, nearest px, nothing smoothed (bottom row): the box that holds PATCH and CHEEK (cols 940 to 1040, rows 520 to
# 590, with 24 px around) from each still in the order given, then P3's two boxes' place (cols 1089 to 1202, rows 266
# to 355, with 24 px around) from my git-ignored COPY of P3, opened for READING only, ONCE, and only when P3= is given.
# TWO files: the one to PUSH carries NO px of P3 (B5986 2, B6164 3, held by B7649 4); the one WITH P3's cut goes to a
# git-ignored folder only. Without P3= (a trial of the tool) a flat grey tile stands in and NO copy is read.
# usage: python3 b7669.sheet.py <fit.npz> <out.json> A=<still> S=name:path,... L=name:label;... [P3=<copy>] SHEET=<jpg to push> FULL=<jpg, git-ignored> NOTE=<line>
import os, sys, json, hashlib
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "b7610.driver.py")).read().split("\n")
exec("\n".join(src[13:41]))
from PIL import ImageDraw
P3 = {"PATCH": (0.3539, 1.7922), "CHEEK": (0.3963, 1.8205)}
out = {"what": "B7678 5: stills read beside P3's own; the sheet; P3's cell from my kept sheet, the copy not opened", "P3's own (item 322)": P3, "stills": {}}
def one(S, m, k):
    a = S[m]; l = lin(a); lv = round(float(backl(l).mean(0) @ W), 4); h = Hl(l)
    return {"px": int(len(a)), "clipped": int((a >= 254).any(1).sum()), "in red": int((a[:, 0] >= 254).sum()), "in green": int((a[:, 1] >= 254).sum()), "in blue": int((a[:, 2] >= 254).sum()),
            "level": lv, "level over P3's": round(lv / P3[k][0], 3), "H": h, "H over P3's": round(float(h) / P3[k][1], 3)}
stills = {"A": A}; order = ["A"]
for s in arg.get("S", "").split(","):
    if s:
        n, p = s.split(":", 1); stills[n] = rd(p); order.append(n)
lab = dict(x.split(":", 1) for x in arg.get("L", "").split(";") if x)
other = skin & ~PATCH & ~CHEEK
for n in order:
    S = stills[n]; o = {k: one(S, m, k) for k, m in sets.items() if k in P3}
    o["patch over cheek"] = round(o["PATCH"]["level"] / o["CHEEK"]["level"], 3)
    o["skin clipped"] = int(((S >= 254).any(2) & skin).sum()); o["skin outside both, clipped"] = int(((S >= 254).any(2) & other).sum())
    out["stills"][n] = o; print(n, json.dumps(o))
out["P3's patch over cheek"] = round(P3["PATCH"][0] / P3["CHEEK"][0], 3)
PAD = 24; Z = 4
def cut(S, c0, c1, r0, r1): return Image.fromarray(np.clip(S[r0 - PAD:r1 + PAD + 1, c0 - PAD:c1 + PAD + 1], 0, 255).astype(np.uint8))
tiles = []
for n in order:
    o = out["stills"][n]
    tiles.append((n + "  " + lab.get(n, ""), "patch %.4f (%.2f of P3's) H %.2f | cheek %.4f (%.2f of P3's), %d px clipped" % (o["PATCH"]["level"], o["PATCH"]["level over P3's"], float(o["PATCH"]["H"]), o["CHEEK"]["level"], o["CHEEK"]["level over P3's"], o["CHEEK"]["clipped"]), cut(stills[n], 940, 1040, 520, 590), Image.fromarray(np.clip(stills[n][385:684, 887:1106], 0, 255).astype(np.uint8))))
p3t = Image.new("RGB", (1202 - 1089 + 1 + 2 * PAD, 355 - 266 + 1 + 2 * PAD), (90, 90, 90)); p3s = p3t; p3c = p3t.resize((p3t.size[0] * Z, p3t.size[1] * Z))
if "P3SHEET" in arg: K = Image.open(arg["P3SHEET"]).convert("RGB"); p3s = K.crop((2434, 34, 2596, 172)); p3c = K.crop((2434, 349, 3082, 901)); out["P3's cell"] = "cut from my KEPT sheet " + arg["P3SHEET"] + " (its two tiles as they lie there, a jpeg of a jpeg); the copy is NOT opened"
else: out["P3's cell"] = "NOT READ: a trial of the tool, a flat grey tile stands in"
tiles.append(("P3  the approved side picture: the copy's cell, from my kept sheet of B7669", "patch 0.3539 H 1.79 | cheek 0.3963 H 1.82, 0 px clipped | patch over cheek 0.89", p3t, p3s))
def sheet(path, withP3):
    cw = [t.size[0] * Z for _, _, t, _ in tiles]; h1 = max(sm.size[1] for _, _, _, sm in tiles); h4 = max(t.size[1] for _, _, t, _ in tiles) * Z
    w = sum(cw) + 10 * (len(tiles) + 1); h = 34 + h1 + 16 + h4 + 40
    im = Image.new("RGB", (w, h), (24, 24, 24)); dr = ImageDraw.Draw(im); x = 10
    for (name, nums, t, sm), c in zip(tiles, cw):
        dr.text((x, 4), name, fill=(255, 255, 255)); dr.text((x, 18), nums, fill=(210, 210, 210))
        if withP3 or not name.startswith("P3"):
            im.paste(sm, (x, 34)); im.paste(p3c if name.startswith("P3") else t.resize((t.size[0] * Z, t.size[1] * Z), Image.NEAREST), (x, 34 + h1 + 16))
        else:
            dr.rectangle([x, 34, x + t.size[0] - 1, 34 + t.size[1] - 1], outline=(120, 120, 120))
            dr.rectangle([x, 34 + h1 + 16, x + c - 1, 34 + h1 + 16 + t.size[1] * Z - 1], outline=(120, 120, 120))
            for i, s in enumerate(["P3's cut is NOT in this file:", "no px of an approved picture go into a commit", "(B5986 2, B6164 3; held by B7649 4).", "The WHOLE sheet, with the copy's cut here,", "is git-ignored and rides the mail."]):
                dr.text((x + 10, 34 + h1 + 30 + 14 * i), s, fill=(230, 230, 230))
        x += c + 10
    dr.text((10, 34 + h1 + 2), "above: FROM THE SEAT at drawn size, 1 to 1: his whole head (rows 385-683, cols 887-1105); P3: its cut.   below: CLOSE, four times, nearest px: box cols 940-1040 rows 520-590 (+24 px); P3 cols 1089-1202 rows 266-355 (+24 px).   film night.later s3 tick 190.", fill=(200, 200, 200))
    dr.text((10, h - 32), arg.get("NOTE", "A reading. No bar MET."), fill=(200, 200, 200))
    dr.text((10, h - 18), "level = before tone, by my tone model; H = linear mean red over mean green; clipped = any channel at 254 or over. Readings, not a change: nothing is chosen, nothing placed. No bar MET.", fill=(200, 200, 200))
    for q in (92, 88, 84, 80, 75, 70):
        im.save(path, "JPEG", quality=q)
        if os.path.getsize(path) < 1000000: break
    return {"path": path, "bytes": os.path.getsize(path), "jpeg quality": q, "under 1 MB": os.path.getsize(path) < 1000000, "sha256": hashlib.sha256(open(path, "rb").read()).hexdigest(), "size": list(im.size), "holds px of P3": bool(withP3 and "P3" in arg)}
out["sheet to push"] = sheet(arg["SHEET"], False); out["sheet with P3, git-ignored"] = sheet(arg["FULL"], True)
print(json.dumps(out["sheet to push"])); print(json.dumps(out["sheet with P3, git-ignored"]))
json.dump(out, open(fout, "w"), indent=1)
