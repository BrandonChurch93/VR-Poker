"""Read-only B16465 preflight. Run in the target root, not on an archive.

No fetching, repair, test discovery, renderer or build. See tests/B16465.
"""
import argparse
import gzip
import hashlib
import json
import os
from pathlib import Path
import re
import shutil
import stat
import subprocess
import sys


REFERENCE = "4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798"
MANIFEST = "2711c8ef8df9cac46f3d4573daa3ab9b33e768d0"
PROFILE = "ecc7c131bb77fefd5478fd838289cb35bcdc64d61a45ee15f44a516c0e24608a"
LOCK = "9260c6f90768ab532428805e1bfdfefacb61b853d93cb9db1e84300716930098"
MODULES = "4112270659832a5264a0fb95ca56071d3f47c383c723b93595454c116ae292f9"
CHROME = "045558b2f167db04624e36d952496705418a85d87ff9b5fb55a8c40cc59201ae"
MOUTH = {
    "donnie": "135e59528a2035c938f6c7586e23d81595e27f89",
    "sal": "7396dda57a3dfc869c8a2149048277dad556570c",
}
FOREHEAD = "73f2fef2006f57ebd085043ffa7f18bd75cc133a"
ENV = {k: os.environ[k] for k in ("HOME", "PATH", "VRPOKER_REFERENCE_COPY") if k in os.environ}
ENV.update(GIT_NO_LAZY_FETCH="1", GIT_ALLOW_PROTOCOL="", GIT_NO_REPLACE_OBJECTS="1",
           GIT_CONFIG_GLOBAL=os.devnull, GIT_CONFIG_NOSYSTEM="1", GIT_OPTIONAL_LOCKS="0")


def require(ok, reason):
    if not ok:
        raise ValueError(reason)


def run(*args, data=None):
    return subprocess.run(args, input=data, env=ENV, stdout=subprocess.PIPE,
                          check=True, timeout=90).stdout


def git(*args, data=None):
    return run("git", "--no-lazy-fetch", "-c", "core.fsmonitor=false", *args, data=data)


def oid(name):
    return git("rev-parse", "--verify", name).decode().strip()


def sha(data):
    return hashlib.sha256(data).hexdigest()


def blob(data):
    return hashlib.sha1(f"blob {len(data)}\0".encode() + data).hexdigest()


def digest(rows):
    return sha("".join(f"{rows[p]}  {p}\n" for p in sorted(rows)).encode())


def plain(path):
    p = Path(path)
    # Playwright bundles skill docs in a nested directory called "references".
    # Ban the entire repo root references tree and any approved subtree, not
    # those unrelated package docs. Check lexical ancestors before any file read.
    absolute = p.absolute()
    require(".." not in p.parts and not absolute.is_relative_to(Path.cwd() / "references")
            and "/references/approved/" not in absolute.as_posix() + "/", f"unsafe path: {p}")
    for parent in reversed(p.parents):
        require(stat.S_ISDIR(parent.lstat().st_mode), f"linked parent: {parent}")
    st = p.lstat()
    require(stat.S_ISREG(st.st_mode) and st.st_nlink == 1, f"not independent: {p}")
    return p


def read(path):
    return json.loads(plain(path).read_bytes())


def checkout(args, report):
    require(not os.path.lexists("references"), "expected no references worktree")
    require(git("rev-parse", "--show-toplevel").decode().rstrip() == str(Path.cwd()), "not root")
    ids = [args.commit, args.tree, *args.parents]
    require(all(re.fullmatch("[a-f0-9]{40}", x) for x in ids), "full object IDs required")
    require(oid("HEAD") == args.commit and oid("HEAD^{tree}") == args.tree, "wrong HEAD/tree")
    parents = [line.split()[1] for line in git("cat-file", "commit", args.commit)
               .decode().split("\n\n", 1)[0].splitlines() if line.startswith("parent ")]
    require(parents == args.parents, "wrong ordered parents")
    for parent in parents:
        require(oid(parent + "^{commit}") == parent, "parent not local")
    report.update(commit=args.commit, tree=args.tree, parents=parents)
    require(sha(git("sparse-checkout", "list")) == PROFILE, "wrong sparse profile")
    tree = {}
    for entry in git("ls-tree", "-rz", "HEAD").decode().split("\0")[:-1]:
        meta, path = entry.split("\t", 1)
        mode, kind, obj = meta.split()
        require(kind == "blob" and mode in ("100644", "100755"), "unexpected mode: " + path)
        tree[path] = (mode, obj)
    selected = set(git("sparse-checkout", "check-rules", "-z",
                       data=git("ls-tree", "-rz", "--name-only", "HEAD")).decode().split("\0")[:-1])
    require(not any(p.startswith("references/") for p in selected), "unsafe selection")
    selected_meta = {}
    for entry in git("ls-files", "-t", "--stage", "-z").decode().split("\0")[:-1]:
        meta, path = entry.split("\t", 1)
        flag, mode, obj, stage = meta.split()
        require(flag == ("H" if path in selected else "S") and stage == "0"
                and tree.pop(path) == (mode, obj), "index mismatch: " + path)
        if flag == "H":
            selected_meta[path] = (mode, obj)
    require(not tree and selected == selected_meta.keys(), "incomplete index")
    require(not git("status", "--porcelain=v1", "-uall"), "dirty checkout")
    require(not git("ls-files", "--others", "--ignored", "--exclude-standard", "--",
                    "public", "audio", "src", "pipeline", "tests", "tools", "out/night"),
            "unexpected ignored input files")
    objects = sorted({obj for mode, obj in selected_meta.values()})
    check = git("cat-file", "--batch-check=%(objectname) %(objecttype)",
                data="".join(i+"\n" for i in objects).encode())
    require(check.decode().splitlines() == [i+" blob" for i in objects], "missing local Git blobs")
    hashes = {}
    size = 0
    for path, (mode, obj) in selected_meta.items():
        file = plain(path)
        data = file.read_bytes()
        require(blob(data) == obj and bool(file.stat().st_mode & 0o100) == (mode == "100755"),
                "worktree differs: " + path)
        hashes[path] = sha(data)
        size += len(data)
    report.update(files=len(hashes), bytes=size, objects=len(objects))
    for man in ("sal", "donnie", "vince"):
        for part in ("head", "body"):
            for tier in ("rough", "film"):
                path = f"public/assets/men/{man}-{part}.{tier}.glb"
                require(path in hashes, "missing stock asset: " + path)
    require({p for p in hashes if p.startswith("out/night/")} ==
            {"out/night/nights.json", *(f"out/night/VR Poker - A Night On Paper 0{i}.txt"
                                        for i in (1, 2, 3))}, "night fixture inventory changed")
    groups = ["", "audio/", "audio/voice/source/", "audio/voice/cuts/", "audio/music/source/",
              "audio/sfx/source/", "audio/sfx/cuts/", "audio/records/", "audio/trials/",
              "public/audio/", "public/faces/", "public/assets/men/", "out/night/", "pipeline/",
              "pipeline/look/", "tests/", "tools/", "src/"]
    report["manifests"] = {}
    for prefix in groups:
        group = {p: h for p, h in hashes.items() if p.startswith(prefix)}
        require(group, "missing class: " + prefix)
        report["manifests"][prefix or "all"] = {"files": len(group), "sha256": digest(group)}
    return hashes


def references(report):
    helpers = {"reference-setup": "ebad8376b1d3f184b1125024990e9020f045569e",
               "facts": "8cdf11a36046fcaa100e5a586617198397903e25",
               "paths": "2a1c7ca0444e4dab749141f51def9b11af460bfb",
               "package-version": "dc501b7e7f4ca71ff0f37b90c227fcc60109e41d"}
    for name, obj in helpers.items():
        require(oid(f"HEAD:tools/lib/{name}.mjs") == obj, "review changed reference helper")
    require(oid("HEAD:references/approved") == REFERENCE, "unexpected reference tree")
    entries = git("ls-tree", "-z", REFERENCE).decode().split("\0")[:-1]
    ids = {}
    for entry in entries:
        row = re.fullmatch(r"100644 blob ([0-9a-f]{40})\t([A-Za-z0-9][A-Za-z0-9 ._-]*[A-Za-z0-9])", entry)
        require(row and row[2] not in ids, "invalid reference metadata")
        ids[row[2]] = row[1]
    require(len(ids) == 16 and ids["MANIFEST.sha256"] == MANIFEST, "reference manifest pin")
    copy = Path.cwd() / "out/work" / ("approved-" + REFERENCE)
    require(ENV.get("VRPOKER_REFERENCE_COPY") == str(copy), "explicit stock copy required")
    plain(copy / "MANIFEST.sha256")
    require(set(p.name for p in copy.iterdir()) == ids.keys(), "wrong reference copy inventory")
    rows = {}
    for name, obj in ids.items():
        data = plain(copy / name).read_bytes()
        require(blob(data) == obj and git("cat-file", "blob", obj) == data, "copy/object mismatch")
        rows[name] = sha(data)
    # An explicit copy makes the stock helper verify-only. No bootstrap or repair.
    code = 'import {prepareReferences} from "./tools/lib/reference-setup.mjs"; console.log(prepareReferences())'
    require(run("node", "--input-type=module", "-e", code).decode().strip() == str(copy),
            "stock reference verification")
    report["references"] = {"tree": REFERENCE, "manifestBlob": MANIFEST, "rows": 15,
                            "manifestSha256": rows["MANIFEST.sha256"], "copySha256": digest(rows)}


def audio(hashes, report):
    require(oid("HEAD:audio") == "9c861d493b342cf01ed3f3d846c075f798a0fece"
            and oid("HEAD:public/audio") == "52c2ca7e1468807d1468c8da4fbdc947368fc2a3",
            "audio trees differ from approved originals; review required")
    doc = read("public/audio/manifest.json")
    record = doc["record"]
    items = doc["items"]
    pieces = {p["source"]: p["file"] for item in items.values() for p in item["pieces"]}
    expected = set()
    for kind in ("sfx", "voice", "music"):
        for row in record[kind]:
            source = row["source"]
            require(source in hashes, "absent source: " + source)
            stem = pieces.pop(source)
            if kind == "sfx":
                require("audio/sfx/source/" + row["take_file"] in hashes, "missing source take")
            if kind == "music":
                require(hashes[source] == row["sourceSha256"], "music source digest")
            for codec, ext in (("opus", "ogg"), ("mp3", "mp3")):
                file = row["files"][codec]
                path = f"public/audio/{codec}/{stem}.{ext}"
                require(file["file"] == path and hashes[path][:16] == file["sha256"]
                        and Path(path).stat().st_size == file["bytes"], "clip mismatch: " + path)
                expected.add(path)
                if kind == "voice":
                    expected.add(file["timing"])
    for probe in record["decodeTest"].values():
        require(hashes[probe["file"]] == hashes[probe["copyOf"]], "decode probe")
        expected.add(probe["file"])
    require(not pieces and len(expected) == 3162 and expected | {"public/audio/manifest.json"}
            == {p for p in hashes if p.startswith("public/audio/")}, "audio coverage")
    rows = [r for r in read("parts/PARTS.json")["rows"] if r["unit"] == "sound" and r["state"] != "built"]
    absent = {"sound.tape.load"} | {f"sound.voice.F1.{n}" for n in
               "07 09 10 11 12 13 14 15 17 21 28 30 36 37 38 39 40 41 42 43 44 46".split()}
    require(len(rows) == 23 and {r["id"] for r in rows} == absent, "stand-in roster changed")
    for row in rows:
        key = row["id"].removeprefix("sound.").removeprefix("voice.")
        require(row["state"] == "stand-in" and not row["files"] and key not in items,
                "stand-in substituted: " + key)
    report["audio"] = {"items": len(items), "piecesByKind": {k: len(record[k]) for k in
                       ("sfx", "voice", "music")}, "clips": 1890, "timings": 1270,
                       "probes": 2, "intentionalAbsences": len(rows)}


def history(hashes, report):
    records = read("pipeline/mouth/built/bytes.json")["men"]
    require({m: r["readAt"] for m, r in records.items()} == MOUTH, "new mouth pins require review")
    require(oid("73f2fef20^{commit}") == FOREHEAD, "stock forehead abbreviation")
    report["historical"] = []
    laugh = read("pipeline/mouth/built/sal.laughstrip.json")["tiers"]
    for man, rev in [*MOUTH.items(), ("sal", FOREHEAD)]:
        require(oid(rev + "^{commit}") == rev, "missing history: " + rev)
        for tier in ("film", "rough"):
            path = f"public/assets/men/{man}-head.{tier}.glb"
            spec = rev + ":" + path
            obj = oid(spec)
            data = git("cat-file", "blob", spec)
            require(blob(data) == obj, "historical blob mismatch: " + spec)
            checksum = sha(data)
            report["historical"].append({"spec": spec, "blob": obj, "sha256": checksum})
            if rev == FOREHEAD:
                continue
            rec = records[man]
            require(checksum == rec[tier]["in"], "mouth input mismatch: " + spec)
            if man == "sal":
                require(hashes[path] == laugh[tier]["sha256"], "laugh-strip head pin: " + tier)
            if rec["landed"] and rec[tier]["out"] != hashes[path]:
                report["blockers"].append({"landedConflict": path,
                                           "record": rec[tier]["out"], "actual": hashes[path]})


def dependencies(hashes, report):
    require(hashes["package-lock.json"] == LOCK, "different lockfile requires review")
    lock = read("package-lock.json")["packages"]
    package = read("package.json")
    for section in ("dependencies", "devDependencies"):
        require(package[section] == lock[""][section], "dependency declarations differ")
    # Linux x64, including every applicable optional native package.
    needed = {k for k, v in lock.items() if k and "linux" in v.get("os", ["linux"])
              and "x64" in v.get("cpu", ["x64"])}
    installed = read("node_modules/.package-lock.json")["packages"]
    require(needed == installed.keys(), "incomplete or unexpected installed package set")
    for name in sorted(needed):
        # Some pinned transitive entries carry a version but no tarball metadata
        # in either lock. Compare presence too; the separate module hash is mandatory.
        require(all((k in installed[name], installed[name].get(k)) == (k in lock[name], lock[name].get(k))
                    for k in ("integrity", "version", "resolved"))
                and read(name + "/package.json")["version"] == lock[name]["version"],
                "installed dependency mismatch: " + name)
    rows = {}
    for p in Path("node_modules").rglob("*"):
        if p.is_symlink():
            rows[str(p)] = "link:" + os.readlink(p)
        elif not p.is_dir():
            rows[str(p)] = sha(plain(p).read_bytes())
    require(digest(rows) == MODULES, "installed dependency bytes or links differ")
    for path in ("node_modules/.bin/vitest", "node_modules/@esbuild/linux-x64/bin/esbuild"):
        require(os.access(path, os.X_OK), "non-executable: " + path)
    node = run("node", "-v").decode().strip()
    require(int(node[1:].split(".")[0]) >= 20, "Node below package floor")
    py = run("python3", "-B", "-I", "-c",
             "import platform,numpy,scipy,scipy.spatial,scipy.ndimage,scipy.sparse.csgraph,PIL.Image;"
             "print(platform.python_version(),numpy.__version__,scipy.__version__,PIL.__version__)")
    report["runtime"] = {"node": node, "python numpy scipy pillow": py.decode().strip(),
                         "lockSha256": LOCK, "packageCount": len(needed), "moduleFiles": len(rows),
                         "withoutIntegrity": sum("integrity" not in v for v in installed.values()),
                         "modulesSha256": MODULES, "direct": {**package["dependencies"], **package["devDependencies"]}}
    for tool in ("ffmpeg", "ffprobe"):
        report["runtime"][tool] = run(tool, "-version").decode().splitlines()[0]
    browsers = read("node_modules/playwright-core/browsers.json")["browsers"]
    pins = {b["name"]: (b["revision"], b["browserVersion"]) for b in browsers
            if b["name"] in ("chromium", "chromium-headless-shell")}
    require(len(pins) == 2 and set(pins.values()) == {("1255", "159.0.8154.6")}, "browser revision")
    cache = Path.home() / ".cache/ms-playwright"
    chrome = plain(cache / "chromium-1255/chrome-linux64/chrome")
    shell = cache / "chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell"
    require(os.environ.get("VRPOKER_BROWSER") == str(chrome), "set exact VRPOKER_BROWSER")
    require(os.access(chrome, os.X_OK) and sha(chrome.read_bytes()) == CHROME,
            "unverified Chromium executable")
    require(shell.is_symlink() and os.readlink(shell) == str(chrome), "different headless shell profile")
    report["runtime"].update(chromium="159.0.8154.6 / 1255", chromiumSha256=CHROME,
                             headlessShell="symlink to this Chromium")


def optional_inputs(report):
    skipped = report["optionalAbsent"]
    dictionary = Path(".tools/faces/cmudict.dict")
    if not os.path.lexists(dictionary):
        skipped.append("pipeline-faces: pinned pronunciation dictionary")
    else:
        require(sha(plain(dictionary).read_bytes()) ==
                "81917843c7f44ce2b094ac63873c2c7a4cf802040792c455ba3ca406891c3d22",
                "dictionary does not match pipeline/faces/lib/words.mjs")
    if not (Path(".tools/blender/blender").exists() and Path(".tools/templates/ICT-FaceKit").exists()):
        skipped.append("look.rides: Blender + ICT-FaceKit")
        if not read("pipeline/blender/sal/sal.json")["sculpt"].get("carryFloor", {}).get("shapes"):
            skipped.append("look.lip: no live carryFloor shapes; Blender + ICT-FaceKit required")
    take, ticks = Path("out/work/B16313.take.gz"), Path("out/work/B16313.ticks.csv")
    if not os.path.lexists(take) and not os.path.lexists(ticks):
        skipped.append("B16313: external B16025 take + B16310 tick oracle")
    else:
        require(sha(gzip.decompress(plain(take).read_bytes())) ==
                "e941aa3db14593a135a22e379e7d273d4bbd10a6149a41477026cff3a48c8e80"
                and sha(plain(ticks).read_bytes()) ==
                "3716ee60920bd6243de9ca866b19d73eb814614fdb69de704dce1aba91c16758",
                "invalid external B16313 pair")
    skipped.append("talk.stampscan: stock opt-in STAMPSCAN unset")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("commit")
    parser.add_argument("tree")
    parser.add_argument("parents", nargs="+")
    parser.add_argument("--manifest", action="store_true", help="emit tracked SHA256 rows on stdout; report on stderr")
    args = parser.parse_args()
    report = {"status": "BLOCKED", "blockers": [], "optionalAbsent": [], "suiteStarted": False}
    try:
        require(shutil.disk_usage(".").free >= 6 * 1024**3, "need 5 GiB plus 1 GiB margin")
        require(not any(k in os.environ for k in (
            "LOOK_HEAD_DIR", "FACES_BODY_DIR", "FACES_HEAD_DIR", "FACES_DIR", "SAL_BODY_DIR",
            "SAL_HEAD_DIR", "PLAYWRIGHT_BROWSERS_PATH", "NODE_OPTIONS", "BOOKS", "STAMPSCAN")),
            "non-stock environment override")
        hashes = checkout(args, report)
        history(hashes, report)
        audio(hashes, report)
        dependencies(hashes, report)
        references(report)
        optional_inputs(report)
        require(not git("status", "--porcelain=v1", "-uall") and oid("HEAD") == args.commit,
                "target changed during verification")
        if args.manifest:
            for path in sorted(hashes):
                print(f"{hashes[path]}  {path}")
        report["inventoryComplete"] = True
        if not report["blockers"]:
            report["status"] = "READY-INPUTS"
    except (OSError, ValueError, TypeError, KeyError, subprocess.SubprocessError) as exc:
        report["blockers"].append(str(exc))
    print(json.dumps(report, indent=2), file=sys.stderr if args.manifest else sys.stdout)
    return 0 if report["status"] == "READY-INPUTS" else 1


if __name__ == "__main__":
    sys.exit(main())
