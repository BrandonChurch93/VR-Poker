"""rough_brow_normal.py: the tool of the trial "rough brow normal" (its bars: rough_brow_normal.bars.txt, written first).
  print <rough file>                         what the trial would write, from the file alone; writes nothing
  off   <rough file> <out.glb>               the OFF copy: normalTexture taken out of the head's material (for /tmp, never placed)
  paint <rough file> <out.glb>               the painted copy: patch (255,0,255), ring (0,255,255) on the colour picture (for /tmp, never placed)
  make  <rough file> <out folder>            the trial's rough file and its record
  check <rough file> <trial file>            bar B2, from the two files alone
  read  <painted still> <ON still> <OFF still> [<name>=<still> ...]    the measure D on stills of one eye; B0, B1, B3 where the stills are given
The box, the patch's points, triangles and texels are normal_map_patch.py's own (imported), so the patch is the first builder's."""
import json, struct, io, sys, os, hashlib, subprocess, numpy as np
from PIL import Image
sys.dont_write_bytecode = True; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import normal_map_patch as NP
S, RAMP, WIDE = 0.70, 0.0080, 0.0200
HERE = os.path.dirname(os.path.abspath(__file__))
def blob(b): return hashlib.sha1(b"blob %d\0" % len(b) + b).hexdigest()
def lum(a): return 0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2]
def head():
    try:
        c = subprocess.run(["git", "-C", HERE, "log", "-1", "--format=%H", "--", "rough_brow_normal.py"], capture_output=True, text=True).stdout.strip()
        d = subprocess.run(["git", "-C", HERE, "status", "--porcelain", "--", "rough_brow_normal.py", "normal_map_patch.py"], capture_output=True, text=True).stdout.strip()
        return "rough_brow_normal.py at commit %s, %s" % (c or "none yet", "zero +changes" if not d else "WITH CHANGES: " + d)
    except Exception as e: return "rough_brow_normal.py, commit unread (%s)" % e
def parts(p):
    raw = open(p, "rb").read(); jl = struct.unpack_from("<I", raw, 12)[0]; G = json.loads(raw[20:20 + jl]); b0 = 20 + jl + 8; return raw, G, b0
def view(raw, G, b0, vi):
    v = G["bufferViews"][vi]; o = b0 + v.get("byteOffset", 0); return raw[o:o + v["byteLength"]]
def swap(raw, G, b0, vi, newpic, edit=None):
    """the file with view vi's bytes replaced by newpic; every other view's bytes as they were (asserted)"""
    pad = lambda n: n + (-n % 4); bv = G["bufferViews"][vi]; jl = b0 - 28; binl = struct.unpack_from("<I", raw, 20 + jl)[0]; b = raw[b0:b0 + binl]
    a0 = bv.get("byteOffset", 0); a1 = a0 + pad(bv["byteLength"]); delta = pad(len(newpic)) - pad(bv["byteLength"]); nb = b[:a0] + newpic + b"\0" * (pad(len(newpic)) - len(newpic)) + b[a1:]
    G2 = json.loads(raw[20:20 + jl])
    for v in G2["bufferViews"]:
        if v.get("byteOffset", 0) > a0: v["byteOffset"] = v["byteOffset"] + delta
    G2["bufferViews"][vi]["byteLength"] = len(newpic); G2["buffers"][0]["byteLength"] = G2["buffers"][0]["byteLength"] + delta
    if edit: edit(G2)
    js = json.dumps(G2, separators=(",", ":")).encode(); js += b" " * (-len(js) % 4); nb += b"\0" * (-len(nb) % 4)
    new = b"glTF" + struct.pack("<II", 2, 12 + 8 + len(js) + 8 + len(nb)) + struct.pack("<I", len(js)) + b"JSON" + js + struct.pack("<I", len(nb)) + b"BIN\0" + nb; c0 = 20 + len(js) + 8
    for i, (va, vb) in enumerate(zip(G["bufferViews"], G2["bufferViews"])):
        y = new[c0 + vb.get("byteOffset", 0): c0 + vb.get("byteOffset", 0) + vb["byteLength"]]
        assert (y == newpic) if i == vi else (y == view(raw, G, b0, i)), i
    return new
def lay(p):
    """the box, the patch, the eased triangles with their weights, the ring; every mask in texels of the normal picture"""
    n = NP.read(p); sel, box, mid = NP.patch(n); P = n["POSITION"]; tri = n["tri"]; uv = n["TEXCOORD_0"]; W = n["nm"].shape[0]; assert n["nm"].shape[1] == W
    pmask, ts = NP.texels(n, sel)
    din = np.minimum.reduce([box[0] - abs(P[:, 0] - mid[0]), P[:, 1] - box[1], box[2] - P[:, 1], P[:, 2] - box[3]]); t = np.clip(din / RAMP, 0, 1); wpt = 3 * t ** 2 - 2 * t ** 3
    es = sel[tri].any(1)
    wide = (abs(P[:, 0] - mid[0]) < box[0] + WIDE) & (P[:, 1] > box[1] - WIDE) & (P[:, 1] < box[2] + WIDE) & (P[:, 2] > box[3]); rs = wide[tri].all(1) & ~ts
    def raster(tsel, carry):
        mask = np.zeros((W, W), bool); wt = np.zeros((W, W)); best = np.full((W, W), -np.inf)
        for tr in tri[tsel]:
            a, b, c = uv[tr] * W; x0, x1 = int(np.floor(min(a[0], b[0], c[0]))) - 1, int(np.ceil(max(a[0], b[0], c[0]))) + 1; y0, y1 = int(np.floor(min(a[1], b[1], c[1]))) - 1, int(np.ceil(max(a[1], b[1], c[1]))) + 1
            xs, ys = np.meshgrid(np.arange(max(x0, 0), min(x1, W - 1) + 1), np.arange(max(y0, 0), min(y1, W - 1) + 1)); den = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1])
            if abs(den) < 1e-12: continue
            px, py = xs + 0.5, ys + 0.5; l1 = ((b[1] - c[1]) * (px - c[0]) + (c[0] - b[0]) * (py - c[1])) / den; l2 = ((c[1] - a[1]) * (px - c[0]) + (a[0] - c[0]) * (py - c[1])) / den; l3 = 1 - l1 - l2
            e = 1.5 / max(np.sqrt(abs(den)), 1e-6); k = (l1 > -e) & (l2 > -e) & (l3 > -e); mask[ys[k], xs[k]] = True
            if carry:
                ml = np.minimum(np.minimum(l1, l2), l3); k2 = k & (ml > best[ys, xs]); best[ys[k2], xs[k2]] = ml[k2]; wt[ys[k2], xs[k2]] = np.clip(l1 * wpt[tr[0]] + l2 * wpt[tr[1]] + l3 * wpt[tr[2]], 0, 1)[k2]
        return mask, wt
    emask, wt = raster(es, True); rmask, _ = raster(rs, False)
    assert (NP.texels(n, sel)[0] == raster(ts, False)[0]).all(), "the patch's texels are not normal_map_patch.py's"
    return dict(n=n, sel=sel, box=box, mid=mid, ts=ts, es=es, rs=rs, pmask=pmask, emask=emask, rmask=rmask, wt=wt, wpt=wpt, W=W)
def normal_picture(p):
    raw, G, b0 = parts(p); mat = G["materials"][0]; ti = mat["normalTexture"]["index"]; ii = G["textures"][ti]["source"]; im = G["images"][ii]; pic = view(raw, G, b0, im["bufferView"]); I = Image.open(io.BytesIO(pic))
    return raw, G, b0, im, pic, I
def eased(p, L):
    raw, G, b0, im, pic, I = normal_picture(p); assert im["mimeType"] == "image/png" and I.mode == "RGB", (im["mimeType"], I.mode); A = np.asarray(I).copy(); assert (A == L["n"]["nm"][..., :3]).all()
    w = L["wt"]; m = L["emask"] & (w > 0); v = A.astype(float) / 127.5 - 1; x = v[..., 0] * (1 - S * w); y = v[..., 1] * (1 - S * w); z = np.sqrt(np.clip(1 - x * x - y * y, 0, 1))
    B = A.copy(); N = np.clip(np.rint((np.stack([x, y, z], -1) + 1) * 127.5), 0, 255).astype(np.uint8); B[m] = N[m]
    o = io.BytesIO(); Image.fromarray(B, "RGB").save(o, "PNG", optimize=True); newpic = o.getvalue(); assert (np.asarray(Image.open(io.BytesIO(newpic))) == B).all()
    return raw, G, b0, im, pic, A, B, newpic, swap(raw, G, b0, im["bufferView"], newpic)
def tilt(T):
    v = T.astype(float) / 127.5 - 1; return np.degrees(np.arccos(np.clip(v[:, 2] / np.maximum(np.linalg.norm(v, axis=1), 1e-9), -1, 1)))
def say_lay(p, L):
    n = L["n"]; part = n.get("_PART"); raw = open(p, "rb").read()
    print("the file: %s, %d B, git blob %s, sha256 %s" % (p, len(raw), blob(raw), hashlib.sha256(raw).hexdigest()))
    print("the box (normal_map_patch.py's): |x - %.4f| under %.4f, y %.4f to %.4f, z over %.4f; the patch: %d points, %d triangles with all three corners there, %d texels (rim of about 1.5) of a %d map" % (L["mid"][0], L["box"][0], L["box"][1], L["box"][2], L["box"][3], int(L["sel"].sum()), int(L["ts"].sum()), int(L["pmask"].sum()), L["W"]))
    print("the eased triangles (a corner in the box): %d (the patch's %d and %d that cross the box's sides); their texels (rim counted in): %d, of them with w over 0: %d, with w at 1: %d; points with w over 0: %d, with w at 1: %d" % (int(L["es"].sum()), int(L["ts"].sum()), int((L["es"] & ~L["ts"]).sum()), int(L["emask"].sum()), int((L["emask"] & (L["wt"] > 0)).sum()), int((L["emask"] & (L["wt"] >= 1)).sum()), int((L["wpt"] > 0).sum()), int((L["wpt"] >= 1).sum())))
    print("the ring (not of the patch, all three corners in the box widened by %.4f in x and y): %d triangles, %d texels, of them also the patch's (rim on rim; painted as the patch): %d" % (WIDE, int(L["rs"].sum()), int(L["rmask"].sum()), int((L["rmask"] & L["pmask"]).sum())))
def main():
    mode = sys.argv[1]; print(head())
    if mode in ("print", "make"):
        p = sys.argv[2]; L = lay(p); say_lay(p, L); raw, G, b0, im, pic, A, B, newpic, new = eased(p, L); ch = (A != B).any(-1); pm = L["pmask"]; em = L["emask"]
        print("the normal picture: %s, %s, %d by %d, %d B; materials that read it: %s; normalTexture scale %s" % (im.get("name"), im["mimeType"], A.shape[1], A.shape[0], len(pic), [m_["name"] for m_ in G["materials"] if m_.get("normalTexture", {}).get("index") == G["materials"][0]["normalTexture"]["index"]], G["materials"][0]["normalTexture"].get("scale", 1.0)))
        print("the easing: tilt times (1 - %.2f w), w by a smooth step over %.4f from the box's five sides" % (S, RAMP))
        for name, T0, T1 in (("the patch's texels", A[pm], B[pm]), ("the eased triangles' texels with w over 0", A[em & (L["wt"] > 0)], B[em & (L["wt"] > 0)])):
            t0, t1 = tilt(T0), tilt(T1); print("   %s (%d): tilt before median %.1f deg, 90th in a hundred %.1f, greatest %.1f, share over 10 deg %.3f, mean rgb %s; as the trial writes it median %.1f, 90th %.1f, greatest %.1f, share over 10 deg %.3f, mean rgb %s" % (name, len(T0), np.median(t0), np.percentile(t0, 90), t0.max(), (t0 > 10).mean(), T0.mean(0).round(1), np.median(t1), np.percentile(t1, 90), t1.max(), (t1 > 10).mean(), T1.mean(0).round(1)))
        ys, xs = np.nonzero(ch); print("   texels that read otherwise than before: %d of %d (x %d-%d, y %d-%d); of them outside the eased triangles' texels: %d; outside the patch's texels: %d" % (int(ch.sum()), ch.size, xs.min(), xs.max(), ys.min(), ys.max(), int((ch & ~em).sum()), int((ch & ~pm).sum())))
        print("   bytes: the picture %d B before, %d B after (%+d); the file %d B before, %d B after (%+d); the file as written: git blob %s, sha256 %s" % (len(pic), len(newpic), len(newpic) - len(pic), len(raw), len(new), len(new) - len(raw), blob(new), hashlib.sha256(new).hexdigest()))
        if mode == "make":
            out = sys.argv[3]; os.makedirs(out, exist_ok=True); open(out + "/vince-head.rough.glb", "wb").write(new)
            json.dump({"what": "the trial rough brow normal: the rough file's normal picture eased between the eyes; nothing else changes; film is not touched", "tool": head(), "from": {"file": os.path.basename(p), "bytes": len(raw), "gitBlob": blob(raw)}, "strength": S, "ramp": RAMP, "box": {"midX": float(L["mid"][0]), "halfX": float(L["box"][0]), "y0": float(L["box"][1]), "y1": float(L["box"][2]), "zBack": float(L["box"][3])}, "easedTriangles": int(L["es"].sum()), "texelsChanged": int(ch.sum()), "pictureBytesBeforeAndAfter": [len(pic), len(newpic)], "fileBytesBeforeAndAfter": [len(raw), len(new)], "gitBlobAfter": blob(new), "sha256After": hashlib.sha256(new).hexdigest()}, open(out + "/rough_brow_normal.record.json", "w"), indent=1)
            print("written: %s/vince-head.rough.glb, %d B, git blob %s; and its record" % (out, len(new), blob(new)))
    elif mode == "off":
        p, out = sys.argv[2:4]; raw, G, b0 = parts(p); jl = b0 - 28; G2 = json.loads(raw[20:20 + jl]); had = G2["materials"][0].pop("normalTexture"); js = json.dumps(G2, separators=(",", ":")).encode(); js += b" " * (-len(js) % 4); rest = raw[20 + jl:]
        new = b"glTF" + struct.pack("<II", 2, 12 + 8 + len(js) + len(rest)) + struct.pack("<I", len(js)) + b"JSON" + js + rest; assert new[20 + len(js):] == raw[20 + jl:]; open(out, "wb").write(new)
        print("OFF copy written: %s, %d B, git blob %s; taken out of material %s: normalTexture %s; the binary part byte for byte the file's (%d B)" % (out, len(new), blob(new), G2["materials"][0]["name"], had, len(rest) - 8))
    elif mode == "paint":
        p, out = sys.argv[2:4]; L = lay(p); say_lay(p, L); raw, G, b0 = parts(p); ii = G["textures"][G["materials"][0]["pbrMetallicRoughness"]["baseColorTexture"]["index"]]["source"]; im = G["images"][ii]; C = np.asarray(Image.open(io.BytesIO(view(raw, G, b0, im["bufferView"]))).convert("RGB")).copy()
        assert C.shape[0] == C.shape[1]; k = C.shape[0] / L["W"]; assert k == int(k) or 1 / k == int(1 / k), k
        def fit(m): return np.kron(m, np.ones((int(k), int(k)), bool)) if k >= 1 else m.reshape(C.shape[0], int(1 / k), C.shape[1], int(1 / k)).any((1, 3))
        C[fit(L["rmask"])] = (0, 255, 255); C[fit(L["pmask"])] = (255, 0, 255); o = io.BytesIO(); Image.fromarray(C, "RGB").save(o, "PNG"); newpic = o.getvalue()
        def edit(G2): G2["images"][ii]["mimeType"] = "image/png"
        new = swap(raw, G, b0, im["bufferView"], newpic, edit); open(out, "wb").write(new)
        print("painted copy written: %s, %d B, git blob %s; the colour picture %s (%s, %d by %d) written as PNG with the patch's texels (255,0,255) and the ring's (0,255,255)" % (out, len(new), blob(new), im.get("name"), im["mimeType"], C.shape[1], C.shape[0]))
    elif mode == "check":
        p, q = sys.argv[2:4]; L = lay(p); ra, Ga, ba = parts(p); rb, Gb, bb = parts(q); _, _, _, ima, pica, Ia = normal_picture(p); _, _, _, imb, picb, Ib = normal_picture(q); vi = ima["bufferView"]; assert imb["bufferView"] == vi and len(Ga["bufferViews"]) == len(Gb["bufferViews"])
        same = sum(view(ra, Ga, ba, i) == view(rb, Gb, bb, i) for i in range(len(Ga["bufferViews"])) if i != vi); A = np.asarray(Ia); B = np.asarray(Ib); ch = (A != B).any(-1)
        def strip(G):
            G = json.loads(json.dumps(G))
            for v in G["bufferViews"]: v.pop("byteOffset", None); v.pop("byteLength", None)
            G["buffers"][0].pop("byteLength"); return G
        print("the two files: %s (%d B, git blob %s) and %s (%d B, git blob %s)" % (p, len(ra), blob(ra), q, len(rb), blob(rb)))
        print("B2: views other than the normal picture's that hold the same bytes: %d of %d; texels of the normal picture that differ: %d, of them outside the eased triangles' texels (rim counted in): %d; the JSON with the views' and the buffer's byte counts and offsets left out is the same: %s" % (same, len(Ga["bufferViews"]) - 1, int(ch.sum()), int((ch & ~L["emask"]).sum()), strip(Ga) == strip(Gb)))
        print("B2 %s" % ("MET" if same == len(Ga["bufferViews"]) - 1 and int((ch & ~L["emask"]).sum()) == 0 and strip(Ga) == strip(Gb) else "NOT MET"))
    elif mode == "read":
        paint, on, off = sys.argv[2:5]; more = [a.split("=", 1) for a in sys.argv[5:]]; Pt = np.asarray(Image.open(paint).convert("RGB")).astype(float); R, Gc, Bc = Pt[..., 0], Pt[..., 1], Pt[..., 2]
        praw = Gc < 0.4 * np.minimum(R, Bc); rraw = R < 0.4 * np.minimum(Gc, Bc)
        def inner(m):
            k = m.copy(); q = np.pad(m, 1)
            for dy in (0, 1, 2):
                for dx in (0, 1, 2): k &= q[dy:dy + m.shape[0], dx:dx + m.shape[1]]
            return k
        def grow(m, r):
            q = np.pad(m, r); k = np.zeros_like(m)
            for dy in range(2 * r + 1):
                for dx in range(2 * r + 1): k |= q[dy:dy + m.shape[0], dx:dx + m.shape[1]]
            return k
        pm, rm = inner(praw), inner(rraw); far = ~grow(praw | rraw, 3)
        for nm_, m, raw_ in (("patch", pm, praw), ("ring", rm, rraw)):
            ys, xs = np.nonzero(m); print("the %s's px on the painted still %s (%d by %d, sha256 %s): %d by the rule, %d after the edge px are left out, box x %d-%d y %d-%d" % (nm_, paint, Pt.shape[1], Pt.shape[0], hashlib.sha256(open(paint, "rb").read()).hexdigest()[:16], int(raw_.sum()), int(m.sum()), xs.min(), xs.max(), ys.min(), ys.max()))
        D = {}; IM = {}
        for name, f in [("ON", on), ("OFF", off)] + more:
            I = np.asarray(Image.open(f).convert("RGB")).astype(float); assert I.shape == Pt.shape, (f, I.shape); IM[name] = I; Lm = lum(I); D[name] = Lm[pm].mean() - Lm[rm].mean()
            print("%s (%s, sha256 %s): patch mean Lum %.2f (rgb %s), sd %.2f; ring mean Lum %.2f, sd %.2f; D %+.2f" % (name, f, hashlib.sha256(open(f, "rb").read()).hexdigest()[:16], Lm[pm].mean(), I[pm].mean(0).round(1), Lm[pm].std(), Lm[rm].mean(), Lm[rm].std(), D[name]))
        share = D["ON"] - D["OFF"]; print("SHARE = D(ON) - D(OFF) = %+.2f Lum; on this eye B0 (5.0 or more) reads %s" % (share, "MET" if share >= 5.0 else "NOT MET"))
        if "TRIAL" in D:
            left = D["TRIAL"] - D["OFF"]; print("D(TRIAL) - D(OFF) = %+.2f Lum against 0.50 of SHARE = %.2f; on this eye B1 reads %s" % (left, 0.5 * share, "MET" if left <= 0.5 * share else "NOT MET"))
            d = np.abs(IM["TRIAL"] - IM["ON"]).max(-1); n3 = int(((d > 2) & far).sum()); print("px neither of the patch nor of the ring nor within 3 px of either that differ from ON's by more than 2 in a channel: %d of %d such px (px that differ at all in the whole still: %d); on this eye B3 reads %s" % (n3, int(far.sum()), int((d > 0).sum()), "MET" if n3 == 0 else "NOT MET"))
main()
