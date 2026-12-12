# gt_read.py -- the ONE read-only run granted by the lead's B7206 (1); its rule, limits, forecast and bound are gt_words.txt (commit 578420b1),
# pushed before this file was written. It reads the two placed head files, my two placed seat stills' geo.json and my two weights files,
# all for reading only; it writes no file, makes nothing, draws nothing; it prints. No list is cut. The function lay is lining_px.py's own
# (commit 76f057b0), line for line. The film file, 9,989,532 B (spare 10,468 B), is read only.
# use: bash /dev/shm/fold2_sheet/fold2_capped.sh /dev/shm/join1/gt_read.py        (cwd = the clone)
import sys, os, io, time, shutil, signal, hashlib, json, struct
sys.dont_write_bytecode = True
BOUND = int(sys.argv[1]) if len(sys.argv) > 1 else 20; free = shutil.disk_usage("/").free // (1024 * 1024); t00 = time.time()
mem = [int(l.split()[1]) // 1024 for l in open("/proc/meminfo") if l.startswith("MemAvailable")][0]
def stopb(sig, frm):
    print("STOPPED BY THE TOOL'S OWN ALARM AT ITS BOUND OF %d s (%.1f s). What is printed above is all that was read." % (BOUND, time.time() - t00)); sys.stdout.flush(); os._exit(9)
signal.signal(signal.SIGALRM, stopb); signal.alarm(BOUND)
print("gt_read.py | the bound %d s | at the start root free %d MB, memory available %d MB (no run with either under 1,640 MB), /dev/shm %d MB" % (BOUND, free, mem, shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
if free < 1640 or mem < 1640: print("NOT RUN: root's free disk or the memory available reads under 1,640 MB."); sys.exit(3)
import numpy as np
from PIL import Image
sys.path.insert(0, "/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo")
import mouth_read as M
S = "/dev/shm/join1/lining_stills"; W, H = 1280, 720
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
def s3(v, f="%.2f"):
    v = np.asarray(v, float)
    return "none" if v.size == 0 else (f + ", " + f + ", " + f) % (v.min(), float(np.median(v)), v.max())
def flat(d, pre=""):
    out = {}
    for k, v in d.items():
        if isinstance(v, dict): out.update(flat(v, pre + k + "."))
        else: out[pre + k] = v
    return out
def weld(P, part):
    key = {}; return np.array([key.setdefault((int(part[i]),) + tuple(np.round(P[i] * 1e6).astype(np.int64)), i) for i in range(len(P))])
def vnorm(P, T, wid):
    fn = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]); acc = np.zeros((len(P), 3))
    for k in range(3): np.add.at(acc, wid[T[:, k]], fn)
    v = acc[wid]; ln = np.linalg.norm(v, axis=1); ln[ln == 0] = 1.0; return v / ln[:, None]
def ang(a, b):
    la = np.linalg.norm(a, axis=1); lb = np.linalg.norm(b, axis=1); la[la == 0] = 1.0; lb[lb == 0] = 1.0
    return np.degrees(np.arccos(np.clip((a * b).sum(1) / (la * lb), -1.0, 1.0)))
def texel(img, uv):
    hh, ww = img.shape[:2]; x = np.clip(np.floor(uv[:, 0] * ww).astype(int), 0, ww - 1); y = np.clip(np.floor(uv[:, 1] * hh).astype(int), 0, hh - 1); return img[y, x].astype(float)
PARTS = ((4, "gums"), (3, "tongue")); KEEP = {}; MATS = {}
for tier, path in (("rough", "public/assets/men/vince-head.rough.glb"), ("film", "public/assets/men/vince-head.film.glb")):
    raw = open(path, "rb").read(); jl = struct.unpack_from("<I", raw, 12)[0]; b0 = 20 + jl + 8
    g = M.load(path); j = g["json"]; h = g["head"]; nd = h["node"]; pr = j["meshes"][nd["mesh"]]["primitives"][0]; at = pr["attributes"]
    part = np.asarray(h["part"]); T = np.asarray(h["T"]).astype(np.int64).reshape(-1, 3); P0 = np.asarray(h["P"], float); tp = part[T]
    print("TIER %s | %s | %d B | sha256 %s | the head: %d points, %d triangles | attributes: %s | targets: %d, the first holds %s" % (tier, path, len(raw), hashlib.sha256(raw).hexdigest(), len(part), len(T), ", ".join(sorted(at)), len(pr.get("targets", [])), sorted(pr["targets"][0]) if pr.get("targets") else "none"))
    mat = j["materials"][pr["material"]]; MATS[tier] = flat(mat)
    print("  G1. the head's material, whole: %s" % json.dumps(mat, sort_keys=True))
    pbr = mat.get("pbrMetallicRoughness", {}); IM = {}
    for nm, ti in (("the base colour", pbr.get("baseColorTexture")), ("the normal picture", mat.get("normalTexture")), ("the metallicRoughness picture", pbr.get("metallicRoughnessTexture")), ("the occlusion picture", mat.get("occlusionTexture")), ("the emissive picture", mat.get("emissiveTexture"))):
        if ti is None: print("      %s: the material names none" % nm); continue
        im = j["images"][j["textures"][ti["index"]]["source"]]; bv = j["bufferViews"][im["bufferView"]]; data = raw[b0 + bv.get("byteOffset", 0): b0 + bv.get("byteOffset", 0) + bv["byteLength"]]
        pic = Image.open(io.BytesIO(data)); mode = pic.mode; arr = np.asarray(pic.convert("RGB")); tc = "TEXCOORD_%d" % ti.get("texCoord", 0)
        print("      %s: image \"%s\" | %s | %d B | %d x %d px | as stored its mode is %s, read here as RGB | by %s%s" % (nm, im.get("name"), im.get("mimeType"), len(data), arr.shape[1], arr.shape[0], mode, tc, "" if tc in at else " WHICH THE HEAD DOES NOT HOLD"))
        IM[nm] = (arr, g["acc"](at[tc]).astype(float) if tc in at else None)
    mf = float(pbr.get("metallicFactor", 1.0)); rf = float(pbr.get("roughnessFactor", 1.0))
    if "the metallicRoughness picture" in IM:
        a = IM["the metallicRoughness picture"][0]; print("      the whole metallicRoughness picture: the share of its texels with B over 0: %.4f | its B least, middle, greatest: %s | its G: %s" % (float((a[:, :, 2] > 0).mean()), s3(a[:, :, 2], "%.0f"), s3(a[:, :, 1], "%.0f")))
    C = g["acc"](at["COLOR_0"]).astype(float)[:, :3]; N = g["acc"](at["NORMAL"]).astype(float); wid = weld(P0, part)
    wj = json.loads(open("%s/%s_placed/weights.jsonl" % (S, tier)).readline()); Pp = M.posed(g, wj["shapes"])
    print("  the pose by its source: %s/%s_placed/weights.jsonl | action %s, line %s, tick %s | %d shapes, of them %d the file holds" % (S, tier, wj.get("action"), wj.get("lineId"), wj.get("tick"), len(wj["shapes"]), sum(1 for k in wj["shapes"] if k in h["names"])))
    a0 = ang(N, vnorm(P0, T, wid)); a1 = ang(N, vnorm(Pp, T, wid))
    bl = (nd.get("extras") or {}).get("skinBehindTheLips"); behind = np.zeros(len(part), bool); behind[np.asarray(bl, int)] = True
    sk = (tp == 0).all(1); Gt = wid[T[sk]]; sbg = np.zeros(len(part), bool); np.logical_or.at(sbg, wid, behind); mixed = Gt[sbg[Gt].any(1) & ~sbg[Gt].all(1)]
    line = np.zeros(len(part), bool); line[mixed.ravel()] = True; line = line[wid] & sbg[wid] & (part == 0); LP = Pp[line]
    print("  G4. the lips' line: %d points of the %d the file names | at my pose its mean z %.2f; the skin's z from %.2f to %.2f (the file's units times 1,000)" % (int(line.sum()), int(behind.sum()), LP[:, 2].mean() * 1000, Pp[part == 0][:, 2].min() * 1000, Pp[part == 0][:, 2].max() * 1000))
    f = "%s/%s_placed/vince_%s_seat_laugh_t60.png.geo.json" % (S, tier, tier); geo = json.load(open(f)); hm = [m for m in geo["meshes"] if m["name"] == "head"]
    same = len(hm) == 1 and hm[0]["points"] == len(part) and hm[0]["indexCount"] == T.size and hm[0]["indexSum"] == int(T.sum()); wins = np.zeros(len(T), bool)
    print("  the seat's map: %s | the page's head mesh is the file's by its points' count, its triangle list's length and sum: %s" % (f, "YES" if same else "NO: THE SEEN ARE NOT READ"))
    if same:
        zbuf = np.full((H, W), np.inf); own = np.zeros((H, W), np.int32)
        for mi, m in enumerate(geo["meshes"]):
            ndc = np.array(m["ndc"], float).reshape(-1, 3)
            if m["name"] == "head": tris = T; cd = np.arange(len(T), dtype=np.int32) + 1
            else: tris = np.array(m["index"] or [], np.int64).reshape(-1, 3); cd = np.full(len(tris), -(mi + 1), np.int32)
            if not m.get("visible", True): continue
            side = m["side"] if m["side"] in (0, 1, 2) else 2; lay(tris, ndc, side, m["det"], zbuf, own, cd)
        wins[np.unique(own[own > 0]) - 1] = True
    KEEP[tier] = {}
    for q, qn in PARTS:
        sel = part == q; n = int(sel.sum()); K = {"P0": P0[sel], "N": N[sel]}; KEEP[tier][q] = K
        print("  PART %d (%s): %d points | COLOR_0's middle: %s" % (q, qn, n, ", ".join("%.0f" % x for x in np.median(C[sel], axis=0))))
        for nm in ("the base colour", "the normal picture", "the metallicRoughness picture"):
            if nm not in IM or IM[nm][1] is None: print("    G2. %s: NOT READ at the points" % nm); continue
            tx = texel(IM[nm][0], IM[nm][1][sel]); K[nm] = np.median(tx, axis=0)
            print("    G2. %s at the points, least, middle, greatest: R %s | G %s | B %s" % (nm, s3(tx[:, 0], "%.0f"), s3(tx[:, 1], "%.0f"), s3(tx[:, 2], "%.0f")))
            if nm == "the metallicRoughness picture":
                ro = rf * tx[:, 1] / 255.0; me = mf * tx[:, 2] / 255.0; K["rough"] = float(np.median(ro)); K["metal"] = float(np.median(me)); K["metalmax"] = float(me.max())
                print("    G2. roughness (factor %.3f times G), least, middle, greatest: %s | metalness (factor %.3f times B): %s" % (rf, s3(ro, "%.3f"), mf, s3(me, "%.3f")))
        K["a1"] = float(np.median(a1[sel]))
        print("    G3. stored NORMAL against the surface's own, degrees, least, middle, greatest: at rest %s (over 20: %d, over 90: %d) | at my pose %s (over 20: %d, over 90: %d)" % (s3(a0[sel]), int((a0[sel] > 20).sum()), int((a0[sel] > 90).sum()), s3(a1[sel]), int((a1[sel] > 20).sum()), int((a1[sel] > 90).sum())))
        Q = Pp[sel]; D = np.sqrt(((Q[:, None, :] - LP[None, :, :]) ** 2).sum(-1)); nr = D.argmin(1); da = D.min(1) * 1000.0; db = (LP[nr, 2] - Q[:, 2]) * 1000.0
        tw = wins & (tp == q).any(1); seen = np.zeros(len(part), bool); seen[T[tw].ravel()] = True; seen &= sel; ss = seen[sel]; K["db"] = float(np.median(db[ss])) if ss.any() else None
        print("    G4. at my pose, all %d points: (a) mm to the nearest point of the line: %s | (b) that line point's z less the point's z: %s | the part's mean z %.2f" % (n, s3(da), s3(db), Q[:, 2].mean() * 1000))
        print("    G4. THE SEEN (points of the part in the %d triangles that hold a point of the part and win a px from the seat): %d points: (a) %s | (b) %s" % (int(tw.sum()), int(ss.sum()), s3(da[ss]), s3(db[ss])))
print("G1, tier against tier, the head's material field by field:")
for k in sorted(set(MATS["rough"]) | set(MATS["film"])):
    a = MATS["rough"].get(k, "not held"); b = MATS["film"].get(k, "not held"); print("    %s: rough %s | film %s | %s" % (k, json.dumps(a), json.dumps(b), "the same" if a == b else "DIFFERS"))
print("G3, tier against tier: for each film point the nearest rough point of the same part at rest:")
for q, qn in PARTS:
    A = KEEP["film"][q]; B = KEEP["rough"][q]; D = np.sqrt(((A["P0"][:, None, :] - B["P0"][None, :, :]) ** 2).sum(-1)); nr = D.argmin(1); aa = ang(A["N"], B["N"][nr])
    print("    %s: mm between them, least, middle, greatest: %s | degrees between their stored normals: %s (over 20: %d of %d)" % (qn, s3(D.min(1) * 1000.0), s3(aa), int((aa > 20).sum()), len(aa)))
print("MY LIMITS, each for gums and for tongue (rough's middle, film's middle):")
VERD = {}
def lim(tag, key, tol, chan=False):
    un = False; said = []
    for q, qn in PARTS:
        a = KEEP["rough"][q].get(key); b = KEEP["film"][q].get(key)
        if a is None or b is None: said.append("%s NOT READ" % qn); un = None if un is False else un; continue
        d = float(np.abs(np.asarray(a, float) - np.asarray(b, float)).max()); said.append("%s %s, %s (apart %.3f)" % (qn, np.round(np.asarray(a, float), 3).tolist(), np.round(np.asarray(b, float), 3).tolist(), d))
        if d > tol: un = True
    VERD[tag] = un; print("    %s (more than %s apart is UNLIKE): %s: %s" % (tag, tol, "; ".join(said), "UNLIKE" if un is True else "ALIKE" if un is False else "NOT READ"))
lim("L1 metalness", "metal", 0.02); lim("L2 roughness", "rough", 0.02); lim("L3 the base colour's texel", "the base colour", 2); lim("L4 the normal picture's texel", "the normal picture", 4); lim("L5 stored normals, the middle angle at my pose", "a1", 5); lim("L6 depth, the middle of (b) for THE SEEN", "db", 1.0)
print("THE FORECAST, line by line:")
r0 = all(KEEP["rough"][q].get("metalmax") == 0 for q, _ in PARTS); fm = KEEP["film"][4].get("metal")
print("    L1 UNLIKE: %s | rough's metalness 0 at every point: %s | film's middle over 0 for the gums: %s (%s)" % ("HELD" if VERD["L1 metalness"] is True else "NOT HELD", "HELD" if r0 else "NOT HELD", "HELD" if fm is not None and fm > 0 else "NOT HELD", fm))
print("    L5 ALIKE: %s | L6 ALIKE: %s" % ("HELD" if VERD["L5 stored normals, the middle angle at my pose"] is False else "NOT HELD", "HELD" if VERD["L6 depth, the middle of (b) for THE SEEN"] is False else "NOT HELD"))
print("ended in %.1f s. No file was written; nothing was made or drawn." % (time.time() - t00))
