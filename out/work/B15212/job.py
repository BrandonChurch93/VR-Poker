"""Single-use private hardware capture of O, from its clean embedded build."""
import modal
from pathlib import Path

app = modal.App("job-vr-poker-b15212")
vol = modal.Volume.from_name("vr-poker-b15212", create_if_missing=True)
image = (modal.Image.debian_slim(python_version="3.11")
         .run_commands("test $(df -Pk / | tail -1 | awk '{print $4}') -gt 5242880")
         .apt_install("chromium", "libglvnd0", "libegl1", "libgles2", "libgl1", "libopengl0", "fonts-liberation")
         .pip_install("playwright==1.53.0", "pillow==11.3.0")
         .env({"NVIDIA_DRIVER_CAPABILITIES": "all"})
         .add_local_dir(str(Path(__file__).resolve().parent.parent / "embedded/site"), "/game"))


@app.function(image=image, gpu="T4", cpu=2, memory=8192, timeout=360,
              max_containers=1, retries=0, volumes={"/records": vol})
def shoot():
    import base64, hashlib, io, json, os, re, shutil, subprocess, threading, time
    from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
    start = time.monotonic()
    out = Path("/records/B15212")
    out.mkdir(exist_ok=True)
    report = dict(commit="51cc0f74089e92aee776461e6fcd7aab741c9f4b", frames=[], glbs=[], errors=[])
    files = {}
    lines = []

    def log(msg):
        lines.append(f"{time.monotonic()-start:.3f} {msg}")
        print(lines[-1], flush=True)

    def save(name, data):
        assert 0 < len(data) < 2097152
        (out/name).write_bytes(data)
        files[name] = data

    def checkpoint(name):
        report["elapsedSeconds"] = round(time.monotonic()-start, 3)
        save("run.log", ("\n".join(lines)+"\n").encode())
        save(name, json.dumps(report, indent=2).encode())
        vol.commit()

    try:
        from playwright.sync_api import sync_playwright
        from PIL import Image, ImageStat
        report["freeBytes"] = shutil.disk_usage("/tmp").free
        assert report["freeBytes"] > 5*2**30, "Insufficient scratch disk"
        report["device"] = subprocess.check_output(["nvidia-smi", "--query-gpu=name,driver_version",
                                                    "--format=csv,noheader"], text=True).strip()
        log(report["device"])
        assert "T4" in report["device"] and "\n" not in report["device"], "Expected one T4"
        vendor = Path("/tmp/nvidia-egl.json")
        vendor.write_text(json.dumps({"file_format_version":"1.0.0","ICD":{"library_path":"libEGL_nvidia.so.0"}}))
        os.environ["__EGL_VENDOR_LIBRARY_FILENAMES"] = str(vendor)
        class Local(SimpleHTTPRequestHandler):
            def log_message(self, *args):
                pass
        os.chdir("/game")
        assert hashlib.sha256(Path("index.html").read_bytes()).hexdigest() == "254068637fe368861b1a21bc6dc09e680a6fb244128dedad13add4df3cce9b5e"
        server = ThreadingHTTPServer(("127.0.0.1", 0), Local)
        threading.Thread(target=server.serve_forever, daemon=True).start()
        url = f"http://127.0.0.1:{server.server_port}/"
        with sync_playwright() as pw:
            browser = pw.chromium.launch(executable_path="/usr/bin/chromium", headless=True, args=[
                "--use-gl=angle", "--use-angle=gl-egl", "--enable-gpu", "--ignore-gpu-blocklist",
                "--disable-software-rasterizer", "--disable-dev-shm-usage", "--disable-gpu-sandbox",
                "--no-sandbox", "--ozone-platform=headless", "--disable-background-networking"])
            report["chrome"] = browser.version
            page = browser.new_page(viewport={"width":1280,"height":720})
            page.on("pageerror", lambda e: report["errors"].append(str(e)[:240]))
            page.on("console", lambda m: report["errors"].append(m.text[:240]) if m.type=="error" and len(report["errors"])<20 else None)
            page.on("response", lambda r: report["glbs"].append(r.url.split(url)[-1]) if r.ok and r.url.endswith(".glb") else None)
            page.goto(url+"?mode=capture&tier=rough&preset=night.first&seed=1987&w=1280&h=720", wait_until="domcontentloaded")
            page.wait_for_function("Boolean(window.vrPoker?.ready)", timeout=90000)
            report["context"] = page.evaluate("""() => {
              const g=document.querySelector('#view').getContext('webgl2');
              const d=g?.getExtension('WEBGL_debug_renderer_info');
              return {renderer:d?g.getParameter(d.UNMASKED_RENDERER_WEBGL):null, lost:g?.isContextLost(), failed:window.vrPoker.failed}
            }""")
            log(report["context"])
            renderer = report["context"].get("renderer") or ""
            assert "NVIDIA" in renderer.upper() and not re.search("swiftshader|llvmpipe|software",renderer,re.I), "Hardware check failed"
            page.evaluate("async()=>{await vrPoker.ready}")
            log("capture ready")
            def take(preset):
                began = time.monotonic()
                result = page.evaluate("""async preset=>{
                    const t=await vrPoker.makeTake({preset,seed:1987});
                    const v=await vrPoker.loadTake(t.text);
                    return {...v,sha256:t.sha256};
                }""", preset)
                result["setupMs"] = (time.monotonic()-began)*1000
                report.setdefault("takes", {})[preset] = result
                log(preset)

            def frame(index, name=None):
                assert time.monotonic()-start < 320, "Run budget reached"
                row = page.evaluate("""async index=>{
                  const c=document.querySelector('#view'), g=c.getContext('webgl2');
                  const bytes=new Uint8Array(c.width*c.height*4);
                  const t=performance.now(), f=await vrPoker.frame(index);
                  g.finish();
                  const a=performance.now();
                  g.readPixels(0,0,c.width,c.height,g.RGBA,g.UNSIGNED_BYTE,bytes);
                  const b=performance.now(), data=c.toDataURL('image/jpeg',.94), end=performance.now();
                  const {tier,men,assets,preset,captureFps,versions}=vrPoker.info();
                  let min=255,max=0;
                  for(let i=0;i<bytes.length;i+=404){min=Math.min(min,bytes[i]);max=Math.max(max,bytes[i])}
                  return {...f,preset,tier,men,assets,versions,captureFps,stats:vrPoker.stats(),min,max,
                    lost:g.isContextLost(),error:g.getError(),drawMs:a-t,readMs:b-a,canvasJpegMs:end-b,data};
                }""", index)
                data = base64.b64decode(row.pop("data").split(",",1)[1],validate=True)
                report["frames"].append(row)
                assert not row["lost"] and not row["error"] and row["max"]-row["min"]>20 and row["stats"]["calls"]>0, "Invalid readback"
                assert row["index"]==index and len(row["men"])==3 and all(v["drawn"]=="built" for v in row["men"].values()), "Actor fallback or wrong frame"
                with Image.open(io.BytesIO(data)) as im:
                    assert im.size==(1280,720) and ImageStat.Stat(im.convert("L")).stddev[0]>5, "Empty frame"
                if name:
                    row.update(file=name,bytes=len(data),sha256=hashlib.sha256(data).hexdigest())
                    save(name,data)
                    log(f'{name} {row["tier"]} {row["drawMs"]:.2f} ms')
                    checkpoint("checkpoint.json")

            take("night.first")
            frame(0,"seated.jpg")
            assert page.evaluate("()=>vrPoker.setTier('film')")=="film"
            take("hand.ante")
            frame(18,"ante.jpg")
            take("hand.deal")
            for i in range(24,36):
                frame(i,{24:"deal-start.jpg",35:"deal-end.jpg"}.get(i))
            for preset,name in [("hand.before-draw","decision"),("hand.draw","draw"),("hand.pot","pot")]:
                take(preset)
                frame(12,name+".jpg")
            browser.close()
        server.shutdown()
        log("finished")
        checkpoint("result.json")
    except Exception as e:
        report["error"] = re.sub(r"data:[^ ]+", "[omitted]", str(e))[:700] or type(e).__name__
        log(report["error"])
        checkpoint("error.json")
    return {"summary":lines[-1], "files":files,
            "manifest":{k:(len(v),hashlib.sha256(v).hexdigest()) for k,v in files.items()}}


@app.local_entrypoint()
def main():
    call = shoot.spawn()
    print(f"Function call ID: {call.object_id}",flush=True)
