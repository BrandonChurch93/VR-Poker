#!/usr/bin/env bash
# Both of Sal's starting heads from nothing, in one command, from the root of the clone:
#
#   pipeline/blender/look/rebuild_all.sh            # install, fetch, build both, check, sheets
#   pipeline/blender/look/rebuild_all.sh --not=ABVZ # the same; letters of earlier rounds are left out of the draw
#   pipeline/blender/look/rebuild_all.sh --only=ict_facekit
#                                                   # THE CHOSEN HEAD ALONE (decision B40): install, fetch, build,
#                                                   # the teeth-and-tongue table, check; no sheets, no key, no letters
#
# What it does, in order:
#   1. Blender into .tools/blender and both templates into .tools/templates, if they are not there.
#   2. COPIES of F1 and P1 into out/work/look/ref/ (nothing under references/approved/ is opened for
#      writing or handed to a tool; the copies are read).
#   3. Both heads side by side: stills, film and rough exports, record.json, into out/work/look/<template id>/.
#   4. check_glb.py on all four exports, against a config that lists this man's names only (the repo's
#      config lists the extra shapes of all three men), and for the rough head the names it carries.
#   5. check_three.mjs on all four, if node and npm are here (three is installed into out/work/look/n).
#   6. make_sheets.py: the sheets, a key with freshly drawn letters, numbers.md.
# It stops with exit code 1 at the first step that fails. Everything it writes is under out/ or .tools/
# (both git-ignored). On 4 cores without a graphics card the whole run took about 6 minutes (MEASURED,
# Dec 2, 2026) once Blender and the templates were in place.
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"
root="$(cd "$here/../../.." && pwd)"
cd "$root"
MAN=Sal
W=out/work/look
NOT=""
ONLY=""
for a in "$@"; do case "$a" in --not=*) NOT="$a";; --only=*) ONLY="${a#--only=}";; esac; done

[ -x .tools/blender/blender ] || pipeline/blender/install.sh
[ -d .tools/templates ] && [ -n "$(ls -A .tools/templates 2>/dev/null)" ] || pipeline/blender/look/fetch_templates.sh
pipeline/blender/look/fetch_templates.sh >/dev/null        # a second run does nothing but check

mkdir -p "$W/ref"
for key in F1 P1; do
  src="$(python3 -c "import json,sys; print(json.load(open('config/showcase.json'))['keys'][sys.argv[1]]['file'])" "$key")"
  [ -f "$W/ref/$key.png" ] || cp "$src" "$W/ref/$key.png"
done

python3 - "$MAN" "$W" <<'PY'
import json, sys
man, W = sys.argv[1:3]
c = json.load(open('config/showcase.json'))
c['faces']['shapes']['extras'] = {man: c['faces']['shapes']['extras'][man]}
json.dump(c, open(f'{W}/config_{man.lower()}_only.json', 'w'), indent=1)
PY
CFG="$W/config_$(echo "$MAN" | tr '[:upper:]' '[:lower:]')_only.json"

templates="$(python3 -c "import json; print(' '.join(json.load(open('$here/look.json'))['templates']))")"
STILLS="presets,eyes,speech,stretch,rough"
MORE=""
if [ -n "$ONLY" ]; then
  case " $templates " in *" $ONLY "*) ;; *) echo "FAIL: --only=$ONLY is not one of: $templates"; exit 1;; esac
  templates="$ONLY"; STILLS="$STILLS,through"; MORE="--through"
fi
rm -rf "$W/sheets" "$W/chk" "$W/key.json"
pids=""
for t in $templates; do
  rm -rf "${W:?}/$t"
  .tools/blender/blender --background --factory-startup --python pipeline/blender/look/build_head.py -- \
    config/showcase.json "$MAN" "$t" "$W/$t" --stills="$STILLS" --export $MORE > "$W/$t.log" 2>&1 &
  pids="$pids $!"
done
bad=0
for p in $pids; do wait "$p" || bad=1; done
for t in $templates; do
  [ -f "$W/$t/record.json" ] && [ -f "$W/$t/sal-head.film.glb" ] && [ -f "$W/$t/sal-head.rough.glb" ] || { echo "FAIL: $t did not build; see $W/$t.log"; bad=1; }
done
[ "$bad" = 0 ] || exit 1
# which way the eyeballs face (and, as a report, the teeth, the tongue and what he carries)
for t in $templates; do
  python3 "$here/check_winding.py" "$W/$t/sal-head.film.glb" "$W/$t/sal-head.rough.glb" || bad=1
done
[ "$bad" = 0 ] || exit 1

have_three=0
if command -v node >/dev/null && command -v npm >/dev/null; then
  mkdir -p "$W/n"
  [ -d "$W/n/node_modules/three" ] || (cd "$W/n" && npm init -y >/dev/null 2>&1 && npm install --silent three@0.185.0 >/dev/null 2>&1) || true
  if [ -d "$W/n/node_modules/three" ]; then cp pipeline/blender/test/check_three.mjs "$W/n/"; have_three=1; fi
fi

for t in $templates; do
  mkdir -p "$W/chk/$t/film" "$W/chk/$t/rough"
  cp "$W/$t/sal-head.film.glb" "$W/chk/$t/film/"; cp "$W/$t/sal-head.rough.glb" "$W/chk/$t/rough/"
  python3 - "$t" "$MAN" "$W" "$CFG" <<'PY'
import json, sys
t, man, W, cfg = sys.argv[1:5]
c = json.load(open(cfg)); rn = json.load(open(f'{W}/{t}/record.json'))['rough_shape_names']
s = c['faces']['shapes']
s['arkit'] = [n for n in s['arkit'] if n in rn]; s['visemes'] = [n for n in s['visemes'] if n in rn]
s['extras'] = {man: [n for n in s['extras'][man] if n in rn]}
assert len(s['arkit']) + len(s['visemes']) + len(s['extras'][man]) == len(rn), 'a name on the rough head is not in the config'
json.dump(c, open(f'{W}/chk/{t}/config_rough.json', 'w'))
PY
  python3 pipeline/blender/test/check_glb.py --config "$CFG" --json "$W/chk/$t/film.json" "$W/chk/$t/film/sal-head.film.glb" > "$W/chk/$t/film.glb.txt" 2>&1 || bad=1
  python3 pipeline/blender/test/check_glb.py --config "$W/chk/$t/config_rough.json" --json "$W/chk/$t/rough.json" "$W/chk/$t/rough/sal-head.rough.glb" > "$W/chk/$t/rough.glb.txt" 2>&1 || bad=1
  echo "$t film:  $(tail -n 1 "$W/chk/$t/film.glb.txt")"
  echo "$t rough: $(tail -n 1 "$W/chk/$t/rough.glb.txt")"
  if [ "$have_three" = 1 ]; then
    node "$W/n/check_three.mjs" "$W/chk/$t/film" "$CFG" > "$W/chk/$t/film.three.txt" 2>&1 || bad=1
    node "$W/n/check_three.mjs" "$W/chk/$t/rough" "$W/chk/$t/config_rough.json" > "$W/chk/$t/rough.three.txt" 2>&1 || bad=1
    echo "$t film:  $(tail -n 1 "$W/chk/$t/film.three.txt")"
    echo "$t rough: $(tail -n 1 "$W/chk/$t/rough.three.txt")"
  else
    echo "$t: check_three NOT RUN (node, npm or the three package is missing)"
  fi
done
[ "$bad" = 0 ] || { echo "FAIL: a check failed; see $W/chk"; exit 1; }

if [ -n "$ONLY" ]; then
  echo "done: $W/$ONLY/ holds sal-head.film.glb, sal-head.rough.glb, record.json (every number) and stills/; checks under $W/chk/$ONLY/"
  exit 0
fi
python3 pipeline/blender/look/make_sheets.py config/showcase.json "$W" "$MAN" $NOT
echo "done: sheets, key.json and numbers.md under $W (key.json is never committed and never shown to a reviewer)"
