# B16688 — live spray handoff and final release

Parent 481ecc32a56852098d779bec5c134f8f5ba975b6 tree 10c0f5eac051120771e472aec0d4175bdbfb4929. Candidate 42edd8699988f3b66783c124f818cd216f414c65 tree ecc33783e9e27819f3ad0e7e723a229f02ea1166. Integrate the candidate after B16681, not this evidence child.

Three starts: setup 3.710 s (60/120 s, +1 GiB), red 5.723 s (60/120, +512 MiB, exit 1), combined 47.217 s (180/360, +1 GiB, exit 0). Free bytes measured before each phase, 5 GiB reserve. Test SHA-256 unchanged: 95676a54d7c86447e36dc90000a85ccb39d7cd952b83f8a88ef6481557d74608.

Two real shop purchases costing $40, imposed grips, trigger inputs through the shop, real player and manifest with simulated device and decoded buffers. Left first: release. Right first: tracking loss and closed return. Both play at +12, stop A and play B at +34, stop B at +43. Exactly two starts, moving active panners and listener, no restart after loss. Old tail drift before: 4/8/12 mm for A and 5/10/15 mm for B in each direction of handoff. After: zero in all twelve samples. This measures the live graph, not perceived audio.

Full project typecheck passed. Vitest 159/159 across 12 files with one worker and no retries, including refused-wake, listener, transfer, shop loops and minimum fades. No new offline rule, generic gag change, timing change or B16681 rerun.
