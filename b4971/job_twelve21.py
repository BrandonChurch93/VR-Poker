# Outside the repo. B4971, on the lead's word: the TWELFTH card job. ONE T4, submitted once, never resubmitted. READINGS ONLY: no file
# of the game touched, no size changed in src, no bar moved. The function's own limit is 900 s, as the eleventh's.
#  (2) nine FRESH seated film loads, 512 as src sets it, the game's folder built from cc39f475 (the file jobs 8 to 11 read, where the
#      empty map was read): /rowtools/twelfth.mjs with /rowtools/twelfth.page.js; nothing asked of the drawer before the stop after
#      frame 120; the page's own calls on every framebuffer whose depth is a texture counted as they pass;
#  (3) at that stop the texture's and the copy's size and format, the copy made five ways, at 512 (the nine) and at 1024 (one load);
#  (4) tests/page.b3635-reload.test.ts as it is written at 3608ae26 (blob aa259338), no line changed, run ONCE by
#      npx vitest run --project browser in /row: /row is a git tree at 3608ae26 holding only the files the row needs (the rest of the
#      commit not written out), dist beside it built from 3608ae26 with the build's own stamp, as the file's own B4837 row asks;
#  then, if seconds are left, three film loads more at 512 on the folder built from 3608ae26.
# Question: b4971/question.md, pushed before the job. It removes its own file from the Volume at its end.
import modal

image = (
    modal.Image.debian_slim(python_version="3.11")
    .apt_install("libegl1", "libgl1", "libgles2", "libvulkan1", "vulkan-tools", "libglvnd0", "libx11-6", "libxext6", "xvfb", "pciutils", "curl", "ca-certificates", "gnupg", "git")
    .pip_install("playwright==1.49.1")
    .run_commands("playwright install --with-deps chromium")
    .run_commands("curl -fsSL https://deb.nodesource.com/setup_20.x | bash - && apt-get install -y nodejs && node -v && npm -v")
    .env({"NVIDIA_DRIVER_CAPABILITIES": "all", "NVIDIA_VISIBLE_DEVICES": "all", "GIT_TERMINAL_PROMPT": "0"})
    .pip_install("pillow", "numpy")
    .add_local_file("/dev/shm/rowtree-tip.tar", "/rowtree.tar", copy=True)
    .run_commands("mkdir -p /row && tar -xf /rowtree.tar -C /row --no-same-owner && rm /rowtree.tar && cd /row && git config --global --add safe.directory /row && git rev-parse HEAD && npm ci --no-audit --no-fund 2>&1 | tail -3 && npx playwright-core install chromium 2>&1 | tail -2 && ls /root/.cache/ms-playwright")
    .add_local_file("/dev/shm/dry-card-eight.tar", "/dist.tar", copy=True)
    .run_commands("mkdir -p /dist && tar -xf /dist.tar -C /dist --strip-components=1 --no-same-owner && rm /dist.tar && ls /dist | head -5")
    .add_local_file("/dev/shm/dry-tip.tar", "/disttip.tar", copy=True)
    .run_commands("mkdir -p /disttip && tar -xf /disttip.tar -C /disttip --strip-components=1 --no-same-owner && rm /disttip.tar && ls /disttip | head -5 && ln -s /disttip /row/dist && cd /row && git status --porcelain=v1 --untracked-files=all | head -5 && cat dist.stamp.json")
    .add_local_file("/home/user/workspace/brand/gpu/row/chrome-card2.sh", "/rowtools/chrome-card2.sh", copy=True)
    .run_commands("chmod +x /rowtools/chrome-card2.sh")
    .add_local_file("/home/user/workspace/brand/b4971/twelfth.mjs", "/rowtools/twelfth.mjs", copy=True)
    .add_local_file("/home/user/workspace/brand/b4971/twelfth.page.js", "/rowtools/twelfth.page.js", copy=True)
)
app = modal.App("job-vrpoker-twelve21", image=image)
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
        json.dump(out, open("/out/twelve21.json", "w"), indent=1); vol.commit()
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
    out["machine"]["folderOfTheTip"] = sh("ls /disttip/assets | grep -E '^index-.*\\.js$'; cat /row/dist.stamp.json | tr -d '\\n' | cut -c1-200")
    out["machine"]["rowTree"] = sh("cd /row && git rev-parse HEAD && git status --porcelain=v1 --untracked-files=all | wc -l && git hash-object tests/page.b3635-reload.test.ts")
    save()
    cands = [p for p in sorted(glob.glob("/root/.cache/ms-playwright/chromium-*/chrome-linux*/chrome")) if "chromium-1148" not in p]
    FULL = cands[-1] if cands else None
    out["machine"]["browser"] = FULL
    SW = "--use-angle=swiftshader --enable-unsafe-swiftshader"; FLAGS = "--use-angle=vulkan --enable-gpu"
    files = {}; stills = {}
    files = {}
    def env(tag):
        return dict(os.environ, VRPOKER_BROWSER="/rowtools/chrome-card2.sh", REAL_BROWSER=FULL or "", STRIP=SW, CARD_FLAGS=FLAGS, CARD_LOG=f"/tmp/card.{tag}.log", CARD_STDERR=f"/tmp/card.{tag}.err", ROW="/row", ROOT="/dist", WAIT_MS="60000")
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
        row["browserStderr"] = sh(f"cat /tmp/card.{tag}.err 2>/dev/null | grep -a -i -E 'gpu|vulkan|angle|egl|gl_|lost|memory|error' | sed -E 's/^\\[[^]]*\\] ?//' | cut -c1-160 | sort | uniq -c | sort -rn | head -5")
        if os.path.exists(d): files[f"twelve.{tag}.json.z"] = zlib.compress(open(d, "rb").read(), 9)
        out["loads"].append(row); save(); return row
    def film(tag, top=0, **more): return load(tag, 110, 60, TIER="film", **({"TOP": str(top)} if top else {}), **more)
    # (2) nine fresh seated film loads at 512, the folder of cc39f475
    for t in "abcdefghi": film("film512" + t)
    # (3) one load at 1024 (set in the reader before a map of the light is made), for the copy's size and format beside the texture's
    film("film1024", 1024)
    # (4) the reload rows' own file, as it is written, once
    row = {"load": "the row file", "atMinute": round((time.time() - T0) / 60, 2), "command": "npx vitest run --project browser tests/page.b3635-reload.test.ts --reporter=verbose --reporter=json --outputFile.json=/tmp/rowfile.json"}
    if left() < 150: row["skipped"] = f"out of time ({round(left())} s left, 150 s kept for it)"
    else:
        e = env("rowfile"); e["NO_COLOR"] = "1"; t = time.time()
        try:
            pr = subprocess.run(row["command"], shell=True, cwd="/row", env=e, capture_output=True, text=True, timeout=max(60, min(330, int(left()) - 30)))
            row["exit"] = pr.returncode; row["stdoutTail"] = pr.stdout[-6000:]; row["stderrTail"] = pr.stderr[-1500:]
            files["rowfile.stdout.txt.z"] = zlib.compress(pr.stdout.encode(), 9); files["rowfile.stderr.txt.z"] = zlib.compress(pr.stderr.encode(), 9)
        except subprocess.TimeoutExpired as ex:
            row["runError"] = "the job's own limit for this step ended it (not a limit of the file's)"; row["stdoutTail"] = (ex.stdout or b"").decode("utf8", "replace")[-6000:] if isinstance(ex.stdout, bytes) else str(ex.stdout or "")[-6000:]
            sh("pkill -f ms-playwright; pkill -f vitest")
        except Exception as ex: row["runError"] = str(ex).split("\n")[0][:200]
        row["seconds"] = round(time.time() - t, 1)
        if os.path.exists("/tmp/rowfile.json"): files["rowfile.json.z"] = zlib.compress(open("/tmp/rowfile.json", "rb").read(), 9)
        row["browserStarted"] = sh("cat /tmp/card.rowfile.log 2>/dev/null | cut -c1-400 | head -3")
        row["treeAfter"] = sh("cd /row && git rev-parse HEAD && git status --porcelain=v1 --untracked-files=all | head -5")
    out["loads"].append(row); save()
    # then, if seconds are left: three loads more at 512 on the folder built from 3608ae26
    for t in "abc": film("tip512" + t, ROOT="/disttip")
    sh("rm -rf /tmp/twelve")
    out["browserStderr"] = sh("cat /tmp/card.*.err | grep -a -i -E 'gpu|vulkan|angle|egl|gl_|lost|memory' | sed -E 's/^\\[[^]]*\\] ?//' | cut -c1-200 | sort | uniq -c | sort -rn | head -8")
    out["endedUtc"] = time.strftime("%Y-%m-%d %H:%M:%S", time.gmtime()); out["minutes"] = round((time.time() - T0) / 60, 2)
    out["secondsOnTheCard"] = round(time.time() - T0, 1)
    try:
        os.remove("/out/twelve21.json"); vol.commit(); out["volumeRemoved"] = ["/twelve21.json"]
    except Exception as ex: out["volumeRemoveFailed"] = str(ex)[:160]
    out["volumeAfter"] = listing(); out["minutesWithCleanup"] = round((time.time() - T0) / 60, 2); out["secondsOnTheCardWithCleanup"] = round(time.time() - T0, 1)
    return {"summary": out, "pics": files}

@app.local_entrypoint()
def main():
    call = read.spawn()
    print(f"Function call ID: {call.object_id}", flush=True)
