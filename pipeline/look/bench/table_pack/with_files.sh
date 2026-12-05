#!/usr/bin/env bash
# Runs one command with two packed files laid over the two public rough files IN THE WORKING TREE ONLY, and puts the
# committed files back after (also when it is stopped):
#   bash pipeline/look/bench/table_pack/with_files.sh <packed table.glb> <packed props.glb> <command> [arguments...]
set -euo pipefail
TABLE="$(realpath "$1")"; PROPS="$(realpath "$2")"; shift 2
cd "$(git rev-parse --show-toplevel)"
PT="public/models/table/table.rough.glb"; PP="public/models/table/table_props.rough.glb"
if [ -n "$(git status --porcelain -- public/models/table)" ]; then echo "with_files: public/models/table is not as committed; restore it first." >&2; exit 1; fi
case "$TABLE$PROPS" in *public/models/table*) echo "with_files: give packed files outside public/models/table" >&2; exit 1;; esac
trap 'git checkout -- public/models/table/' EXIT
cp "$TABLE" "$PT"; cp "$PROPS" "$PP"
"$@"
