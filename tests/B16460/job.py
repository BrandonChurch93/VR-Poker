"""Submit from the harness folder, with B16460_SITE pointing at the sealed site only."""
from pathlib import Path
import os
import modal

app=modal.App("job-vr-poker-b16460")
vol=modal.Volume.from_name("vr-poker-b16460",create_if_missing=True)
img=(modal.Image.debian_slim(python_version="3.11")
     .run_commands("df -B1 /; test $(df -B1 --output=avail / | tail -1) -gt 7516192768")
     .apt_install("chromium","libegl1","libgles2","libglvnd0","libgl1","libglx0","fonts-liberation")
     .run_commands("df -B1 /; test $(df -B1 --output=avail / | tail -1) -gt 5905580032")
     .pip_install("playwright==1.56.0")
     .env({"NVIDIA_DRIVER_CAPABILITIES":"all"}))
if modal.is_local():
    site=Path(os.environ["B16460_SITE"]).resolve(strict=True)
    assert site.parts[-4:]==("out","work","play","site")
    assert not any(p.is_symlink() or p.name.startswith(".") for p in site.rglob("*"))
    img=img.add_local_dir(site,remote_path="/game")
    for name in ["driver.py","observer.js","instrument.py","pin.json"]:
        img=img.add_local_file(Path(__file__).parent/name,remote_path="/test/"+name)

@app.function(image=img,gpu="T4",cpu=4,memory=8192,volumes={"/receipt":vol},timeout=180,retries=0,max_containers=1)
def measure():
    from pathlib import Path
    import subprocess,shutil,json,hashlib,zipfile,sys,time
    out=Path("/tmp/delivery")
    out.mkdir()
    index=Path("/receipt/receipt.json")
    bundle=Path("/receipt/evidence.zip")
    assert not index.exists() and not bundle.exists()
    result={"ok":False,"free":shutil.disk_usage("/tmp").free}
    start=time.monotonic()
    try:
        assert result["free"]>6*2**30
        p=subprocess.run([sys.executable,"/test/driver.py"],timeout=142,check=False)
        result["returncode"]=p.returncode
        data=json.loads((out/"report.json").read_text())
        result["device"]=data.get("device")
        result["renderer"]=data.get("lobby")
        result["ok"]=data["ok"] and p.returncode==0
    except Exception as exc:
        result["error"]=type(exc).__name__
    with zipfile.ZipFile(bundle,"x",compression=zipfile.ZIP_DEFLATED) as z:
        for f in sorted(out.iterdir()):
            if f.suffix in (".jpg",".json"): z.write(f,f.name)
    result.update(seconds=time.monotonic()-start,bytes=bundle.stat().st_size,
                  sha256=hashlib.sha256(bundle.read_bytes()).hexdigest())
    if result["bytes"]>2**21:result["ok"]=False
    index.write_text(json.dumps(result))
    vol.commit()
    print("committed vr-poker-b16460 /receipt.json /evidence.zip",result,flush=True)
    return result

@app.local_entrypoint()
def main():
    call=measure.spawn()
    print("Function call ID:",call.object_id,flush=True)
