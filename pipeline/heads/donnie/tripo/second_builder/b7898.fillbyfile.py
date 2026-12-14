# B7898 2: the fill over the bounce BY FILE (config/look.json's lightGroups.fill and lightGroups.lamp.bounce, read in the tree given; three's hemisphere
# light: irradiance = strength * mix(ground, sky, 0.5 * up + 0.5), colours made linear). Per channel and in lightness under white, at several facings
# (up = the normal's part toward the ceiling). Beside the px read (0.1812 to 0.1818). Pushed BEFORE it is run. Reads one json, writes one json.
# usage: python3 -B b7898.fillbyfile.py TREE out.json [lamp level, 1 by default]
import sys, json
tree, outp = sys.argv[1], sys.argv[2]; lev = float(sys.argv[3]) if len(sys.argv) > 3 else 1.0
g = json.load(open(tree + "/config/look.json"))["lightGroups"]; f, l = g["fill"], g["lamp"]; b = l["bounce"]
def lin(h):
    v = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]; return [c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4 for c in v]
W = (0.2126, 0.7152, 0.0722); fs, fg, bs, bg = lin(f["sky"]), lin(f["ground"]), lin(b["sky"]), lin(b["ground"]); fi = f["live"]; bi = lev * l["baked"] * b["strength"]
out = {"what": "B7898 2: the fill over the bounce by file", "the fill: sky, ground, live strength": [f["sky"], f["ground"], fi], "the bounce: sky, ground, strength at this lamp level (level * baked * strength)": [b["sky"], b["ground"], round(bi, 4), lev, l["baked"], b["strength"]], "rows": {}}
for up in (-0.5, -0.25, 0.0, 0.25, 0.5, 0.75, 1.0):
    w = 0.5 * up + 0.5; F = [fi * (w * s + (1 - w) * g_) for s, g_ in zip(fs, fg)]; B = [bi * (w * s + (1 - w) * g_) for s, g_ in zip(bs, bg)]
    r = [round(a / c, 4) for a, c in zip(F, B)] + [round(sum(x * y for x, y in zip(W, F)) / sum(x * y for x, y in zip(W, B)), 4)]
    out["rows"]["up %+.2f" % up] = {"the fill over the bounce: red, green, blue, lightness under white": r, "the bounce's lightness under white": round(sum(x * y for x, y in zip(W, B)), 4)}
    print("up %+.2f" % up, "|", json.dumps(out["rows"]["up %+.2f" % up]))
json.dump(out, open(outp, "w"), indent=1)
