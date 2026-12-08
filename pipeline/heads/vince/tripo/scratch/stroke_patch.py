import json
R='/home/user/workspace/VR-Poker/pipeline/heads/vince/'
p=R+'maps.py'; s=open(p).read()
a='''    for _ in range(st["count"]):
        c = np.array([rng.uniform(-0.1, 0.1), rng.uniform(box["z"][0] + 0.02, box["z"][1] - 0.02)])
        a = rng.uniform(0, np.pi); L = rng.uniform(*st["lengthMm"]) * 1e-3
        pts = np.array([c - 0.5 * L * np.array([np.cos(a), np.sin(a)]), c + 0.5 * L * np.array([np.cos(a), np.sin(a)])])
        w = st["wideMm"] * 1e-3
        d = _line_field(X, Z, pts, 4 * w)
        h -= st["deepMm"] * 1e-3 * rng.uniform(0.5, 1.0) * np.exp(-(d / w) ** 2)
'''
assert a in s
s=s.replace(a,'''    for i_st in range(st["count"]):
        c = np.array([rng.uniform(-0.1, 0.1), rng.uniform(box["z"][0] + 0.02, box["z"][1] - 0.02)])
        a = rng.uniform(0, np.pi); L = rng.uniform(*st["lengthMm"]) * 1e-3
        pts = np.array([c - 0.5 * L * np.array([np.cos(a), np.sin(a)]), c + 0.5 * L * np.array([np.cos(a), np.sin(a)])])
        w = st["wideMm"] * 1e-3
        deep = st["deepMm"] * 1e-3 * rng.uniform(0.5, 1.0)
        if i_st in st.get("leftOut", []):                           # its numbers are drawn all the same, so every other stroke stays where it was
            continue
        d = _line_field(X, Z, pts, 4 * w)
        h -= deep * np.exp(-(d / w) ** 2)
''')
a='"strokes": st["count"], "lipsInsidePixels"'; assert a in s
s=s.replace(a,'"strokes": st["count"] - len(st.get("leftOut", [])), "lipsInsidePixels"')
open(p,'w').write(s)
p=R+'sculpt.json'; s=open(p).read()
i=s.index('"strokes": {"count": 110'); j=s.index('}',i); print(s[i:j+1])
a='"wideMm": 0.6, "deepMm": 0.12}'; assert a in s[i:j+1]
s=s[:i]+s[i:j+1].replace(a,'"wideMm": 0.6, "deepMm": 0.12, "leftOut": [3, 43], "leftOutNote": "strokes 3 and 43 (counted from 0 in the seeded order) crossed low on his left cheek, 69 and 71 mm out and 68 and 67 mm under the eye line, and read as one dent there; P2 shows none (lead\'s B580 (3)). Their random numbers are still drawn, so the other 108 lie where they lay"}')+s[j+1:]
open(p,'w').write(s); json.load(open(p)); print('ok')
