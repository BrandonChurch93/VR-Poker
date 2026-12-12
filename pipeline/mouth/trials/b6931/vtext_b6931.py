#!/usr/bin/env python3
# vtext_b6931.py (B6931 (1); WORDS_b6931.md pushed first): by file and by sum. No page, no draw. Pushed before it runs.
# It reads b6921's pushed out/f20_c1_seat.with.draw0.vert.glsl (the head's vertex text at the head's own draw) and out/print.json (the
# uniforms read at that draw) and prints, by the rule of WORDS_b6931.md, the lines of main() on the path to gl_Position, which of them
# are in the lay's list, every other one as it stands, and the uniforms and attributes they name. Rows (T2) to (T6), each count made here.
import hashlib, json, os, re
here = os.path.dirname(os.path.abspath(__file__)); OUT21 = os.path.join(here, "..", "b6921", "out")
def say(s): print("vtext_b6931.py | " + s)
hf = lambda ok: "HELD" if ok else "FELL"
RAWP = open(os.path.join(OUT21, "print.json"), "rb").read(); D0 = json.loads(RAWP)["w6"][0]["withRead"]["out"]["draws"][0]; VS = D0["vertexShader"]
VF = os.path.join(OUT21, "f20_c1_seat.with.draw0.vert.glsl"); RAWT = open(VF, "rb").read(); TXT = RAWT.decode("utf-8")
t2 = (hashlib.sha256(RAWT).hexdigest() == VS["sha256"], VS["sha256"].startswith("7b7c68caffd05141"), len(TXT) == 20788 == VS["length"])
say(f"(T2) the text: {os.path.basename(VF)}, {len(TXT)} characters, {TXT.count(chr(10)) + 1} lines, sha256 begins {hashlib.sha256(RAWT).hexdigest()[:16]}; the print's (sha {hashlib.sha256(RAWP).hexdigest()[:16]}) says {VS['length']} characters, sha begins {VS['sha256'][:16]}: {hf(all(t2))}")
# ---- comments out, the lines kept ----
def nocomment(t):
    t = re.sub(r"/\*.*?\*/", lambda m_: "\n" * m_.group(0).count("\n"), t, flags=re.S); return re.sub(r"//[^\n]*", "", t)
LINES = nocomment(TXT).split("\n"); ORIG = TXT.split("\n"); assert len(LINES) == len(ORIG)
defs = {}; stack = []; active = True; kept = []; hard = []; nif = 0
WORDS_ = {"and", "or", "not", "True", "False"}
def ev(kw, rest):
    global nif
    nif += 1; rest = rest.strip()
    if kw == "ifdef": return rest.split()[0] in defs
    if kw == "ifndef": return rest.split()[0] not in defs
    e = re.sub(r"defined\s*\(\s*(\w+)\s*\)", lambda m_: str(m_.group(1) in defs), rest); e = re.sub(r"defined\s+(\w+)", lambda m_: str(m_.group(1) in defs), e)
    e = e.replace("&&", " and ").replace("||", " or "); e = re.sub(r"!(?!=)", " not ", e)
    def ident(m_):
        n_ = m_.group(0)
        if n_ in WORDS_: return n_
        v_ = defs.get(n_, "0").strip(); return v_ if re.fullmatch(r"-?\d+", v_) else "0"
    e = re.sub(r"[A-Za-z_]\w*", ident, e)
    try:
        if not re.fullmatch(r"[\d\s()<>=!+\-*/%andortTrueFls]*", e): raise ValueError(e)
        return bool(eval(e, {"__builtins__": {}}, {}))
    except Exception: hard.append(rest); return True
for no, s in enumerate(LINES, 1):
    st = s.strip()
    if st.startswith("#"):
        m = re.match(r"#\s*(\w+)\s*(.*)", st); kw, rest = (m.group(1), m.group(2)) if m else ("", "")
        if kw in ("ifdef", "ifndef", "if"):
            if not active: stack.append([False, True])
            else: v = ev(kw, rest); stack.append([True, v]); active = v
        elif kw == "elif":
            top = stack[-1]
            if not top[0] or top[1]: active = False
            else: v = ev("if", rest); top[1] = v; active = v
        elif kw == "else": top = stack[-1]; active = top[0] and not top[1]; top[1] = True
        elif kw == "endif": top = stack.pop(); active = top[0]
        elif kw == "define" and active:
            m2 = re.match(r"(\w+)(\([^)]*\))?\s*(.*)", rest); defs[m2.group(1)] = m2.group(3) if m2 else ""
        elif kw == "undef" and active: defs.pop(rest.split()[0], None)
        continue
    if active and st: kept.append((no, s))
assert not stack
say(f"(T3) #if, #ifdef, #ifndef, #elif lines worked out: {nif}; not worked out (both sides kept): {len(hard)}{' ' + str(hard[:5]) if hard else ''}; names defined at the end: {len(defs)}; lines kept of {len(LINES)}: {len(kept)}")
# ---- the functions of the text and main() ----
FUN = {}; depth = 0; cur = None; glob = []
for i, (no, s) in enumerate(kept):
    if depth == 0:
        m = re.match(r"\s*(?:[A-Za-z_]\w*\s+)+([A-Za-z_]\w*)\s*\(([^;{]*)\)\s*\{", s)
        if m: cur = m.group(1); FUN[cur] = [i, None]
        elif cur is None or FUN[cur][1] is not None: glob.append((no, s))
    depth += s.count("{") - s.count("}")
    if depth == 0 and cur is not None and FUN[cur][1] is None: FUN[cur][1] = i
nmain = sum(1 for _, s in kept if re.search(r"\bvoid\s+main\s*\(", s)); t3 = (len(hard) == 0, nmain == 1, "main" in FUN and FUN["main"][1] is not None)
say(f"  main() found {nmain} time(s); functions of the text: {len(FUN)}: {', '.join(n_ for n_ in FUN if n_ != 'main')}: {hf(all(t3))}")
UNI = {}; ATT = {}
for no, s in glob:
    m = re.match(r"\s*uniform\s+(?:(?:highp|mediump|lowp)\s+)?(\w+)\s+(\w+)", s)
    if m: UNI[m.group(2)] = (m.group(1), no)
    m = re.match(r"\s*(?:attribute|in)\s+(?:(?:highp|mediump|lowp)\s+)?(\w+)\s+(\w+)", s)
    if m: ATT[m.group(2)] = (m.group(1), no)
say(f"  uniforms declared in the lines kept: {len(UNI)}; attributes declared: {len(ATT)}: {', '.join(sorted(ATT))}")
# ---- the path to gl_Position in main() ----
FUN = {n_: v_ for n_, v_ in FUN.items() if v_[1] is not None}
# a statement that runs over lines is joined to one line, under its first line's number
a0, a1 = FUN["main"]; RAWB = kept[a0 + 1:a1]; BODY = []; run = None
for no, s in RAWB:
    t_ = " ".join(s.split())
    if run is None: run = [no, t_]
    else: run[1] += " " + t_
    if t_.endswith((";", "{", "}")): BODY.append((run[0], run[1])); run = None
if run is not None: BODY.append((run[0], run[1]))
ASG = re.compile(r"(?<![\w.])([A-Za-z_]\w*)\s*(?:\[[^\]]*\])?\s*(?:\.\w+)?\s*(?:[+\-*/]?=)(?!=)"); IDS = re.compile(r"[A-Za-z_]\w*")
heads = []; hs = []
for k, (no, s) in enumerate(BODY):
    st = s.strip()
    if st.startswith("}"): hs = hs[:-1]
    heads.append(list(hs))
    if st.endswith("{"): hs = hs + [k]
T = {"gl_Position"}; onp = set(); changed = True
while changed:
    changed = False
    for k, (no, s) in enumerate(BODY):
        if k in onp: continue
        hit = False
        for stm in s.split(";"):
            tg = set(m_.group(1) for m_ in ASG.finditer(stm))
            if tg & T: hit = True
            mc = re.match(r"\s*([A-Za-z_]\w*)\s*\((.*)\)\s*$", stm)
            if mc and mc.group(1) in FUN and not tg and set(IDS.findall(mc.group(2))) & T: hit = True
        if hit:
            onp.add(k); T |= set(IDS.findall(s)); changed = True
            for h in heads[k]:
                if h not in onp: onp.add(h)
                T |= set(IDS.findall(BODY[h][1]))
# the closing braces of heads on the path
for k, (no, s) in enumerate(BODY):
    if s.strip().startswith("}") and k not in onp:
        # its head: the last head opened before it at its depth
        d = 0
        for q in range(k - 1, -1, -1):
            sq = BODY[q][1].strip()
            if sq.endswith("{"):
                if d == 0:
                    if q in onp: onp.add(k)
                    break
                d -= 1
            if sq.startswith("}"): d += 1
squeeze = lambda s: re.sub(r"\s+", "", s)
LAY = ["vec3 transformed = vec3( position );", "transformed *= morphTargetBaseInfluence;", "for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {",
       "if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ) * morphTargetInfluences[ i ];", "}",
       "vec4 mvPosition = vec4( transformed, 1.0 );", "mvPosition = modelViewMatrix * mvPosition;", "gl_Position = projectionMatrix * mvPosition;"]
LAYS = {squeeze(x): x for x in LAY}; path = [BODY[k] for k in sorted(onp)]; inlay = [(no, s) for no, s in path if squeeze(s) in LAYS]; notlay = [(no, s) for no, s in path if squeeze(s) not in LAYS]
found8 = sorted(set(squeeze(s) for _, s in inlay)); t4 = (len(path) >= 8, len(found8) == 8)
say(f"(T4) main(): lines kept {len(RAWB)} (the text's lines {RAWB[0][0]} to {RAWB[-1][0]}), statements joined {len(BODY)}; on the path to gl_Position {len(path)}; of them in the lay's list {len(inlay)} (every closing brace counts as the lay's); of the lay's eight lines found among them {len(found8)}"
    + ("" if len(found8) == 8 else "; not found: " + " | ".join(v_ for k_, v_ in LAYS.items() if k_ not in found8)) + f": {hf(all(t4))}")
say(f"(T5) lines on the path NOT IN THE LAY'S LIST: {len(notlay)}; forecast one or more: {hf(len(notlay) >= 1)}")
for no, s in notlay[:120]: say(f"  line {no}: {s[:400]}")
if len(notlay) > 120: say(f"  ... and {len(notlay) - 120} more, not printed")
# ---- the functions the path calls ----
called = set(); todo = [s for _, s in path]
while todo:
    s = todo.pop()
    for n_ in IDS.findall(s):
        if n_ in FUN and n_ != "main" and n_ not in called and re.search(r"\b" + n_ + r"\s*\(", s): called.add(n_); todo += [x for _, x in kept[FUN[n_][0]:FUN[n_][1] + 1]]
say(f"functions of the text the path calls: {len(called)}: " + ", ".join(f"{n_} (lines {kept[FUN[n_][0]][0]} to {kept[FUN[n_][1]][0]}{', in the lay' if n_ == 'getMorph' else ', NOT in the lay'})" for n_ in sorted(called)))
for n_ in sorted(called):
    if n_ == "getMorph": continue
    for no, s in kept[FUN[n_][0]:FUN[n_][1] + 1][:60]: say(f"  {n_}, line {no}: {ORIG[no - 1].strip()[:400]}")
# ---- the uniforms and attributes the path names ----
UN = {}
for u_ in (D0.get("uniforms") or []): UN.setdefault(re.sub(r"\[\d+\]$", "", u_["name"]), []).append(u_["value"])
ids = set(); texts = [s for _, s in path] + [x for n_ in called for _, x in kept[FUN[n_][0]:FUN[n_][1] + 1]]
for s in texts: ids |= set(IDS.findall(s))
LAYU = {"modelViewMatrix", "projectionMatrix", "morphTargetInfluences", "morphTargetBaseInfluence", "morphTargetsTexture", "morphTargetsTextureSize"}; LAYA = {"position"}
un = sorted(n_ for n_ in ids if n_ in UNI); an = sorted(n_ for n_ in ids if n_ in ATT)
def val(n_):
    v_ = UN.get(n_)
    if v_ is None: return "not in the print"
    s_ = json.dumps(v_[0] if len(v_) == 1 else v_); return s_ if len(s_) <= 260 else s_[:260] + f"... ({len(v_)} values)"
say(f"uniforms the path names: {len(un)}; of them the lay uses {sum(1 for n_ in un if n_ in LAYU)}; attributes the path names: {len(an)}; of them the lay uses {sum(1 for n_ in an if n_ in LAYA)}")
for n_ in un: say(f"  uniform {UNI[n_][0]} {n_} (line {UNI[n_][1]}): {'the lay uses it' if n_ in LAYU else 'NOT in the lay'}; in the print: {val(n_)}")
for n_ in an: say(f"  attribute {ATT[n_][0]} {n_} (line {ATT[n_][1]}): {'the lay uses it' if n_ in LAYA else 'NOT in the lay'}")
outu = [n_ for n_ in un if n_ not in LAYU]; outa = [n_ for n_ in an if n_ not in LAYA]
nl_ids = set()
for _, s in notlay: nl_ids |= set(IDS.findall(s))
for n_ in called - {"getMorph"}:
    for _, x in kept[FUN[n_][0]:FUN[n_][1] + 1]: nl_ids |= set(IDS.findall(x))
n6 = sum(1 for _, s in notlay if any((n_ in UNI and n_ not in LAYU) or (n_ in ATT and n_ not in LAYA) for n_ in IDS.findall(s)))
say(f"(T6) lines on the path not in the lay's list that name a uniform or attribute the lay does not use: {n6}; such uniforms {sorted(n_ for n_ in outu if n_ in nl_ids)}; such attributes {sorted(n_ for n_ in outa if n_ in nl_ids)}; forecast one or more lines: {hf(n6 >= 1)}")
