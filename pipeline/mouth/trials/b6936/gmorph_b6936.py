#!/usr/bin/env python3
# gmorph_b6936.py (B6936 (1); WORDS_b6936.md step 1 pushed first): by file and by sum. No page, no draw. Pushed before it runs.
# It reads b6921's pushed vertex text and print, prints the text's lines 329 to 335 as they stand, sets them beside the seven lines the
# lay's sum stands for, and sums the texel those lines fetch for every point of the head. Rows (G2) to (G4), each count made here.
# The lines that follow the text's #if lines are vtext_b6931.py's own, taken by content from the pushed file.
import hashlib, json, os, re
here = os.path.dirname(os.path.abspath(__file__)); OUT21 = os.path.join(here, "..", "b6921", "out")
VT = open(os.path.join(here, "..", "b6931", "vtext_b6931.py"), encoding="utf-8").read()
v0 = VT.index("# ---- comments out, the lines kept ----"); v1 = VT.index("assert not stack"); assert 0 < v0 < v1
RAWP = open(os.path.join(OUT21, "print.json"), "rb").read(); D0 = json.loads(RAWP)["w6"][0]["withRead"]["out"]["draws"][0]; VS = D0["vertexShader"]
RAWT = open(os.path.join(OUT21, "f20_c1_seat.with.draw0.vert.glsl"), "rb").read(); TXT = RAWT.decode("utf-8")
exec(VT[v0:v1 + len("assert not stack")], globals())
def say(s): print("gmorph_b6936.py | " + s)
hf = lambda ok: "HELD" if ok else "FELL"
squeeze = lambda s: re.sub(r"\s+", "", s)
say(f"the text: sha256 begins {hashlib.sha256(RAWT).hexdigest()[:16]} (the print's {VS['sha256'][:16]}): {hashlib.sha256(RAWT).hexdigest() == VS['sha256']}; the #if lines by vtext_b6931.py's lines (sha {hashlib.sha256(VT.encode()).hexdigest()[:16]}), its characters {v0} to {v1}: worked out {nif}, not {len(hard)}; lines kept {len(kept)}")
SEVEN = ["vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {", "int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;", "int y = texelIndex / morphTargetsTextureSize.x;",
         "int x = texelIndex - y * morphTargetsTextureSize.x;", "ivec3 morphUV = ivec3( x, y, morphTargetIndex );", "return texelFetch( morphTargetsTexture, morphUV, 0 );", "}"]
keptno = {no for no, _ in kept}; same = 0
for i, no in enumerate(range(329, 336)):
    ok = squeeze(LINES[no - 1]) == squeeze(SEVEN[i]); same += int(ok)
    mark = ("as the rule's line " + str(i + 1)) if ok else ("NOT as the rule's line " + str(i + 1) + ": " + SEVEN[i])
    say(f"  line {no} ({'kept' if no in keptno else 'NOT kept by the #if lines'}): {ORIG[no - 1].strip()[:300]}   <-- {mark}")
allkept = all(no in keptno for no in range(329, 336))
say(f"(G2) lines 329 to 335 as the seven of the rule: {same} of 7; all seven kept by the #if lines: {allkept}; forecast 7 of 7: {hf(same == 7 and allkept)}")
# other lines of the text that name getMorph or the texture
oth = [(no, s) for no, s in kept if re.search(r"\b(getMorph|morphTargetsTexture|morphTargetsTextureSize|MORPHTARGETS_TEXTURE_STRIDE|MORPHTARGETS_COUNT)\b", s) and not 329 <= no <= 335]
say(f"other kept lines that name getMorph, the texture, its size, the stride or the count: {len(oth)}: " + " | ".join(f"{no}: {' '.join(s.split())[:160]}" for no, s in oth[:12]))
UN = {}
for u_ in (D0.get("uniforms") or []): UN.setdefault(re.sub(r"\[\d+\]$", "", u_["name"]), []).append(u_["value"])
size = UN.get("morphTargetsTextureSize", [None])[0]; N = D0["geometry"]["attributes"]["position"]["count"]; nw = len(UN.get("morphTargetInfluences", []))
stride = defs.get("MORPHTARGETS_TEXTURE_STRIDE"); count = defs.get("MORPHTARGETS_COUNT")
g3 = (str(stride).strip() == "1", str(count).strip() == "68", size == [7439, 1], N == 7439)
say(f"(G3) the text's MORPHTARGETS_TEXTURE_STRIDE: {stride}; MORPHTARGETS_COUNT: {count}; the print's morphTargetsTextureSize: {size}; the head's points drawn: {N}; shape weights in the print: {nw}; shape lists of the geometry: {D0['geometry']['morphAttributes']}: {hf(all(g3))}")
# the texel the seven lines fetch, by sum, for every point and offset 0 (C-like whole-number division, all values 0 or more)
if same == 7 and size and re.fullmatch(r"\d+", str(stride).strip()):
    S = int(str(stride).strip()); Wd, Ht = size; good = 0; outside = 0; first_bad = None
    for v in range(N):
        t = v * S + 0; y = t // Wd; x = t - y * Wd
        if (x, y) == (v, 0): good += 1
        elif first_bad is None: first_bad = (v, x, y)
        if not (0 <= x < Wd and 0 <= y < Ht): outside += 1
    say(f"(G4) for every point v and offset 0, the texel fetched: (v, 0) of layer morphTargetIndex at {good} of {N}; outside the texture {outside}; the first other: {first_bad}; differences named between getMorph and the lay's sum: {0 if good == N and outside == 0 else 1}; forecast {N} of {N} and 0: {hf(good == N and outside == 0 and N == 7439)}")
else:
    say(f"(G4) NOT SUMMED: the seven lines are not the rule's, or the stride or the size is not read; differences named: the lines above marked NOT: FELL")
