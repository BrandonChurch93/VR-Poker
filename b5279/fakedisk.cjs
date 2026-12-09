// LOCAL TRY ONLY, never on the card: answers the recorder's disk question with 10 GB so the plumbing can be tried
// on a machine whose disks are too small. No read is taken from a run made with it.
const fs = require("fs");
const o = fs.statfsSync;
fs.statfsSync = (...a) => { const s = o(...a); return { ...s, bsize: 4096, bavail: (10 * 2 ** 30) / 4096 }; };
require("module").syncBuiltinESMExports();
