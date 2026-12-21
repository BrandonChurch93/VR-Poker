# B16027 · Integrated R play package

[lead/join-b16021](https://github.com/BrandonChurch93/VR-Poker/commit/3aac0ae8f17139aab6d6deba5c8840052cbc8451) at 3aac0ae8f17139aab6d6deba5c8840052cbc8451, tree d3a34ff4f60c0de48e1e2493ddf4e00e2af204e2, public 9b3d275849ff1fefce3391349e7805eee86095b0. Detached isolated sparse checkout, clean before and after. No reference masters; verifiedNames checked the 15 external copies. Package and lock identical to [P](../B16010/PACKAGE.md), dependencies copied locally, no install.

[Checkout log](checkout.txt) gives Git blob ID, SHA-256 and path on each of the nine changed files versus P; all nine working-tree hashes matched HEAD. In particular src/main.ts and src/ui/page/seat-visibility.ts match the [B16015 unit proof hashes](https://github.com/BrandonChurch93/VR-Poker/blob/77a7d94d199d95f789f7a1bf8e8c77e65bc79677/tests/B16015/README.md). This is not an XR result.

| Dec 21 2026 UTC | Estimate / stop s | PGID | Free bytes before | Wall s | Exit |
|---|---|---|---:|---:|---:|
| Checkout 09:06:19.802 | 45 / 90 | 9520 | 8424857600 | 9.029 | 0 |
| [build:play](build.txt) 09:06:28.851 | 40 / 80 | 9746 | 7558311936 | 21.937 | 0 |
| [Seal](seal.txt) 09:06:50.809 | 25 / 50 | 10155 | 7406067712 | 1.412 | 0 |

One start each, 7406051328 bytes free after. [Guard](seal-R.cjs) byte-compared against P with only commit, tree and inventory filename changed. Size checks: 128 files; 143893344 bytes total, 7473981 first code, 8276780 largest. Checks passed for 3162 audio entries across 21 packs, 657 faces, 76 sidecars, six character GLBs and five credits. No typecheck, hostcheck, deployment or separate visit in this receipt.

- Site SHA-256 (sorted relative path, newline, raw bytes): 1bd5a41995469f2bb10fceb9db1374d52f33a1f02567d15d7dfbf9fbf5ca8c26
- [R inventory](R.tsv) SHA-256: 70449f94881a87e3b86d74492c999e9929ed930546282c6587ef33650d1ebfdf
