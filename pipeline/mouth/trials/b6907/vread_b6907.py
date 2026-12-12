#!/usr/bin/env python3
# vread_b6907.py (B6907 (2)): the reader of the watch's print. By count; no page, no draw. Pushed before the start.
# It reads out/print.json (the drawer's print, copied as it came) and prints the rows (V3) to (V8) of WORDS_b6907.md step 3, each count made here.
# The watch's record: `draws` is the list of hooks in the order they came, each {when: before|after, o: the thing's number, buffer, changed: the
# samples whose stored depth is not what the last read held, lo, hi when a sample changed}. The first read in a buffer marks every sample.
# A stored depth d is carried to metres before the eye by the page's own projection p: p[14] / (2 d - 1 + p[10]); d is the halving's `hi`.
import json, os, hashlib, sys
here = os.path.dirname(os.path.abspath(__file__)); PRINT = os.path.join(here, "out", "print.json"); RAW = open(PRINT, "rb").read(); DOC = json.loads(RAW)
def say(s): print("vread_b6907.py | " + s)
hf = lambda ok: "HELD" if ok else "FELL"
CELL = DOC["w6"][0]; DR = CELL["depthRead"]; WR = CELL.get("watchRead") or {}; O = WR.get("out") or {}
say(f"the print: out/print.json (sha {hashlib.sha256(RAW).hexdigest()[:16]}); the run {DOC.get('seconds')} s by the drawer; error {DOC.get('error')}; the cell {CELL['key']}, px {CELL['px']}")
v3 = (CELL["plainSha256"].startswith("956c76b810ee62ef"), DR.get("theSameBytesAsThePlain") is True, WR.get("theSameBytesAsThePlain") is True, CELL["back"]["theSameBytesAsThePlain"] is True)
say(f"(V3) the plain's sha256 begins {CELL['plainSha256'][:16]}: {v3[0]}; the read still has the plain's bytes: {v3[1]}; the watch still has the plain's bytes: {v3[2]}; the still after has the plain's bytes: {v3[3]}: {hf(all(v3))}")
say(f"the watch still: {WR.get('seconds')} s; error {O.get('error')}; errors {O.get('errors')}; calls {O.get('calls')}; reads {O.get('reads')}; the root {O.get('root')}")
v4 = (O.get("theHooksAreBack") is True, O.get("stateNotBack") == 0, O.get("glErrors") == 0, not O.get("errors") and not O.get("error"))
say(f"(V4) the hooks are back: {O.get('theHooksAreBack')}; state not put back at {O.get('stateNotBack')} hooks; GL errors {O.get('glErrors')}; no error: {v4[3]}: {hf(all(v4))}")
if "draws" not in O: say("the watch holds no list of draws; (V5) to (V8) are NOT READ"); sys.exit(0)
OBJ = O["objects"]; DRAWS = O["draws"]; HEADI = O["headIs"]; BUF = O["buffers"]
say(f"things hooked {len(OBJ)}; the head is thing {HEADI}: {OBJ[HEADI]['path'] if 0 <= HEADI < len(OBJ) else None}; hooks that came {len(DRAWS)}; buffers met {len(BUF)}: "
    + "; ".join(f"buffer {b.get('index')}: {b.get('samples')} samples, {b.get('width')} by {b.get('height')}, format {b.get('format')}, px {b.get('px')}, {b.get('note') or 'read'}" for b in BUF))
kinds = {}
for d in DRAWS: kinds[str(d.get("buffer"))] = kinds.get(str(d.get("buffer")), 0) + 1
say("hooks by the buffer bound: " + "; ".join(f"{k}: {v}" for k, v in sorted(kinds.items())))
seen = sorted({d["o"] for d in DRAWS}); say(f"things whose draw came: {len(seen)} of {len(OBJ)}; things hooked whose draw did not come: {len(OBJ) - len(seen)}")
PRJ = O.get("cameraProjection") or DR["out"]["cameraProjection"]; P0 = DR["out"]["cameraProjection"]; met = lambda d: PRJ[14] / (2 * d - 1 + PRJ[10])
say(f"the projection at the head's draw in the watch against the depth read's: greatest difference {max(abs(a - b) for a, b in zip(PRJ, P0)):.9f}")
heads = [n for n, d in enumerate(DRAWS) if d["o"] == HEADI and d["when"] == "after" and isinstance(d.get("buffer"), int)]
say(f"draws of the head in a buffer the watch reads: {len(heads)}" + (f"; at hook {heads[0]} of {len(DRAWS)}, buffer {DRAWS[heads[0]]['buffer']}" if heads else ""))
if not heads: say("(V5) to (V8): NOT READ, no draw of the head in a read buffer"); sys.exit(0)
H = heads[0]; B = DRAWS[H]["buffer"]; INB = [(n, d) for n, d in enumerate(DRAWS) if d.get("buffer") == B and "changed" in d]
NS = len(BUF[B]["places"]) if 0 <= B < len(BUF) and "places" in BUF[B] else 0; ev = {s: [] for s in range(NS)}; firstn = INB[0][0] if INB else None
for n, d in INB:
    for s in d["changed"]: ev[s].append((n, d["when"], d["o"], d["lo"][s], d["hi"][s]))
BS = DR["out"]["depth"]["bySample"]; IDX = 4; same = 0; sethead = 0; unseen = 0
name = lambda o: f"thing {o} [{OBJ[o]['path']}]"
mat = lambda o: (lambda m: f"{OBJ[o]['type']}, material {m.get('type')} {m.get('name')!r}, transparent {m.get('transparent')}, depthWrite {m.get('depthWrite')}, depthTest {m.get('depthTest')}, side {m.get('side')}, opacity {m.get('opacity')}" if m else f"{OBJ[o]['type']}, no material")(OBJ[o].get("material"))
say(f"the first read in buffer {B} is at hook {firstn} ({DRAWS[firstn]['when']} the draw of {name(DRAWS[firstn]['o'])}): stored " + ", ".join(f"{DRAWS[firstn]['hi'][s]:.8f}" for s in range(NS)))
for s in range(NS):
    upto = [e for e in ev[s] if e[0] <= H]; last = upto[-1]; n, when, o, lo, hi = last; pl = BUF[B]["places"][s]
    eq = (BS[s]["node"] == pl["node"]) and lo == BS[s]["lo"][IDX] and hi == BS[s]["hi"][IDX]; same += 1 if eq else 0
    byhead = (n == H); sethead += 1 if byhead else 0; uns = (when == "before"); unseen += 1 if uns else 0
    say(f"sample {s + 1} at ({pl['x']:.3f}, {pl['yDownAsInAStill']:.3f}) of the px in a still's terms: after the head's draw the watch holds {hi:.8f} = {met(hi):.6f} m before the eye; the depth read holds {BS[s]['hi'][IDX]:.8f} = {met(BS[s]['hi'][IDX]):.6f} m; the same lo and hi: {eq}")
    say(f"  it became that at hook {n}, {when} the draw of {name(o)} ({mat(o)}; the thing's place {[round(x, 4) for x in OBJ[o]['at']]})" + ("  <-- the head's own draw" if byhead else "") + ("  <-- between two draws the watch sees, or before the first" if uns else ""))
    say(f"  its changes in buffer {B} up to the head's draw: {len(upto)}: " + "; ".join(f"hook {n_} {w_} {name(o_)}: {hi_:.8f} = {met(hi_):.6f} m" for n_, w_, o_, lo_, hi_ in upto[-8:]))
say(f"(V5) draws of the head in a read buffer {len(heads)}; samples where the watch after the head's draw holds the depth read's lo and hi: {same} of {NS}; forecast 1 and 4 of 4: {hf(len(heads) == 1 and same == 4 and NS == 4)}")
say(f"(V6) samples whose stored depth after the head's draw was set by the head's own draw: {sethead} of {NS}; forecast 4 of 4: {hf(sethead == 4 and NS == 4)}")
allb = sum(1 for s in range(NS) for e in ev[s] if e[1] == "before" and e[0] != firstn)
say(f"(V7) samples whose stored depth after the head's draw was set between draws the watch sees, or before the first: {unseen} of {NS}; over the whole still, changes found at a draw's start, the first read left out: {allb}; forecast 0: {hf(unseen == 0 and allb == 0)}")
later = {s: [e for e in ev[s] if e[0] > H] for s in range(NS)}; nl = sum(1 for s in range(NS) if later[s])
say(f"(V8) samples whose stored depth a later draw changes after the head's draw: {nl} of {NS}; forecast 0: {hf(nl == 0)}" + "".join(f"; sample {s + 1}: " + "; ".join(f"hook {n_} {w_} {name(o_)}: {met(hi_):.6f} m" for n_, w_, o_, lo_, hi_ in later[s][:4]) for s in range(NS) if later[s]))
order = []
for n, d in enumerate(DRAWS):
    if d.get("buffer") == B and d["when"] == "after" and n <= H: order.append(d["o"])
say(f"draws in buffer {B} up to and with the head's, in order: {len(order)}: " + "; ".join(name(o) for o in order[-40:]))
