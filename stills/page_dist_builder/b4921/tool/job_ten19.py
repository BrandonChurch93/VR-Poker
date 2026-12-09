# Outside the repo. B4921 (2), on the lead's word: ONE T4 job, cap 10 minutes, submitted once. The game's folder built from cc39f475,
# no change in src, no file of the game touched. /rowtools/tenth.mjs with /rowtools/tenth.page.js (the ninth's reader, unchanged):
# THE ROW, its bar written before the job and not moved: after the first still each of the three top lights' maps holds at least one px
# that is not 0; RED when any of the three holds only px at 0. Read at 512 (the size in src, nothing set), 1024 and 2048 (set in the
# reader only), twice each, three stills a load; every still's hash set beside the usual (9630ea549736), the rare (be3fa6b2cde2) and
# the 2048 one of job 9 (fb5b001838f7). The cost: card memory, what the page holds, each still's seconds; and ONE seated film page
# (/rowtools/frame.mjs) whose frames are timed whole at 512, 1024, 2048 and 512 again.
# Question and bars: b4921/question.md, pushed before the job. It removes its own file from the Volume at its end. Not resubmitted if it fails.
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
    .add_local_file("/home/user/workspace/brand/b4921/tenth.mjs", "/rowtools/tenth.mjs", copy=True)
    .add_local_file("/home/user/workspace/brand/b4921/tenth.page.js", "/rowtools/tenth.page.js", copy=True)
    .add_local_file("/home/user/workspace/brand/b4921/frame.mjs", "/rowtools/frame.mjs", copy=True)
    .add_local_file("/home/user/workspace/brand/b4921/frame.page.js", "/rowtools/frame.page.js", copy=True)
    .add_local_file("/dev/shm/b4897a/soft512/first.png", "/soft/usual.png", copy=True)
    .add_local_file("/dev/shm/b4897a/soft2048/first.png", "/soft/top2048.png", copy=True)
    .run_commands("chmod +x /rowtools/chrome-card2.sh && ls -l /rowtools /soft")
)
app = modal.App("job-vrpoker-ten19", image=image)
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
        json.dump(out, open("/out/ten19.json", "w"), indent=1); vol.commit()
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
        e.update(more); t = time.time(); d = f"/tmp/ten/{tag}"
        try:
            live = args == "live"
            cmd = f"mkdir -p {d} && node /rowtools/frame.mjs {d}/frame.json" if live else f"node /rowtools/tenth.mjs {args} {d}"
            pr = subprocess.run(cmd, shell=True, cwd="/row", env=e, capture_output=True, text=True, timeout=max(20, min(budget, int(left()) - 25)))
            line = [l for l in pr.stdout.split("\n") if l.startswith("FRAME " if live else "TENTH ")]
            row["line"] = json.loads(line[-1][6:]) if line else {"noLine": (pr.stdout + pr.stderr)[-500:]}
        except Exception as ex: row["runError"] = str(ex).split("\n")[0][:200]
        row["seconds"] = round(time.time() - t, 1)
        row["cardAfter"] = sh("nvidia-smi --query-gpu=memory.used --format=csv,noheader")
        if os.path.exists(d + "/tenth.json"): files[f"tenth.{tag}.json.z"] = zlib.compress(open(d + "/tenth.json", "rb").read(), 9)
        if os.path.exists(d + "/frame.json"): files[f"frame.{tag}.json.z"] = zlib.compress(open(d + "/frame.json", "rb").read(), 9)
        for n in ("first", "second", "third"):
            if os.path.exists(f"{d}/{n}.png"): stills[f"{tag}.{n}"] = f"{d}/{n}.png"
        out["loads"].append(row); save(); return row
    load("s512a", "game", 130, 420, STILLS="3")
    load("s1024a", "game", 100, 330, TOP="1024", STILLS="3")
    load("s2048a", "game", 100, 270, TOP="2048", STILLS="3")
    load("s512b", "game", 100, 210, STILLS="3")
    load("s1024b", "game", 100, 160, TOP="1024", STILLS="3")
    load("s2048b", "game", 100, 120, TOP="2048", STILLS="3")
    load("live", "live", 110, 90, TIER="film", SIZES="512,1024,2048,512", N="20", MODES="none")
    # THE ROW, each load's verdict as the tool wrote it
    out["row"] = {"bar": "after the first still each of the three top lights' maps holds at least one px that is not 0; RED when any of the three holds only px at 0",
                  "reads": [{"load": r["load"], "top": (r.get("line") or {}).get("top"), "verdict": ((r.get("line") or {}).get("row") or {}).get("verdict", "NOT READ"), "onlyZero": ((r.get("line") or {}).get("row") or {}).get("onlyZero"),
                             "maps": [[m.get("who"), m.get("size"), m.get("pxAt0"), m.get("pxAtFar"), m.get("pxBetween")] for m in (((r.get("line") or {}).get("row") or {}).get("rows") or [])]} for r in out["loads"] if r["load"] != "live"]}
    save()
    # the stills, read beside each other and beside the software drawer's two (brought as files): px apart, by how much
    try:
        import numpy as np
        from PIL import Image
        stills["software.usual"] = "/soft/usual.png"; stills["software.top2048"] = "/soft/top2048.png"
        A = {}; out["stills"] = {}
        for k, p in stills.items():
            b = open(p, "rb").read(); im = Image.open(p).convert("RGB"); A[k] = np.asarray(im).astype(np.int16)
            out["stills"][k] = {"sha256": hashlib.sha256(b).hexdigest()[:12], "bytes": len(b), "size": list(im.size), "meanRGB": [round(float(x), 3) for x in A[k].reshape(-1, 3).mean(0)]}
        def apart(x, y, full=False):
            if x not in A or y not in A: return "one is not there"
            a, b = A[x], A[y]
            if a.shape != b.shape: return f"sizes differ {a.shape} {b.shape}"
            d = np.abs(a - b).max(2); r = {"pxAnyApart": int((d > 0).sum()), "pxOver8": int((d > 8).sum()), "pxOver32": int((d > 32).sum()), "meanApart": round(float(d.mean()), 4), "most": int(d.max())}
            W3 = a.shape[1] // 3
            for th in (8, 32):
                m = d > th
                if m.any():
                    ys, xs = np.where(m); r[f"boxOver{th}"] = [int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())]
                    s = (a.sum(2) - b.sum(2))[m]; r[f"over{th}FirstDarker"] = int((s < 0).sum()); r[f"over{th}FirstLighter"] = int((s > 0).sum())
                    r[f"over{th}ByThirdLeftMidRight"] = [int(m[:, :W3].sum()), int(m[:, W3:2 * W3].sum()), int(m[:, 2 * W3:].sum())]
            if full and (d > 8).any():
                g = (d > 8)[:1530 // 170 * 170, :2720 // 170 * 170].reshape(9, 170, 16, 170).sum((1, 3)); r["gridOver8_16x9_cells170"] = [[int(v) for v in row] for row in g]
            return r
        NAMED = {"9630ea549736": "the card's usual still", "be3fa6b2cde2": "THE RARE STILL", "fb5b001838f7": "the card's 2048 still of job 9", "f98754ff7a5c": "software's usual still", "746f5e3017ee": "software's 2048 still"}
        out["watch"] = {k: [v["sha256"], NAMED.get(v["sha256"], "a hash not seen before")] for k, v in out["stills"].items()}
        out["rareStillSeen"] = [k for k, v in out["stills"].items() if v["sha256"] == "be3fa6b2cde2"]
        out["apart"] = {}
        L = ["s512a", "s1024a", "s2048a", "s512b", "s1024b", "s2048b"]
        P = [(f"{t}.first", "software.usual", True) for t in L] + [("s1024a.first", "s512a.first", True), ("s2048a.first", "s512a.first", True), ("s2048a.first", "s1024a.first", True),
             ("s512b.first", "s512a.first", False), ("s1024b.first", "s1024a.first", False), ("s2048b.first", "s2048a.first", False), ("s2048a.first", "software.top2048", False)]
        P += [(f"{t}.{n}", f"{t}.first", False) for t in L for n in ("second", "third")]
        for x, y, full in P:
            if left() < 20: out["apart"][f"{x} | {y}"] = "out of time"; continue
            out["apart"][f"{x} | {y}"] = apart(x, y, full)
    except Exception as ex: out["stillsFault"] = str(ex)[:300]
    sh("rm -rf /tmp/ten")
    out["browserStderr"] = sh("cat /tmp/card.*.err | grep -a -i -E 'gpu|vulkan|angle|egl|gl_|lost|memory' | sed -E 's/^\\[[^]]*\\] ?//' | cut -c1-200 | sort | uniq -c | sort -rn | head -8")
    out["endedUtc"] = time.strftime("%Y-%m-%d %H:%M:%S", time.gmtime()); out["minutes"] = round((time.time() - T0) / 60, 2)
    out["secondsOnTheCard"] = round(time.time() - T0, 1)
    try:
        os.remove("/out/ten19.json"); vol.commit(); out["volumeRemoved"] = ["/ten19.json"]
    except Exception as ex: out["volumeRemoveFailed"] = str(ex)[:160]
    out["volumeAfter"] = listing(); out["minutesWithCleanup"] = round((time.time() - T0) / 60, 2); out["secondsOnTheCardWithCleanup"] = round(time.time() - T0, 1)
    return {"summary": out, "pics": files}

@app.local_entrypoint()
def main():
    call = read.spawn()
    print(f"Function call ID: {call.object_id}", flush=True)
