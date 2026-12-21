"""B16471: fit Sal from the original pair; prove all six downstream passes.

Run with python3 -I -B -u /independent/path/chain.py, cwd at the exact stock
commit. No test runner or production build. Only writes fresh scratch in out/work.
"""
from hashlib import sha1, sha256
import json
import os
from pathlib import Path
import shutil
import stat
import subprocess
import sys
import tempfile
from time import monotonic
from types import ModuleType

import numpy
import PIL
from PIL import features
import scipy


BASE = "fc1164091fe81c60d171cccecaf7be814e37b436"
TREE = "ed27f115904c118d0cd3e9efc32c6a6f084fde55"
START = "7396dda57a3dfc869c8a2149048277dad556570c"
FIT = "a523cca8ba4c20284e2ed9b0b15af14337408967"
REPLAY = "7bf853f8fa7086cc9665fe10c553217c461640dc"
CODE_SHA = "5b52c9aafb6edd896ff76a0f812c7d011b48b3550b21b07ad577d53c295bfe3c"
MOUTH = "pipeline/mouth/"
RECORD = MOUTH + "built/bytes.json"
TIERS = ("film", "rough")
DONORS = [
    ("normal", "film", "8739fea9679ddf7cab8d99bc18bfed069ec419d9"),
    ("flap_before", "rough", "ca90e5df406b3e84b5cfb1434a608ff5556b7289"),
    ("flap_after", "rough", "b7e730e81622afb33438990c35182f59eccf7740"),
    ("lids_before", "film", "12462df04b42f1ed643d1d90c858ee2ed434d1f0"),
    ("lids_after", "film", "28222294e887cb70ce65793dcc8899f4126b9f49"),
]
STAGES = [
    ("flap", "rough", "173fd3f9a4c1c2cf0ebac7c58d7af83948ce5bc6"),
    ("normal", "film", "aabb19bd0ebf4aecc3f510733bce727c4965e758"),
    ("align", "rough", "5f2a92a9c62d12795f55d9f2d5600a96a05dd3ef"),
    ("lids", "film", "3596bfb5ec8e4540e8b4da964e24c5e69075ff0e"),
    ("brow", "film", "023fffa224f4b92a8fa4f8780f717ed4c2088a86"),
    ("brow", "rough", "a09de37706935bf84f875fe39db1acb01dfda758"),
]
ENV = dict(PATH=os.environ["PATH"], GIT_NO_LAZY_FETCH="1", GIT_ALLOW_PROTOCOL="",
           GIT_NO_REPLACE_OBJECTS="1", GIT_CONFIG_NOSYSTEM="1", GIT_CONFIG_GLOBAL=os.devnull,
           GIT_OPTIONAL_LOCKS="0")


def require(ok, message):
    if not ok:
        raise ValueError(message)


def space():
    free = shutil.disk_usage(".").free
    print("free_bytes", free)
    require(free >= 6 * 1024**3, "need 5 GiB + 1 GiB allowance")


def git(*args):
    return subprocess.check_output(["git", "--no-lazy-fetch", "-c", "core.fsmonitor=false", *args],
                                   env=ENV, timeout=30)


def oid(spec):
    return git("rev-parse", "--verify", spec).decode().strip()


def sha(data):
    return sha256(data).hexdigest()


def object_bytes(obj):
    data = git("cat-file", "blob", obj)
    require(sha1(f"blob {len(data)}\0".encode() + data).hexdigest() == obj, "bad local blob " + obj)
    return data


def path(tier):
    return f"public/assets/men/sal-head.{tier}.glb"


def work(filename):
    file = Path(filename)
    for parent in reversed(file.parents):
        require(stat.S_ISDIR(parent.lstat().st_mode), f"linked ancestor: {parent}")
    require(stat.S_ISREG(file.lstat().st_mode), f"not regular: {file}")
    return file.read_bytes()


def clean():
    require(not os.path.lexists("references"), "expected sparse checkout without originals")
    require(git("rev-parse", "--show-toplevel").decode().rstrip() == str(Path.cwd()), "wrong cwd")
    require(oid("HEAD") == BASE and oid("HEAD^{tree}") == TREE, "wrong stock commit or tree")
    require(not git("status", "--porcelain=v1", "-uall"), "dirty stock checkout")
    require(not git("ls-files", "--others", "--ignored", "--exclude-standard", "--", MOUTH),
            "untracked fitter inputs")


def sources():
    for filename in ("fit_mouth_first.py", "fit/sal.json", "glbio.py", "flesh.py", "look.py",
                     "built/piece.json", "built/piece.film.npz", "built/piece.rough.npz"):
        name = MOUTH + filename
        obj = oid(BASE + ":" + name)
        data = work(name)
        require(oid(FIT + ":" + name) == obj and object_bytes(obj) == data, "source drift: " + name)
        print("source", name, obj, sha(data))
    spec = json.loads(work(MOUTH + "fit/sal.json"))
    require(spec["tool"] == "fit_mouth_first.py" and not spec.get("teethNodes"), "unexpected fit path")
    live = work(RECORD)
    record_id = oid(BASE + ":" + RECORD)
    require(record_id == "b11abf53ce6f45e3668b23f9dbcd37a4774f9a56"
            and live == object_bytes(record_id), "changed stock record")
    rec = json.loads(live)["men"]["sal"]
    old = oid(FIT + ":" + RECORD)
    require(json.loads(object_bytes(old))["men"]["sal"] == rec, "historical Sal row differs")
    require(rec["readAt"] == rec["from"] == START and rec["landed"] is True, "Sal contract")
    print("identical Sal rows", old, record_id, "landed=true")
    return rec


def operations():
    # Import the reviewed, immutable B16468 source, NOT its main() (which starts
    # from an archived pair). Pin both Git identity and an independent digest.
    obj = oid(REPLAY + ":tests/B16468/replay.py")
    code = object_bytes(obj)
    require(obj == "a2b1d1a67a8154e9c1b9c5e8d90c28c83367b647" and sha(code) == CODE_SHA,
            "unreviewed replay implementation")
    print("postpass code", REPLAY, obj, sha(code))
    lib = ModuleType("b16468_pinned")
    exec(compile(code, "B16468/replay.py", "exec"), lib.__dict__)
    allowed = {}
    for (label, tier, rev), expected in zip(DONORS, [lib.NORMAL, *lib.FLAP, *lib.LIDS], strict=True):
        key = oid(rev + ":" + path(tier))
        require(key == expected, "donor mismatch: " + label)
        allowed[key] = object_bytes(key)
        print("donor", label, rev, key, sha(allowed[key]))
    reads = []

    def donor_only(key):
        require(key in allowed, "operation requested non-donor " + key)
        reads.append(key)
        return allowed[key]

    # Five trial objects are the ONLY permitted external postpass inputs.
    # The implementation uses blob() for them. No Git queries from the passes.
    lib.blob = donor_only
    lib.git = None
    return lib, reads, set(allowed)


class Mismatch(ValueError):
    pass


def compare(label, generated, target):
    if generated != target:
        raise Mismatch(f"{label}: generated {len(generated)} {sha(generated)} "
                       f"expected {len(target)} {sha(target)}")


def checkpoint(label, tier, rev, candidate):
    # Called only after the candidate exists. Deliberately returns no data.
    key = oid(rev + ":" + path(tier))
    expected = object_bytes(key)
    print(label, tier, rev, key, "expected", len(expected), sha(expected),
          "generated", len(candidate), sha(candidate))
    compare(label, candidate, expected)


def fitted(tier, scratch, rec):
    directory = scratch / tier
    directory.mkdir()
    original = directory / Path(path(tier)).name
    output = directory / "fit.glb"
    report = directory / "fit.json"
    key = oid(START + ":" + path(tier))
    data = object_bytes(key)
    print("input", tier, START, key, "expected", rec[tier]["in"], "actual", len(data), sha(data))
    require(sha(data) == rec[tier]["in"], "input pin")
    original.write_bytes(data)
    # Same arguments as the stock fitter invocation. Default fit, piece and
    # tongue table come from the checked-out tree. No public output path.
    args = [sys.executable, "-I", "-B", MOUTH + "fit_mouth_first.py", "--man", "sal",
            "--tier", tier, "--in", str(original), "--out", str(output),
            "--report", str(report), "--from", START]
    space()
    start = monotonic()
    result = subprocess.run(args, env=dict(ENV, HOME=str(scratch), MPLCONFIGDIR=str(scratch / "mpl")),
                            stdout=subprocess.PIPE, check=True, timeout=600)
    evidence = json.loads(work(report))
    generated = work(output)
    print("fit", tier, "elapsed_s", round(monotonic()-start, 3), "report_sha256", sha(work(report)),
          "rec.out", rec[tier]["out"], "generated", sha(generated))
    require(json.loads(result.stdout) == evidence and evidence["man"] == "sal"
            and evidence["tier"] == tier and evidence["inFromCommit"] == START
            and evidence["inSha256"] == sha(data) and evidence["after"]["bytes"] == len(generated)
            and work(original) == data, "inconsistent fitter report")
    require(sha(generated) == rec[tier]["out"], "fitter does not match recorded output")
    checkpoint("fit-history", tier, FIT, generated)
    return generated


def main():
    start = monotonic()
    clean()
    print("stock clean", BASE, TREE, "python", sys.version.split()[0], "numpy", numpy.__version__,
          "scipy", scipy.__version__, "Pillow", PIL.__version__, "libjpeg-turbo",
          features.version("libjpeg_turbo"), "zlib", features.version("zlib"),
          "zlib-ng", features.version("zlib_ng"))
    rec = sources()
    lib, reads, donors = operations()
    space()
    root = Path.cwd()
    for directory in (root / "out", root / "out/work"):
        directory.mkdir(exist_ok=True)
        require(stat.S_ISDIR(directory.lstat().st_mode), "unsafe scratch directory")
    scratch = Path(tempfile.mkdtemp(prefix="B16471-", dir=root / "out/work"))
    print("scratch retained", scratch.relative_to(root))
    heads = {tier: fitted(tier, scratch, rec) for tier in TIERS}
    intermediate = heads.copy()
    space()
    for index, (op, tier, rev) in enumerate(STAGES, 1):
        h = lib.Head(heads[tier])
        if op == "align":
            lib.align(h, lib.Head(heads["film"]))
        elif op == "brow":
            lib.brow(h, tier)
        else:
            getattr(lib, op)(h)
        candidate = h.pack()
        checkpoint(f"stage-{index}:{op}", tier, rev, candidate)
        heads[tier] = candidate
    require(len(reads) == 5 and set(reads) == donors, "trial input set")
    for tier in TIERS:
        candidate = heads[tier]
        checkpoint("final-tracked", tier, BASE, candidate)
        live = work(path(tier))
        compare("working " + tier, candidate, live)
        print("MATCH working", tier, len(live), sha(live))
        # A derived one-bit change and the valid-but-earlier fitted bytes must
        # both fail the same exact comparator. Neither is persisted or forwarded.
        for kind, negative in (("one-bit", candidate[:-1] + bytes([candidate[-1] ^ 1])),
                               ("fitted-only", intermediate[tier])):
            try:
                compare(kind, negative, live)
            except Mismatch:
                print("REJECT", kind, tier, sha(negative))
            else:
                raise ValueError("negative control accepted: " + kind)
    clean()
    print("PASS stock inputs 2/2; fresh fits 2/2; postpasses 6/6; tracked+working 2/2;"
          " negative controls 4/4; checkout clean; elapsed_s", round(monotonic()-start, 3))


if __name__ == "__main__":
    main()
