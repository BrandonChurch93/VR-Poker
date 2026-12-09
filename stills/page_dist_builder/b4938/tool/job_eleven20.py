# Outside the repo. B4938, on the lead's word: the ELEVENTH card job. ONE T4, submitted once, never resubmitted. The function's own limit
# is 15 minutes (mine, said to the lead before the job; the order names no limit); the plan is 6 to 9. The game's folder built from
# cc39f475 (the same file jobs 8, 9 and 10 used), no change in src, no file of the game touched, no size changed in src, no bar moved.
# /rowtools/eleventh.mjs with /rowtools/eleventh.page.js:
#  (1) a FRESH seated film page per size 512 (nothing set), 1024, 2048 (set in the reader before a map of the light is made, never
#      switched), three loads each; the three top lights' maps read after frame 21 and after frame 120 at the seat (px at 0, px over 0);
#  (2) on the first 512 load, the three lights' settings, the library's and the drawer's, Vince's against Sal's and Donnie's;
#  (3) with nothing asked of the drawer, the ms of frames 22 to 120 (the middle and the worst), film (the nine loads) and rough (one
#      load a size);
#  (4) the reload row's own steps, film then rough, three times (a fresh browser each); a number only, no row retaken, the bar not moved.
# Question: b4938/question.md, pushed before the job. It removes its own file from the Volume at its end.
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
    .add_local_file("/home/user/workspace/brand/b4938/eleventh.mjs", "/rowtools/eleventh.mjs", copy=True)
    .add_local_file("/home/user/workspace/brand/b4938/eleventh.page.js", "/rowtools/eleventh.page.js", copy=True)
)
app = modal.App("job-vrpoker-eleven20", image=image)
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
        json.dump(out, open("/out/eleven20.json", "w"), indent=1); vol.commit()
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
    SW = "--use-angle=swiftshader --enable-unsafe-swiftshader"; FLAGS = "--use-angle=vulkan --enable-gpu"
    files = {}; stills = {}
    files = {}
    def load(tag, budget, need, **more):
        row = {"load": tag, "atMinute": round((time.time() - T0) / 60, 2)}
        if left() < need: row["skipped"] = f"out of time ({round(left())} s left, {need} s kept for it)"; out["loads"].append(row); save(); return row
        e = dict(os.environ, VRPOKER_BROWSER="/rowtools/chrome-card2.sh", REAL_BROWSER=FULL or "", STRIP=SW, CARD_FLAGS=FLAGS, CARD_LOG=f"/tmp/card.{tag}.log", CARD_STDERR=f"/tmp/card.{tag}.err", ROW="/row", ROOT="/dist", WAIT_MS="60000")
        e.update(more); t = time.time(); d = f"/tmp/eleven/{tag}.json"
        try:
            pr = subprocess.run(f"mkdir -p /tmp/eleven && node /rowtools/eleventh.mjs {d}", shell=True, cwd="/row", env=e, capture_output=True, text=True, timeout=max(20, min(budget, int(left()) - 20)))
            line = [l for l in pr.stdout.split("\n") if l.startswith("ELEVEN ")]
            row["line"] = json.loads(line[-1][7:]) if line else {"noLine": (pr.stdout + pr.stderr)[-500:]}
        except Exception as ex: row["runError"] = str(ex).split("\n")[0][:200]
        row["seconds"] = round(time.time() - t, 1)
        row["cardAfter"] = sh("nvidia-smi --query-gpu=memory.used --format=csv,noheader")
        if os.path.exists(d): files[f"eleven.{tag}.json.z"] = zlib.compress(open(d, "rb").read(), 9)
        out["loads"].append(row); save(); return row
    def film(tag, top, **more): return load(tag, 110, 60, TIER="film", **({"TOP": str(top)} if top else {}), **more)
    def rough(tag, top): return load(tag, 60, 35, TIER="rough", **({"TOP": str(top)} if top else {}))
    def reload(tag): return load(tag, 90, 50, MODE="reload")
    film("film512a", 0, PRINT="1"); film("film1024a", 1024); film("film2048a", 2048)
    reload("reload1")
    rough("rough512", 0); rough("rough1024", 1024); rough("rough2048", 2048)
    film("film512b", 0); film("film1024b", 1024); film("film2048b", 2048)
    reload("reload2")
    film("film512c", 0); film("film1024c", 1024); film("film2048c", 2048)
    reload("reload3")
    sh("rm -rf /tmp/eleven")
    out["browserStderr"] = sh("cat /tmp/card.*.err | grep -a -i -E 'gpu|vulkan|angle|egl|gl_|lost|memory' | sed -E 's/^\\[[^]]*\\] ?//' | cut -c1-200 | sort | uniq -c | sort -rn | head -8")
    out["endedUtc"] = time.strftime("%Y-%m-%d %H:%M:%S", time.gmtime()); out["minutes"] = round((time.time() - T0) / 60, 2)
    out["secondsOnTheCard"] = round(time.time() - T0, 1)
    try:
        os.remove("/out/eleven20.json"); vol.commit(); out["volumeRemoved"] = ["/eleven20.json"]
    except Exception as ex: out["volumeRemoveFailed"] = str(ex)[:160]
    out["volumeAfter"] = listing(); out["minutesWithCleanup"] = round((time.time() - T0) / 60, 2); out["secondsOnTheCardWithCleanup"] = round(time.time() - T0, 1)
    return {"summary": out, "pics": files}

@app.local_entrypoint()
def main():
    call = read.spawn()
    print(f"Function call ID: {call.object_id}", flush=True)
