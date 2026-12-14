# B7884 Item 2 Forecast: Widened Front-Face Gate `(-0.016, -0.002, 0.074, 0.086)` One Rough Start on Scratch

Date: 2026-12-14 (~2:21 PM MST)
Order: B7884 Item 2 (ONE rough start on scratch, cut at `120 s`, nothing removed, no film start, no second start)
Scratch `src/world/lights.ts` sha256: `ce5ba68e10302d4d` (`zLo: -0.016, zHi: -0.002, xHiFull: 0.074, xHi: 0.086` on top of `38ed4dcb91`; base `/tmp/lights_base_07307998.ts` sha256 `c88f4c34d0bfc055`).
Home repo `/home/user/workspace/VR-Poker`: UNTOUCHED.

## Exact Command (120 s bound, 1-sec floor watcher)
```bash
python3 - <<'EOF'
import subprocess, time, os, signal, shutil

t0 = time.time()
p = subprocess.Popen(["node", "/tmp/run_b7884_rough.mjs"], start_new_session=True)
mem_least = 999999
root_least = 999999
shm_least = 999999
cut_reason = None

def read_mem_avail_mb():
    with open("/proc/meminfo") as f:
        for line in f:
            if line.startswith("MemAvailable:"):
                return int(line.split()[1]) // 1024
    return 0

while p.poll() is None:
    el = time.time() - t0
    ma = read_mem_avail_mb()
    rf = shutil.disk_usage("/").free // (1024 * 1024)
    sf = shutil.disk_usage("/dev/shm").free // (1024 * 1024)
    mem_least = min(mem_least, ma)
    root_least = min(root_least, rf)
    shm_least = min(shm_least, sf)
    if el >= 120.0:
        cut_reason = f"TIMEOUT_120S ({el:.2f}s)"
    elif ma < 3000:
        cut_reason = f"MEM_FLOOR ({ma} MB < 3000 MB)"
    elif rf < 300:
        cut_reason = f"ROOT_FLOOR ({rf} MB < 300 MB)"
    elif sf < 300:
        cut_reason = f"SHM_FLOOR ({sf} MB < 300 MB)"
    if cut_reason:
        try:
            os.killpg(os.getpgid(p.pid), signal.SIGKILL)
        except ProcessLookupError:
            pass
        break
    time.sleep(1.0)

rc = p.wait()
print(f"DONE rc={rc} elapsed={time.time()-t0:.2f}s cut={cut_reason} memLeast={mem_least}MB rootLeast={root_least}MB shmLeast={shm_least}MB")
EOF
```

## Forecasts (`RECKONED`, scored `STOOD` / `FELL` after start)
1. **F1 (Run health)**: Exits `0` in `~35–60 s` (under `120 s` bound), `memLeast >= 4,000 MB` (above `3,000 MB` floor), `/` and `/dev/shm` well above `300 MB` floor.
2. **F2 (Base determinism)**: `v1_rough_base.png` matches prior B7840 `/dev/shm/b7840_rough_out/v1_rough_base.png` with `0` diff pixels (`max_px_diff == 0`).
3. **F3 (`brow_bridge` `[1092, 215, 1138, 232]` burnt share)**: Drops to `0.0%` burnt (down from `1.7%` under narrow gate on film and `> 0%` on base).
4. **F4 (`tight_cluster` `[1085, 212, 1132, 240]` burnt share)**: Drops to `0.0%` burnt (down from `1.1%` under narrow gate on film and `> 0%` on base).
5. **F5 (`donnie_cheek` `[1090, 250, 1130, 282]` burnt share)**: `0.0%` burnt.
6. **F6 (Ear / hair / hat-brim collateral `x >= 1150` in `[1150, 195, 1210, 295]`)**: `0` diff pixels (`max_px_diff == 0`, down from `1,542` diff px under ungated `38ed4dcb91`).
7. **F7 (Front temple `x = 1131..1150` in `[1131, 210, 1150, 275]`)**: Small tapered diff (`<= 350` diff px, `max_px_diff <= 15`, no visible blotch) as reckoned in `3e3087f8f1`.
8. **F8 (Donnie neck `[1090, 315, 1126, 328]` and throat `[1095, 321, 1111, 336]`)**: `0.0%` burnt and `0` diff pixels vs base (`max_px_diff == 0`).
9. **F9 (Sal & Vince skin knees preserved)**: `sal_R_hand_burnt` `[548, 378, 595, 395]`, `vince_cheek_hi` `[138, 255, 178, 285]`, and `vince_L_hand` `[265, 372, 310, 395]` all `0.0%` burnt and identical (`0` diff px) to prior B7840 rough `v1_rough_knees.png`.
