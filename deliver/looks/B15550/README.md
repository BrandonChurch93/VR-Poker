# B15550 · AL stock room shader checks

One launch, 2/2 passed on unchanged 11b6e0a739a366babb9d8aa612cc8ab2196a9c6e (tree 78c07884e26aa2589dc92be715ed5e5c9b73fc22), Dec 20, 2026 21:48:43–21:52:18 MST. Wall 215s, shell 18530, one Vitest worker. Original 180/360s individual caps and 600s outer cap; no retries. See gate.log for inputs, file hashes and command; raw.log SHA-256 20c991f428cc2047c12f6f7b31780e777e61d8a73c90f65c7a0fd423a2cfe231.

The stock test builds its own local frozen site and starts a separate browser for each tier. Playwright-core 1.65.2, full Chrome revision 1255 (159.0.8154.6), stock SwiftShader launch flags. No deployment. Browser results do not establish headset performance or visual quality.

| Tier | Test time | Compiled | Linked | Shader / console shader / GL errors | Wall RGB |
|---|---:|---:|---:|---|---|
| rough | 29.705s | 142 | 71 | 0 / 0 / 0 | 117,84,60 |
| film | 176.498s | 216 | 108 | 0 / 0 / 0 | 116,83,59 |

Both tiers reported six print slots and print_1 made.1 picture=true, share=1, drawn=1. The log includes an inlineDynamicImports deprecation warning, not a shader failure.
