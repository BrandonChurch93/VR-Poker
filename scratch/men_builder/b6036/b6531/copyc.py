# B6531 (3): the two controls of R1. usage: python3 -P copyc.py <out> <0|1>
# 0: R1's copy as b6394/copyj.py makes it, nothing more. 1: the same with ONE change: the turn alone is asked for the tick before.
import subprocess, sys
out, mut = sys.argv[1], sys.argv[2]
subprocess.run([sys.executable, "-P", "out/work/men/b6036/b6394/copyj.py", out], check=True)
if mut == "1":
    s = open(out).read()
    a = "    turnAt: (a: Parameters<typeof real.turnAt>[0]) => {\n"
    b = "    turnAt: (a0: Parameters<typeof real.turnAt>[0]) => {\n      const a = { ...a0, tick: a0.tick - 1 }; // B6531 CONTROL, the one change: the turn alone is asked for the tick before\n"
    assert s.count(a) == 1, s.count(a)
    open(out, "w").write(s.replace(a, b))
    print("control change laid: 1 line added, 1 name changed")
