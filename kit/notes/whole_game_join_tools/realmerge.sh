#!/bin/bash
# usage: realmerge.sh <commit> <message...>  (run in /tmp/wt/m3)
c=$1; shift; msg="$*"
out=$(git merge --no-ff --no-commit $c 2>&1); rc=$?
conf=$(git diff --name-only --diff-filter=U | tr '\n' ' ')
if [ -n "$conf" ]; then
  rem=$(git rerere remaining | tr '\n' ' ')
  if [ -n "$rem" ]; then echo "STOP $c: conflicts not resolved by rerere: $rem"; exit 1; fi
  git add -u
  if git diff --cached --name-only -z | xargs -0 -r grep -lE '^(<<<<<<<|>>>>>>>) ' 2>/dev/null | grep -q .; then echo "STOP $c markers left"; exit 1; fi
  echo "  $c conflicts mended as recorded: $conf"
elif [ $rc -ne 0 ]; then echo "STOP $c: $out" | head -5; exit 1; fi
git commit -q -m "$msg" -m "Co-authored-by: Perplexity <noreply@perplexity.ai>" || { echo "STOP commit $c"; exit 1; }
echo "ok $c -> $(git rev-parse --short=8 HEAD)"
