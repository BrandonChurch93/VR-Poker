"""Read-only site verification. No browser or game code."""
from pathlib import Path
import hashlib
import json
import re
import shutil

def sha(data):
    return hashlib.sha256(data).hexdigest()

def verify(folder, pin):
    assert __debug__ and not folder.is_symlink() and folder.is_dir()
    assert set(pin)=={"commit","tree","index","siteHash","manifest","files","bytes"}
    for key in ("commit","tree"):
        assert re.fullmatch("[0-9a-f]{40}",pin[key])
    assert pin["commit"]!="c6e277ac2f0ae7e401d3239bec64d5bab8d86732"
    assert pin["tree"]!="7cd0eaf60f7c9d6e40dcbc72d71c73601e602fed"
    assert pin["siteHash"]!="0685e5442f6ffb2e40b4b3ae5d25e1045fa8c6b087ac1148276619d2ae23be62"
    # The earlier keyboard visit's site lacks the desktop pad.
    assert pin["commit"]!="981a624b62ec217424b41c3783741d216dd2ef9c"
    assert pin["tree"]!="7e43c6d674a41e17494910ee9b562d8638404e86"
    assert pin["siteHash"]!="2e1c7109f262563905c53c79b119e74f4f53eda97e0374f96dd226d7f0c4c31e"
    assert shutil.disk_usage(folder).free>5*2**30
    paths=list(folder.rglob("*"))
    assert all(not p.is_symlink() and (p.is_dir() or p.is_file())
               and not p.name.startswith(".") for p in paths)
    assert sha((folder/"index.html").read_bytes())==pin["index"]
    rows=[]
    size=0
    digest=hashlib.sha256()
    for p in sorted((p for p in paths if p.is_file()),key=lambda x:x.relative_to(folder).as_posix()):
        key=p.relative_to(folder).as_posix()
        assert not re.search(r"[\t\n\r]|\.(?:map|ts|tsx|py|md)$",key)
        data=p.read_bytes()
        size+=len(data)
        digest.update((key+"\n").encode())
        digest.update(data)
        rows.append(f"{key}\t{len(data)}\t{sha(data)}\n")
    assert pin["files"]==len(rows) and pin["bytes"]==size
    assert pin["manifest"]==sha("".join(rows).encode()) and pin["siteHash"]==digest.hexdigest()
    assert shutil.disk_usage(folder).free>5*2**30

if __name__=="__main__":
    base=Path(__file__).resolve().parent
    raw=(base/"pin.json").read_bytes()
    verify(base/"site",json.loads(raw))
    print("verified seal",sha(raw))
