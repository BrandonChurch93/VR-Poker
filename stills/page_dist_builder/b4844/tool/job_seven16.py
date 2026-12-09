# Outside the repo. B4844 (1), on the lead's word: ONE T4 job, cap 10 minutes, submitted once. NO file of the game: the page is
# /seven/seven.html alone (plain WebGL2 calls), opened by the launcher the six jobs before used (the row tree's tools/lib and its
# packages, so the browser and the drawer are the same). It makes depth pictures the way three.js does and other ways, clears each,
# draws one triangle, reads each back. Three page loads on the card, one under software drawing. Its question and what each answer
# would mean: /home/user/workspace/brand/b4844/question.md, written and pushed before this was submitted. It removes its own file
# from the Volume at its end. Not resubmitted if it fails.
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
    .add_local_file("/home/user/workspace/brand/gpu/row/chrome-card2.sh", "/rowtools/chrome-card2.sh", copy=True)
    .add_local_file("/home/user/workspace/brand/b4844/seven.html", "/seven/seven.html", copy=True)
    .add_local_file("/home/user/workspace/brand/b4844/seven.mjs", "/rowtools/seven.mjs", copy=True)
    .run_commands("chmod +x /rowtools/chrome-card2.sh && ls -l /seven /rowtools && ls /row | head -20")
)
app = modal.App("job-vrpoker-seven16", image=image)
vol = modal.Volume.from_name("vrpoker-cardread", create_if_missing=True)

@app.function(gpu="T4", timeout=600, volumes={"/out": vol}, cpu=4, memory=16384)
def read():
    import json, os, subprocess, threading, time, glob, re, zlib
    from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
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
        json.dump(out, open("/out/seven16.json", "w"), indent=1); vol.commit()
    def left(): return 600 - (time.time() - T0)
    out["volumeBefore"] = listing()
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
    out["machine"]["gameFiles"] = sh("ls -d /dist /row/dist /row/src /row/public 2>&1 | tr '\\n' ' '")
    save()

    class H(SimpleHTTPRequestHandler):
        def __init__(self, *a, **k): super().__init__(*a, directory="/seven", **k)
        def end_headers(self): self.send_header("Cache-Control", "no-store"); super().end_headers()
        def log_message(self, *a): pass
    srv = ThreadingHTTPServer(("127.0.0.1", 8790), H); threading.Thread(target=srv.serve_forever, daemon=True).start()
    cands = [p for p in sorted(glob.glob("/root/.cache/ms-playwright/chromium-*/chrome-linux*/chrome")) if "chromium-1148" not in p]
    FULL = cands[-1] if cands else None
    out["machine"]["browser"] = FULL
    SW = "--use-angle=swiftshader --enable-unsafe-swiftshader"; FLAGS = "--use-angle=vulkan --enable-gpu"
    files = {}
    def load(tag, card, big, budget):
        row = {"load": tag, "drawing": "card" if card else "software", "big": big, "atMinute": round((time.time() - T0) / 60, 2)}
        if left() < 45: row["skipped"] = f"out of time ({round(left())} s left)"; out["loads"].append(row); save(); return
        e = dict(os.environ, VRPOKER_BROWSER="/rowtools/chrome-card2.sh", REAL_BROWSER=FULL or "", STRIP=SW if card else "", CARD_FLAGS=FLAGS if card else "", CARD_LOG=f"/tmp/card.{tag}.log", CARD_STDERR=f"/tmp/card.{tag}.err", ROW="/row", BIG=str(big), ROUNDS="2")
        t = time.time()
        try:
            pr = subprocess.run(f"node /rowtools/seven.mjs http://127.0.0.1:8790/seven.html /tmp/seven.{tag}.json", shell=True, cwd="/row", env=e, capture_output=True, text=True, timeout=max(20, min(budget, int(left()) - 25)))
            line = [l for l in pr.stdout.split("\n") if l.startswith("SEVEN ")]
            row["line"] = json.loads(line[-1][6:]) if line else {"noLine": (pr.stdout + pr.stderr)[-500:]}
        except Exception as ex: row["runError"] = str(ex).split("\n")[0][:200]
        row["seconds"] = round(time.time() - t, 1)
        row["started"] = sh(f"tail -1 /tmp/card.{tag}.log | cut -c1-500")
        if os.path.exists(f"/tmp/seven.{tag}.json"): files[f"seven.{tag}.json.z"] = zlib.compress(open(f"/tmp/seven.{tag}.json", "rb").read(), 9)
        out["loads"].append(row); save()
    load("card1", True, 96, 150)
    load("card2", True, 96, 120)
    load("card3", True, 96, 120)
    load("software", False, 8, 200)
    out["browserStderr"] = sh("cat /tmp/card.*.err | grep -a -i -E 'gpu|vulkan|angle|egl|gl_|lost' | sed -E 's/^\\[[^]]*\\] ?//' | cut -c1-200 | sort | uniq -c | sort -rn | head -6")
    out["endedUtc"] = time.strftime("%Y-%m-%d %H:%M:%S", time.gmtime()); out["minutes"] = round((time.time() - T0) / 60, 2)
    try:
        os.remove("/out/seven16.json"); vol.commit(); out["volumeRemoved"] = ["/seven16.json"]
    except Exception as ex: out["volumeRemoveFailed"] = str(ex)[:160]
    out["volumeAfter"] = listing(); out["minutesWithCleanup"] = round((time.time() - T0) / 60, 2)
    return {"summary": out, "pics": files}

@app.local_entrypoint()
def main():
    call = read.spawn()
    print(f"Function call ID: {call.object_id}", flush=True)
