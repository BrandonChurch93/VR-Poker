# Outside the repo. B5050 (3), on the lead's word: the FOURTEENTH card job. ONE T4, submitted once, never resubmitted. READINGS ONLY:
# no file of the game touched, no size changed in src, no bar moved. The function's own limit is 900 s.
#  One seated film frame (the seat still: preset hand.before-draw, seed 1987, still("room.v1", 33), 2720x1530), the game's folder
#  built from cc39f475 (the file jobs 8 to 13 read), the same browser file for every load:
#   eglA  fresh load on --use-angle=gl-egl --enable-gpu, three stills, the three top maps read after the first (the gate of Phase 8)
#   eglB  a second fresh load on the same flags, one still, the maps read
#   soft  a fresh load with the launcher's own flags left as they stand (the software drawer), one still, the maps read
#  The tool is the tenth job's, not a line changed (/rowtools/tenth.mjs with /rowtools/tenth.page.js).
#  Then eglA's first still is set against soft's, px by px: the px with any channel apart by more than 8, counted and said by place.
#  The software still my own machine drew of the same folder (f98754ff7a5c) is brought as a file and read beside both.
# Bars written before the draw: b5050/question.md. It removes its own file from the Volume at its end.
import modal
out_name = "fourteen23.json"
image = (
    modal.Image.debian_slim(python_version="3.11")
    .apt_install("libegl1", "libgl1", "libgles2", "libvulkan1", "vulkan-tools", "libglvnd0", "libx11-6", "libxext6", "xvfb", "pciutils", "curl", "ca-certificates", "gnupg")
    .pip_install("playwright==1.49.1")
    .run_commands("playwright install --with-deps chromium")
    .run_commands("curl -fsSL https://deb.nodesource.com/setup_20.x | bash - && apt-get install -y nodejs && node -v && npm -v")
    .env({"NVIDIA_DRIVER_CAPABILITIES": "all", "NVIDIA_VISIBLE_DEVICES": "all"})
    .pip_install("pillow", "numpy")
    .add_local_file("/dev/shm/rowtree13.tar", "/rowtree.tar", copy=True)
    .run_commands("mkdir -p /row && tar -xf /rowtree.tar -C /row --no-same-owner && rm /rowtree.tar && cd /row && npm ci --no-audit --no-fund 2>&1 | tail -3 && npx playwright-core install chromium 2>&1 | tail -2 && ls /root/.cache/ms-playwright")
    .add_local_file("/dev/shm/dry-card-eight.tar", "/dist.tar", copy=True)
    .run_commands("mkdir -p /dist && tar -xf /dist.tar -C /dist --strip-components=1 --no-same-owner && rm /dist.tar && ls /dist | head -5")
    .add_local_file("/home/user/workspace/brand/gpu/row/chrome-card2.sh", "/rowtools/chrome-card2.sh", copy=True)
    .add_local_file("/home/user/workspace/brand/b4921/tenth.mjs", "/rowtools/tenth.mjs", copy=True)
    .add_local_file("/home/user/workspace/brand/b4921/tenth.page.js", "/rowtools/tenth.page.js", copy=True)
    .add_local_file("/home/user/workspace/brand/b5050/apart.py", "/rowtools/apart.py", copy=True)
    .add_local_file("/dev/shm/b4897a/soft512/first.png", "/soft/mine.png", copy=True)
    .run_commands("chmod +x /rowtools/chrome-card2.sh && ls -l /rowtools /soft")
)
app = modal.App("job-vrpoker-fourteen23", image=image)
vol = modal.Volume.from_name("vrpoker-cardread", create_if_missing=True)

@app.function(gpu="T4", timeout=900, volumes={"/out": vol}, cpu=4, memory=16384)
def read():
    import json, os, subprocess, time, glob, zlib, sys
    T0 = time.time(); LIMIT = 900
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
        out["secondsOnTheCard"] = round(time.time() - T0, 1)
        json.dump(out, open("/out/" + out_name, "w"), indent=1); vol.commit()
    def left(): return LIMIT - (time.time() - T0)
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
    out["machine"]["cpu"] = sh("nproc; grep -m1 'model name' /proc/cpuinfo")
    out["machine"]["folder"] = sh("ls /dist/assets | grep -E '^index-.*\\.js$'; cat /dist/lobby-still.json | tr -d '\\n' | cut -c1-60")
    cands = [p for p in sorted(glob.glob("/root/.cache/ms-playwright/chromium-*/chrome-linux*/chrome")) if "chromium-1148" not in p]
    FULL = cands[-1] if cands else None
    out["machine"]["browser"] = FULL
    save()
    SW = "--use-angle=swiftshader --enable-unsafe-swiftshader"
    files = {}; stills = {}
    def load(tag, budget, need, strip, flags, **more):
        row = {"load": tag, "atS": round(time.time() - T0, 1), "strip": strip, "flagsPutIn": flags}
        if left() < need: row["skipped"] = f"out of time ({round(left())} s left, {need} s kept for it)"; out["loads"].append(row); save(); return row
        e = dict(os.environ, VRPOKER_BROWSER="/rowtools/chrome-card2.sh", REAL_BROWSER=FULL or "", STRIP=strip, CARD_FLAGS=flags, CARD_LOG=f"/tmp/card.{tag}.log", CARD_STDERR=f"/tmp/card.{tag}.err", ROW="/row", ROOT="/dist")
        e.update(more); t = time.time(); d = f"/tmp/fourteen/{tag}"
        try:
            pr = subprocess.run(["node", "/rowtools/tenth.mjs", "game", d], cwd="/row", env=e, capture_output=True, text=True, timeout=max(20, min(budget, int(left()) - 45)))
            line = [l for l in pr.stdout.split("\n") if l.startswith("TENTH ")]
            row["line"] = json.loads(line[-1][6:]) if line else {"noLine": (pr.stdout + pr.stderr)[-500:]}
        except Exception as ex: row["runError"] = str(ex).split("\n")[0][-200:]
        sh("pkill -9 -f rowtools/tenth.mjs; pkill -9 -f ms-playwright/chromium; true")
        row["seconds"] = round(time.time() - t, 1)
        # the flags the browser was started with: the line's END (the thirteenth job cut the line before them)
        row["startedWithTail"] = sh(f"tail -n 1 /tmp/card.{tag}.log | rev | cut -c1-330 | rev")
        row["startedWithDrawerFlags"] = sh(f"tail -n 1 /tmp/card.{tag}.log | tr ' ' '\\n' | grep -E '^--(use-angle|use-gl|enable-gpu|disable-gpu|enable-unsafe-swiftshader|ignore-gpu-blocklist|headless)' | tr '\\n' ' '")
        row["browsersStarted"] = sh(f"wc -l < /tmp/card.{tag}.log")
        row["cardAfter"] = sh("nvidia-smi --query-gpu=memory.used --format=csv,noheader")
        if os.path.exists(d + "/tenth.json"): files[f"tenth.{tag}.json.z"] = zlib.compress(open(d + "/tenth.json", "rb").read(), 9)
        for n in ("first", "second", "third"):
            if os.path.exists(f"{d}/{n}.png"): stills[f"{tag}.{n}"] = f"{d}/{n}.png"
        out["loads"].append(row); save(); return row
    load("eglA", 150, 700, SW, "--use-angle=gl-egl --enable-gpu", STILLS="3")
    load("eglB", 120, 560, SW, "--use-angle=gl-egl --enable-gpu", STILLS="1")
    # the software drawer: the launcher's flags as they stand, nothing taken out, nothing put in; all the seconds left but 75
    load("soft", int(left()) - 75, 240, "--no-flag-begins-so", "", STILLS="1")
    out["gate"] = [{"load": r["load"], "drawer": (r.get("line") or {}).get("drawer"), "verdict": ((r.get("line") or {}).get("row") or {}).get("verdict", "NOT READ"), "onlyZero": ((r.get("line") or {}).get("row") or {}).get("onlyZero"),
                    "maps": [[m.get("who"), m.get("size"), m.get("pxAt0"), m.get("pxAtFar"), m.get("pxBetween")] for m in (((r.get("line") or {}).get("row") or {}).get("rows") or [])]} for r in out["loads"]]
    save()
    try:
        sys.path.insert(0, "/rowtools"); import apart
        stills["mine.software"] = "/soft/mine.png"
        out["compare"] = apart.run(stills, "/tmp/fourteen")
        for k in ("mask.egl-soft.png", "mask.egl-mine.png", "mask.soft-mine.png"):
            if os.path.exists("/tmp/fourteen/" + k): files[k] = open("/tmp/fourteen/" + k, "rb").read()
        for k in ("eglA.first", "soft.first"):
            if k in stills: files[k + ".png"] = open(stills[k], "rb").read()
    except Exception as ex: out["compareFault"] = str(ex)[:300]
    out["browserStderr"] = sh("cat /tmp/card.egl*.err | grep -a -i -E 'gpu|vulkan|angle|egl|gl_|lost|memory' | sed -E 's/^\\[[^]]*\\] ?//' | cut -c1-200 | sort | uniq -c | sort -rn | head -8")
    out["endedUtc"] = time.strftime("%Y-%m-%d %H:%M:%S", time.gmtime())
    out["secondsOnTheCard"] = round(time.time() - T0, 1)
    try:
        os.remove("/out/" + out_name); vol.commit(); out["volumeRemoved"] = ["/" + out_name]
    except Exception as ex: out["volumeRemoveFailed"] = str(ex)[:160]
    out["volumeAfter"] = listing(); out["secondsOnTheCardWithCleanup"] = round(time.time() - T0, 1)
    return {"summary": out, "pics": files}

@app.local_entrypoint()
def main():
    call = read.spawn()
    print(f"Function call ID: {call.object_id}", flush=True)
