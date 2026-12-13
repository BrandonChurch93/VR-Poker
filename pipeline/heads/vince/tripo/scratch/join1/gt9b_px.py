# gt9b_px.py -- gt9_px.py (6be3ba33) with ONE fault mended before any run of either: gt9_px.py took the lines 9 to 37 of gt5_px.py, which end two lines inside lay(); this file takes 9 to 40, the whole of lay(). Pushed BEFORE the start; gt9_px.py is not run.
# gt9_px.py -- the count after the ONE film start of the lead's B7351 (3), and the sheet of its (6); the measure, the forecast and the
# bound are gt9_words.txt (3c4ba226), pushed before any tool of it existed; this file is pushed BEFORE the start. Its lines down to
# the end of the function lay() are gt5_px.py's (ddb2e689) but for the tool's name in its first print and its bound's default (120 s:
# eight stills read and one sheet written). It reads this start's eight stills with their geo.json and each run's men.jsonl and
# shade.jsonl, for reading only; it writes ONE file, /dev/shm/join1/gt9_sheet.png (no file of the tree); it prints. No list is cut.
# use: bash /dev/shm/fold2_sheet/fold2_capped.sh /dev/shm/join1/gt9_px.py        (cwd = the clone)
import sys, os, time, shutil, signal, hashlib, json
sys.dont_write_bytecode = True
BOUND = int(sys.argv[1]) if len(sys.argv) > 1 else 120; free = shutil.disk_usage("/").free // (1024 * 1024); t00 = time.time()
mem = [int(l.split()[1]) // 1024 for l in open("/proc/meminfo") if l.startswith("MemAvailable")][0]
def stopb(sig, frm):
    print("STOPPED BY THE TOOL'S OWN ALARM AT ITS BOUND OF %d s (%.1f s). What is printed above is all that was read." % (BOUND, time.time() - t00)); sys.stdout.flush(); os._exit(9)
signal.signal(signal.SIGALRM, stopb); signal.alarm(BOUND)
print("gt9b_px.py | the bound %d s | at the start root free %d MB, memory available %d MB (no run with either under 1,640 MB), /dev/shm %d MB" % (BOUND, free, mem, shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
if free < 1640 or mem < 1640: print("NOT RUN: root's free disk or the memory available reads under 1,640 MB."); sys.exit(3)
import numpy as np
from PIL import Image
sys.path.insert(0, "/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo")
import mouth_read as M
W, H = 1280, 720
sha = lambda p: hashlib.sha256(open(p, "rb").read()).hexdigest()
def lay(tris, ndc, side, det, zbuf, own, code):
    """tris (n,3) point numbers, ndc (m,3): every triangle laid on the px grid, the nearest at a px's middle wins; returns the count laid, dropped for its back, dropped for a point outside the depth's range"""
    X = (ndc[:, 0] + 1) * (W / 2); Y = (1 - ndc[:, 1]) * (H / 2); Z = ndc[:, 2]; laid = back = out = 0
    a = ndc[tris]; area = (a[:, 1, 0] - a[:, 0, 0]) * (a[:, 2, 1] - a[:, 0, 1]) - (a[:, 2, 0] - a[:, 0, 0]) * (a[:, 1, 1] - a[:, 0, 1]); front = area * det > 0
    okz = np.isfinite(a).all(axis=(1, 2)) & (np.abs(a[:, :, 2]) <= 1).all(axis=1)
    for k in range(len(tris)):
        if not okz[k]: out += 1; continue
        if area[k] == 0 or (side == 0 and not front[k]) or (side == 1 and front[k]): back += 1; continue
        i0, i1, i2 = tris[k]; x0, y0, x1, y1, x2, y2 = X[i0], Y[i0], X[i1], Y[i1], X[i2], Y[i2]
        ja = max(int(np.ceil(min(x0, x1, x2) - 0.5)), 0); jb = min(int(np.floor(max(x0, x1, x2) - 0.5)), W - 1); ia = max(int(np.ceil(min(y0, y1, y2) - 0.5)), 0); ib = min(int(np.floor(max(y0, y1, y2) - 0.5)), H - 1)
        if ja > jb or ia > ib: continue
        px = np.arange(ja, jb + 1) + 0.5; py = (np.arange(ia, ib + 1) + 0.5)[:, None]; d = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0)
        if d == 0: continue
        w1 = ((px - x0) * (y2 - y0) - (x2 - x0) * (py - y0)) / d; w2 = ((x1 - x0) * (py - y0) - (px - x0) * (y1 - y0)) / d; w0 = 1 - w1 - w2
        z = w0 * Z[i0] + w1 * Z[i1] + w2 * Z[i2]; zb = zbuf[ia:ib + 1, ja:jb + 1]; hit = (w0 >= 0) & (w1 >= 0) & (w2 >= 0) & (z < zb)
        if hit.any(): zb[hit] = z[hit]; own[ia:ib + 1, ja:jb + 1][hit] = code[k]; laid += 1
    return laid, back, out
O = "/dev/shm/join1"; LUM = lambda a: 0.2126 * a[:, :, 0] + 0.7152 * a[:, :, 1] + 0.0722 * a[:, :, 2]
MEN = {"Sal": ("sal", "sal055", "sal035", "world.light.man-top-sal"), "Donnie": ("donnie", "don055", "don035", "world.light.man-top-donnie")}
ASK = {"sal055": 0.55, "sal035": 0.35, "don055": 0.55, "don035": 0.35}; TOPS = ("world.light.man-top-sal", "world.light.man-top-vince", "world.light.man-top-donnie")
def still(man, side, view): return "%s/gt9_stills/film_%s/%s_film_%s_rest.png" % (O, side, MEN[man][0], view)
print("THE READ BACK (each run's men.jsonl and shade.jsonl, every line):")
s2 = True; s3 = True; MJ = {}
for man in MEN:
    for side in MEN[man][1:3]:
        MJ[side] = []
        for nm in ("men.jsonl", "shade.jsonl"):
            p = "%s/gt9_stills/film_%s/%s" % (O, side, nm)
            if not os.path.exists(p): print("  %s %s: %s is not there" % (man, side, p)); s2 = False; s3 = False; continue
            for ln in open(p):
                if not ln.strip(): continue
                j = json.loads(ln)
                if nm == "men.jsonl":
                    MJ[side].append(j); print("  %s %s | %s | the flag %s | the named light reads %s | set by the drawer (name, found, laid): %s | tick %s | the three men (action, line, line since): %s" % (man, side, os.path.basename(j["cell"]), j.get("flag"), j.get("reads"), j.get("set"), j.get("tick"), j.get("men")))
                    if j.get("reads") != ASK[side]: s2 = False
                    me = (j.get("men") or {}).get(man) or {}
                    if not (me.get("action") == "idle" and me.get("lineId") is None): s3 = False
                else:
                    st = dict((l[0], l[2]) for l in j.get("lights") or []); print("  %s %s | %s | lights that cast (name, strength, shadow's strength, px): %s" % (man, side, os.path.basename(j["cell"]), j.get("lights")))
                    if not (all(st.get(t) == (ASK[side] if t == MEN[man][3] else 0.55) for t in TOPS) and st.get("world.light.lamp") == 1): s2 = False
        if len(MJ[side]) != 2: s2 = False; s3 = False
    a, b = MEN[man][1:3]
    if [j.get("men") for j in MJ[a]] != [j.get("men") for j in MJ[b]]: s3 = False
print("  S2 (in every still the named light reads the flag's number, the other two top lights 0.55, the lamp 1): %s" % ("HELD" if s2 else "NOT HELD"))
print("  S3 (the laid man idle with no line in both his runs; all three men read the same in his two runs): %s" % ("HELD" if s3 else "NOT HELD"))
def headmap(p):
    geo = json.load(open(p + ".geo.json"))
    if geo.get("error"): print("    %s: its geo.json holds an error: %s" % (p, geo["error"])); return None
    zbuf = np.full((H, W), np.inf); own = np.zeros((H, W), np.int16); allp = []; names = []
    for mi, m in enumerate(geo["meshes"]):
        ndc = np.array(m["ndc"], float).reshape(-1, 3); tris = np.array(m["index"] or [], np.int64).reshape(-1, 3); allp.append(ndc)
        names.append("%s: %d points, %d triangles%s" % (m["name"], len(ndc), len(tris), "" if m.get("visible", True) else " (not visible, not laid)"))
        if not m.get("visible", True) or not len(tris): continue
        side = m["side"] if m["side"] in (0, 1, 2) else 2; lay(tris, ndc, side, m["det"], zbuf, own, np.full(len(tris), 1 + mi, np.int16))
    a = np.concatenate(allp); a = a[np.isfinite(a).all(axis=1)]; outp = int(((np.abs(a[:, 0]) > 1) | (np.abs(a[:, 1]) > 1)).sum())
    print("    %s | %d B | sha256 %s" % (p, os.path.getsize(p), sha(p)))
    print("      the node asked %s, found as %s with children %s | meshes under it: %s" % (geo.get("node"), geo.get("nodeName"), geo.get("nodeChildren"), "; ".join(names)))
    print("      points of these meshes outside the picture: %d of %d | columns %.1f to %.1f, rows %.1f to %.1f (%.0f by %.0f px) | px where one of them is the nearest: %d" % (outp, len(a), (a[:, 0].min() + 1) * 640, (a[:, 0].max() + 1) * 640, (1 - a[:, 1].max()) * 360, (1 - a[:, 1].min()) * 360, (a[:, 0].max() - a[:, 0].min()) * 640, (a[:, 1].max() - a[:, 1].min()) * 360, int((own > 0).sum())))
    return own, np.asarray(Image.open(p).convert("RGB")).astype(np.int16)
print("THE MEASURE (gt9_words.txt): each man's control (0.55) and his run at 0.35, the px of his own head and the px outside it:")
s4 = True; S5 = {}
for man in MEN:
    a, b = MEN[man][1:3]
    for view in ("seat", "head"):
        print("  %s, view %s:" % (man, view)); A = headmap(still(man, a, view)); B = headmap(still(man, b, view))
        if A is None or B is None: print("    NOT READ"); s4 = False; continue
        same = bool(np.array_equal(A[0], B[0])); s4 = s4 and same; hd = A[0] > 0; d = (A[1] != B[1]).any(axis=2); dm = np.abs(A[1] - B[1]).max(axis=2); LA = LUM(A[1]); LB = LUM(B[1])
        for nm, mk in (("ON HIS HEAD", hd), ("OUTSIDE HIS HEAD", ~hd)):
            n = int(mk.sum())
            print("    %s (%d px): %d px differ from his control (the greatest difference %d) | px under luma 32: %d at 0.55, %d at 0.35 | the mean of luma: %.2f at 0.55, %.2f at 0.35" % (nm, n, int((d & mk).sum()), int(dm[mk].max()) if n else 0, int((LA[mk] < 32).sum()), int((LB[mk] < 32).sum()), float(LA[mk].mean()) if n else 0, float(LB[mk].mean()) if n else 0))
        print("    the head's map px for px the same in his two runs: %s" % ("YES" if same else "NO"))
        if view == "seat": S5[man] = (int((d & hd).sum()), int(dm[hd].max()) if hd.any() else 0, float(LA[hd].mean()) if hd.any() else 0, float(LB[hd].mean()) if hd.any() else 0)
print("THE FORECAST'S LINES read here (S1 and S6 are the start's print's):")
print("  S4 (the head's map the same in a man's two runs, both views): %s" % ("HELD" if s4 else "NOT HELD"))
for man in MEN:
    if man not in S5: print("  S5 %s: NOT READ" % man); continue
    n, g, m0, m1 = S5[man]
    print("  S5 %s at the seat, on his head: %d px differ (more than 0: %s%s) | the greatest difference %d (40 or less: %s) | the mean of luma %.2f to %.2f (not lower and not more than 3.0 over: %s)" % (man, n, "HELD" if n > 0 else "NOT HELD", "" if n > 0 else ": THIS MAN IS NOT READ, the number did not reach the picture", g, "HELD" if g <= 40 else "NOT HELD", m0, m1, "HELD" if 0 <= m1 - m0 <= 3.0 else "NOT HELD"))
print("THE SHEET (B7351 (6)): for the lead's eye, no proof, to no reader:")
try:
    from PIL import ImageDraw, ImageFont
    try: font = ImageFont.load_default(size=30)
    except Exception: font = ImageFont.load_default()
    LBL = 48; GAP = 16; cells = (("Sal", "sal055"), ("Sal", "sal035"), ("Donnie", "don055"), ("Donnie", "don035")); SW = 4 * W + 3 * GAP; SHH = 2 * (LBL + H) + GAP
    sheet = Image.new("RGB", (SW, SHH), (40, 40, 40)); dr = ImageDraw.Draw(sheet)
    for bi, view in enumerate(("seat", "head")):
        for ci, (man, side) in enumerate(cells):
            X = ci * (W + GAP); Y = bi * (LBL + H + GAP)
            dr.text((X + 8, Y + 6), "%s at rest | %s view | his top light's shadow %.2f%s | run %d" % (man, view, ASK[side], " (control, as it stands)" if ASK[side] == 0.55 else " (page only)", ci + 1), fill=(255, 255, 255), font=font)
            sheet.paste(Image.open(still(man, side, view)).convert("RGB"), (X, Y + LBL))
    SP = O + "/gt9_sheet.png"; sheet.save(SP, optimize=False, compress_level=9)
    print("    %s | %d B | sha256 %s | %d by %d px | band 1 the four seat stills at drawn size, band 2 the four head stills at drawn size; left to right Sal 0.55, Sal 0.35, Donnie 0.55, Donnie 0.35; each cell's name is in the strip over it; no copy of an approved picture is in it" % (SP, os.path.getsize(SP), sha(SP), SW, SHH))
except Exception as e:
    print("    THE SHEET WAS NOT WRITTEN: %s: %s" % (type(e).__name__, e))
print("ended in %.1f s. One file was written, /dev/shm/join1/gt9_sheet.png; no file of the tree; nothing else was made; nothing was drawn." % (time.time() - t00))
