# B16421 — private release candidate

MEASURED Dec 21, 2026, 06:26–06:29 MT. The clean stock player and its
compatibility overlay both passed 14/14 strict local checks. No upload,
public change, live visit, purchase, generated recording or game edit.
UNKNOWN: real headset behavior, stale tabs and listening quality. These
checks cover package contents and local startup, not a full game or night.

## Input and reproduction

1. In a fresh no-checkout clone, verify commit
   `cece056a0cf90915b5db718778a6035ee3182cf6`, tree
   `7ae22a67a48c0a6f40cfacb523113a6811a54023`, sole parent
   `52cfee69ec9ae9fd7a29951c972dccd6995f1fd0`. Only draw.ts and
   B16417 evidence/tests differ from the parent. Use non-cone sparse
   checkout with the patterns below, never the protected picture tree.
2. From Git tree metadata only, write the 16 regular blobs by object ID
   to a fresh external directory under `out/`, checking safe basenames.
   Set `VRPOKER_REFERENCE_COPY` to its absolute path. Verify detached
   MANIFEST.sha256 Git blob `2711c8ef8df9cac46f3d4573daa3ab9b33e768d0`
   and all 15 checksums. Confirm package, lock and FORMAT match Git and
   [setup hashes](setup.log).
3. With at least 5 GiB free plus projected space immediately before each
   operation, run `npm ci --ignore-scripts --no-audit --no-fund`, then
   `npm run typecheck`. MEASURED: stock tsc exit 0, tsconfig includes
   tests, 2,114 of 2,114 tracked test TypeScript files present. No test
   runner launched. Start one estimated 10 minutes, cutoff 20.
4. Start two estimated 7 minutes, cutoff 14. With a clean checkout run
   `npm run build:play` ([log](build.log), 21.6 s). The clean
   [stamp](dist.stamp.json) identifies the embedded player and lobby still.
   Use `out/work/play/site` as pristine. For each of pristine and the
   compatibility copy run `node tools/hostcheck.mjs --strict --skip-build
   --dist ABSOLUTE_SITE --record SEPARATE_JSON`. The check records
   `cleanBuild: false` because the build was a separate command.
   Raw log times are UTC. In committed copies the external workspace
   and ephemeral loopback origin are replaced by placeholders.

```text
/*.*
/kit/
/config/
/src/
/public/
/audio/FORMAT.json
/audio/records/
/audio/LEDGER.csv
/tools/
/scripts/
/script/
/sound/
/parts/
/tests/
/audio/music/source/
/pipeline/blender/sal/body.json
/pipeline/blender/sal/sal.json
/pipeline/blender/donnie/body.json
/pipeline/blender/vince/body.json
/pipeline/heads/vince/presets.json
/pipeline/**/*.ts
/pipeline/**/*.d.ts
```

## Assembly and verification

Verify the private rollback checksum list (SHA-256
`e3ecb4c34239d20972883eaeb286894d9036249be8d9a33df3375ca0a07ee777`).
Check six parts and three TSVs before joining each archive in 00, 01, 02
order. Check all 11 rows. Confirm sorted relative regular-file names
only, no symlink, unsafe path, case collision or duplicate. Expand into new
private directories. Check sizes, SHA-256 and every decompressed byte of
both archives against the local trees. The 166-file rollback inventory
must equal X overlaid with AI, with AI taking precedence.

Preflight the entire union before copying. Keep candidate index.html,
sw.js, audio/manifest.json, packs/manifest.json and lobby-still.json.
All shared immutable names must be byte-identical. Copy pristine to a
fresh private directory, then exclusively add missing fingerprinted JS
and audio pack/index files in AI then X order. Require each source to
match both its origin and the combined rollback inventory. Verify the
result equals rollback overlaid with pristine. [Retained](retained.tsv):
43 AI scripts, 35 unique X scripts, 3 X audio members, 23,150,634 bytes;
the list is identical to B16414 evidence at
`2fda061220f9d8c92161a39863443609f700bd4a`.

Verify compact manifest equals source minus record and listenFirst.
Check ordered pack lists, contiguous ranges, positive lengths, exact
end offsets and all 3,162 slices against public audio files and their
Git blob IDs. All 21 packs (93,489,495 bytes), active index and compact
manifest match AI. [Assembly](assembly.log), [proof](proof.log).

## Local result and seal

| Site | Files | Bytes | First load | Ready |
| --- | ---: | ---: | ---: | ---: |
| [Pristine](pristine-host.json) | 131 | 143,944,557 | 32 / 7,524,522 B / 0.627 s | 104 / 70,594,718 B / 9.390 s |
| [Stage](stage-host.json) | 212 | 167,095,191 | 32 / 7,524,522 B / 0.608 s | 104 / 70,594,718 B / 9.486 s |

Each strict check found 3,817 pack-only entries plus the face index and
two direct decoder probes, no outside or missing request. Largest file:
8,276,780 bytes. Ready is uncapped. Index and worker agree on
`assets/index-CaPWXlub.js` (1,071,684 bytes), cache `vr-poker-cece056`.
[Delta](delta.tsv) against B16414 site.tsv: 181 identical, 27 added,
27 absent, four modified in place, net +603 bytes. Columns: action,
path, previous length and hash, current length and hash.

[Seal](seal.json): SHA-256 of sorted relative names (no leading slash
or ./), each followed by LF and raw file bytes, no additional separator.
[Pristine](pristine.tsv) and [candidate](site.tsv) inventories use
path TAB length TAB lowercase SHA-256 LF. Rechecked both sites, stamp,
rollback and X after local checks. To archive a fresh stage, feed the
first column of site.tsv to GNU tar with `-C stage --owner=0 --group=0
--numeric-owner --mtime=@0 --format=gnu -cf - -T -` and pipe to
`gzip -n -1`. Verify regular-file order and every decompressed byte.
Private candidate archive: 137,837,812 bytes. Rollback: 135,003,276
bytes. X: 119,915,151 bytes. [Archive hashes](archive.sha256).
