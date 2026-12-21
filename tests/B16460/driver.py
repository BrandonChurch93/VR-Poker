"""One clean live visit. Serve only verified private files on loopback."""
import hashlib, json, os, re, shutil, subprocess, threading, time
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
from playwright.sync_api import sync_playwright
from instrument import seal

out = Path("/tmp/delivery")
here = Path("/test")
start = time.monotonic()
report = {"errors": [], "space": [], "images": [], "ok": False}
def guard(label):
    space = shutil.disk_usage("/tmp").free
    elapsed = time.monotonic()-start
    report["space"].append([label, space, elapsed])
    assert space > 6*2**30 and elapsed < 125

def save(name, value):
    (out/name).write_text(json.dumps(value, separators=(",", ":"), allow_nan=False))

class Local(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass

def visit(page, origin, edits):
    def route(r):
        url = r.request.url
        if not url.startswith(origin):
            report["errors"].append("external")
            return r.abort()
        key = url[len(origin):]
        if key in edits:
            report.setdefault("served", []).append(key)
            return r.fulfill(body=edits[key].encode(), content_type="text/javascript")
        return r.continue_()
    page.route("**/*",route)
    page.on("pageerror",lambda e:report["errors"].append(["page",e.name]))
    page.on("requestfailed",lambda r:report["errors"].append("request"))
    page.on("response",lambda r:report["errors"].append(r.status) if r.status>=400 else None)
    page.on("console",lambda m:report["errors"].append("console") if m.type=="error" else None)
    page.add_init_script(path=str(here/"observer.js"))
    guard("before navigation")
    page.goto(origin, wait_until="domcontentloaded",timeout=30000)
    page.wait_for_selector("#sit:enabled",timeout=45000)
    page.evaluate("async()=>{await vrPoker.ready}")
    report["lobby"]=page.evaluate("""()=>{
      if(location.search||location.hash||document.hidden||!document.querySelector("#note").hidden||
        document.body.dataset.page!=="first"||vrPoker.state().mode!=="live")throw Error("lobby");
      return __B16460.hardware()
    }""")
    guard("before sit")
    assert not report["errors"] and set(edits)==set(report["served"])
    page.locator("#sit").click(timeout=10000)
    page.wait_for_function("__B16460.trace.start || __B16460.done()",timeout=10000)
    report["probe"]=page.evaluate("__B16460.trace.probe")
    assert report["probe"] and page.evaluate("!!__B16460.trace.start")
    print("seat",report["probe"]["renderer"],report["probe"]["sd"],flush=True)
    page.wait_for_function("__B16460.done()",timeout=33000,polling=250)
    trace=page.evaluate("__B16460.trace")
    save("trace.json",trace)
    assert trace["end"]>trace["start"] and not trace["errors"] and not trace["lost"]
    # Only after closing and exporting timed telemetry. A JPEG is bracketed, not tick-locked.
    for n in range(3):
        last=report["images"][-1]["after"] if n else None
        page.wait_for_function("""prev=>{
          const f=__B16460.latest();
          const elapsed=f.at-(prev?prev.at:__B16460.trace.end);
          return elapsed>4500 || (elapsed>450 && f.caps.length && (!prev||f.caps[0]!==prev.caps[0]));
        }""",arg=last,timeout=7500)
        guard("before screenshot")
        before=page.evaluate("__B16460.latest()")
        jpg=page.screenshot(type="jpeg",quality=88,timeout=5000)
        after=page.evaluate("__B16460.latest()")
        assert jpg.startswith(b"\xff\xd8") and 8000<len(jpg)<410000
        name=f"seat-{n+1}.jpg"
        (out/name).write_bytes(jpg)
        report["images"].append(dict(before=before,after=after,file=name,
          sha256=hashlib.sha256(jpg).hexdigest(),bytes=len(jpg)))
    report["allPlates"]=page.evaluate("__B16460.trace.plates")
    assert not report["errors"] and len(trace["clicks"])==1 and trace["clicks"][0][1]

def main():
    guard("before test")
    model=report["device"]=subprocess.check_output(["nvidia-smi","--query-gpu=name,driver_version",
        "--format=csv,noheader"],text=True,timeout=5).strip()
    assert re.search(r"\bT4\b",model) and "\n" not in model
    pin,edits=seal(Path("/game"))
    assert pin==json.loads((here/"pin.json").read_text())
    report["pin"]=pin
    vendor=Path("/tmp/graphics.json")
    vendor.write_text(json.dumps({"file_format_version":"1.0.0","ICD":{"library_path":"libEGL_nvidia.so.0"}}))
    os.environ["__EGL_VENDOR_LIBRARY_FILENAMES"]=str(vendor)
    os.chdir("/game")
    host=ThreadingHTTPServer(("127.0.0.1",0),Local)
    threading.Thread(target=host.serve_forever,daemon=True).start()
    with sync_playwright() as pw:
        guard("before chromium")
        browser=pw.chromium.launch(executable_path="/usr/bin/chromium",headless=True,
          args=["--use-gl=angle","--use-angle=gl-egl","--enable-gpu","--ignore-gpu-blocklist",
                "--disable-software-rasterizer","--disable-dev-shm-usage","--disable-gpu-sandbox",
                "--no-sandbox","--ozone-platform=headless","--disable-background-networking"])
        report["chromium"]=browser.version
        page=browser.new_page(viewport={"width":1280,"height":720},device_scale_factor=1,service_workers="block")
        try:
            visit(page,f"http://127.0.0.1:{host.server_port}/",edits)
        except Exception:
            if not (out/"trace.json").exists():
                try:save("partial.json",page.evaluate("globalThis.__B16460?.trace"))
                except Exception:pass
            raise
        finally:
            browser.close()
    guard("finish")
    report["ok"]=True

try:
    main()
except Exception as e:
    import traceback
    report["failure"]=[type(e).__name__, [r.lineno for r in traceback.extract_tb(e.__traceback__) if r.filename.endswith("driver.py")]]
    print("failed",report["failure"],flush=True)
finally:
    save("report.json",report)
