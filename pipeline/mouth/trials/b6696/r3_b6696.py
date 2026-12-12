#!/usr/bin/env python3
# r3_b6696.py (B6696 (3), R3), by file, read-only; WORDS_b6696.md pushed first. The head's program chain: git grep and git show on the tip in the
# scratch clone (nothing checked out, nothing written), and three 0.185.0's ShaderLib and ShaderChunk files in its node_modules.
import subprocess, re, os
C = "/dev/shm/c79"; TIP = "0743e0b4"; env = dict(os.environ, GIT_NO_LAZY_FETCH="1"); CUT = 210
def say(s): print("r3_b6696.py | " + s)
def g(*a): return subprocess.run(["git", "-C", C, *a], capture_output=True, text=True, env=env).stdout
say("the tip: " + g("rev-parse", TIP).strip() + "; the clone's HEAD " + g("rev-parse", "--short=8", "HEAD").strip() + "; three " + re.search(r'"version": "([^"]+)"', open(C + "/node_modules/three/package.json").read()).group(1))
PAT = ["onBeforeCompile", "customProgramCacheKey", "ShaderMaterial", "vertexShader", "fragmentShader", "gl_Position", "gl_FragDepth", r"\bdiscard\b", r"\btransformed\b", "mvPosition", "depthTest", "depthWrite", "depthFunc", "polygonOffset", "alphaTest", "alphaToCoverage", "colorWrite", "renderOrder", "customDepthMaterial", "displacementMap", "logarithmicDepthBuffer", "reversedDepth"]
VERT = re.compile(r"vertexShader|gl_Position|gl_FragDepth|\bdiscard\b|\btransformed\b|mvPosition|begin_vertex|project_vertex|morphtarget|skinning|displacementMap|depthTest|depthWrite|depthFunc|polygonOffset|alphaToCoverage|customDepthMaterial")
files = sorted(set(l.split(":", 1)[1] for l in g("grep", "-l", "-E", "onBeforeCompile|ShaderMaterial|vertexShader|gl_Position|gl_FragDepth", TIP, "--", "src").split() if ":" in l))
say(f"== files of src at the tip that set onBeforeCompile or name a program of their own: {len(files)}")
for f in files:
    txt = g("show", f"{TIP}:{f}").split("\n"); cnt = {p.replace("\\b", ""): sum(1 for l in txt if re.search(p, l)) for p in PAT}; cnt = {k: v for k, v in cnt.items() if v}
    say(f"-- {f} ({len(txt)} lines): {cnt}")
    if f.startswith("src/scenes/"): say("     (a file of the room: its counts alone)"); continue
    rows = [(i + 1, l.strip()) for i, l in enumerate(txt) if VERT.search(l)]
    for i, l in rows[:40]: say(f"     {i}: {l[:CUT]}")
    if len(rows) > 40: say(f"     ... {len(rows) - 40} more such lines not printed")
say("== in all of src at the tip but src/scenes: lines with gl_FragDepth, discard, a depth switch, a polygon offset, alpha to coverage, a depth material, a logarithm or a turned depth")
rows = [l.split(":", 1)[1] for l in g("grep", "-n", "-E", r"gl_FragDepth|\bdiscard\b|depthTest|depthWrite|depthFunc|polygonOffset|alphaToCoverage|customDepthMaterial|logarithmicDepthBuffer|reversedDepth", TIP, "--", "src").split("\n") if ":" in l]
room = [l for l in rows if l.startswith("src/scenes/")]; rest = [l for l in rows if not l.startswith("src/scenes/")]
say(f"   {len(rows)} lines, {len(room)} of them under src/scenes (not printed), {len(rest)} elsewhere:")
for l in rest[:90]: say("     " + l[:CUT])
if len(rest) > 90: say(f"     ... {len(rest) - 90} more not printed")
say("== who names the head's material or the clay patch (clay_head, clayHead, applyClay, clay-pose, strand-tile, instances), but src/scenes")
rows = [l.split(":", 1)[1] for l in g("grep", "-n", "-E", r"clay_head|clayHead|applyClay|clay-pose|strand-tile|core/instances", TIP, "--", "src").split("\n") if ":" in l and not l.split(":", 1)[1].startswith("src/scenes/")]
for l in rows[:60]: say("     " + l[:CUT])
if len(rows) > 60: say(f"     ... {len(rows) - 60} more not printed")
say("== three's own programs side by side: the standard (meshphysical.glsl.js) and the basic (meshbasic.glsl.js)")
L = C + "/node_modules/three/src/renderers/shaders/"
def stages(name):
    t = open(L + "ShaderLib/" + name).read(); v = t.index("export const vertex"); fr = t.index("export const fragment"); return (t[v:fr], t[fr:]) if v < fr else (t[v:], t[fr:v])
inc = lambda s: re.findall(r"#include <(\w+)>", s)
sv, sf = stages("meshphysical.glsl.js"); bv, bf = stages("meshbasic.glsl.js")
say("   the standard's vertex stage, in order: " + " ".join(inc(sv))); say("   the basic's vertex stage, in order: " + " ".join(inc(bv)))
say("   in the standard's vertex stage and not the basic's: " + " ".join(c for c in inc(sv) if c not in inc(bv))); say("   in the basic's and not the standard's: " + " ".join(c for c in inc(bv) if c not in inc(sv)))
key = lambda s: [c for c in inc(s) if re.search(r"depth|alpha|clipping|dither|premult|opaque", c)]
say("   the fragment stages' chunks that can drop a px or touch depth or alpha: the standard: " + " ".join(key(sf)) + " | the basic: " + " ".join(key(bf)))
for stage, s in (("the standard's vertex", sv), ("the basic's vertex", bv), ("the standard's fragment", sf), ("the basic's fragment", bf)):
    say(f"   {stage} stage, outside its chunks: gl_Position {len(re.findall('gl_Position', s))}, gl_FragDepth {len(re.findall('gl_FragDepth', s))}, discard {len(re.findall(r'discard', s))}")
for ch in ("begin_vertex", "morphtarget_vertex", "skinning_vertex", "displacementmap_vertex", "project_vertex", "logdepthbuf_vertex", "clipping_planes_vertex", "batching_vertex", "worldpos_vertex", "alphatest_fragment", "alphahash_fragment", "clipping_planes_fragment", "logdepthbuf_fragment"):
    t = open(L + "ShaderChunk/" + ch + ".glsl.js").read(); body = t[t.index("`") + 1:t.rindex("`")]; lines = [l.strip() for l in body.split("\n") if l.strip()]
    say(f"-- chunk {ch} ({len(lines)} lines): gl_Position {body.count('gl_Position')}, gl_FragDepth {body.count('gl_FragDepth')}, discard {body.count('discard')}, transformed {body.count('transformed')}; its switches: {sorted(set(re.findall(r'#(?:ifdef|ifndef|if|elif)\s+(.*)', body)))}")
    if ch in ("begin_vertex", "displacementmap_vertex", "project_vertex", "morphtarget_vertex"):
        for l in lines[:26]: say("     " + l[:CUT])
