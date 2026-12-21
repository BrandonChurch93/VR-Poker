# B15909 · start 1 · CLI failure

Base bd10b9628d68428a82520fde3181a84e2839d7e2, Node 20.20.2, Vitest 4.1.12. No product changes. Observer SHA256 94401f9d1534d21cf6226dde41df27c5ca49df1a069d0ffd9d78d6fb3e71cc11.

Free 8,442,863,616 bytes. Estimate 35 seconds; hard stop 70. Command (binary path omitted):

    timeout -s KILL 70s vitest run tests/B15909/buy.test.ts --maxWorkers=1 --minWorkers=1 --reporter=verbose

Exit 1, wall 0.105 seconds. No collection or gameplay evidence. Counted as one start. Local raw SHA256 7f90b901d0421e1bbed08efff3fa7c0184c3e34b9af4f4072b98bcf433ff294f. Error excerpt only (stack and local paths omitted):

    CACError: Unknown option `--minWorkers`
