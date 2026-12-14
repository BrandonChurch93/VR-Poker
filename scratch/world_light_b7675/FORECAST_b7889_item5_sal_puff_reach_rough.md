# B7889 Item 5 Forecast: ONE Rough Still of Sal's Raised Hand at `puff_reach`

Date: 2026-12-14 (~2:36 PM MST)
Order: B7889 Item 5 (ONE rough still of Sal's raised hand at `puff_reach`, bound `90 s`, cut at bound, `~10 MB` cache under `/tmp/b7889_vite_rough`, `1` PNG under `/dev/shm/b7889_sal_puff_out`, removes nothing, no retry, forecast pushed first)
Surface: `src/scenes/sal/built/bench.html?tier=rough&grade=aces` on scratch `/tmp/work_draw` (`src/world/lights.ts` sha256 `ce5ba68e10302d4d`), `window.bench.view("body", 40)`, `window.bench.performance("sal.action.idle-at-the-table.2", 6)` (`puff_reach`, `holdNodeAt` world `y = 1.152 m`, `0.132 m` above `1.02 m` where `bsNearFelt` releases Sal's hand cap).
Caveat (`STATED`): `bench.html?tier=rough&grade=aces` draws Sal alone under `buildLights(scene, neonAt)` (`lamp=1, neon=1`, `gradeNumbers().exposure`, Three.js ACESFilmicToneMapping) without the room/table or `sampler.ts` post-grade.

## What This Still Settles
Whether Sal's right hand raised above `world_y = 1.02 m` (at `puff_reach`, `y = 1.152 m`, where `bsNearFelt = 0.0` releases Sal's `capStart 0.30 / capKnee 0.20` cap) burns (`max(R,G,B) == 255`, `> 5.0%` BURNT) under the live overhead lamp on rough, or stays unburnt.

## Exact Command (`90 s` bound, 1-sec floor watcher)
```bash
python3 - <<'EOF'
import subprocess, time, os, signal, shutil

t0 = time.time()
p = subprocess.Popen(["node", "/tmp/run_b7889_sal_puff.mjs"], start_new_session=True)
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
    if el >= 90.0:
        cut_reason = f"TIMEOUT_90S ({el:.2f}s)"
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
1. **F1 (Run health)**: Exits `0` in `~10–30 s` (under `90 s` bound), `memLeast >= 5,000 MB`, `/` and `/dev/shm` above `300 MB` floor.
2. **F2 (Raised-hand position)**: `cigarTipM[1] > 1.02 m` (hand near mouth, above the `bsNearFelt` release height).
3. **F3 (Raised-hand burn test)**: Because Sal's right hand at `puff_reach` is closer to the overhead lamp (`y ~ 1.15 m`) AND `bsNearFelt = 0.0` releases Sal's `capStart 0.30 / capKnee 0.20` cap, Sal's raised right hand shows `> 0.0%` burnt pixels (`max(R,G,B) == 255`) — specifically `> 5.0%` (BURNT) on its top-lit fingers/knuckles box.
4. **F4 (Resting left hand)**: Sal's resting left hand near felt (`y < 0.94 m`, capped by `sal` `0.30 / 0.20`) shows `0.0%` burnt pixels.
