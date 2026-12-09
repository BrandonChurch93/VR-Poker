#!/usr/bin/env bash
# brk.sh <name> <python-edit-snippet> <test files...>: break, run, restore
cd /tmp/wt
name="$1"; edit="$2"; shift 2
python3 -c "$edit" || { echo "EDIT FAILED $name"; exit 1; }
echo "== $name"
npx vitest run "$@" --project unit 2>&1 | sed 's/\x1b\[[0-9;]*m//g' | rg "^ +× |Test Files|Tests " | cut -c1-230 | head -${LINES_MOST:-9}
cp /tmp/bought.item4.ts src/scenes/table/bought.ts; cp /tmp/landing.item4.ts src/scenes/table/landing.ts; cp /tmp/serve-places.item4.json src/scenes/table/serve-places.json; cp /tmp/showcase.item4.json config/showcase.json
