#!/bin/bash
# lid_rule_rows.sh CHECKOUT FILM.glb ROUGH.glb OUT.txt : the faces' owner's lid rows (69fa41b0) printed for a pair of Donnie's head files.
# In CHECKOUT (a scratch worktree with node_modules, clean, nothing drawing in it): src/faces and the lid rule's tests are taken from
# 69fa41b0ffb74a3ccae2d50bd4884daeb987740c, the pair is laid in, lid_rule_rows.probe.ts is run as tests/zz.lid-rule-rows.test.ts, and
# everything is put back. Prints the LIDROWS lines and how many files of the checkout differ afterwards (0).
here=$(cd "$(dirname "$0")" && pwd); C=69fa41b0ffb74a3ccae2d50bd4884daeb987740c
cd "$1" || exit 1
[ "$(git status --short | wc -l)" = 0 ] || { echo "checkout not clean"; exit 1; }
git checkout -q $C -- src/faces tests/faces.lid-rule.test.ts tests/faces.config.test.ts tests/faces.sheet-reader.ts tests/faces.helpers.ts || exit 1
cp "$2" public/assets/men/donnie-head.film.glb; cp "$3" public/assets/men/donnie-head.rough.glb; cp "$here/lid_rule_rows.probe.ts" tests/zz.lid-rule-rows.test.ts
npx vitest run tests/zz.lid-rule-rows.test.ts > "$4" 2>&1
rm -f tests/zz.lid-rule-rows.test.ts; git reset -q HEAD -- . ; git checkout -q HEAD -- . ; git clean -fdq src/faces tests
sed 's/\x1b\[[0-9;]*m//g' "$4" | grep -E "^LIDROWS|Tests " | cut -c1-600
echo "checkout's changed files: $(git status --short | wc -l)"
