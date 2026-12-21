"""Only fetch the recorded, terminal visitor call. No submission."""
import hashlib
import re
import shutil
from pathlib import Path
import modal

app = modal.App("wait-vr-poker-b15505b")


@app.local_entrypoint()
def main(call_id: str, timeout: int = 0):
    assert timeout == 0 and re.fullmatch(r"fc-[A-Za-z0-9]+", call_id)
    assert shutil.disk_usage(".").free > 5*2**30
    result = modal.FunctionCall.from_id(call_id).get(timeout=timeout)
    print({k: result[k] for k in ("status","path","seconds")}, flush=True)
    out = Path(__file__).resolve().parent / "evidence"
    out.mkdir(exist_ok=False)
    assert set(result["files"]) == set(result["manifest"])
    for name,data in result["files"].items():
        assert re.fullmatch(r"[a-z0-9-]+\.(log|json|jpg)", name)
        assert 0 < len(data) < 2097152
        assert (len(data),hashlib.sha256(data).hexdigest()) == tuple(result["manifest"][name])
        dest = out / name
        with dest.open("xb") as stream:
            stream.write(data)
        digest = hashlib.sha256(dest.read_bytes()).hexdigest()
        assert (dest.stat().st_size,digest) == tuple(result["manifest"][name])
        print(name,len(data),digest,flush=True)
    assert shutil.disk_usage(".").free > 5*2**30
