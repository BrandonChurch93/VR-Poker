"""Browser driver. No network target except the local verified play directory."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image, ImageStat
from seal import verify,sha
import base64, io, json, os, re, shutil, subprocess, threading, time

out=Path("/tmp/night")
start=float(os.environ["START"])
elapsed=lambda:round(time.monotonic()-start,3)
summary={"frames":[],"batches":[],"errors":[],"responses":{},"done":False}
observer=page=browser=pw=host=None

def guard():
    free=shutil.disk_usage(out).free
    summary["minFree"]=min(summary.get("minFree",free),free)
    assert free>5*2**30 and elapsed()<270 and not summary["errors"]

def save(label,full=False):
    if full and observer:
        summary["night"]=observer.evaluate("o=>o.report()")
    summary["seconds"]=elapsed()
    with (out/(label+".json")).open("x") as f:
        json.dump(summary,f,separators=(",",":"))
    (out/(label+".ready")).touch(exist_ok=False)

def render(label,tick):
    guard()
    s=observer.evaluate("o=>o.draw()")
    raw=base64.b64decode(s.pop("data").split(",",1)[1],validate=True)
    assert tick==s["tick"] and raw.startswith(b"\x89PNG")
    img=Image.open(io.BytesIO(raw)).convert("RGB")
    assert img.size==(1280,720)
    dev=ImageStat.Stat(img.resize((128,72)).convert("L")).stddev[0]
    assert dev>5
    for quality in (91,86,81,76):
        stream=io.BytesIO()
        img.save(stream,format="JPEG",quality=quality)
        jpg=stream.getvalue()
        if len(jpg)<=350*1024:break
    assert 0<len(jpg)<=350*1024
    with (out/(label+".jpg")).open("xb") as f:f.write(jpg)
    s.update(label=label,png=sha(raw),jpeg=sha(jpg),bytes=len(jpg),quality=quality,
             deviation=round(dev,3),width=1280,height=720,seconds=elapsed())
    summary["frames"].append(s)
    print(elapsed(),label,tick,s["calls"],s["jpeg"],flush=True)
    guard()
    save(label,True)

class Local(SimpleHTTPRequestHandler):
    def log_message(self,*args):pass

def response(r):
    n=r.status
    d=summary["responses"]
    d[n]=d.get(n,0)+1
    if n>=400: summary["errors"].append(["response",n])

try:
    guard()
    pin=summary["pin"]=json.loads(Path("/driver/pin.json").read_bytes())
    verify(Path("/game"),pin)
    model=summary["gpu"]=subprocess.check_output(["nvidia-smi","--query-gpu=name,driver_version",
        "--format=csv,noheader"],text=True,timeout=5).strip()
    assert "T4" in model and "\n" not in model
    print("verified",pin["siteHash"],model,flush=True)
    vendor=out/"egl.json"
    with vendor.open("x") as f:
        json.dump({"file_format_version":"1.0.0","ICD":{"library_path":"libEGL_nvidia.so.0"}},f)
    os.environ["__EGL_VENDOR_LIBRARY_FILENAMES"]=str(vendor)
    os.chdir("/game")
    host=ThreadingHTTPServer(("127.0.0.1",0),Local)
    threading.Thread(target=host.serve_forever,daemon=True).start()
    origin=f"http://127.0.0.1:{host.server_port}/"
    guard()
    pw=sync_playwright().start()
    browser=pw.chromium.launch(executable_path="/usr/bin/chromium",headless=True,args=[
        "--use-gl=angle","--use-angle=gl-egl","--enable-gpu","--ignore-gpu-blocklist",
        "--disable-software-rasterizer","--disable-dev-shm-usage","--disable-gpu-sandbox",
        "--no-sandbox","--ozone-platform=headless","--disable-background-networking"])
    summary["chrome"]=browser.version
    page=browser.new_page(viewport={"width":1280,"height":720},device_scale_factor=1,service_workers="block")
    page.set_default_timeout(30000)
    page.route("**/*",lambda r:r.continue_() if r.request.url.startswith(origin) else r.abort())
    page.on("response",response)
    page.on("pageerror",lambda e:summary["errors"].append("page"))
    page.on("console",lambda m:summary["errors"].append("console") if m.type=="error" else None)
    page.on("requestfailed",lambda r:summary["errors"].append("request"))
    page.goto(origin+"?mode=capture&tier=rough&preset=night.first&seed=1988&w=1280&h=720",
              wait_until="domcontentloaded")
    page.wait_for_function("Boolean(window.vrPoker?.ready)")
    page.evaluate("async()=>{await vrPoker.ready}")
    guard()
    observer=page.evaluate_handle(Path("/driver/observer.js").read_text())
    summary["gl"]=observer.evaluate("o=>o.renderer")
    print("GL",summary["gl"],flush=True)
    render("opening",0)
    observer.evaluate("o=>o.arm()")
    while True:
        guard()
        batch=observer.evaluate("o=>o.advance()")
        summary["batches"].append(batch)
        if batch["pic"]:
            assert re.fullmatch("pot-[0-9]+|end",batch["pic"])
            render(batch["pic"],batch["tick"])
        if batch["over"]:break
    n=summary["night"]
    assert not n["lost"] and n["over"] and n["ending"] and n["tick"]==n["cash"]==n["decks"]
    assert n["hands"]==len(n["payouts"])==len(summary["frames"])-2 and n["hands"]>=2
    assert [p["observed"] for p in n["payouts"]]==[s["tick"] for s in summary["frames"][1:-1]]
    assert summary["frames"][-1]["tick"]==n["tick"]
    guard()
    browser.close()
    browser=None
    guard()
    summary["done"]=True
    save("result")
    print("completed",elapsed(),n["tick"],n["ending"],"refusals",len(n["refused"]),flush=True)
except Exception as exc:
    summary["done"]=False
    tb=exc.__traceback__
    seen=re.search(r"Error: ([a-z]+)\b",str(exc))
    summary["failure"]=[type(exc).__name__,tb.tb_lineno,seen.group(1) if seen else None]
    print("partial",elapsed(),summary["failure"],flush=True)
    try:save("error",True)
    except Exception:save("fallback")
    raise SystemExit(1)
finally:
    for obj,method in [(browser,"close"),(pw,"stop"),(host,"shutdown"),(host,"server_close")]:
        if obj:
            try:getattr(obj,method)()
            except Exception:pass
