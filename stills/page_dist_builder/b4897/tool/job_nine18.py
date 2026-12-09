# Outside the repo. B4897 (2), on the lead's word: ONE T4 job, cap 10 minutes, submitted once. The game's folder built from cc39f475,
# no change in src. /rowtools/ninth.mjs with /rowtools/ninth.page.js and /rowtools/seven.html (job 7's reader, as it was):
# (a) the same depth picture at 256, 512, 1024, 2048, 4096 in an empty page and in the game's page after the first still;
# (b) job 7's reader and the eighth's in one page, in both orders; (c) in the reader only, the three top lights' map size set to
# 2048 before the first still, the still read beside the usual one and beside the software drawer's two stills (brought as files).
# Question and named answers: b4897/question.md, pushed before the job. It removes its own file from the Volume at its end.
# Not resubmitted if it fails.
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
    .add_local_file("/dev/shm/dry-card-eight.tar", "/dist.tar", copy=True)
    .run_commands("mkdir -p /dist && tar -xf /dist.tar -C /dist --strip-components=1 && rm /dist.tar && ls /dist | head -5 && ln -s /dist /row/dist")
    .add_local_file("/home/user/workspace/brand/gpu/row/chrome-card2.sh", "/rowtools/chrome-card2.sh", copy=True)
    .add_local_file("/home/user/workspace/brand/b4897/ninth.mjs", "/rowtools/ninth.mjs", copy=True)
    .add_local_file("/home/user/workspace/brand/b4897/ninth.page.js", "/rowtools/ninth.page.js", copy=True)
    .add_local_file("/home/user/workspace/brand/b4897/seven.html", "/rowtools/seven.html", copy=True)
    .add_local_file("/dev/shm/b4897a/soft512/first.png", "/soft/usual.png", copy=True)
    .add_local_file("/dev/shm/b4897a/soft2048/first.png", "/soft/top2048.png", copy=True)
    .run_commands("chmod +x /rowtools/chrome-card2.sh && ls -l /rowtools /soft")
)
app = modal.App("job-vrpoker-nine18", image=image)
vol = modal.Volume.from_name("vrpoker-cardread", create_if_missing=True)

@app.function(gpu="T4", timeout=600, volumes={"/out": vol}, cpu=4, memory=16384)
def read():
    import json, os, subprocess, threading, time, glob, re, zlib, hashlib
    T0 = time.time()
    out = {"machine": {}, "startedUtc": time.strftime("%Y-%m-%d %H:%M:%S", time.gmtime()), "loads": []}
    def sh(c, t=30):
        try: return subprocess.run(c, shell=True, capture_output=True, text=True, timeout=t).stdout.strip()[:1500]
        except Exception as e: return f"failed: {e}"
    def listing():
        L = []
        for root, dirs, files in os.walk("/out"):
            for f in sorted(files):
                p = os.path.join(root, f); L.append([p[len("/out"):], os.path.getsize(p)])
        return sorted(L)
    def save():
        out["minutes"] = round((time.time() - T0) / 60, 2)
        json.dump(out, open("/out/nine18.json", "w"), indent=1); vol.commit()
    def left(): return 600 - (time.time() - T0)
    out["volumeBefore"] = listing()
    out["machine"]["nvidia"] = sh("nvidia-smi --query-gpu=name,driver_version,memory.total,memory.used --format=csv,noheader")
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
    out["machine"]["folder"] = sh("ls /dist/assets | grep -E '^index-.*\\.js$'; cat /dist/lobby-still.json | tr -d '\\n' | cut -c1-60")
    save()
    cands = [p for p in sorted(glob.glob("/root/.cache/ms-playwright/chromium-*/chrome-linux*/chrome")) if "chromium-1148" not in p]
    FULL = cands[-1] if cands else None
    out["machine"]["browser"] = FULL
    SW = "--use-angle=swiftshader --enable-unsafe-swiftshader"; FLAGS = "--use-angle=vulkan --enable-gpu"
    files = {}; stills = {}
    def load(tag, args, budget, need, **more):
        row = {"load": tag, "atMinute": round((time.time() - T0) / 60, 2)}
        if left() < need: row["skipped"] = f"out of time ({round(left())} s left, {need} s kept for it)"; out["loads"].append(row); save(); return row
        e = dict(os.environ, VRPOKER_BROWSER="/rowtools/chrome-card2.sh", REAL_BROWSER=FULL or "", STRIP=SW, CARD_FLAGS=FLAGS, CARD_LOG=f"/tmp/card.{tag}.log", CARD_STDERR=f"/tmp/card.{tag}.err", ROW="/row", ROOT="/dist")
        e.update(more); t = time.time(); d = f"/tmp/nine/{tag}"
        try:
            pr = subprocess.run(f"node /rowtools/ninth.mjs {args} {d}", shell=True, cwd="/row", env=e, capture_output=True, text=True, timeout=max(20, min(budget, int(left()) - 25)))
            line = [l for l in pr.stdout.split("\n") if l.startswith("NINTH ")]
            row["line"] = json.loads(line[-1][6:]) if line else {"noLine": (pr.stdout + pr.stderr)[-500:]}
        except Exception as ex: row["runError"] = str(ex).split("\n")[0][:200]
        row["seconds"] = round(time.time() - t, 1)
        row["cardAfter"] = sh("nvidia-smi --query-gpu=memory.used --format=csv,noheader")
        if os.path.exists(d + "/ninth.json"): files[f"ninth.{tag}.json.z"] = zlib.compress(open(d + "/ninth.json", "rb").read(), 9)
        for n in ("first", "second"):
            if os.path.exists(f"{d}/{n}.png"): stills[f"{tag}.{n}"] = f"{d}/{n}.png"
        out["loads"].append(row); save(); return row
    load("usual1", "game", 120, 200, SIZED="1", STILLS="1")
    load("top1", "game", 120, 200, TOP="2048", SIZED="1", STILLS="2")
    load("empty1", "empty", 70, 120)
    load("twoA", "two", 50, 100, ORDER="seven-first", LAUNCH="eight")
    load("twoB", "two", 50, 100, ORDER="eight-first", LAUNCH="eight")
    load("twoC", "two", 50, 100, ORDER="seven-first", LAUNCH="seven")
    load("top2", "game", 90, 150, TOP="2048", SIZED="0", STILLS="1")
    load("usual2", "game", 90, 120, SIZED="0", STILLS="1")
    load("empty2", "empty", 70, 90)
    # the stills, read beside each other and beside the software drawer's two (brought as files): px apart, by how much
    try:
        import numpy as np
        from PIL import Image
        stills["software.usual"] = "/soft/usual.png"; stills["software.top2048"] = "/soft/top2048.png"
        A = {}; out["stills"] = {}
        for k, p in stills.items():
            b = open(p, "rb").read(); im = Image.open(p).convert("RGB"); A[k] = np.asarray(im).astype(np.int16)
            out["stills"][k] = {"sha256": hashlib.sha256(b).hexdigest()[:12], "bytes": len(b), "size": list(im.size), "meanRGB": [round(float(x), 3) for x in A[k].reshape(-1, 3).mean(0)]}
        def apart(x, y):
            if x not in A or y not in A: return "one is not there"
            a, b = A[x], A[y]
            if a.shape != b.shape: return f"sizes differ {a.shape} {b.shape}"
            d = np.abs(a - b).max(2); r = {"pxAnyApart": int((d > 0).sum()), "pxOver8": int((d > 8).sum()), "pxOver32": int((d > 32).sum()), "meanApart": round(float(d.mean()), 4), "most": int(d.max())}
            m = d > 32
            if m.any():
                ys, xs = np.where(m); r["boxOver32"] = [int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())]
                s = (a.sum(2) - b.sum(2))[m]; r["over32FirstDarker"] = int((s < 0).sum()); r["over32FirstLighter"] = int((s > 0).sum())
            return r
        out["apart"] = {}
        for x, y in [("usual1.first", "software.usual"), ("top1.first", "software.top2048"), ("top1.first", "usual1.first"), ("software.top2048", "software.usual"),
                     ("top1.second", "top1.first"), ("top2.first", "top1.first"), ("usual2.first", "usual1.first"), ("top1.first", "software.usual"), ("usual1.first", "software.top2048")]:
            out["apart"][f"{x} | {y}"] = apart(x, y)
    except Exception as ex: out["stillsFault"] = str(ex)[:300]
    sh("rm -rf /tmp/nine")
    out["browserStderr"] = sh("cat /tmp/card.*.err | grep -a -i -E 'gpu|vulkan|angle|egl|gl_|lost|memory' | sed -E 's/^\\[[^]]*\\] ?//' | cut -c1-200 | sort | uniq -c | sort -rn | head -8")
    out["endedUtc"] = time.strftime("%Y-%m-%d %H:%M:%S", time.gmtime()); out["minutes"] = round((time.time() - T0) / 60, 2)
    out["secondsOnTheCard"] = round(time.time() - T0, 1)
    try:
        os.remove("/out/nine18.json"); vol.commit(); out["volumeRemoved"] = ["/nine18.json"]
    except Exception as ex: out["volumeRemoveFailed"] = str(ex)[:160]
    out["volumeAfter"] = listing(); out["minutesWithCleanup"] = round((time.time() - T0) / 60, 2); out["secondsOnTheCardWithCleanup"] = round(time.time() - T0, 1)
    return {"summary": out, "pics": files}

@app.local_entrypoint()
def main():
    call = read.spawn()
    print(f"Function call ID: {call.object_id}", flush=True)
