# B14866 — finish the sideways reach above the row

MEASURED on c56b40687722a9e0d6282db8cf87084ebcedda4f. Run `npm test -- tests/dealt-drift-b14866`. The same live mouse route fails on 5f47db9b1b75eec1d9e132c9b9b9e3419b765913. The logs are from clean commits; commands and exit codes are recorded in each.

The initial harness at 775327dd8d3fee5bbcd63f0ae7254fcef16bf3ce also saw both displacements, but incorrectly expected silence after the first grip. The shop.menu test requires one buy.card opening cue. Before changing production, the strict baseline required that single cue and no earlier shop event. It failed on the actual 1 mm bound. That bound, physical route, motion, ante and grip checks remain. The final test additionally rejects knocks and checks the pending interval.

Only the mouse source changed in production. For a short, straight pickup on printed house-card controls beside a settled player row, the existing arm projection can sweep the palm toward the cards. The new path completes the sideways motion and turn above those cards and uses the rest of the same leg for a vertical descent. This does not change the selection, grip, hand switching, held motion, table physics or input schedule.

On the measured route both hover and press keep all five cards at zero peak offset. The button is at 1749, the grip at 1765. At 1758 the solved grip is 777.300 mm high, leaving the palm 12 mm above card tops. Through 1764 the palm's lateral coordinates are fixed. Peak speed while queued is 1.3621 m/s; the full window reaches 2.00391 m/s, below 2.2. Peak free wrist extent is 559.9991 mm or less. No knocks, purchases, wagers or early shop events. The original B14864 standalone probe also exits 0 when transpiled unmodified against this commit.

Clean verification: measure66.log 2/2, adjacent66.log 50/50 including both room.shaders tiers (rough 142 compiled, 71 linked; film 216 compiled, 108 linked; no GL, shader or shader-console errors), types66.log exit 0. Vite warned about deprecated inlineDynamicImports. The first attempt to feed a TypeScript script to Node's plain stdin parser failed before simulation. replay66-built.log records the working command using the already installed esbuild TypeScript loader.

Scope: one physical mouse route and hover control. No headset, full-night, later held reach, fuse, or broader historical failure is claimed fixed.
