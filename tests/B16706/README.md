# B16706 — live pickup placement, candidate only

The new mesh comparison and TypeScript check are **unverified**. The four prior controls passed, 24 tests in total. B16701 at 5221f106b35ec00fac05e80d5505b4678307cbb1 is a separate earlier observation, not a red run of this test.

Candidate 68ec7b7aa2b4b0c509abc40f09d89dee0337fb2e, tree 72a98c430664286ea1982daf95e816ba9522e81f, base a872da67105c94e81646d74f153c9dcc210d6d44. The test blob 03273e20522cd687745537e9673db1e108904a44 was frozen before the product changes. No test or production files changed after this candidate.

- Start 1: existing install with matching lock 311fe9aedbe1735f976057892739a223459a5644, exact branch checkout succeeded. Sparse add rejected --no-cone (already non-cone); exit 129 at 0.807 s, cap 180 s.
- Start 2: red.log is a setup failure only. The directory rule did not override !*.glb. Asset preflight stopped before tsc and Vitest, exit 1 at 0.208 s, cap 240 s.
- Start 3: combined.log. Explicit file rule restored all 12 men files. Reapplying sparse rules also hid the newly committed mesh.test.ts under !/tests/*/. Its pre-checkout hash is in the log, and git ls-files -t reported S afterward. TS6053 for the unexpanded test glob; Vitest ran four control files only: B16435, B16564, capture.fencedsound and table.carryfan. Combined exit 1 at 25.510 s, cap 300 s. No fourth start.

For independent review on a sparse copy include /public/assets/men/*.glb and /tests/B16706/mesh.test.ts explicitly alongside the control files. Confirm all five test files on disk before invoking the commands in combined.log. The mesh test uses real card instances but fake metadata transport; it cannot establish perceived audibility, real headset performance, or incidence in normal play.
