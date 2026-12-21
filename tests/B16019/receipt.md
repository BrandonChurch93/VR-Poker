# Placed car keys and a subsequent stake

[Product](https://github.com/BrandonChurch93/VR-Poker/commit/3179ec48918fe621db431981d08963f45164fb12) is a direct child of b77881f3bf6f14286ebb38533b6c5f55719c441f. Only sound/system.ts and sound/things.ts changed; existing line offsets retained. External P reference copy 15/15 rechecked. No install. Logs include MT start/end, free bytes, invocation, result and supervisor duration. Linux subreaper, separate process group, timeout one second before hard limit.

- B16019 10/20s: 17/17 isolated sound checks passed, 5.677s. Ordered log rows and an accepted event are synthetic. Checks exercise the default helper, stake-only lookup and added sound rows. No live across-line result.
- B16006 final #3 85/170s: one passed, two filtered skips, 78.188s. Unchanged fixture f3b79897658efe130548fd129c7c14ef3d238f87 from [red](https://github.com/BrandonChurch93/VR-Poker/blob/5c4cec310d0c3f351ce0688b945ac8f34994769c/tests/B16006/home.log). Stock seed 5 live keys.offer after made-up pre-roll; real mouse and stamped Y. Same null-source own-side drop at 49821 and accepted Y at 49881, now one additional keys.drop at seat:You on 49881. Cash zero throughout, one input, one stake, only ring in pot by 50091. Logged sound only, not speaker or headset. No re-run of clean Y, inventory or determinism.

SHA256:

    c5a35299c070af45cd8ee36bb5ecea7a02f16d4c5abf051e458aa4d104cf8085  guard.json
    e5cf699dbcd249dc8c10ae5f09d8afcb1cf4e56abeebb46c25ee8a9483cb645e  guard.log
    19e32728242d4c5ed7568211132da3dc72c30a648ccc752c29b71cfc2c10c68b  home.json
    4bd8e922af669480b9b71f137a13417793234b97300689f25397361529c44549  home.log
