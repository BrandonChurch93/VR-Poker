# Reconstruct B14848 locally from 802f114e2

Only textual receipts are here, not product files or private Git ancestry. Use a local repository with the base and the exact public second parents. The numbered .commit files in bodies/ are unmodified cat-file commit bodies (terminal newline included); each filename gives its expected object ID. Fetch public parents by full ID from each file's second parent header, not by moving branch tip. Keep all reconstructed objects local.

For each body in lexical order, check first parent equals the current commit. Start at 802f114e207b3ee382032ad9355de4de2dd112cf. Compute git merge-tree --write-tree with that first parent and the recorded second parent, in that order. All are automatic except the historical fourth step, 480d9a28d. Before hashing each body, verify its tree header. Advance the current ID using git hash-object -w -t commit --stdin on the exact body. Never push the resulting chain.

For step four the only conflict is src/hands/sources/mouse.ts. The known blob 0d5b0f59c2cf29fdbc325e944de9ce106455ad40 is the rank parent's file with 34 consecutive lines of the first parent's served-handle block immediately before the reading-hands block. Reconstruct solely in a temporary index, without changing a checkout. The following Bash recipe assumes the public second parents are already fetched and the proof directory is an absolute path in PROOF. The directory in TMPDIR must be an existing writable external out directory. No branch is created.

```bash
set -eo pipefail
g(){ git -c gc.auto=0 -c maintenance.auto=false "$@"; }
current=802f114e207b3ee382032ad9355de4de2dd112cf
for body in "$PROOF"/bodies/*.commit; do
  want=$(basename "$body" .commit | cut -d- -f2)
  test "$(sed -n '2s/^parent //p' "$body")" = "$current"
  other=$(sed -n '3s/^parent //p' "$body")
  expected=$(sed -n '1s/^tree //p' "$body")
  if [[ $want = 480d9a28d* ]]; then
    conflict=0
    result=$(g merge-tree --write-tree "$current" "$other") || conflict=$?
    test "$conflict" = 1
    p=src/hands/sources/mouse.ts
    blob=$( { g show "$other:$p" | sed -n '1,3218p'
              g show "$current:$p" | sed -n '3210,3243p'
              g show "$other:$p" | sed -n '3219,$p'; } | g hash-object -w --stdin )
    test "$blob" = 0d5b0f59c2cf29fdbc325e944de9ce106455ad40
    export GIT_INDEX_FILE="$(mktemp -d "$TMPDIR/rebuild.XXXXXX")/index"
    g read-tree "$(printf '%s\n' "$result" | sed -n '1p')"
    g update-index --add --cacheinfo "100644,$blob,$p"
    tree=$(g write-tree --missing-ok)
    unset GIT_INDEX_FILE
  else
    tree=$(g merge-tree --write-tree "$current" "$other")
  fi
  test "$tree" = "$expected"
  current=$(g hash-object -w -t commit --stdin < "$body")
  test "$current" = "$want"
  echo "$current $tree"
done
test "$current" = 48ea4a95ad19caf1baacacb18dd1ef4c7dc4767b
test "$tree" = 9361a51e565bfea0eae1d12b62a5473e8684f7e2
```
