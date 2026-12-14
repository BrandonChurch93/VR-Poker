# B7816 3 (c): THE SETTINGS READ FOR PX AT THE TOP OF THE SCALE. By sum on my four placed pictures as they stood and my kept
# stills of the felt and the wrap (film at rest); the paint a factor on px before tone, the two lines of the light as fields
# carried by rest position, as b7803.light.py does. NO copy opened; no start, nothing painted. Rules and forecasts F163 to
# F167 in B7816_3_2_0. Pushed BEFORE it is run. It writes only its json.
# (1) four settings with the light as it stands: burnt px (a channel at 254 or over after the sum's tone) as a share of the
#     cheek box, the jaw box, the box under it; parts one, two, three's lightness with dark px out, and with burnt px out too.
# (2) 2,673 settings round the least: how many hold each way. (3) the three of the 8,910 on their own 99 paint pairs.
# usage: as b7803.light.py's (LIGHT.F0, LIGHT.F10, LIGHT.W, CELL.*), with TB= and RANGE3= as b7816.edge.py's.
import os, sys
here = os.path.dirname(os.path.abspath(__file__)); b8 = open(os.path.join(here, "b7803.light.py")).read().split("\n")
k0 = next(i for i, l in enumerate(b8) if l.startswith("import os, sys")); k2 = next(i for i, l in enumerate(b8) if l.startswith("RA = BcA | CcA"))
exec("\n".join(b8[k0:k2 + 1]))
out = {"what": "B7816 3 (c): the settings read for px at the top of the scale; by sum; no start, nothing painted, no copy opened"}; BURN = 254.0
TB = tuple(float(t) for t in arg["TB"].split(",")); d3 = json.load(open(arg["RANGE3"])); r3j = d3[[x for x in d3 if x.startswith("the ranges used")][0]]
RG = {s: [R1[s], R2[s], r3j[s][2]] for s in ("Rest", "Laugh")}; out["the ranges used: one, two, three's lightness"] = RG
enc = lambda q: encf(fwd(q)); r4 = lambda v: [None if t != t else round(float(t), 4) for t in v]; n4 = lambda t: None if t != t else round(float(t), 4)
def kp(e, bo):
    k = e[:, 1] >= 0.75 * np.median(e[:, 1])
    if bo: k = k & (e.max(-1) < BURN)
    return e[k].mean(0) if k.any() else np.full(3, np.nan)
def rd3(nb, nc, nt=None):
    v = [(nb[0] / nb[1]) / (nc[0] / nc[1]), (nb @ W) / (nc @ W)]
    if nt is not None: v.append((nc @ W) / (nt @ W))
    return [float(t) for t in v]
def room(st, v): return float(np.min([min(v[k] - RG[st][k][0], RG[st][k][1] - v[k]) for k in range(len(v))]))
bs = lambda e: round(float((e.max(-1) >= BURN).mean()), 4)
CE = {}
for name, spec in ((k[5:], c.split("|")) for k, c in arg.items() if k.startswith("CELL.")):
    pa = spec[0]; st = "Rest" if name.endswith("Rest") else "Laugh"
    if pa == arg["A"]: mp = mpA
    else: ride, mp, info = carry(pa)
    So = rd(pa); sp = mp["sp"] > 0.5; nr = ~(mp["rep"] > 0.5); Ms = [sp & inbox(mp["x"], mp["y"], BB), sp & inbox(mp["x"], mp["y"], CB) & nr, sp & inbox(mp["x"], mp["y"], TB) & nr]
    p = backl(lin(So)); G = []
    for m in Ms[:2]:
        d, j = kd.query(np.stack([mp["x"][m], mp["y"][m]], 1)); G.append((gfA[j], gwA[j]))
    CE[name] = (st, [p[m] for m in Ms], G, [int(m.sum()) for m in Ms])
names = list(CE); out["px of the cheek box, the jaw box, the box under, by picture"] = {n: CE[n][3] for n in names}
# (1)
def at(n, s, bo):
    st, PX, G, cnt = CE[n]; eb = enc(PX[0] * np.array([s[0], s[1], s[1]])); ec = enc(PX[1] * np.array([s[2], s[3], s[3]])); et = enc(PX[2])
    v = rd3(kp(eb, bo), kp(ec, bo), kp(et, bo)); return v, room(st, v), [bs(eb), bs(ec), bs(et)]
SETS = {"as they stand": [1.0, 1.0, 1.0, 1.0], "the least setting": [1.35, 1.65, 0.85, 1.0], "the nearest with both halves of the 134,640": [1.35, 1.65, 0.90, 1.0], "the least miss of the half, B7816 3 (b2)": [1.35, 1.65, 0.875, 0.9875]}
o1 = {}
for k, s in SETS.items():
    row = {"cheek red, cheek green-and-blue, jaw red, jaw green-and-blue": s}; ra = []; rb = []
    for n in names:
        v0, q0, b = at(n, s, False); v1, q1, _ = at(n, s, True); ra.append(q0); rb.append(q1)
        row[n] = {"burnt px, share of the cheek box, the jaw box, the box under": b, "one, two, three's lightness: dark px out": r4(v0), "the same with burnt px out too": r4(v1), "room: dark px out; burnt out too": r4([q0, q1])}
    row["least room over the four: dark px out; burnt out too"] = r4([np.min(ra), np.min(rb)]); row["holds the three on all four: dark px out; burnt out too"] = [bool(np.min(ra) >= 0), bool(np.min(rb) >= 0)]
    o1[k] = row; print(k, json.dumps(row))
out["(1) the light as it stands"] = o1
# (2)
CRg = np.round(np.arange(1.30, 1.4001, 0.01), 4); CGg = np.round(np.arange(1.60, 1.7001, 0.0125), 4); JRg = np.round(np.arange(0.83, 0.8701, 0.005), 4); JGg = np.round(np.arange(0.9875, 1.0126, 0.0125), 4); shape = (len(CRg), len(CGg), len(JRg), len(JGg))
def grid(bo):
    rm = []; bm = []
    for n in names:
        st, PX, G, cnt = CE[n]
        EB = [[enc(PX[0] * np.array([float(r), float(g_), float(g_)])) for g_ in CGg] for r in CRg]; bm.append(np.array([[float((e.max(-1) >= BURN).mean()) for e in row] for row in EB]))
        nb = np.array([[kp(e, bo) for e in row] for row in EB])[:, :, None, None, :]; nc = np.array([[kp(enc(PX[1] * np.array([float(r), float(g_), float(g_)])), bo) for g_ in JGg] for r in JRg])[None, None, :, :, :]; nt = kp(enc(PX[2]), bo)
        V = [(nb[..., 0] / nb[..., 1]) / (nc[..., 0] / nc[..., 1]), (nb @ W) / (nc @ W), (nc @ W) / (nt @ W)]
        rm.append(np.minimum.reduce([np.broadcast_to(np.minimum(v - RG[st][q][0], RG[st][q][1] - v), shape) for q, v in enumerate(V)]))
    return np.minimum.reduce(rm), np.maximum.reduce(bm)
g0, bm0 = grid(False); g1, _ = grid(True); g1 = np.where(np.isnan(g1), -9.0, g1)
def best(g):
    ix = tuple(int(t) for t in np.unravel_index(int(np.argmax(g)), shape)); return {"room": n4(g[ix]), "cheek red, cheek green-and-blue, jaw red, jaw green-and-blue": [float(CRg[ix[0]]), float(CGg[ix[1]]), float(JRg[ix[2]]), float(JGg[ix[3]])], "burnt share of the cheek box there, greatest of the four": n4(bm0[ix[0], ix[1]])}
out["(2) round the least setting"] = {"settings": int(g0.size), "hold the three, dark px out": int((g0 >= 0).sum()), "hold the three, burnt px out too": int((g1 >= 0).sum()), "hold both ways": int(((g0 >= 0) & (g1 >= 0)).sum()),
    "greatest room, dark px out": best(g0), "greatest room, burnt px out too": best(g1), "burnt share of the cheek box (greatest of the four) by cheek red, at cheek green-and-blue 1.65": {str(float(r)): n4(bm0[i, int(np.argmin(np.abs(CGg - 1.65)))]) for i, r in enumerate(CRg)}}
print(json.dumps(out["(2) round the least setting"]))
# (3) the three of the 8,910, parts one and two, on that run's 99 paint pairs (factors rounded to 3 places as it rounded them)
AR = np.round(np.arange(1.25, 1.35 + 1e-4, 0.0125), 3); AG = np.round(np.arange(0.975, 1.10 + 1e-4, 0.0125), 3); o3 = {}
def lit(n, f, w, ar, ag, bo):
    st, PX, G, cnt = CE[n]
    qb = np.clip(PX[0] * (1.0 + (f - 0.14) * G[0][0] + (w - 0.05) * G[0][1]), 0, None) * np.array([ar, ag, ag]); qc = np.clip(PX[1] * (1.0 + (f - 0.14) * G[1][0] + (w - 0.05) * G[1][1]), 0, None)
    eb, ec = enc(qb), enc(qc); v = rd3(kp(eb, bo), kp(ec, bo)); return v, room(st, v), bs(eb), bs(ec)
for f, w in ((0.48, 0.05), (0.51, 0.075), (0.52, 0.05)):
    h0 = []; h1 = []; b1 = -9.0
    for ar in AR:
        for ag in AG:
            q0 = min(lit(n, f, w, float(ar), float(ag), False)[1] for n in names); t1 = [lit(n, f, w, float(ar), float(ag), True)[1] for n in names]; q1 = -9.0 if any(t != t for t in t1) else min(t1); b1 = max(b1, q1)
            if q0 >= 0: h0.append([float(ar), float(ag), round(q0, 4)])
            if q1 >= 0: h1.append([float(ar), float(ag), round(q1, 4)])
    row = {"paint pairs": int(len(AR) * len(AG)), "that hold parts one and two on all four, dark px out (CHECK: the json says 1)": h0, "that hold with burnt px out too": h1, "the greatest room with burnt px out too": n4(b1), "at the paint as it stands: burnt share of the cheek box by picture": {n: lit(n, f, w, 1.0, 1.0, False)[2] for n in names}}
    for ar, ag, q in h0:
        row["at the pair %s, %s" % (ar, ag)] = {n: {"burnt share of the cheek box, the jaw box": list(lit(n, f, w, ar, ag, False)[2:]), "one, two: dark px out": r4(lit(n, f, w, ar, ag, False)[0]), "the same with burnt px out too": r4(lit(n, f, w, ar, ag, True)[0]), "room with burnt px out too": n4(lit(n, f, w, ar, ag, True)[1])} for n in names}
    o3["felt %s, wrap %s" % (f, w)] = row; print(f, w, json.dumps(row))
out["(3) the three of the 8,910"] = o3; out["seconds"] = round(time.time() - t0, 1); json.dump(out, open(fout, "w"), indent=1); print("seconds", out["seconds"])
