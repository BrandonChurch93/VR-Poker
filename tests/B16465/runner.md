# Reconstruct the prerequisite checkout

Use an authorized, fresh, single-writer Linux x64 workspace with the [measured toolchain and installed Chrome cache](README.md). Keep the trusted [profile](../../tools/qa/frozen-inputs.sparse) and [verifier](../../tools/qa/frozen_inputs.py) outside the target, e.g. in a separate reviewed evidence checkout. This recipe is for the exact B16452 tree. For a later approved freeze, supply its **independently approved** full commit, tree and ordered parent IDs and re-review the expected sparse inputs, sizes, dependency and reference pins. Never silently adopt changed pins. Do not infer approval from this recipe.

## Connected staging only

Use Bash with fixed, trusted versions on PATH. Start in an empty directory. QA points to the independent tools/qa directory. Protect the 5 GiB floor before every operation; these conservative allowances cover only this measured profile, not a suite or render. Use separately approved estimates and process-group deadlines; stop on any error or overrun. No whole clone, archive, branch-tip resolution, lazy faulting of paths, checkout of reference originals or regenerating fixtures.

```bash
set -euo pipefail
: "${QA:?absolute path of reviewed tools/qa outside target}"
rev=b05ea3a0a651027557329e3254484068d68bddc0
tree=018d36113aa03717be992810f018bb3d658f8ad5
parents=(73c70c6ebcc2dae692231c3ae5e8ab1a2860ba16)
don=135e59528a2035c938f6c7586e23d81595e27f89
sal=7396dda57a3dfc869c8a2149048277dad556570c
fore=73f2fef2006f57ebd085043ffa7f18bd75cc133a
copies=4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798
space() {
  local free
  free=$(df -B1 --output=avail . | tail -1)
  echo "$free bytes free, $1 GiB addition allowance"
  (( free >= (5 + $1) * 1073741824 ))
}
test -z "$(ls -A)"
test "$(sha256sum "$QA/frozen-inputs.sparse" | cut -d' ' -f1)" = ecc7c131bb77fefd5478fd838289cb35bcdc64d61a45ee15f44a516c0e24608a
test "$(sha256sum "$QA/frozen_inputs.py" | cut -d' ' -f1)" = 382d5cf40fcbccb413adc940e4f37f46551880e6ba91184e52e548c683f4e5d1
space 1
git init -b frozen-inputs
git remote add origin https://github.com/BrandonChurch93/VR-Poker.git
space 1
git fetch --depth=2 --filter=blob:none --no-tags origin "$rev"
test "$(git --no-lazy-fetch log -1 --format='%H %T %P' "$rev")" = "$rev $tree ${parents[*]}"
test "$(git --no-lazy-fetch rev-parse "$rev:references/approved")" = "$copies"
space 1
git sparse-checkout set --no-cone --stdin < "$QA/frozen-inputs.sparse"
space 1
git fetch --depth=1 --filter=blob:none --no-tags --no-write-fetch-head origin "$don" "$sal" "$fore"
```

The staging batches below use the exact non-cone rules in the unborn checkout. GitHub metadata provides size estimates only; local pinned Git trees determine all object IDs. No paths are checked out by this step. Each explicit batch is limited to 1,000 objects or 85,000,000 raw bytes. Reject truncated metadata, unsafe modes or excess for the measured ceiling. The local Git object store persists for offline use; retain the three shallow histories and do not prune it.

```bash
space 6
python3 -I -B - "$rev" "$tree" "$don" "$sal" "$fore" "$copies" <<'PY'
import json, shutil, subprocess as sp, sys
rev, tree, don, sal, fore, copies = sys.argv[1:]
def git(*args, data=None):
    return sp.check_output(["git", "--no-lazy-fetch", *args], input=data)
def check(ok):
    if not ok:
        raise SystemExit("staging stopped: metadata, pin or space constraint")
def fetch(ids):
    check(bool(ids) and shutil.disk_usage(".").free >= 11 * 1024**3)
    sp.run(["git", "fetch", "--filter=blob:none", "--no-tags", "--no-write-fetch-head",
            "--stdin", "origin"], input="".join(x+"\n" for x in ids).encode(), check=True)
metadata = json.loads(sp.check_output(["gh", "api",
    f"repos/BrandonChurch93/VR-Poker/git/trees/{tree}?recursive=1"]))
check(not metadata["truncated"] and metadata["sha"] == tree)
sizes = {e["sha"]:e["size"] for e in metadata["tree"] if e["type"] == "blob"}
paths = set(git("sparse-checkout", "check-rules", "-z",
                data=git("ls-tree", "-rz", "--name-only", rev)).decode().split("\0")[:-1])
check(paths and not any(p.startswith("references/") for p in paths))
blobs = {}
for entry in git("ls-tree", "-rz", rev).decode().split("\0")[:-1]:
    meta, path = entry.split("\t", 1)
    mode, kind, obj = meta.split()
    check(mode in ("100644","100755") and kind == "blob")
    if path in paths:
        blobs[obj] = sizes[obj]
check(len(paths) == 14960 and sum(blobs.values()) == 1061430193)
batch, amount = [], 0
for obj, size in blobs.items():
    check(size <= 85_000_000)
    if len(batch) == 1000 or amount + size > 85_000_000:
        fetch(batch)
        batch, amount = [], 0
    batch.append(obj)
    amount += size
if batch:
    fetch(batch)
ids = []
for entry in git("ls-tree", "-z", copies).decode().split("\0")[:-1]:
    meta, name = entry.split("\t", 1)
    mode, kind, obj = meta.split()
    check(mode == "100644" and kind == "blob")
    if name == "MANIFEST.sha256":
        check(obj == "2711c8ef8df9cac46f3d4573daa3ab9b33e768d0")
    ids.append(obj)
check(len(ids) == 16 and "2711c8ef8df9cac46f3d4573daa3ab9b33e768d0" in ids)
for commit, man in ((don,"donnie"), (sal,"sal"), (fore,"sal")):
    for tier in ("film","rough"):
        ids.append(git("rev-parse","--verify",f"{commit}:public/assets/men/{man}-head.{tier}.glb").decode().strip())
fetch(ids)
PY
```

Use only an empty installation destination and the checked lock. The stock safe helper reads the originals as blobs by ID, verifies and publishes a private working copy. Do not replace a failed copy or use another directory. This npm step is the last connected operation.

```bash
export GIT_ALLOW_PROTOCOL='' GIT_NO_LAZY_FETCH=1 GIT_NO_REPLACE_OBJECTS=1
space 3
git --no-lazy-fetch checkout --detach "$rev"
test ! -e references
test ! -L references
test "$(sha256sum package-lock.json | cut -d' ' -f1)" = 9260c6f90768ab532428805e1bfdfefacb61b853d93cb9db1e84300716930098
space 1
env -u VRPOKER_REFERENCE_COPY node --input-type=module -e \
  'import {prepareReferences} from "./tools/lib/reference-setup.mjs"; console.log(prepareReferences())'
test ! -e node_modules
test ! -L node_modules
space 2
npm ci --ignore-scripts --no-audit --no-fund --include=dev --include=optional
```

## Offline check only

Disable external networking on the runner. Keep the checkout, its Git directory, module tree, private copy, exact runtime and cache together; do not assume a later cloud session shares them. This checker has no online mode. It refuses dirty, incomplete or incorrectly targeted checkouts and never repairs a copy. Keep the normal test environment free of overrides. The CLI requires Python 3.10+ and Git with `--no-lazy-fetch` and `sparse-checkout check-rules`. The measured profile intentionally rejects a different installed-module digest or browser layout rather than searching for substitutes.

```bash
export VRPOKER_REFERENCE_COPY="$PWD/out/work/approved-$copies"
export VRPOKER_BROWSER="$HOME/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome"
space 1
python3 -I -B "$QA/frozen_inputs.py" "$rev" "$tree" "${parents[@]}"
```

For the full tracked checksum stream, add `--manifest` to that **same** invocation: stdout is the raw rows and stderr the JSON receipt. Keep both outside the checkout. Do not lose the exit status in a pipeline. An early stop can give an empty stream. The compact digest in [manifests.tsv](manifests.tsv) is for the baseline, not a required digest for a different approved tree.

Exit 1 / BLOCKED includes known contradictions even if inventoryComplete is true. Any other nonzero exit, missing report or incomplete inventory is also a stop. Exit 0 / READY-INPUTS only describes the known required inputs checked for that exact revision and profile. Optional absences, unobserved dynamic reads, future test selection, runtime graphics and loopback, concurrency, duration, timeouts and actual outcomes remain separate. Neither state launches nor authorizes a suite, a gate or discretionary work.
