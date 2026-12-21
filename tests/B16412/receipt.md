# B16412 staging evidence

Parent `848d54eac0f372b9197f3ae7a5d0095aa0cd4362`. One standalone test run,
after a 5 GiB free-space preflight. UTC in the retained terminal log below
(06:20:50 MT). Command: `timeout 60 node --test tests/B16412/stage.test.mjs`.
Original stdout including date, version and disk check: 1,099 bytes, SHA-256
`5a6cb7008b014bdd6b997fd78daa80b3e820f56e1e723dd1fc4c44b3ea234b54`.

MEASURED: two synthetic identification-string packages over pinned manifest
metadata. Eight staged members (2,616 bytes), proposed full list (2,799,219
bytes), proposal/audit (2,608 bytes) in an isolated ignored test tree. No
playable audio, playback test, deployment, production authorization or credits.
No TypeScript or Vitest run. Listening quality is UNKNOWN.

```text
Mon Dec 21 13:20:50 UTC 2026
v20.20.2
Filesystem      Size  Used Avail Use% Mounted on
/dev/root        25G  7.3G   18G  30% /
TAP version 13
# Subtest: two independent rows: all eight verified, only four path substitutions per record
ok 1 - two independent rows: all eight verified, only four path substitutions per record
  ---
  duration_ms: 293.290937
  ...
# Subtest: reject changed baseline, duplicate/replayed authority, wrong paths, corrupt last byte before staging
ok 2 - reject changed baseline, duplicate/replayed authority, wrong paths, corrupt last byte before staging
  ---
  duration_ms: 176.530191
  ...
# Subtest: no symlink traversal: out
ok 3 - no symlink traversal: out
  ---
  duration_ms: 41.356305
  ...
# Subtest: no symlink traversal: out/work
ok 4 - no symlink traversal: out/work
  ---
  duration_ms: 40.707051
  ...
# Subtest: no symlink traversal: out/work/gesture-proposal
ok 5 - no symlink traversal: out/work/gesture-proposal
  ---
  duration_ms: 39.393584
  ...
1..5
# tests 5
# suites 0
# pass 5
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 724.968126
```
