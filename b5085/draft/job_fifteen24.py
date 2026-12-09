# Outside the repo. B5085, on the lead's word: the FIFTEENTH card job. ONE T4, submitted once, never resubmitted. READINGS ONLY:
# no file of the game touched, no size changed in src, no bar moved. The function's own limit is 900 s.
#  FRAMES IN A ROW of one hand on gl-egl, taken by the call the film's recorder makes (tools/clip.mjs line 582:
#  window.vrPoker.still(view, i)), after the take is made and loaded as clip.mjs does it. The folder of cc39f475, chromium-1255,
#  2720x1530, preset hand.before-draw, seed 1987, view room.v1, frames 33 to 62 (30 frames; 33 is the fourteenth job's frame).
#   eglA  fresh load on --use-angle=gl-egl --enable-gpu: the 30 frames, the three top maps read after EVERY frame
#   eglB  a second fresh load, the same
#   soft  a fresh load with the launcher's flags as they stand (software): frame 62, then frame 33 if its seconds are left
#  Tool: /rowtools/fifteenth.mjs with the tenth job's reader, not a line of it changed (/rowtools/tenth.page.js).
#  Then: each frame's sha256 on eglA against eglB; frames 33 and 62 of eglA against software by D (b5085/apart.py).
# Bars mailed before the draw: b5085/question.md. It removes its own file from the Volume at its end.
import modal
out_name = "fifteen24.json"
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
    .add_local_file("/home/user/workspace/brand/b5085/fifteenth.mjs", "/rowtools/fifteenth.mjs", copy=True)
    .add_local_file("/home/user/workspace/brand/b4921/tenth.page.js", "/rowtools/tenth.page.js", copy=True)
    .add_local_file("/home/user/workspace/brand/b5085/apart.py", "/rowtools/apart.py", copy=True)
    .add_local_file("/dev/shm/b5050k/soft.first.png", "/soft/mine.png", copy=True)
    .run_commands("chmod +x /rowtools/chrome-card2.sh && ls -l /rowtools /soft")
)
app = modal.App("job-vrpoker-fifteen24", image=image)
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
    files = {}; stills = {}; per = {}
    def load(tag, budget, need, strip, flags, **more):
        row = {"load": tag, "atS": round(time.time() - T0, 1), "strip": strip, "flagsPutIn": flags}
        if left() < need: row["skipped"] = f"out of time ({round(left())} s left, {need} s kept for it)"; out["loads"].append(row); save(); return row
        e = dict(os.environ, VRPOKER_BROWSER="/rowtools/chrome-card2.sh", REAL_BROWSER=FULL or "", STRIP=strip, CARD_FLAGS=flags, CARD_LOG=f"/tmp/card.{tag}.log", CARD_STDERR=f"/tmp/card.{tag}.err", ROW="/row", ROOT="/dist")
        e.update(more); t = time.time(); d = f"/tmp/fourteen/{tag}"
        try:
            pr = subprocess.run(["node", "/rowtools/fifteenth.mjs", d], cwd="/row", env=e, capture_output=True, text=True, timeout=max(20, min(budget, int(left()) - 45)))
            line = [l for l in pr.stdout.split("\n") if l.startswith("FIFTEENTH ")]
            row["line"] = json.loads(line[-1][10:]) if line else {"noLine": (pr.stdout + pr.stderr)[-500:]}
        except Exception as ex: row["runError"] = str(ex).split("\n")[0][-200:]
        sh("pkill -9 -f rowtools/fifteenth.mjs; pkill -9 -f ms-playwright/chromium; true")
        row["seconds"] = round(time.time() - t, 1)
        # the flags the browser was started with: the line's END (the thirteenth job cut the line before them)
        row["startedWithTail"] = sh(f"tail -n 1 /tmp/card.{tag}.log | rev | cut -c1-330 | rev")
        row["startedWithDrawerFlags"] = sh(f"tail -n 1 /tmp/card.{tag}.log | tr ' ' '\\n' | grep -E '^--(use-angle|use-gl|enable-gpu|disable-gpu|enable-unsafe-swiftshader|ignore-gpu-blocklist|headless)' | tr '\\n' ' '")
        row["browsersStarted"] = sh(f"wc -l < /tmp/card.{tag}.log")
        row["cardAfter"] = sh("nvidia-smi --query-gpu=memory.used --format=csv,noheader")
        if os.path.exists(d + "/fifteenth.json"):
            raw = open(d + "/fifteenth.json", "rb").read(); files[f"fifteenth.{tag}.json.z"] = zlib.compress(raw, 9)
            try: per[tag] = {f["i"]: f for f in json.loads(raw).get("frames", [])}
            except Exception as ex: row["perFault"] = str(ex)[:120]
        for n in glob.glob(f"{d}/f*.png"): stills[f"{tag}.{os.path.basename(n)[:-4]}"] = n
        out["loads"].append(row); save(); return row
    EGL = "--use-angle=gl-egl --enable-gpu"
    load("eglA", 320, 860, SW, EGL, FROM="33", COUNT="30", KEEP="33,62", STOP_S="290")
    load("eglB", 320, 520, SW, EGL, FROM="33", COUNT="30", KEEP="33,62", STOP_S="290")
    # the software drawer: the launcher's flags as they stand; frame 62 first (frame 33's software still is known, and is brought as a file)
    sb = int(left()) - 60
    load("soft", sb, 200, "--no-flag-begins-so", "", LIST="62,33", KEEP="62,33", STOP_S=str(max(30, sb - 45 - 150)))
    # every frame: the gate, the seconds, the sha256 on both loads
    A, B = per.get("eglA", {}), per.get("eglB", {})
    out["frames"] = [{"i": i, "shaA": A[i]["sha256"][:12] if i in A else None, "shaB": B[i]["sha256"][:12] if i in B else None, "same": (i in A and i in B and A[i]["sha256"] == B[i]["sha256"]),
                      "gateA": A[i]["gate"] if i in A else "NOT TAKEN", "gateB": B[i]["gate"] if i in B else "NOT TAKEN", "drawSA": A[i]["drawS"] if i in A else None, "drawSB": B[i]["drawS"] if i in B else None,
                      "lostA": A[i].get("contextLost") if i in A else None, "lostB": B[i].get("contextLost") if i in B else None} for i in range(33, 63)]
    F = out["frames"]
    out["bars"] = {"framesTakenA": len(A), "framesTakenB": len(B), "gateGreenA": sum(1 for f in F if f["gateA"] == "GREEN"), "gateGreenB": sum(1 for f in F if f["gateB"] == "GREEN"),
                   "gateNotGreen": [[f["i"], f["gateA"], f["gateB"]] for f in F if f["gateA"] != "GREEN" or f["gateB"] != "GREEN"], "sameOnBothLoads": sum(1 for f in F if f["same"]), "notSame": [f["i"] for f in F if not f["same"]],
                   "distinctPicturesA": len(set(f["shaA"] for f in F if f["shaA"])), "softFrames": sorted(per.get("soft", {}).keys()), "softGate": {str(k): v["gate"] for k, v in per.get("soft", {}).items()}, "softDrawS": {str(k): v["drawS"] for k, v in per.get("soft", {}).items()}}
    save()
    try:
        sys.path.insert(0, "/rowtools"); import apart
        stills["mine.f33"] = "/soft/mine.png"
        P = [("eglA.f33", "soft.f33", "mask.f33.egl-soft.png"), ("eglA.f33", "mine.f33", "mask.f33.egl-mine.png"), ("eglA.f62", "soft.f62", "mask.f62.egl-soft.png"),
             ("soft.f33", "mine.f33", None), ("eglB.f33", "eglA.f33", None), ("eglB.f62", "eglA.f62", None), ("eglA.f62", "eglA.f33", None), ("soft.f62", "mine.f33", None)]
        out["compare"] = apart.run(stills, "/tmp/fourteen", P)
        for k in ("mask.f33.egl-soft.png", "mask.f33.egl-mine.png", "mask.f62.egl-soft.png"):
            if os.path.exists("/tmp/fourteen/" + k): files[k] = open("/tmp/fourteen/" + k, "rb").read()
        for k in ("eglA.f62", "soft.f62"):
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
