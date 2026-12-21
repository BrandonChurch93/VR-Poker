# B15973 / 1 of 3 · load failure, no gameplay observations

MEASURED on [fixture 256ee68](https://github.com/BrandonChurch93/VR-Poker/commit/256ee688bb155f6a19868c0ba0579e2e002a0d13), J plus the one new fixture only. Tree 6db236d3b45240b3d3d03121acc3c798666bcb79; test blob 78d70cd4145e95ba4c712d8cffadb0bc52b9a1fd. Clean before and after.

- Node 20.20.2, installed tsx. npm ci --ignore-scripts --no-audit --no-fund completed in 6 s (estimate 70 s, timeout 140 s; 18,155,584 KiB free).
- Dec 21 2026 UTC 08:38:08.24212624–08:38:09.441538528. Node reported 1240.397 ms, exit 1. Disk 17,703,828 KiB free. Estimate 55 s, group timeout -s KILL 110, PID 3678 / PGID 3675.
- Command: `node --import tsx --test tests/B15973/incoming.node.ts`. [Raw merged output](launch1.log), SHA-256 6026919c42fd6c00c67e527e083a6cc24843a08dff8f343d6fdaadbffe706b14.
- The sparse index omitted audio/FORMAT.json. No fixture assertion ran. Restored that tracked file and the two imported face data JSONs via sparse add, with no code or test changes.
