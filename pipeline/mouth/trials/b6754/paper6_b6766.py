#!/usr/bin/env python3
# paper6_b6766.py [--paper FILE]
# By file, no page, no draw (B6754 (6), B6766): gives the numbers that go on the paper of (6), each from a pushed
# print, a pushed paper, K's stills under /dev/shm (their bytes set first against the print's sha256 and against the
# blobs pushed on stills/mouth1 at 174c58fe9) or the tip's tree in the scratch clone. With --paper it then says, for
# each number, whether the paper holds it as printed here. Pushed before its numbers go on a paper (B6724 (2)).
# It names no cause, moves no bar and calls nothing MET.
import hashlib, json, math, os, re, struct, subprocess, sys, zlib
from pathlib import Path

W = Path("/home/user/workspace/VR-Poker"); T = W / "pipeline/mouth/trials"; D = Path("/dev/shm/mi/b6754/drawk")
K = json.loads((T / "b6754/out/k/print.json").read_text()); A = json.loads((T / "b6724/out/a/print.json").read_text()); B = json.loads((T / "b6724/out/b/print.json").read_text())
R74 = (T / "b6374/RESULT_b6374.md").read_text(); W74 = (T / "b6374/WORDS_b6374.md").read_text()
SEAT, AIM, STILLS, TIP = [0, 1.2, 0.9], [-0.7625, 1.225, 0.072], "174c58fe9", "0743e0b4e5e8990add0835022de9bcdd1b7c9ec5"
v, notes = {}, []

def decode(path, rows):
    b = Path(path).read_bytes(); p = 8; idat = []; wd = ht = bd = ct = il = 0
    while p < len(b):
        n, t = struct.unpack(">I4s", b[p:p + 8]); d = b[p + 8:p + 8 + n]
        if t == b"IHDR": wd, ht, bd, ct, _, _, il = struct.unpack(">IIBBBBB", d)
        elif t == b"IDAT": idat.append(d)
        elif t == b"IEND": break
        p += 12 + n
    if bd != 8 or ct not in (2, 6) or il != 0: raise SystemExit(f"{path}: not a png this reader reads")
    bpp = 4 if ct == 6 else 3; raw = zlib.decompress(b"".join(idat)); stride = wd * bpp; img = []; prev = bytearray(stride)
    for y in range(min(ht, rows)):
        o = y * (stride + 1); ft = raw[o]; line = bytearray(raw[o + 1:o + 1 + stride])
        if ft == 1:
            for x in range(bpp, stride): line[x] = (line[x] + line[x - bpp]) & 255
        elif ft == 2:
            for x in range(stride): line[x] = (line[x] + prev[x]) & 255
        elif ft == 3:
            for x in range(stride): line[x] = (line[x] + (((line[x - bpp] if x >= bpp else 0) + prev[x]) >> 1)) & 255
        elif ft == 4:
            for x in range(stride):
                a = line[x - bpp] if x >= bpp else 0; bb = prev[x]; c = prev[x - bpp] if x >= bpp else 0
                pp = a + bb - c; pa = abs(pp - a); pb = abs(pp - bb); pc = abs(pp - c)
                line[x] = (line[x] + (a if pa <= pb and pa <= pc else bb if pb <= pc else c)) & 255
        elif ft != 0: raise SystemExit(f"{path}: a filter {ft}")
        img.append(line); prev = line
    return {"w": wd, "h": ht, "bpp": bpp, "rows": img}

px = lambda im, x, y: list(im["rows"][y][x * im["bpp"]:x * im["bpp"] + 3])
git = lambda cwd, *a: subprocess.run(["git", "-C", str(cwd), *a], capture_output=True, text=True, env={**os.environ, "GIT_NO_LAZY_FETCH": "1"}).stdout.strip()
dist = lambda p, q: math.sqrt(sum((a - b) ** 2 for a, b in zip(p, q)))

# (a) the px of a whole still, the cameras, the seat's own camera
v["a.whole"] = f"{1080 * 1080:,}"
cams = K["cams"]; c2, c3 = cams["c2_seat_r20"], cams["c3_seat_l20"]
v["a.k3px"] = f"{c2['k3']['pxOfTheStillNotThePlains']} px at c2 and {c3['k3']['pxOfTheStillNotThePlains']} px at c3"
v["a.eyes"] = f"c2 {tuple(c2['eye'])}, {dist(c2['eye'], SEAT):.3f} m from the seat's eye; c3 {tuple(c3['eye'])}, {dist(c3['eye'], SEAT):.3f} m from it"
v["a.cameras"] = "c1 the seat's eye (0, 1.20, 0.90) at 70 degrees; c2 that eye 0.20 m right; c3 0.20 m left; c4 the draws' eye (0, 1.25, 0.898) at 70"
if v["a.cameras"] not in W74: notes.append("WORDS_b6374.md does not hold the cameras' line as written here")
m = re.search(r"px of parts 1 to 5 apart from the opening: (c1 (\d+), c2 (\d+), c3 (\d+), c4 (\d+)), against 0", R74)
if not m: raise SystemExit("RESULT_b6374.md holds no (D6) row as this script reads it")
v["a.d6"] = m.group(1); d6 = [int(m.group(i)) for i in (2, 3, 4, 5)]
v["a.d6less"] = f"c2 {d6[1] - c2['k3']['pxOfTheStillNotThePlains']}, c3 {d6[2] - c3['k3']['pxOfTheStillNotThePlains']}, c4 {d6[3]}"
half = math.tan(math.radians(35)) / 540; ang = math.degrees(math.atan(half))
v["a.angle"] = f"{ang:.4f} degrees ({ang * 60:.2f} minutes of arc)"
v["a.mm"] = f"{dist(c2['eye'], AIM):.3f} m (c2) and {dist(c3['eye'], AIM):.3f} m (c3) from the aim, so about {dist(c2['eye'], AIM) * half * 1000:.2f} mm and {dist(c3['eye'], AIM) * half * 1000:.2f} mm a px there"
# the four cells: the print's bytes, read again from the stills; the px against its eight neighbours with and without the triangle
for key, cam, names in (("c2_seat_r20", c2, ("b6754k_c2_plain.png", "b6754k_c2_less_triangle.png")), ("c3_seat_l20", c3, ("b6754k_c3_plain.png", "b6754k_c3_less_triangles.png"))):
    ims = {}
    for still, pushed in zip(("s1_plain", "s4_less"), names):
        f = D / f"{key}.{still}.png"; raw = f.read_bytes()
        if hashlib.sha256(raw).hexdigest() != cam["stills"][still]["sha256"]: notes.append(f"{f.name}: not the print's bytes")
        blob = hashlib.sha1(b"blob %d\0" % len(raw) + raw).hexdigest(); on = git(W, "ls-tree", STILLS, f"stills/mouth1/{pushed}")
        if blob not in on: notes.append(f"{pushed}: the blob on stills/mouth1 at {STILLS} is not this file's")
        ims[still] = decode(f, max(q["y"] for q in cam["cells"]) + 3)
    for q in cam["cells"]:
        x, y = q["x"], q["y"]; a, b = px(ims["s1_plain"], x, y), px(ims["s4_less"], x, y)
        if a != q["k3"]["plainPx"] or b != q["k3"]["withoutTheTrianglePx"]: notes.append(f"cell {q['n']}: the bytes here are not the print's")
        v[f"a.cell{q['n']}"] = f"cell {q['n']}, {key[:2]} ({x}, {y}), triangle {q['triangle']}: plain {a}, without the triangle {b}, less {[u - w_ for u, w_ in zip(a, b)]}"
        nb = [(x + dx, y + dy) for dy in (-1, 0, 1) for dx in (-1, 0, 1) if dx or dy]
        mean = lambda im: [round(sum(px(im, i, j)[c] for i, j in nb) / 8) for c in range(3)]
        m1, m4 = mean(ims["s1_plain"]), mean(ims["s4_less"])
        v[f"a.nb{q['n']}"] = f"cell {q['n']}: its eight neighbours' mean {m1} in the plain and {m4} without the triangle; the px less that mean {[u - w_ for u, w_ in zip(a, m1)]} in the plain and {[u - w_ for u, w_ in zip(b, m4)]} without"
unm = sorted({",".join(q["k5"]["quartersThatLeaveThePxThePlains"]) for c in (c2, c3) for q in c["cells"]})
v["a.k5"] = f"the quarter that leaves the px the plain's: {unm} at {sum(1 for c in (c2, c3) for q in c['cells'] if q['k5']['exactlyOneUnmoved'])} of 4"
# cells 5 and 6, which K did not draw: read A's and read B's pushed prints
a56 = {c["n"]: c for cc in A["cams"].values() for c in cc["cells"] if c["n"] in (5, 6)}; b56 = {c["n"]: c for cc in B["cams"].values() for c in cc["cells"] if c["n"] in (5, 6)}
v["a.cells56"] = "; ".join(f"cell {n}: read A's nearest level with green {(a56[n]['laysSkinM'] - a56[n]['nearestLevelWithGreenM']) * 1000:.2f} mm before the lay's skin; read B's whole colour 4 mm before it: {b56[n]['b2']}" for n in (5, 6))
# (b) the head's file
tree = git("/dev/shm/c79", "ls-tree", "-l", TIP, "pipeline/heads/vince/tripo/built/vince-head.rough.glb").split()
v["b.file"] = f"pipeline/heads/vince/tripo/built/vince-head.rough.glb, blob {tree[2][:8]}, {int(tree[3]):,} bytes" if len(tree) >= 5 else "NOT READ"
if K["asked"]["headGiven"]["bytes"] != (int(tree[3]) if len(tree) >= 5 else -1): notes.append("the head given by route is not the size of the tip's built rough head")
v["b.last"] = git("/dev/shm/c79", "log", "-1", "--format=%h of %ad", "--date=format:%b %-d", TIP, "--", "pipeline/heads/vince/tripo/built/vince-head.rough.glb") or "NOT READ"
ic = K["before"]["indexCount"]; per = 2 if K["before"]["indexArray"] == "Uint16Array" else 4
v["b.index"] = f"{ic:,} to {ic - 12:,} index numbers ({ic // 3:,} to {ic // 3 - 4:,} triangles; 12 numbers, {12 * per} bytes)"
v["b.drawn"] = f"index counts drawn in K: {c2['k3']['geo']['indexCount']:,} at c2 and {c3['k3']['geo']['indexCount']:,} at c3"
v["b.gate"] = f"c2 {c2['stills']['s1_plain']['sha256'][:16]} to {c2['stills']['s4_less']['sha256'][:16]}; c3 {c3['stills']['s1_plain']['sha256'][:16]} to {c3['stills']['s4_less']['sha256'][:16]}"
v["b.seconds"] = f"{K['seconds']} s for 20 stills"
# (c) other moments: what the prints hold
scan = K["scan"]; pool = [s for s in scan if s["action"] == "laugh"]; j = K["jawOfThePool"]
v["c.frames"] = f"{len(scan)} frames (0 to {scan[-1]['f']})"
v["c.pool"] = f"{len(pool)} frames with the action \"laugh\" (frames {j['firstFrameOfThePool']} to {j['lastFrameOfThePool']}), jawOpen {j['least']} to {j['greatest']}, the greatest at {j['framesAtTheGreatest']} frame(s)"
v["c.instant"] = f"frame {K['instant']['f']}"
lay = sorted((c["laysCornersM"][0] - c["laysSkinM"]) * 1000 for cc in A["cams"].values() for c in cc["cells"] if c["n"] <= 4)
v["c.lay"] = f"{lay[0]:.2f} to {lay[-1]:.2f} mm behind the skin"

for k, s in v.items(): print(f"paper6_b6766.py | {k} | {s}")
for n in notes: print(f"paper6_b6766.py | NOTE | {n}")
miss = 0
if "--paper" in sys.argv:
    text = " ".join(Path(sys.argv[sys.argv.index("--paper") + 1]).read_text().split())
    for k, s in v.items():
        ok = " ".join(s.split()) in text; miss += not ok
        print(f"paper6_b6766.py | {'OK ' if ok else 'NOT'} | the paper holds {k} as printed: {ok}")
    print(f"paper6_b6766.py | numbers the paper does not hold as printed: {miss} of {len(v)}; notes: {len(notes)}")
sys.exit(1 if miss or notes else 0)
