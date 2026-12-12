# B7200 (2)(b): my 12 other folders of /dev/shm, by file (no start)

Read 1:51 PM MT Dec 12, 2026. "On origin" = the file's git blob sha (git hash-object) stands among the objects of origin's branches (git rev-list --objects --remotes=origin, 217,497 objects, after a git fetch of mine: a MISS, it took 1,107 MB of root). MB by the files' bytes; du's MB in the first column.

| folder | MB (du) | files | on origin: files / MB | NOT on origin: files / MB | an open item reads from it | a pushed script makes it again | done |
|---|---|---|---|---|---|---|---|
| x | 1,086 | 14,494 | 12,824 / 313.4 | 1,670 / 742.1 | no | NOT READ (takes a run of the makers) | LEFT: (c) not shown; (d) root would fall under 1,900 MB |
| rr3 | 879 | 1,602 | 139 / 44.5 | 1,463 / 830.3 | no | NOT READ (takes a run of the makers) | LEFT: (c) not shown; (d) root would fall under 1,900 MB |
| f | 611 | 444 | 15 / 62.0 | 429 / 547.3 | no | NOT READ (takes a run of the makers) | LEFT: (c) not shown; (d) root would fall under 1,900 MB |
| t | 510 | 182 | 57 / 179.4 | 125 / 329.7 | no | NOT READ (takes a run of the makers) | LEFT: (c) not shown; (d) root would fall under 1,900 MB |
| g | 171 | 3,326 | 1,624 / 47.0 | 1,702 / 116.0 | no | NOT READ (takes a run of the makers) | LEFT: (c) not shown; (d) root would fall under 1,900 MB |
| m | 116 | 92 | 51 / 109.6 | 41 / 5.9 | no | NOT READ (takes a run of the makers) | LEFT: (c) not shown; (d) root would fall under 1,900 MB |
| o | 91 | 73 | 17 / 13.6 | 56 / 76.4 | no | NOT READ (takes a run of the makers) | LEFT: (c) not shown; (d) root would fall under 1,900 MB |
| sh | 31 | 64 | 31 / 0.4 | 33 / 30.1 | no | NOT READ (takes a run of the makers) | LEFT: (c) not shown; (d) root would fall under 1,900 MB |
| k | 31 | 543 | 114 / 22.8 | 429 / 6.0 | no | NOT READ (takes a run of the makers) | LEFT: (c) not shown; (d) root would fall under 1,900 MB |
| q | 4 | 1,625 | 922 / 0.4 | 703 / 0.4 | no | NOT READ (takes a run of the makers) | LEFT: (c) not shown; (d) root would fall under 1,900 MB |
| pl1 | 2 | 86 | 86 / 1.1 | 0 / 0.0 | no | not asked (all on origin) | REMOVED (c): every file on origin |
| fs1 | 2 | 87 | 87 / 1.1 | 0 / 0.0 | no | not asked (all on origin) | REMOVED (c): every file on origin |

Open items read: (8) and (9) of item 254 (NOT_MET_ONE_PAGE items 12, 2, 5; WHERE_EACH_RED). Neither paper names a /dev/shm folder (0 lines by rg). The film hashes they name that lie in f, m, x, t (1b847a62, c79d6710, ecafd11e, a4ed93f6, db9ba1f1) are each ON ORIGIN by blob sha.

Of the 3,477.3 MB that stay in the ten folders, 793.1 MB are files on origin by blob sha. Removing those files alone is not (c) as worded (a folder); not done.

(a) removed after sha256 matched: s1's b6704 record (7b13cc201707d4a2..., against gunzip of origin's .gz) and s1's film b6609 (1340977927953863..., against the scratch branch's blob).

/dev/shm before: 3,663 MB used of 3,979, memory available 3,509 MB. After (a): 3,623 MB. After (c): 3621 MB used; memory available 3529 MB. Root: 2,812 MB before my fetch, 1686 MB now.
