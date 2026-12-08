"""approvedguard.py (B3428 (3)): stops any Python tool of this builder that is handed a file under references/approved/, a path that reaches it through a
link included: `open` (and so PIL's Image.open, numpy's load, json's and every reader built on it) raises before the file is touched when the path, with
every link followed, lies under a folder references/approved. Installed on this builder's machine as usercustomize.py in Python's user site folder
(`cp approvedguard.py "$(python3 -c 'import site; print(site.getusersitepackages())')/usercustomize.py"`), so it holds in every python3 run here without
a line in each tool. The approved pictures are read by a /tmp copy only (cp, then the copy); the two ordered checks (git status, sha256sum -c) are not
Python and are not touched by this."""
import builtins, os
_open = builtins.open
def _guarded(file, *a, **k):
    if isinstance(file, (str, bytes, os.PathLike)):
        p = os.path.realpath(os.fsdecode(file))
        if '/references/approved/' in p + '/':
            raise PermissionError(f"approvedguard: {os.fsdecode(file)} resolves under references/approved ({p}); copy it to /tmp with cp and use the copy")
    return _open(file, *a, **k)
builtins.open = _guarded
