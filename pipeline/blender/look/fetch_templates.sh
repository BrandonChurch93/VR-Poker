#!/usr/bin/env bash
# Fetch the two candidate starting heads into .tools/templates/ (git-ignored).
#
#   pipeline/blender/look/fetch_templates.sh
#
# Addresses, commits and hashes are read from look.json, next to this file.
# Nothing here ships: build_head.py reads these files and writes a head of its
# own. Of MPFB2 only data files are read (base.obj, the vertex groups, the two
# shape packs); none of its GPL code is run. A second run does nothing.
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"
root="$(cd "$here/../../.." && pwd)"
dest="$root/.tools/templates"
mkdir -p "$dest/mpfb_packs"
read_look() { python3 -c "import json,sys; d=json.load(open('$here/look.json'))['templates']; print(eval('d'+sys.argv[1]))" "$1"; }

for id in ict_facekit mpfb2; do
  repo="$(read_look "['$id']['repo']")"; commit="$(read_look "['$id']['commit']")"; folder="$(read_look "['$id']['folder']")"
  if [ ! -d "$dest/$folder/.git" ]; then
    git clone --quiet "$repo" "$dest/$folder"
  fi
  git -C "$dest/$folder" checkout --quiet "$commit"
  echo "$id: $repo at $(git -C "$dest/$folder" rev-parse HEAD)"
done

for pack in $(read_look "['mpfb2']['packs'].keys().__str__()[11:-2].replace(\"'\",'').replace(',','')"); do
  url="$(read_look "['mpfb2']['packs']['$pack']['url']")"; want="$(read_look "['mpfb2']['packs']['$pack']['sha256']")"
  zip="$dest/mpfb_packs/$pack.zip"
  [ -f "$zip" ] || curl -fsSL "$url" -o "$zip"
  got="$(sha256sum "$zip" | cut -d' ' -f1)"
  [ "$got" = "$want" ] || { echo "FAIL: $pack.zip is $got, look.json says $want"; exit 1; }
  [ -d "$dest/mpfb_packs/$pack" ] || python3 -c "import zipfile; zipfile.ZipFile('$zip').extractall('$dest/mpfb_packs/$pack')"
  echo "$pack: $url sha256 $got"
done
