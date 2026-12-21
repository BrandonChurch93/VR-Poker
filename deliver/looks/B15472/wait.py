"""Wait on an existing call only. No GPU function or new submission."""
from pathlib import Path
import hashlib
import modal

app = modal.App("wait-vr-poker-b15472")

@app.local_entrypoint()
def main(call_id: str, timeout: int = 1640):
    try:
        result = modal.FunctionCall.from_id(call_id).get(timeout=timeout)
    except TimeoutError:
        print("Still running",flush=True)
        return
    import shutil
    assert shutil.disk_usage(".").free>5*2**30
    print(result["summary"],flush=True)
    dest = Path(__file__).resolve().parents[3]/"deliver/looks/B15472"
    dest.mkdir(parents=True, exist_ok=True)
    for name, data in result["files"].items():
        assert Path(name).name==name and name.endswith((".log",".json",".jpg"))
        assert 0<len(data)<2097152
        target = dest/name
        with target.open("xb") as f:
            f.write(data)
        digest = hashlib.sha256(target.read_bytes()).hexdigest()
        assert (target.stat().st_size,digest)==tuple(result["manifest"][name])
        print(name,len(data),digest,flush=True)
