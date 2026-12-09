import sys
p=sys.argv[1]
s=open(p).read()
i=s.index("makes no list and starts no walk with for...of at a place, and makes under ${LACK_BAR} MB")
a='''      const night = b.startNight({ preset: "night.first", seed: SEED, autoplay: true, mode: "capture" });
      const again = b.warmCallsAgain(night.engine.world.things, night.engine.ctx.clock);
'''
j=s.index(a,i)
s=s[:j]+'''      (await import("node:v8")).setFlagsFromString("--trace-deopt --trace-opt --trace-gc");
'''+a+s[j+len(a):]
a='''      const asked = again();
'''
j=s.index(a,i)
s=s[:j]+'''      (await import("node:fs")).writeSync(1, "ZZPASS begin\\n");
      const asked = again();
      (await import("node:fs")).writeSync(1, "ZZPASS end\\n");
      (await import("node:v8")).setFlagsFromString("--no-trace-deopt --no-trace-opt --no-trace-gc");
'''+s[j+len(a):]
a='''      sum(profile.head);
'''
j=s.index(a,i)
s=s[:j]+a+'''      (await import("node:fs")).writeSync(1, "ZZL own " + (own / 1048576).toFixed(2) + "\\n");
'''+s[j+len(a):]
open(p,'w').write(s)
