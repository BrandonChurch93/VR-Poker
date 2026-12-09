cd /tmp/wg
cp kit/notes/pace-against-drawn.probe.ts tests/zz.pace.test.ts && SEEDS=2,5,9 npx vitest run --project unit tests/zz.pace.test.ts > /tmp/felt/g/$1.log 2>&1; cp kit/notes/pace-against-drawn.json /tmp/draft/$2.json; rm tests/zz.pace.test.ts; git checkout -q -- kit/notes
touch /tmp/felt/g/$1.done
