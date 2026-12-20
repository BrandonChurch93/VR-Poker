# B14796 · Local desktop package and guest

The detached source was 94cf328739c0421fe0f631a038c46d816e3c13c6, tree 40497a46f51cad9e91f3017bcf20cf0af6dc8ccd. B14794.bundle verified against its prerequisites and SHA-256 06909440661a92df164cb32d6537b78257d6fa5c643fa20002c10971ee11cdce. The proof branch starts at 802f114e207b3ee382032ad9355de4de2dd112cf, not the private build. The external reference archive passed all 15 manifest checks and matched all 14 configured picture names. The source checkout excluded references. No product, test, pin or deployment change.

## Package

The clean build produced 128 files, 143,804,403 bytes. Stock siteHash SHA-256: ff31e619c9d23a4806c46fab339ea8ec49a610440ef8c27f7d0c5d59b01b3510. The manifest package.sha256 is relative to out/work/play/site and verified there with sha256sum -c. The original build report and stamp are included. The packer checked 3,820 members and both audio sets.

All 14 strict local host checks passed. The button required 7,392,412 bytes; the game requested 70,454,564 bytes through readiness. Each is 593 bytes above B14782, as is the package total. The host-summary extract omits machine details and file lists. Its cleanBuild=false means the checker used the existing clean package. Local permission is not a headset or live-site test.

With VRPOKER_REFERENCE_COPY pointing at the fresh external out/fresh directory, run:

    npm ci --ignore-scripts --no-audit --no-fund
    npm run build:play
    node tools/hostcheck.mjs --strict --skip-build --dist out/work/play/site --record ../seat14796-out/host.json

Dependency installation took about 5 seconds, the build 21.6 seconds wall time and the host check 16.8 seconds. Free space before each gate was at least 15 GiB as displayed by df -h.
