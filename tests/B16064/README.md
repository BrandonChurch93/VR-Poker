# B16064 — V whole-hand determinism

The stock hand.whole check passed 6/6 once on clean detached V 619f39edf7fe4176b8e9b39d88a35fed4cba5e40, tree 0db1e33e0db48615703f0c63b5b766670559820d. This is the rough 640×360 preset at the default seed 1987, not phase0.throw, a night, a preview tier or a headset test.

The states after 97 ticks in one group and singly matched (prefix 93dcd2e1ea60). The two fresh 6,840-tick takes were 104,507,004 characters each. Both hashes were 5ad1f2e161f8f0bf643bbd2c781627623df9ccdfe994b5e2a3cfdab832ca4cba. Frame 33 matched the fresh draw after 20, in the 30–33 sequence and on repeat (PNG prefix 43b570d8e64c). Frames 20 and 33 differed.

| 21 Dec 2026 UTC | PGID | Step | Free bytes before | Estimate / SIGKILL seconds | Wall seconds | Exit |
|---|---:|---|---:|---:|---:|---:|
| 09:28:57–09:29:08 | 32253 | Separate sparse checkout | 11351183360 | 60 / 120 | 10.825 | 0 |
| 09:29:11–09:30:36 | 373 | First V whole-hand check | 15296311296 | 180 / 360 | 85.226 | 0 |

Both launches required 5 GiB each of free disk and available memory. The traced prep verified the independent reference copy from its tree ID (15/15), nine package pins, 3,897 public files and browser resources. The run started with 7,506,812,928 bytes of available memory and ended cleanly, with 15,620,485,120 disk bytes free. Vite issued an inlineDynamicImports deprecation warning.

~~~sh
export VRPOKER_REFERENCE_COPY="$PWD/out/work/approved-4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798"
time timeout -s KILL 360s bash -ec 'echo whole_PGID=$(ps -o pgid= -p $$);set -x;exec npm run determinism -- --preset hand.whole'
~~~

SHA256SUMS covers prep.log, whole.log (combined streams, exit and resource readings) and the unmodified determinism.json (84.268454227 internal seconds; agent field is the stock default). No extra take, seed or test was launched.
