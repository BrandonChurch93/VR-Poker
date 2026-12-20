# B14847 — independent beer attribution join

The 20 focused tests passed on clean private ed3a21be4c22fa5bfab5ac8fd839e61fb5c3da5e, tree ea3227a1980862e984e4c7e9fb26fb3cb117980e. No manual resolutions, product edits, fixture edits or retries. Public evidence starts at 802f114e207b3ee382032ad9355de4de2dd112cf, with no private ancestry.

## Reproduction

Starting at detached B14826 52296c6269e4399e2a4c3c7991b70fd5dc9e57b7, use git merge-tree --write-tree with each incoming commit, in order. Compare the automatic tree to the tree header of the corresponding B14845 raw commit body in 854d7fa51ec77931b4bbc14836ef7d1f10b01333:deliver/looks/B14845. Pipe the blob unchanged to git hash-object -w -t commit --stdin locally. Verify both parent IDs, then use that commit as the next first parent.

| Incoming | Raw body blob | Verified local result |
|---|---|---|
| d7736904576f080921a73463f92395986826870e | 5eb4eb058386e8f200f4d9ddf2dc040c354dc768 | e2ebdce9dcedfa7a4b7d0129ee02356277752aaf |
| 0126c80781c8274918fbad7e32de61686b68e11b | 0c18dbf130e80121a76ad83aa7a34ebe1111077e | fdac3aa1e87d4eab85c70ee2ce147f8909a08411 |

Next join fdac3aa1e87d4eab85c70ee2ce147f8909a08411 with 38e997c594931fa304039cd215a06a8a0c700400 by the same automatic tree operation. Hash join.commit as a commit body. receipt.log records all three checks and the exact two-file delta from the first parent. The fixture is tests/beer-source/pour.test.ts, not a beer-hearing directory.

Rechecked main b337220b6433c8203ddd46c80e64477245a57366 project guidance, the external copy and the new join's fresh archive before materializing a detached sparse checkout. Approved files stayed outside it. Manifest 15/15; configured PNG names 14/14. At least 11 GiB available at setup. Node v20.20.2, npm 10.8.2. See setup.log for install (5.384 s) and typecheck (exit 0, 8.311 s).

```sh
o=/home/user/workspace/beer14847-out/out
export VRPOKER_REFERENCE_COPY=$o/fresh
npm ci --ignore-scripts --no-audit --no-fund
npm run typecheck
for spec in beer-source dice-twin pour-hearing deferred-grip room.shaders.test.ts; do
  node_modules/.bin/vitest run tests/$spec --retry=0 --reporter=verbose --reporter=json --outputFile.json="$o/$spec.json" --maxWorkers=1
done
```

The shader job ran alongside the four serial unit invocations. Each target has raw JSON and a verbose log. Beer 10/10 in 50.823 s, twin dice 2/2 in 12.827 s, pour 5/5 in 12.335 s, deferred grip 3/3 in 27.969 s. Case spills took no purchased spare. With bought.1 held on the right, bought.2 hit at 1904 and Vince responded at 2110: only bought.2 was taken when still held; releasing it instead produced a dodge and no confiscation.

Both shader tiers passed in 232.300 s, for 22/22 tests overall. Rough compiled/linked 142/71 and film 216/108 with no shader, console-shader or GL errors. Both drew the print. Local `npm run build:play` took 22.859 s, producing 128 files and 143,807,275 bytes on an unchanged tree. The command `node tools/hostcheck.mjs --strict --skip-build --dist out/work/play/site --record "$o/host.json"` passed 14/14 in 16.845 s. No deployment.
