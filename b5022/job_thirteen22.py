# Outside the repo. B5022 (2), on the lead's word: the THIRTEENTH card job. ONE T4, submitted once, never resubmitted. READINGS ONLY:
# no file of the game touched, no size changed in src, no bar moved. The function's own limit is 900 s.
#  Chrome's OTHER drawer on the same card: ANGLE on GL through EGL in place of Vulkan (--use-angle=gl-egl --enable-gpu; the fourth
#  job's rough load printed "ANGLE (NVIDIA Corporation, Tesla T4/PCIe/SSE2, OpenGL ES 3.2)" with it and read no map).
#  Nine FRESH seated film loads, 512 as src sets it, the game's folder built from cc39f475 (the file jobs 8 to 12 read): the twelfth
#  job's reader, not a line of it changed (/rowtools/twelfth.mjs with /rowtools/twelfth.page.js): the three maps at seat frame 120 and
#  the reader's own control picture. Each load prints the flags its browser was started with and the drawer's own name.
#  If the FIRST load does not seat on a drawer that is neither Vulkan nor the software one, ONE load is tried with --use-angle=gl;
#  the eight after it go on the flag that seated. Three loads running without a read end the job (the seconds are not spent).
# Bars, said by the lead before the job: b5022/question.md. It removes its own file from the Volume at its end.
import modal

image = (
    modal.Image.debian_slim(python_version="3.11")
    .apt_install("libegl1", "libgl1", "libgles2", "libvulkan1", "vulkan-tools", "libglvnd0", "libx11-6", "libxext6", "xvfb", "pciutils", "curl", "ca-certificates", "gnupg", "git")
    .pip_install("playwright==1.49.1")
    .run_commands("playwright install --with-deps chromium")
    .run_commands("curl -fsSL https://deb.nodesource.com/setup_20.x | bash - && apt-get install -y nodejs && node -v && npm -v")
    .env({"NVIDIA_DRIVER_CAPABILITIES": "all", "NVIDIA_VISIBLE_DEVICES": "all", "GIT_TERMINAL_PROMPT": "0"})
    .pip_install("pillow", "numpy")
    .add_local_file("/dev/shm/rowtree13.tar", "/rowtree.tar", copy=True)
    .run_commands("mkdir -p /row && tar -xf /rowtree.tar -C /row --no-same-owner && rm /rowtree.tar && cd /row && npm ci --no-audit --no-fund 2>&1 | tail -3 && npx playwright-core install chromium 2>&1 | tail -2 && ls /root/.cache/ms-playwright")
    .add_local_file("/dev/shm/dry-card-eight.tar", "/dist.tar", copy=True)
    .run_commands("mkdir -p /dist && tar -xf /dist.tar -C /dist --strip-components=1 --no-same-owner && rm /dist.tar && ls /dist | head -5")
    .add_local_file("/home/user/workspace/brand/gpu/row/chrome-card2.sh", "/rowtools/chrome-card2.sh", copy=True)
    .run_commands("chmod +x /rowtools/chrome-card2.sh")
    .add_local_file("/home/user/workspace/brand/b4971/twelfth.mjs", "/rowtools/twelfth.mjs", copy=True)
    .add_local_file("/home/user/workspace/brand/b4971/twelfth.page.js", "/rowtools/twelfth.page.js", copy=True)
)
app = modal.App("job-vrpoker-thirteen22", image=image)
vol = modal.Volume.from_name("vrpoker-cardread", create_if_missing=True)
LIMIT = 900

@app.function(gpu="T4", timeout=LIMIT, volumes={"/out": vol}, cpu=4, memory=16384)
def read():
    import json, os, subprocess, time, glob, zlib
    T0 = time.time()
    out = {"machine": {}, "startedUtc": time.strftime("%Y-%m-%d %H:%M:%S", time.gmtime()), "limitS": LIMIT, "loads": []}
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
        json.dump(out, open("/out/thirteen22.json", "w"), indent=1); vol.commit()
    def left(): return (LIMIT - 40) - (time.time() - T0)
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
    SW = "--use-angle=swiftshader --enable-unsafe-swiftshader"; FLAGS = "--use-angle=gl-egl --enable-gpu"; OTHER = "--use-angle=gl --enable-gpu"; state = {"flags": FLAGS}
    files = {}; stills = {}
    files = {}
    def env(tag):
        return dict(os.environ, VRPOKER_BROWSER="/rowtools/chrome-card2.sh", REAL_BROWSER=FULL or "", STRIP=SW, CARD_FLAGS=state["flags"], CARD_LOG=f"/tmp/card.{tag}.log", CARD_STDERR=f"/tmp/card.{tag}.err", ROW="/row", ROOT="/dist", WAIT_MS="60000")
    def load(tag, budget, need, **more):
        row = {"load": tag, "atMinute": round((time.time() - T0) / 60, 2)}
        if left() < need: row["skipped"] = f"out of time ({round(left())} s left, {need} s kept for it)"; out["loads"].append(row); save(); return row
        e = env(tag); e.update(more); t = time.time(); d = f"/tmp/twelve/{tag}.json"
        try:
            pr = subprocess.run(f"mkdir -p /tmp/twelve && node /rowtools/twelfth.mjs {d}", shell=True, cwd="/row", env=e, capture_output=True, text=True, timeout=max(20, min(budget, int(left()) - 20)))
            line = [l for l in pr.stdout.split("\n") if l.startswith("TWELVE ")]
            row["line"] = json.loads(line[-1][7:]) if line else {"noLine": (pr.stdout + pr.stderr)[-500:]}
        except Exception as ex: row["runError"] = str(ex).split("\n")[0][:200]
        row["seconds"] = round(time.time() - t, 1)
        row["cardAfter"] = sh("nvidia-smi --query-gpu=memory.used --format=csv,noheader")
        row["flags"] = state["flags"]; row["browserStarted"] = sh(f"cat /tmp/card.{tag}.log 2>/dev/null | cut -c1-1200 | head -2")
        row["browserStderr"] = sh(f"cat /tmp/card.{tag}.err 2>/dev/null | grep -a -i -E 'gpu|vulkan|angle|egl|gl_|lost|memory|error' | sed -E 's/^\\[[^]]*\\] ?//' | cut -c1-160 | sort | uniq -c | sort -rn | head -5")
        if os.path.exists(d): files[f"twelve.{tag}.json.z"] = zlib.compress(open(d, "rb").read(), 9)
        out["loads"].append(row); save(); return row
    def film(tag, top=0, **more): return load(tag, 110, 60, TIER="film", **({"TOP": str(top)} if top else {}), **more)
    def read_ok(r):
        d = str((r.get("line") or {}).get("drawer") or ""); L = (r.get("line") or {}).get("lights") or []
        return bool(d) and "Vulkan" not in d and "SwiftShader" not in d and len(L) == 3 and all(x.get("px0At120") is not None for x in L)
    misses = 0; n = 0
    for t in "abcdefghi":
        if misses >= 3: out["loads"].append({"load": "film512" + t, "skipped": "three loads running without a read"}); continue
        r = film("film512" + t); n += 1
        if read_ok(r): misses = 0; continue
        misses += 1
        if n == 1:
            state["flags"] = OTHER; r2 = film("film512a-gl")
            if read_ok(r2): misses = 0; out["flagKept"] = OTHER
            else: state["flags"] = FLAGS; misses += 1; out["flagKept"] = FLAGS
    save()
    sh("rm -rf /tmp/twelve")
    out["browserStderr"] = sh("cat /tmp/card.*.err | grep -a -i -E 'gpu|vulkan|angle|egl|gl_|lost|memory' | sed -E 's/^\\[[^]]*\\] ?//' | cut -c1-200 | sort | uniq -c | sort -rn | head -8")
    out["endedUtc"] = time.strftime("%Y-%m-%d %H:%M:%S", time.gmtime()); out["minutes"] = round((time.time() - T0) / 60, 2)
    out["secondsOnTheCard"] = round(time.time() - T0, 1)
    try:
        os.remove("/out/thirteen22.json"); vol.commit(); out["volumeRemoved"] = ["/thirteen22.json"]
    except Exception as ex: out["volumeRemoveFailed"] = str(ex)[:160]
    out["volumeAfter"] = listing(); out["minutesWithCleanup"] = round((time.time() - T0) / 60, 2); out["secondsOnTheCardWithCleanup"] = round(time.time() - T0, 1)
    return {"summary": out, "pics": files}

@app.local_entrypoint()
def main():
    call = read.spawn()
    print(f"Function call ID: {call.object_id}", flush=True)
