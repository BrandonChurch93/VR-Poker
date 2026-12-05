"""Pass 5's sheets: the rough body beside the film body from the player's seat, at the game's size (each still whole,
2720 x 1530, side by side), the same pair cropped to Sal at one pixel for one, and the joined rough body beside the
five-mesh rough body of Passes 2 to 4.
  python3 make_pair_sheet.py <seat folder> <out folder> <code commit>
The seat folder holds rough_joined/, rough_joined_as_loaded/, film/, rough_five/ (capture_seat.mjs: rest.<tier>.png, capture.json).
The numbers in the titles are read from the capture.json files and the pixels. Nothing here says how a man looks."""
import sys, json, os, numpy as np
from PIL import Image, ImageDraw, ImageFont
seat, out, commit = sys.argv[1:4]; os.makedirs(out, exist_ok=True)
f = lambda s: ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", s); fb = lambda s: ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", s)
cap = lambda d: json.load(open(os.path.join(seat, d, "capture.json")))
img = lambda d, t: Image.open(os.path.join(seat, d, f"rest.{t}.png")).convert("RGB")
STAND = "STAND-IN, NEVER SHIPPED: body shape from Hunyuan3D-2mv (Tencent Hunyuan 3D 2.0 Community License). Its colour is PROJECTED, NOT GENERATED, from the derived working input (lead, Dec 4, 3:00 PM MT)."
OURS = "Head, hands, shirt collar, cuffs, tie and ring are the hand-built ones. Same take, light, camera (room.v1, the player's eye) and rest face in every still."
def line(c):
    s = c["stills"]["rest"]; b = s["bodyLine"]
    return f"body alone {b['draws']} draws = {b['inMainPass']} main + {b['inShadowPass']} lamp's shadow, {b['trianglesInItsMeshes']:,} triangles in {len(b['meshes'])} meshes; whole frame {s['draws']} draws"
def clean(c): assert c["code"]["commit"] == commit and c["code"]["uncommittedChanges"] == "none", c["code"]; return c
def wrap(dr, text, font, width):
    out = []; cur = ""
    for w in text.split(" "):
        t = (cur + " " + w).strip()
        if dr.textlength(t, font=font) <= width: cur = t
        else: out.append(cur); cur = w
    return out + [cur]
def sheet(name, panes, title, lines, scale):
    w, h = panes[0][0].size; gap = int(20 * scale); W = w * len(panes) + gap * (len(panes) - 1); pad = int(16 * scale); ft = fb(int(27 * scale)); fl = f(int(19 * scale)); fp = f(int(21 * scale)); step = int(28 * scale)
    probe = ImageDraw.Draw(Image.new("RGB", (8, 8)))
    head = wrap(probe, title, ft, W - 2 * pad); body = [x for t in lines for x in wrap(probe, t, fl, W - 2 * pad)]; labels = [wrap(probe, l, fp, w - 2 * pad) for _, l in panes]
    top = pad + int(36 * scale) * len(head) + step * len(body) + pad; foot = pad + step * max(len(l) for l in labels) + pad
    S = Image.new("RGB", (W, top + h + foot), (18, 18, 18)); dr = ImageDraw.Draw(S); y = pad
    for t in head: dr.text((pad, y), t, font=ft, fill="white"); y += int(36 * scale)
    for t in body: dr.text((pad, y), t, font=fl, fill=(225, 225, 225)); y += step
    for k, (im, _) in enumerate(panes):
        S.paste(im, (k * (w + gap), top))
        for i, t in enumerate(labels[k]): dr.text((k * (w + gap) + pad, top + h + pad + step * i), t, font=fp, fill="white")
    p = os.path.join(out, name); S.save(p, quality=88); print(name, S.size, os.path.getsize(p), "bytes")
cj, cl, cf, c5 = clean(cap("rough_joined")), clean(cap("rough_joined_as_loaded")), clean(cap("film")), clean(cap("rough_five"))
rj, rl, fi, r5 = img("rough_joined", "rough"), img("rough_joined_as_loaded", "rough"), img("film", "film"), img("rough_five", "rough")
sha = lambda c: c["files"]["body"]["sha256"][:8]
diff = lambda a, b: np.abs(np.asarray(a).astype(int) - np.asarray(b).astype(int)).sum(2)
box = (880, 300, 1840, 1260); d_rf = diff(rj.crop(box), fi.crop(box)); d_cast = diff(rj, rl); d_5 = diff(rj.crop(box), r5.crop(box))
common = [STAND, OURS, f"Code {commit[:8]}, no uncommitted changes. Stills 2720 x 1530, one a tier."]
sheet("sheet_rough_film_pair.jpg", [(rj, f"ROUGH tier, joined body {sha(cj)}...: {line(cj)}"), (fi, f"FILM tier, body {sha(cf)}...: {line(cf)}")],
      "Pass 5: the rough body (LEFT, 2 meshes) beside the film body (RIGHT), from the player's seat, each still whole", common + [
      "LEFT: castShadow is off on the skin mesh, switched off by the capture after loading because the file's node asks it (extras.castShadow = false); the game's loader as it stands lets it cast.",
      f"MEASURED on the crop of the next sheet (columns 880-1840, rows 300-1260): {100 * float((d_rf > 30).mean()):.1f} % of pixels differ between the two tiers by more than 30 (sum of 3 channels); median difference {int(np.median(d_rf))}."], 2.0)
sheet("sheet_rough_film_crop.jpg", [(rj.crop(box), f"ROUGH, joined: {line(cj)}"), (fi.crop(box), f"FILM: {line(cf)}")],
      "Pass 5: the same pair, cropped to Sal at one pixel for one", common + [
      "Crop: columns 880-1840, rows 300-1260 of both stills.", f"MEASURED: {100 * float((d_rf > 30).mean()):.1f} % of the crop's pixels differ by more than 30 (sum of 3 channels); median difference {int(np.median(d_rf))}."], 1.0)
sheet("sheet_rough_five_joined_crop.jpg", [(r5.crop(box), f"ROUGH, five meshes (Passes 2-4), body {sha(c5)}...: {line(c5)}"), (rj.crop(box), f"ROUGH, joined (Pass 5), body {sha(cj)}...: {line(cj)}")],
      "Pass 5: the rough body of Passes 2 to 4 (LEFT, five meshes, GEN_JOIN=0) beside the joined rough body (RIGHT)", common + [
      "LEFT: the hand-built shirt's front panel lies over the generated suit. It was in the rough files since Pass 2 and was not drawn from the seat before this pass.",
      "RIGHT: the hand-built pieces the jacket hid are read at points 3 mm apart; the front panel is taken out whole, as on the film tier.",
      f"MEASURED on this crop: {100 * float((d_5 > 30).mean()):.1f} % of pixels differ by more than 30 (sum of 3 channels). Whole still, joined body with the skin's shadow off against on: {100 * float((d_cast > 30).mean()):.2f} % differ by more than 30, largest difference {int(d_cast.max())}."], 1.0)
json.dump(dict(codeCommit=commit, crop=list(box),
               roughJoinedAgainstFilmCrop=dict(shareOver30=round(float((d_rf > 30).mean()), 4), median=int(np.median(d_rf))),
               roughJoinedAgainstFiveMeshCrop=dict(shareOver30=round(float((d_5 > 30).mean()), 4), median=int(np.median(d_5))),
               skinShadowOffAgainstOnWholeStill=dict(shareOver30=round(float((d_cast > 30).mean()), 5), largest=int(d_cast.max())),
               lines={k: c["stills"]["rest"]["bodyLine"] for k, c in (("rough_joined", cj), ("rough_joined_as_loaded", cl), ("film", cf), ("rough_five", c5))},
               wholeFrameDraws={k: c["stills"]["rest"]["draws"] for k, c in (("rough_joined", cj), ("rough_joined_as_loaded", cl), ("film", cf), ("rough_five", c5))},
               bodyFiles={k: c["files"]["body"]["sha256"] for k, c in (("rough_joined", cj), ("film", cf), ("rough_five", c5))}), open(os.path.join(out, "pair.json"), "w"), indent=1)
