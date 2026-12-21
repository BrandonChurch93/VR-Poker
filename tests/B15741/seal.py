"""Bind exact BD player bytes; site hash uses sorted names with newline then raw bytes."""
from pathlib import Path
import hashlib,json,shutil,sys

commit='c31d7f700b3cbfa4b333f2b67dd00f4744f7fcb5'
tree='b3aefeb287f0893810ae66bdec5430b1719d3050'
def sha(b):return hashlib.sha256(b).hexdigest()
def measure(site):
    if not __debug__:raise ValueError('assertions required')
    assert shutil.disk_usage(site).free>5*2**30 and not site.is_symlink()
    digest=hashlib.sha256()
    manifest=[]
    size=0
    for p in sorted(site.rglob('*'),key=lambda p:p.relative_to(site).as_posix()):
        assert not p.is_symlink()
        if p.is_dir():continue
        k=p.relative_to(site).as_posix()
        assert p.is_file() and not p.name.startswith('.') and not set(k)&set('\r\n\t')
        b=p.read_bytes()
        digest.update((k+'\n').encode());digest.update(b)
        size+=len(b)
        manifest.append(f'{k}\t{len(b)}\t{sha(b)}\n')
    tsv=''.join(manifest).encode()
    return dict(commit=commit,tree=tree,index=sha((site/'index.html').read_bytes()),siteHash=digest.hexdigest(),
                manifest=sha(tsv),files=len(manifest),bytes=size),tsv

if __name__=='__main__':
    base=Path(__file__).resolve().parent
    pin,tsv=measure(base/'site')
    if sys.argv[1:]==['issue']:
        stamp=json.loads((base/'dist.stamp.json').read_bytes())
        report=json.loads((base/'build.json').read_bytes())
        assert stamp['commit']==commit and stamp['index']==pin['index'] and not stamp['changes']
        assert stamp['embedded'] and report['play'] and not report['fails']
        assert report['files']==pin['files'] and report['totalBytes']==pin['bytes']
        with (base/'site.tsv').open('xb') as f:f.write(tsv)
        with (base/'pin.json').open('x') as f:json.dump(pin,f,indent=2);f.write('\n')
    raw=(base/'pin.json').read_bytes()
    assert json.loads(raw)==pin and (base/'site.tsv').read_bytes()==tsv
    print('BD',pin,sha(raw))
