import sys,subprocess,re
s=open('zz_sizes.mjs').read()
name=sys.argv[1]
def rep(a,b):
    global s
    assert s.count(a)==1,(a,s.count(a))
    s=s.replace(a,b)
if name=='count':
    rep("    gapBetween = (a, b) => {\n      if (a.length === 0","    gapBetween = (a, b) => {\n      G.calls++; G.pairs += a.length * b.length; G.kinds[(%HasDoubleElements(a[0])?'D':%HasSmiElements(a[0])?'S':'O')+(%HasDoubleElements(b[0])?'D':%HasSmiElements(b[0])?'S':'O')+(%HasHoleyElements(a)?'h':'p')+(%HasHoleyElements(b)?'h':'p')+(%HasHoleyElements(a[0])?'h':'p')+(%HasHoleyElements(b[0])?'h':'p')] = (G.kinds[(%HasDoubleElements(a[0])?'D':%HasSmiElements(a[0])?'S':'O')+(%HasDoubleElements(b[0])?'D':%HasSmiElements(b[0])?'S':'O')+(%HasHoleyElements(a)?'h':'p')+(%HasHoleyElements(b)?'h':'p')+(%HasHoleyElements(a[0])?'h':'p')+(%HasHoleyElements(b[0])?'h':'p')] ?? 0) + 1;\n      if (a.length === 0")
    rep('console.log("@@ init");','globalThis.G = { calls: 0, pairs: 0, kinds: {} };\nconsole.log("@@ init");')
    rep('await post("HeapProfiler.enable");','G.calls = 0; G.pairs = 0; G.kinds = {};\nawait post("HeapProfiler.enable");')
    rep('console.log("ALL MB"','console.log("G", JSON.stringify(G));\nconsole.log("ALL MB"')
if name=='flat':
    rep("""          const d = segDist(a0, b0, b1);
          if (d < least) least = d;
          const e = segDist(b0, a0, a1);
          if (e < least) least = e;
        }
      }
      return least;
    };
    depthBetween""","""          const d = segDist(a0, b0, b1);
          if (d < least) least = d;
        }
      }
      for (let i = 0; i < a.length; i++) {
        const a0 = a[i];
        const a1 = a[(i + 1) % a.length];
        for (let j = 0; j < b.length; j++) {
          const e = segDist(b[j], a0, a1);
          if (e < least) least = e;
        }
      }
      return least;
    };
    depthBetween""")
if name=='nohyp':
    rep("      return hyp2(p[0] - a[0] - dx * t2, p[1] - a[1] - dz * t2);\n    };\n    inside","      const u = p[0] - a[0] - dx * t2; const w = p[1] - a[1] - dz * t2; return Math.sqrt(u * u + w * w);\n    };\n    inside")
if name=='noinside':
    rep("      if (inside(a[0], b) || inside(b[0], a)) return 0;\n      let least = Infinity;\n      for (let i = 0; i < a.length; i++) {\n        const a0 = a[i];\n        const a1 = a[(i + 1) % a.length];\n        for (let j = 0; j < b.length; j++) {\n          const b0 = b[j];\n          const b1 = b[(j + 1) % b.length];\n          if (cross3","      let least = Infinity;\n      for (let i = 0; i < a.length; i++) {\n        const a0 = a[i];\n        const a1 = a[(i + 1) % a.length];\n        for (let j = 0; j < b.length; j++) {\n          const b0 = b[j];\n          const b1 = b[(j + 1) % b.length];\n          if (cross3")
if name=='nocross':
    rep("          if (cross3(a0, a1, b0) * cross3(a0, a1, b1) < 0 && cross3(b0, b1, a0) * cross3(b0, b1, a1) < 0) return 0;\n          const d = segDist","          const d = segDist")
if name in ('inf','infall'):
    i=s.index("    INF = Infinity;"); j=s.index("// ", i+50)
    blk=s[i:j]
    import re as _re
    blk2=blk.replace("    INF = Infinity;\n","").replace("=== INF","=== Infinity").replace("return INF","return Infinity")
    assert "INF" not in blk2.replace("Infinity","")
    s=s[:i]+blk2+s[j:]
if name in ('ret','retall'):
    i=s.index("    INF = Infinity;"); j=s.index("// ", i+50)
    blk=s[i:j]
    for k,(o,n) in enumerate([
      ("      if (x === INF || y === INF) return INF;\n      if (x !== x || y !== y) return NaN;\n","      if (x === INF) return x;\n      if (y === INF) return y;\n      if (x !== x) return x;\n      if (y !== y) return y;\n"),
      ("      if (x === INF || y === INF || z === INF) return INF;\n      if (x !== x || y !== y || z !== z) return NaN;\n","      if (x === INF) return x;\n      if (y === INF) return y;\n      if (z === INF) return z;\n      if (x !== x) return x;\n      if (y !== y) return y;\n      if (z !== z) return z;\n"),
      ("      if (x === INF || y === INF || z === INF || w === INF) return INF;\n      if (x !== x || y !== y || z !== z || w !== w) return NaN;\n","      if (x === INF) return x;\n      if (y === INF) return y;\n      if (z === INF) return z;\n      if (w === INF) return w;\n      if (x !== x) return x;\n      if (y !== y) return y;\n      if (z !== z) return z;\n      if (w !== w) return w;\n")]):
        assert blk.count(o)==1,k
        blk=blk.replace(o,n)
    s=s[:i]+blk+s[j:]
if name not in ('infall','retall','baseall'):
    rep('.slice(0, 18)) console.log','.filter(([nm]) => /gapBetween|segDist|hyp2|cross3|inside|shortOfGap|lack|depthB/.test(nm))) console.log')
open('zz_var.mjs','w').write(s)
