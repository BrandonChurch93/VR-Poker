# B8011 Default: What cap_b8003.mjs (c3c8b4152a) Writes Outside /dev/shm
1. Direct script output (STATED from c3c8b4152a l.7,9,47): default OUT_DIR is /tmp/b8008_cap_out, so if OUT_DIR is unset it writes mkdir + 2 PNGs (hand_ante_s42_step2_{TAG}_{rough,film}.png) under /tmp, outside /dev/shm (miss against B7950 2(c); passing OUT_DIR=/dev/shm/... fixes this).
2. Vite cache via symlink (RECKONED): /dev/shm/b8000_clean/node_modules symlinks to home /home/user/workspace/VR-Poker/node_modules, so vite writes its optimizer cache to home node_modules/.vite unless redirected inside /dev/shm.
3. Chromium/Playwright temp dir (RECKONED): tools/lib/browser.mjs launch() writes transient Chromium profile/lock files under default TMPDIR (/tmp) unless TMPDIR=/dev/shm/... is set.
4. Home tracked files and references/approved (STATED): cap_b8003.mjs does not open or write any tracked file or anything under references/approved.
