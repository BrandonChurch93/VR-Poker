# Outside the repo. B5279 (4c), on the lead's word: the SIXTEENTH card job. ONE T4, submitted once, never resubmitted. READINGS ONLY:
# no file of the game touched, no size changed in src, no bar moved. The function's own limit is 900 s.
#  THE RECORDER'S OWN RUN: tools/clip.mjs as it stands in the tree of 4e2fcf66 (the joiner's lay of the mend over f5032321; the same
#  tree as my bcc9dd55, 1e1cb6f4f0), with its chunks and its ffmpeg, through gl-egl. 2720x1530, tier film, preset hand.before-draw,
#  seed 1987, view room.v1, frames 0 to 119 (4 s at 30 a second, 8 chunks of 15), which hold the fifteenth job's 33 to 62.
#  The clip was BEGUN on my machine in the full checkout (the recorder's own build of its site needs the names of the files the
#  config names on disk; the card's tree has no references/): site built, take and plan kept, stopped by SIGTERM before frame 0
#  was drawn. The card CARRIES IT ON, the recorder's own way ("the same command carries on"):
#   B1  the asking with --max-chunks 4: frames 0 to 59, then the recorder stops by itself
#   B2  the same asking again: a fresh browser, frames 60 to 119, the mix, the file
#   A   a second copy of the same start, the asking once: frames 0 to 119 on one load, the file
#  Files of the JOB, not of the tree: /rowtools/chrome-card2.sh (named by VRPOKER_BROWSER: takes the two software flags out, puts
#  --use-angle=gl-egl --enable-gpu in) and /rowtools/beside.cjs (a preload in the recorder's process, reads only: after every still()
#  the sha256 of the PNG the recorder was given, the three top maps by the tenth job's reader, the context; keeps frames 33 to 62).
# Bars mailed before the draw: b5279/question16.md. It removes its own file from the Volume at its end.
import modal
out_name = "sixteen25.json"
image = (
    modal.Image.debian_slim(python_version="3.11")
    .apt_install("libegl1", "libgl1", "libgles2", "libvulkan1", "vulkan-tools", "libglvnd0", "libx11-6", "libxext6", "xvfb", "pciutils", "curl", "ca-certificates", "gnupg")
    .pip_install("playwright==1.49.1")
    .run_commands("playwright install --with-deps chromium")
    .run_commands("curl -fsSL https://deb.nodesource.com/setup_20.x | bash - && apt-get install -y nodejs && node -v && npm -v")
    .env({"NVIDIA_DRIVER_CAPABILITIES": "all", "NVIDIA_VISIBLE_DEVICES": "all"})
    .pip_install("pillow", "numpy")
    .apt_install("ffmpeg")
    .add_local_file("/dev/shm/s16/tree16.tar", "/rowtree.tar", copy=True)
    .run_commands("mkdir -p /row && tar -xf /rowtree.tar -C /row --no-same-owner && rm /rowtree.tar && cd /row && npm ci --no-audit --no-fund 2>&1 | tail -3 && npx playwright-core install chromium 2>&1 | tail -2 && ls /root/.cache/ms-playwright && ffmpeg -version | head -1")
    .add_local_file("/dev/shm/s16/start16.tar", "/start.tar", copy=True)
    .run_commands("mkdir -p /start && tar -xf /start.tar -C /start --no-same-owner && rm /start.tar && ls /start/sixteen && du -sm /start")
    .add_local_file("/home/user/workspace/brand/gpu/row/chrome-card2.sh", "/rowtools/chrome-card2.sh", copy=True)
    .add_local_file("/home/user/workspace/brand/b5279/beside.cjs", "/rowtools/beside.cjs", copy=True)
    .add_local_file("/home/user/workspace/brand/b4921/tenth.page.js", "/rowtools/tenth.page.js", copy=True)
    .add_local_file("/home/user/workspace/brand/b5085/apart.py", "/rowtools/apart.py", copy=True)
    .add_local_file("/home/user/workspace/brand/b5279/fifteenth.sha.json", "/rowtools/fifteenth.sha.json", copy=True)
    .add_local_file("/dev/shm/b5050k/eglA.first.png", "/fifteenth/f33.png", copy=True)
    .add_local_file("/dev/shm/b5085k/eglA.f62.png", "/fifteenth/f62.png", copy=True)
    .run_commands("chmod +x /rowtools/chrome-card2.sh && ls -l /rowtools /fifteenth")
)
app = modal.App("job-vrpoker-sixteen25", image=image)
vol = modal.Volume.from_name("vrpoker-cardread", create_if_missing=True)

@app.function(gpu="T4", timeout=900, volumes={"/out": vol}, cpu=4, memory=16384)
def read():
    import json, os, subprocess, time, glob, zlib, sys, shutil, hashlib
    T0 = time.time(); LIMIT = 900
    out = {"machine": {}, "startedUtc": time.strftime("%Y-%m-%d %H:%M:%S", time.gmtime()), "runs": []}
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
    def freeGiB(p):
        try: s = os.statvfs(p); return round(s.f_bavail * s.f_frsize / 2 ** 30, 2)
        except Exception: return None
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
    cands = [p for p in sorted(glob.glob("/root/.cache/ms-playwright/chromium-*/chrome-linux*/chrome")) if "chromium-1148" not in p]
    FULL = cands[-1] if cands else None
    out["machine"]["browser"] = FULL
    out["machine"]["browserSays"] = sh(f"{FULL} --version") if FULL else None
    out["machine"]["ffmpeg"] = sh("ffmpeg -version | head -1")
    out["machine"]["node"] = sh("node -v")
    out["machine"]["freeGiB"] = {p: freeGiB(p) for p in ("/row", "/tmp", "/dev/shm", "/out")}
    # the recorder asks its own disk question of the disk its tree stands on (work.freeDiskGb, 5). The question is asked as it
    # stands; where /row's disk has under 5.5 GiB free and another has more, the tree is copied there whole, said here.
    ROW = "/row"
    if (out["machine"]["freeGiB"]["/row"] or 0) < 5.5:
        best = max(("/tmp", "/dev/shm"), key=lambda p: out["machine"]["freeGiB"].get(p) or 0)
        if (out["machine"]["freeGiB"].get(best) or 0) >= 6.5:
            ROW = best + "/row16"; sh(f"cp -a /row {ROW}", 120); out["machine"]["treeMovedTo"] = ROW
    WORK = os.path.dirname(ROW) + "/work16" if ROW != "/row" else "/work"
    os.makedirs(WORK, exist_ok=True)
    try:
        st = json.load(open("/start/sixteen/clip.state.json"))
        out["start"] = {"site": st.get("site"), "take": st.get("take"), "failed": st.get("failed"), "pid": st.get("pid"), "done": len(st.get("done") or []),
                        "plan": {k: v for k, v in (st.get("plan") or {}).items() if k != "chunks"}, "chunks": len((st.get("plan") or {}).get("chunks") or []), "started": st.get("started")}
    except Exception as ex: out["start"] = {"fault": str(ex)[:200]}
    save()
    SW = "--use-angle=swiftshader --enable-unsafe-swiftshader"; EGL = "--use-angle=gl-egl --enable-gpu"
    ARGS = ["--preset", "hand.before-draw", "--seed", "1987", "--view", "room.v1", "--tier", "film", "--format", "2720x1530", "--seconds", "4", "--attached", "--name", "sixteen"]
    files = {}
    def clip(tag, where, extra, budget, need):
        row = {"run": tag, "atS": round(time.time() - T0, 1), "asking": " ".join(ARGS + extra), "flagsTakenOut": SW, "flagsPutIn": EGL}
        if left() < need: row["skipped"] = f"not begun: {round(left())} s left, {need} s kept for it"; out["runs"].append(row); save(); return row
        d = f"{WORK}/{where}/clips"
        if not os.path.exists(d + "/sixteen"):
            os.makedirs(d, exist_ok=True); shutil.copytree("/start/sixteen", d + "/sixteen")
        e = dict(os.environ, VRPOKER_BROWSER="/rowtools/chrome-card2.sh", REAL_BROWSER=FULL or "", STRIP=SW, CARD_FLAGS=EGL, CARD_LOG=f"/tmp/card.{tag}.log", CARD_STDERR=f"/tmp/card.{tag}.err",
                 S16_PW=f"{ROW}/node_modules/playwright-core", S16_READER="/rowtools/tenth.page.js", S16_LOG=f"{WORK}/{where}.jsonl", S16_TAG=tag, S16_KEEP=f"{WORK}/keep{where}", S16_KEEP_FROM="33", S16_KEEP_TO="62",
                 NODE_OPTIONS="--require /rowtools/beside.cjs")
        t = time.time()
        try:
            pr = subprocess.run(["node", "tools/clip.mjs", *ARGS, "--dir", d, *extra], cwd=ROW, env=e, capture_output=True, text=True, timeout=max(20, min(budget, int(left()) - 60)))
            row["exit"] = pr.returncode
            lines = [l for l in pr.stdout.split("\n") if l.strip()]
            row["said"] = [l[:400] for l in lines if l.startswith("Clip") or l.startswith("  chunk") or l.startswith("Sound")][-14:]
            row["saidOther"] = len(lines) - len(row["said"])
            row["errTail"] = [l[:300] for l in pr.stderr.split("\n") if l.strip() and "not a git repository" not in l and "filesystem boundary" not in l][-8:]
        except Exception as ex: row["runError"] = str(ex).split("\n")[0][-200:]
        sh("pkill -9 -f tools/clip.mjs; pkill -9 -f ms-playwright/chromium; true")
        row["seconds"] = round(time.time() - t, 1)
        try:
            s = json.load(open(d + "/sixteen/clip.state.json"))
            row["state"] = {"failed": s.get("failed"), "finished": s.get("finished"), "pid": s.get("pid"), "chunksDone": len(s.get("done") or []), "framesDone": sum(x.get("frames", 0) for x in (s.get("done") or [])),
                            "drawSeconds": s.get("drawSeconds"), "estimateSeconds": s.get("estimateSeconds"), "firstFrameSha256": (s.get("firstFrameSha256") or "")[:12], "output": s.get("output")}
        except Exception as ex: row["state"] = {"fault": str(ex)[:160]}
        row["startedWithDrawerFlags"] = sh(f"grep -v -- ' --version' /tmp/card.{tag}.log | tail -n 1 | tr ' ' '\\n' | grep -E '^--(use-angle|use-gl|enable-gpu|disable-gpu|enable-unsafe-swiftshader|ignore-gpu-blocklist|headless)' | tr '\\n' ' '")
        row["browsersStarted"] = sh(f"grep -v -c -- ' --version' /tmp/card.{tag}.log")
        row["cardAfter"] = sh("nvidia-smi --query-gpu=memory.used --format=csv,noheader")
        out["runs"].append(row); save(); return row
    def rowsOf(where):
        L = []
        try:
            for l in open(f"{WORK}/{where}.jsonl"):
                try: L.append(json.loads(l))
                except Exception: pass
        except Exception: pass
        return L
    def read_clip(where):
        """What one clip's own files and the preload's lines say."""
        r = {}; L = rowsOf(where)
        fr = [x for x in L if x.get("ev") == "frame"]; first = {}; again = []
        for x in fr:
            if x["i"] in first: again.append(x)
            else: first[x["i"]] = x
        r["stillCalls"] = len(fr); r["framesDrawn"] = len(first); r["drawnAgain"] = [[x["i"], x.get("sha256", "")[:12], x.get("sha256") == first[x["i"]].get("sha256"), x.get("gate")] for x in again]
        r["stillThrew"] = [[x.get("tag"), x.get("i"), x.get("why")] for x in L if x.get("ev") == "still threw"]
        r["events"] = [[x.get("tag"), x.get("ev"), x.get("browser"), x.get("closeAsked")] for x in L if x.get("ev") not in ("frame", "still threw")]
        r["gate"] = {g: sum(1 for x in fr if x.get("gate") == g) for g in ("GREEN", "RED", "NOT READ")}
        r["gateNotGreen"] = [[x.get("tag"), x["i"], x.get("gate"), x.get("onlyZero"), x.get("notRead"), x.get("readError")] for x in fr if x.get("gate") != "GREEN"][:20]
        r["mapsReadEmpty"] = sum(len(x.get("onlyZero") or []) for x in fr); r["mapsRead"] = sum(sum(1 for m in (x.get("maps") or []) if m[1]) for x in fr)
        r["contextLost"] = [[x.get("tag"), x["i"]] for x in fr if x.get("contextLost")]
        r["byLoad"] = {}
        for x in fr:
            b = r["byLoad"].setdefault(f'{x.get("tag")}.{x.get("browser")}', {"frames": 0, "green": 0, "first": x["i"], "drawS": []})
            b["frames"] += 1; b["green"] += x.get("gate") == "GREEN"; b["last"] = x["i"]; b["drawS"].append(x.get("drawS"))
        for b in r["byLoad"].values():
            ds = b.pop("drawS"); b["drawSFirst"] = ds[0]; b["drawSRestMin"] = min(ds[1:]) if len(ds) > 1 else None; b["drawSRestMax"] = max(ds[1:]) if len(ds) > 1 else None; b["drawSSum"] = round(sum(ds), 2)
        r["mapsSMax"] = max([x.get("mapsS") or 0 for x in fr] or [0])
        r["sha"] = {str(i): first[i].get("sha256") for i in sorted(first)}
        r["distinctPictures"] = len(set(r["sha"].values()))
        clip_ = f"{WORK}/{where}/clips/sixteen.mp4"; r["file"] = os.path.exists(clip_)
        if r["file"]:
            r["fileBytes"] = os.path.getsize(clip_); r["fileSha256"] = hashlib.sha256(open(clip_, "rb").read()).hexdigest()
            r["probe"] = sh(f"ffprobe -v error -count_packets -show_entries stream=codec_type,codec_name,width,height,r_frame_rate,nb_read_packets,pix_fmt,duration:format=duration,format_name -of json {clip_} | tr -d ' \\n'")
            h = sh(f"ffmpeg -v error -nostdin -i {clip_} -map 0:v:0 -f framehash -hash sha256 - | grep -v '^#' | awk '{{print $NF}}' > {WORK}/{where}.framehash; wc -l < {WORK}/{where}.framehash", 120)
            r["decodedFrames"] = h
            try: r["decodedSha"] = [l.strip() for l in open(f"{WORK}/{where}.framehash") if l.strip()]
            except Exception: r["decodedSha"] = []
            try:
                rec = json.load(open(clip_ + ".record.json"))
                r["record"] = {"commit": rec.get("commit"), "renderer": rec.get("renderer"), "samples": rec.get("samples"), "format": rec.get("format"), "chunk": rec.get("chunk"), "chunks": rec.get("chunks"), "chunksUsedAgain": rec.get("chunksUsedAgain"),
                               "drawnAlone": rec.get("drawnAlone"), "drawnAloneFirst": ((rec.get("drawnAloneMeasured") or {}).get("firstSha256") or "")[:12], "drawnAloneAgain": ((rec.get("drawnAloneMeasured") or {}).get("recheckSha256") or "")[:12],
                               "site": {k: (rec.get("site") or {}).get(k) for k in ("sha256", "files", "bytes", "commit")}, "take": {k: (rec.get("take") or {}).get(k) for k in ("preset", "seed", "sha256", "ticks")},
                               "output": rec.get("output"), "where": rec.get("where"), "standIns": rec.get("standIns"), "soundSilent": ((rec.get("sound") or {}).get("stats") or {}).get("silent"), "browser": rec.get("browser")}
                files[f"{where}.record.json.z"] = zlib.compress(json.dumps(rec).encode(), 9)
            except Exception as ex: r["recordFault"] = str(ex)[:200]
        try: files[f"{where}.beside.jsonl.z"] = zlib.compress(open(f"{WORK}/{where}.jsonl", "rb").read(), 9)
        except Exception: pass
        return r
    def codec(where, r):
        """Frames 33 to 62 taken back out of the file, each against the PNG the recorder was given for it (kept by the preload)."""
        sys.path.insert(0, "/rowtools"); import apart, numpy as np
        dd = f"{WORK}/dec{where}"; os.makedirs(dd, exist_ok=True); clip_ = f"{WORK}/{where}/clips/sixteen.mp4"
        c = {"took": sh(f"ffmpeg -v error -nostdin -y -i {clip_} -vf \"select='between(n\\,33\\,62)'\" -fps_mode passthrough -start_number 33 {dd}/d%03d.png 2>&1 | tail -2; ls {dd} | wc -l", 150), "frames": []}
        small = {}
        for i in range(33, 63):
            k, d = f"{WORK}/keep{where}/f{i}.png", f"{dd}/d{i:03d}.png"
            if not (os.path.exists(k) and os.path.exists(d)): c["frames"].append({"i": i, "missing": [os.path.exists(k), os.path.exists(d)]}); continue
            a, ia = apart.read(k); b, ib = apart.read(d)
            x = apart.apart(a, b, f"{dd}/mask{i}.png")
            small[i] = (a[::4, ::4], b[::4, ::4])
            if i in (33, 62):
                # the same frame of the file against the fifteenth job's still (another tree's draw: the tree's change and the codec together)
                y = apart.apart(b, apart.read(f"/fifteenth/f{i}.png")[0], f"{dd}/maskF{i}.png")
                c.setdefault("fileAgainstFifteenth", {})[f"f{i}"] = {kk: y.get(kk) for kk in ("pxOver8", "pxOver32", "pxOver64", "most", "meanApart", "worstCellOver8", "worstCellAt_colRow_from1")}
            c["frames"].append({"i": i, "keptSha": ia["sha256"], "over8": x.get("pxOver8"), "over32": x.get("pxOver32"), "over64": x.get("pxOver64"), "most": x.get("most"), "mean": x.get("meanApart"), "worstCell": x.get("worstCellOver8"), "worstCellAt": x.get("worstCellAt_colRow_from1"), "sizes": x.get("sizesDiffer")})
        # each frame taken out of the file is nearer its own still than the still before and the still after (every 4th px)
        near = []
        for i in sorted(small):
            m = {j: float(np.abs(small[j][0] - small[i][1]).max(2).mean()) for j in (i - 1, i, i + 1) if j in small}
            near.append([i, min(m, key=m.get), {str(j): round(v, 3) for j, v in m.items()}])
        c["nearest"] = {"ownIsNearest": sum(1 for n in near if n[1] == n[0]), "of": len(near), "not": [n for n in near if n[1] != n[0]][:10], "rows": near}
        F = [f for f in c["frames"] if "over8" in f and f["over8"] is not None]
        if F:
            c["most"] = {k: max(f[k] for f in F) for k in ("over8", "over32", "over64", "most", "mean", "worstCell")}
            c["least"] = {k: min(f[k] for f in F) for k in ("over8", "over32", "over64", "most", "mean", "worstCell")}
            w = max(F, key=lambda f: f["over8"]); c["worstFrame"] = w["i"]
            files[f"{where}.mask.f{w['i']}.kept-file.png"] = open(f"{dd}/mask{w['i']}.png", "rb").read()
        c["bars"] = {"over8": 416160, "over32": 8323, "over64": 416, "worstCell": 14450, "mean": 6.0}
        if F: c["inside"] = {k: c["most"][k] <= v for k, v in c["bars"].items()}
        return c
    FIFTEEN = json.load(open("/rowtools/fifteenth.sha.json"))
    def against_fifteenth(where, r):
        sys.path.insert(0, "/rowtools"); import apart
        same = [i for i in range(33, 63) if r["sha"].get(str(i)) == FIFTEEN.get(str(i))]
        a = {"sameSha256": len(same), "of": 30, "notSame": [i for i in range(33, 63) if i not in same]}
        # the two stills of the fifteenth job that I hold as files, px by px against the PNG the recorder was given
        for i in (33, 62):
            k = f"{WORK}/keep{where}/f{i}.png"
            if os.path.exists(k):
                x = apart.apart(apart.read(k)[0], apart.read(f"/fifteenth/f{i}.png")[0], f"{WORK}/mask.{where}.f{i}.kept-fifteenth.png")
                a[f"f{i}"] = {kk: x.get(kk) for kk in ("pxAnyApart", "pxOver8", "pxOver32", "most", "meanApart", "worstCellOver8", "worstCellAt_colRow_from1")}
                if x.get("pxAnyApart"): files[f"{where}.mask.f{i}.kept-fifteenth.png"] = open(f"{WORK}/mask.{where}.f{i}.kept-fifteenth.png", "rb").read(); files[f"{where}.kept.f{i}.png"] = open(k, "rb").read()
        return a
    # ---- B: one stop in the middle and a resume
    b1 = clip("B1", "B", ["--max-chunks", "4"], 300, 200)
    b2 = clip("B2", "B", [], 330, 150)
    R = {}
    try:
        R["B"] = read_clip("B"); out["B"] = {k: v for k, v in R["B"].items() if k not in ("sha", "decodedSha")}; save()
        out["B"]["againstFifteenth"] = against_fifteenth("B", R["B"]); save()
        if R["B"]["file"]: out["B"]["codec"] = codec("B", R["B"]); save()
    except Exception as ex: out["BFault"] = str(ex)[-400:]; save()
    # ---- A: the same start, unbroken; begun only if the seconds B took are left, with 80 s for its reads
    needA = int(0.92 * ((b1.get("seconds") or 150) + (b2.get("seconds") or 150))) + 80
    out["needA"] = needA
    a1 = clip("A", "A", [], 420, needA)
    try:
        if "skipped" not in a1:
            R["A"] = read_clip("A"); out["A"] = {k: v for k, v in R["A"].items() if k not in ("sha", "decodedSha")}; save()
            out["A"]["againstFifteenth"] = against_fifteenth("A", R["A"]); save()
            A, B = R["A"], R.get("B", {"sha": {}, "decodedSha": []})
            both = [i for i in range(120) if str(i) in A["sha"] and str(i) in B["sha"]]
            out["stopAndResume"] = {"framesOnBoth": len(both), "sameSha256BeforeTheCodec": sum(1 for i in both if A["sha"][str(i)] == B["sha"][str(i)]), "notSame": [i for i in both if A["sha"][str(i)] != B["sha"][str(i)]][:30],
                                    "decodedOnBoth": min(len(A["decodedSha"]), len(B["decodedSha"])), "sameDecoded": sum(1 for x, y in zip(A["decodedSha"], B["decodedSha"]) if x == y),
                                    "decodedNotSame": [i for i, (x, y) in enumerate(zip(A["decodedSha"], B["decodedSha"])) if x != y][:30], "sameFileSha256": A.get("fileSha256") == B.get("fileSha256") and A.get("fileSha256") is not None}
            save()
            if left() > 75 and R["A"]["file"]: out["A"]["codec"] = codec("A", R["A"]); save()
    except Exception as ex: out["AFault"] = str(ex)[-400:]; save()
    try:
        out["shaB"] = {i: s[:12] for i, s in R.get("B", {}).get("sha", {}).items()}; out["shaA"] = {i: s[:12] for i, s in R.get("A", {}).get("sha", {}).items()}
        for w in ("B", "A"):
            p = f"{WORK}/{w}/clips/sixteen.mp4"
            if os.path.exists(p) and os.path.getsize(p) < 30e6 and (w == "B" or not out.get("stopAndResume", {}).get("sameFileSha256")): files[f"sixteen.{w}.mp4"] = open(p, "rb").read()
    except Exception as ex: out["endFault"] = str(ex)[-300:]
    out["browserStderr"] = sh("cat /tmp/card.*.err | grep -a -i -E 'gpu|vulkan|angle|egl|gl_|lost|memory' | sed -E 's/^\\[[^]]*\\] ?//' | cut -c1-200 | sort | uniq -c | sort -rn | head -8")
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
