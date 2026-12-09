# Outside the repo. After B4653 (3), on the lead's word only: ONE T4 job, cap 10 minutes. The film seat still on a few fresh page loads
# and, from outside (no change in src; /rowtools/tops.mjs): every shape that draws into each man's top light's shadow map, each of
# those maps read back, and on the first load the still again with each group of shapes left out of Vince's top map in turn.
# It removes its own files from the Volume at its end; the eight small result files stay. Not resubmitted if it fails.
import modal

image = (
    modal.Image.debian_slim(python_version="3.11")
    .apt_install("libegl1", "libgl1", "libgles2", "libvulkan1", "vulkan-tools", "libglvnd0", "libx11-6", "libxext6", "xvfb", "pciutils", "curl", "ca-certificates", "gnupg")
    .pip_install("playwright==1.49.1")
    .run_commands("playwright install --with-deps chromium")
    .run_commands("curl -fsSL https://deb.nodesource.com/setup_20.x | bash - && apt-get install -y nodejs && node -v && npm -v")
    .env({"NVIDIA_DRIVER_CAPABILITIES": "all", "NVIDIA_VISIBLE_DEVICES": "all"})
    .pip_install("pillow", "numpy")
    .add_local_file("/dev/shm/rowtree-seat9.tar", "/rowtree.tar", copy=True)
    .run_commands("mkdir -p /row && tar -xf /rowtree.tar -C /row && rm /rowtree.tar && cd /row && npm ci --no-audit --no-fund 2>&1 | tail -3 && npx playwright-core install chromium 2>&1 | tail -2 && ls /root/.cache/ms-playwright")
    .add_local_file("/dev/shm/dry-card-seat9.tar", "/dist.tar", copy=True)
    .run_commands("mkdir -p /dist && tar -xf /dist.tar -C /dist --strip-components=1 && rm /dist.tar && ls /dist | head -5 && ln -s /dist /row/dist")
    .add_local_file("/home/user/workspace/brand/gpu/row/chrome-card2.sh", "/rowtools/chrome-card2.sh", copy=True)
    .add_local_file("/home/user/workspace/brand/gpu/row/probe.mjs", "/rowtools/probe.mjs", copy=True)
    .add_local_file("/home/user/workspace/brand/b4416/parts3.mjs", "/rowtools/parts3.mjs", copy=True)
    .add_local_file("/home/user/workspace/brand/b4561/seat.mjs", "/rowtools/seat.mjs", copy=True)
    .add_local_file("/home/user/workspace/brand/b4561/cold2.mjs", "/rowtools/cold2.mjs", copy=True)
    .add_local_file("/dev/shm/b4561/soft.rough.png", "/soft/soft.rough.png", copy=True)
    .add_local_file("/dev/shm/b4561/soft.film.png", "/soft/soft.film.png", copy=True)
    .run_commands("chmod +x /rowtools/chrome-card2.sh && ls -l /soft /rowtools")
    .add_local_file("/home/user/workspace/brand/b4653/men.mjs", "/rowtools/men.mjs", copy=True)
    .add_local_file("/dev/shm/b4639/full.p1.a.png", "/soft/card.usual.png", copy=True)
    .add_local_file("/home/user/workspace/brand/b4653/tops.mjs", "/rowtools/tops.mjs", copy=True)
    .add_local_file("/dev/shm/b4653t.keep/map.sal.rgb24", "/soft/map.sal.rgb24", copy=True)
    .add_local_file("/dev/shm/b4653t.keep/map.vince.rgb24", "/soft/map.vince.rgb24", copy=True)
    .add_local_file("/dev/shm/b4653t.keep/map.donnie.rgb24", "/soft/map.donnie.rgb24", copy=True)
    .add_local_file("/dev/shm/b4653t.keep/list.soft.json", "/soft/list.soft.json", copy=True)
)
app = modal.App("job-vrpoker-tops14", image=image)
vol = modal.Volume.from_name("vrpoker-cardread", create_if_missing=True)

@app.function(gpu="T4", timeout=600, volumes={"/out": vol}, cpu=4, memory=16384)
def read():
    import json, os, subprocess, threading, time, glob, re, hashlib
    from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
    T0 = time.time()
    out = {"machine": {}, "startedUtc": time.strftime("%Y-%m-%d %H:%M:%S", time.gmtime()), "steps": []}
    os.makedirs("/out/tops14", exist_ok=True)
    def sh(c, t=30):
        try: return subprocess.run(c, shell=True, capture_output=True, text=True, timeout=t).stdout.strip()[:1500]
        except Exception as e: return f"failed: {e}"
    def save():
        out["minutes"] = round((time.time() - T0) / 60, 2)
        json.dump(out, open("/out/tops14.json", "w"), indent=1); vol.commit()
    def left(): return 600 - (time.time() - T0)
    def listing():
        L = []
        for root, dirs, files in os.walk("/out"):
            for f in sorted(files):
                p = os.path.join(root, f); L.append([p[len("/out"):], os.path.getsize(p)])
        return sorted(L)
    def cleanup():
        import shutil
        c = {"before": listing(), "removed": [], "failed": []}
        for p in ("/out/tops14",):
            if os.path.isdir(p):
                try: shutil.rmtree(p); c["removed"].append(p[len("/out"):] + "/")
                except Exception as e: c["failed"].append([p, str(e)[:120]])
        for p in ("/out/tops14.json",):
            if os.path.exists(p):
                try: os.remove(p); c["removed"].append(p[len("/out"):])
                except Exception as e: c["failed"].append([p, str(e)[:120]])
        try: vol.commit(); c["committed"] = True
        except Exception as e: c["committed"] = str(e)[:160]
        c["after"] = listing(); c["bytesBefore"] = sum(x[1] for x in c["before"]); c["bytesAfter"] = sum(x[1] for x in c["after"])
        return c
    out["machine"]["nvidia"] = sh("nvidia-smi --query-gpu=name,driver_version,memory.total --format=csv,noheader")
    out["machine"]["libs"] = sh("ls /usr/lib/x86_64-linux-gnu | grep -i -E 'nvidia|EGL|vulkan' | tr '\\n' ' '")
    # where the driver's libraries are there but their name files are not, write the name files (no driver is added)
    if "libEGL_nvidia" in out["machine"]["libs"]:
        os.makedirs("/usr/share/glvnd/egl_vendor.d", exist_ok=True)
        if not os.path.exists("/usr/share/glvnd/egl_vendor.d/10_nvidia.json"):
            open("/usr/share/glvnd/egl_vendor.d/10_nvidia.json", "w").write('{"file_format_version":"1.0.0","ICD":{"library_path":"libEGL_nvidia.so.0"}}'); out["machine"]["wroteEglName"] = True
    if "libGLX_nvidia" in out["machine"]["libs"] or "libEGL_nvidia" in out["machine"]["libs"]:
        os.makedirs("/etc/vulkan/icd.d", exist_ok=True)
        if not glob.glob("/etc/vulkan/icd.d/nvidia*") and not glob.glob("/usr/share/vulkan/icd.d/nvidia*"):
            lib = "libGLX_nvidia.so.0" if "libGLX_nvidia" in out["machine"]["libs"] else "libEGL_nvidia.so.0"
            open("/etc/vulkan/icd.d/nvidia_icd.json", "w").write('{"file_format_version":"1.0.0","ICD":{"library_path":"%s","api_version":"1.3.0"}}' % lib); out["machine"]["wroteVulkanName"] = lib
    out["machine"]["vulkaninfo"] = sh("vulkaninfo --summary 2>&1 | grep -E 'deviceName|driverName|ERROR' | head -6")
    out["machine"]["cpu"] = sh("nproc; grep -m1 'model name' /proc/cpuinfo")
    out["machine"]["folder"] = sh("ls /dist/assets | grep -E '^index-.*\\.js$'; grep -o -E 'DEV:(!0|!1),MODE:\"[a-z]*\",PROD:(!0|!1)' /dist/assets/index-*.js | sort | uniq -c")
    save()

    class H(SimpleHTTPRequestHandler):
        def __init__(self, *a, **k): super().__init__(*a, directory="/dist", **k)
        def end_headers(self): self.send_header("Cache-Control", "no-store"); super().end_headers()
        def log_message(self, *a): pass
    srv = ThreadingHTTPServer(("127.0.0.1", 8790), H); threading.Thread(target=srv.serve_forever, daemon=True).start()
    cands = [p for p in sorted(glob.glob("/root/.cache/ms-playwright/chromium-*/chrome-linux*/chrome")) if "chromium-1148" not in p]
    FULL = cands[-1] if cands else None
    out["machine"]["browser"] = FULL; out["machine"]["browsersDir"] = sh("ls /root/.cache/ms-playwright | tr '\\n' ' '")
    SW = "--use-angle=swiftshader --enable-unsafe-swiftshader"; FLAGS = "--use-angle=vulkan --enable-gpu"
    def envfor(tag, **more):
        e = dict(os.environ, VRPOKER_BROWSER="/rowtools/chrome-card2.sh", REAL_BROWSER=FULL or "", STRIP=SW, CARD_FLAGS=FLAGS, CARD_LOG=f"/tmp/card.{tag}.log", CARD_STDERR=f"/tmp/card.{tag}.err", ROW="/row", ROOT="/dist")
        e.update(more); return e
    def step(name, need, fn):
        r = {"step": name}
        if left() < need: r["skipped"] = f"out of time ({round(left())} s left, {need} s kept for it)"; out["steps"].append(r); save(); return r
        t = time.time()
        try: fn(r)
        except Exception as e: r["error"] = str(e).split("\n")[0][:300]
        r["seconds"] = round(time.time() - t, 1); r["atMinute"] = round((time.time() - T0) / 60, 2); out["steps"].append(r); save(); return r
    def run(cmd, env, timeout): return subprocess.run(cmd, shell=True, cwd="/row", env=env, capture_output=True, text=True, timeout=max(20, min(timeout, int(left()) - 25)))

    # A the drawer
    def probe(r):
        pr = run("node /rowtools/probe.mjs http://127.0.0.1:8790", envfor("p"), 75)
        m = re.search(r"PROBE (\{.*\})", pr.stdout); r["probe"] = json.loads(m.group(1)) if m else {"noProbeLine": (pr.stdout + pr.stderr)[-600:]}
        r["flags"] = FLAGS; r["launcherStarted"] = sh("tail -1 /tmp/card.p.log | cut -c1-600")
    a = step("A probe", 60, probe)
    p = a.get("probe", {}); onCard = bool(p.get("state", {}).get("seatedIsFunction")) and "NVIDIA" in str(p.get("pageNamesDrawer", ""))

    import io
    import numpy as np
    from PIL import Image
    pics = {}
    def jpg(im, q=82):
        b = io.BytesIO(); im.save(b, "JPEG", quality=q, subsampling=0); return b.getvalue()
    def png(im):
        b = io.BytesIO(); im.save(b, "PNG", optimize=True); return b.getvalue()
    USUAL = "9630ea5497365a3ff2aba57fd6e47858fb45351812dc3c62653aa7e3552b9740"; RARE = "be3fa6b2cde20167ecb414c11ff47e7c2d45e92515afa8f17b449bc176f62bea"
    softlist = json.load(open("/soft/list.soft.json"))   # software's: [[map, key, path, drawn?], ...]
    softdrawn = {(m, p) for m, k, p, d in softlist if d}
    def depth(path):
        a = np.fromfile(path, dtype=np.uint8).reshape(512, 512, 3).astype(np.uint32)
        return ((a[..., 0] << 16) | (a[..., 1] << 8) | a[..., 2]) / 16777215.0
    def diff(a, b): return np.abs(a.astype(np.int16) - b.astype(np.int16)).max(axis=2)
    def cols(d, k=8):
        W = d.shape[1]; return [int((d[:, gx * W // 8:(gx + 1) * W // 8] > k).sum()) for gx in range(8)]
    def readload(i, cast):
        row = {"load": i, "atMinute": round((time.time() - T0) / 60, 2)}; d = f"/tmp/tops/l{i}"; t = time.time()
        try:
            pr = run(f"node /rowtools/tops.mjs {d}", envfor(f"t{i}", **({"CAST": "1", "MAP": "vince", "MAXGROUPS": "45"} if cast else {})), 330 if cast else 80)
            j = json.load(open(d + "/tops.json")) if os.path.exists(d + "/tops.json") else {"error": "no json: " + (pr.stdout + pr.stderr)[-300:]}
        except Exception as e: j = {"error": str(e).split("\n")[0][:200]}
        row["seconds"] = round(time.time() - t, 1)
        if j.get("error"): row["error"] = j["error"]
        for k in ("first", "listed", "afterMaps"):
            if j.get(k): row[k] = j[k]["sha256"][:12]; row[k + "DrawS"] = j[k]["drawS"]
        if j.get("first"): row["is"] = "usual" if j["first"]["sha256"] == USUAL else "second job's" if j["first"]["sha256"] == RARE else "other"
        row["readyS"] = j.get("readyS"); row["pageLines"] = j.get("pageLines")
        L = j.get("list") or []
        drawn = sorted((e["map"], e["path"]) for e in L if e["drawn"] > 0)
        row["shapesSeen"] = len(L); row["drawn"] = {w: sum(1 for m, p in drawn if m == w) for w in ("sal", "vince", "donnie")}
        row["listDigest"] = hashlib.sha256(json.dumps(drawn).encode()).hexdigest()[:12]
        row["drawnHereNotUnderSoftware"] = [[m, p[-70:]] for m, p in drawn if (m, p) not in softdrawn][:30]
        row["drawnUnderSoftwareNotHere"] = [[m, p[-70:]] for m, p in sorted(softdrawn) if (m, p) not in set(drawn)][:30]
        row["drawnInOnlySomeCalls"] = [[e["map"], e["path"][-70:], e["drawn"], e["calls"]] for e in L if 0 < e["drawn"] < e["calls"]][:20]
        row["notFinite"] = [[e["map"], e["path"][-70:], e.get("instanceNotFinite", 0), e.get("boneNotFinite", 0)] for e in L if e.get("instanceNotFinite") or e.get("boneNotFinite")][:20]
        row["maps"] = {}
        for m in j.get("maps") or []:
            e = {k: m.get(k) for k in ("size", "type", "compare", "reversed", "fb", "glError", "error") if m.get(k) is not None}
            if m.get("file") and os.path.exists(m["file"]):
                z = depth(m["file"]); s = depth(f"/soft/map.{m['who']}.rgb24"); dz = np.abs(z - s)
                e.update({"sha": m["sha256"][:12], "sameBytesAsSoftware": bool((z == s).all()), "covered": int((z < 1).sum()), "coveredSoftware": int((s < 1).sum()), "nearest": round(float(z.min()), 5), "nearestSoftware": round(float(s.min()), 5),
                          "pxApartOver0.0005": int((dz > 0.0005).sum()), "pxApartOver0.005": int((dz > 0.005).sum()), "pxNearerHereOver0.005": int(((s - z) > 0.005).sum()), "pxFartherHereOver0.005": int(((z - s) > 0.005).sum()), "largestApart": round(float(dz.max()), 5)})
                if i == 1 or e["sha"] not in mapseen:
                    lo = min(float(z[z < 1].min()) if (z < 1).any() else 0.8, float(s[s < 1].min()) if (s < 1).any() else 0.8)
                    def gray(x): return np.where(x < 1, 40 + (x - lo) / (1 - lo) * 215, 0).clip(0, 255).astype(np.uint8)[::-1]
                    far = np.where(dz > 0.005, 255, np.where(dz > 0.0005, 120, 0)).astype(np.uint8)[::-1]
                    pics[f"map.load{i}.{m['who']}.card-software-apart.png"] = png(Image.fromarray(np.hstack([gray(z), gray(s), far])))
                    if len(pics) < 40: pics[f"map.load{i}.{m['who']}.rgb24"] = open(m["file"], "rb").read() if i == 1 else b""
                mapseen.add(e["sha"])
            row["maps"][m["who"]] = e
        if i == 1 and L: pics["list.load1.json"] = json.dumps(L).encode()
        if cast and j.get("cast"):
            c = j["cast"]; row["cast"] = {"map": c["map"], "last": c.get("last", {}).get("sha256", "")[:12], "groups": []}
            try:
                first = np.asarray(Image.open(d + "/first.png").convert("RGB")); soft = np.asarray(Image.open("/soft/soft.film.png").convert("RGB")); best = []; holds = {}
                for g in c["groups"]:
                    a = np.asarray(Image.open(f"{d}/{g['name']}.png").convert("RGB")); dd = diff(a, first); sd = a.astype(np.int16).sum(axis=2) - first.astype(np.int16).sum(axis=2); ds = diff(a, soft)
                    e = {"leftOut": g["leftOut"], "still": g["sha256"][:12], "drawS": g["drawS"], "differ": int((dd > 0).sum()), "over8": int((dd > 8).sum()), "brighterOfOver8": int(((dd > 8) & (sd > 0)).sum()), "over8ByColumn": cols(dd) if dd.max() > 8 else None,
                         "againstSoftwareOver8": int((ds > 8).sum()), "againstSoftwareOver8AtXUnder680": int((ds[:, :680] > 8).sum())}
                    row["cast"]["groups"].append(e)
                    if g["name"].startswith("hold."): holds[g["name"]] = a; pics[f"{g['name']}.men.1360.jpg"] = jpg(Image.fromarray(a[150:1250]).resize((1360, 550), Image.LANCZOS), 80)
                    else: best.append((e["over8"], g["name"], g["leftOut"], a))
                # the one top light's shadow by itself: only that light casting, against no light casting
                if "hold.no-light-casts" in holds and "hold.only-vince-top-casts" in holds:
                    dd = diff(holds["hold.only-vince-top-casts"], holds["hold.no-light-casts"]); ds = diff(holds["hold.no-light-casts"], soft)
                    row["cast"]["vinceTopShadowAlone"] = {"over8": int((dd > 8).sum()), "over8ByColumn": cols(dd), "over32": int((dd > 32).sum())}
                    row["cast"]["noLightCastsAgainstSoftwareUsualOver8ByColumn"] = cols(ds)
                for n, name, lo_, a in sorted(best, key=lambda x: -x[0])[:4]:
                    if n > 0: pics[f"{name}.men.1360.jpg"] = jpg(Image.fromarray(a[150:1250]).resize((1360, 550), Image.LANCZOS), 80)
                pics["first.load1.men.1360.jpg"] = jpg(Image.fromarray(first[150:1250]).resize((1360, 550), Image.LANCZOS), 84)
            except Exception as ex: row["cast"]["error"] = str(ex).split("\n")[0][:200]
        sh(f"rm -f {d}/*.png")
        return row
    mapseen = set(); loads = []
    def firstdo(r): loads.append(readload(1, True)); r["load"] = loads[-1]
    step("first load, the list, the maps, each group left out", 200, firstdo)
    def moredo(r):
        i = 1
        while left() > 110 and i < 12:
            i += 1; loads.append(readload(i, False))
        r["loads"] = loads[1:]
    step("more loads, the list and the maps", 110, moredo)
    out["browserStderr"] = sh("cat /tmp/card.*.err | grep -a -i -E 'gpu|vulkan|angle|egl|gl_|lost' | sed -E 's/^\\[[^]]*\\] ?//' | cut -c1-200 | sort | uniq -c | sort -rn | head -6")
    out["endedUtc"] = time.strftime("%Y-%m-%d %H:%M:%S", time.gmtime()); out["minutes"] = round((time.time() - T0) / 60, 2)
    out["volume"] = cleanup(); out["minutesWithCleanup"] = round((time.time() - T0) / 60, 2)
    pics = {k: v for k, v in pics.items() if v}
    out["picBytes"] = {k: len(v) for k, v in pics.items()}
    return {"summary": out, "pics": pics}

@app.local_entrypoint()
def main():
    call = read.spawn()
    print(f"Function call ID: {call.object_id}", flush=True)
