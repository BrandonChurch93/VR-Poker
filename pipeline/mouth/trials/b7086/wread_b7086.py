#!/usr/bin/env python3
# wread_b7086.py (B7086; WORDS_b7086.md pushed first; pushed before it runs). By file, no page, no draw. ONE run.
# It reads the watch read of C8's own pushed print (b7058/out/print.json, w6[0].watchRead.out) and prints rows (W0) to (W3). It names no cause.
import json, os, time, shutil, hashlib
T0 = time.time(); R0_ = shutil.disk_usage("/").free // (1024 * 1024)
HERE = os.path.dirname(os.path.abspath(__file__)); PP = os.path.normpath(os.path.join(HERE, "..", "b7058", "out", "print.json")); RAW = open(PP, "rb").read(); D = json.loads(RAW)
say = lambda s: print("wread_b7086.py | " + s)
row = lambda name, held, fore, came: print(f"({name}) {'HELD' if held else 'FELL'} | forecast: {fore} | came: {came}")
c = D["w6"][0]; W = c["watchRead"]; w = W["out"]; o = c["depthRead"]["out"]; pr = o["cameraProjection"]; met = lambda d: pr[14] / (2 * d - 1 + pr[10])
OB = w["objects"]; HEAD = w["headIs"]; DR = w["draws"]; B = w["buffers"][0]
nm = lambda i: f"thing {i} ({OB[i]['path'].split(' / ')[-1] if 0 <= i < len(OB) else '?'}; {OB[i]['type']}; material {json.dumps(OB[i].get('material'))[:140]})" if 0 <= i < len(OB) else f"thing {i} (not in the list)"
say(f"the print {PP[-28:]} (sha256 begins {hashlib.sha256(RAW).hexdigest()[:16]}); the cell {c['key']}, frame {c.get('frame')}; the watch still's bytes are the plain's: {W.get('theSameBytesAsThePlain')}")
say(f"the watch read: entries {len(DR)}, calls {w['calls']}, reads {w['reads']}, errors {w['errors']}, GL errors {w['glErrors']}, state not put back {w['stateNotBack']}, hooks back {w['theHooksAreBack']}; things named {len(OB)}; the head is thing {HEAD}: {OB[HEAD]['path']}")
say(f"its buffer: px {B['px']} y up (the still's row {B['height'] - 1 - B['px'][1]}), samples {B['samples']}, places (x, y up) {[(p['x'], p['yUp']) for p in B['places']]}")
cur = None; ev = []; order = []; bad = 0
for n, e in enumerate(DR):
    if e["when"] == "before": order.append(e["o"])
    if e.get("changed"):
        if "hi" not in e or len(e["hi"]) != 4: bad += 1; continue
        old = cur; cur = list(e["hi"]); ev.append((n, e["when"], e["o"], list(e["changed"]), old, cur))
pairs = sum(1 for n in range(0, len(DR) - 1, 2) if DR[n]["when"] == "before" and DR[n + 1]["when"] == "after" and DR[n]["o"] == DR[n + 1]["o"])
say(f"draws in their order: {len(order)}; entries that come as a before and an after of one thing: {pairs} pairs; entries with samples changed but no 4 depths: {bad}; the head's draw is draw {order.index(HEAD) + 1 if HEAD in order else 'not found'} of {len(order)}; draws of the head {order.count(HEAD)}")
say("every entry at which a sample changed, in order [entry, when, the thing, samples changed (1 to 4), depth m before -> after at those samples]:")
setby = {}
for n, when, oi, ch, old, new in ev:
    say(f"    [{n}, {when}, {nm(oi)}, samples {[s + 1 for s in ch]}, " + "; ".join(f"s{s + 1} {('none' if old is None else format(met(old[s]), '.6f'))} -> {met(new[s]):.6f}" for s in ch) + "]")
    for s in ch: setby[s] = (n, when, oi)
hpos = order.index(HEAD) if HEAD in order else -1
bef = [(n, when, oi, ch) for n, when, oi, ch, old, new in ev if when == "after" and oi != HEAD and oi in order[:hpos]]
say(f"draws before the head's that changed a sample at this px: {len(bef)}: " + "; ".join(f"{nm(oi)} samples {[s + 1 for s in ch]}" for n, when, oi, ch in bef))
say(f"things drawn before the head ({hpos}): " + ", ".join(OB[i]['path'].split(' / ')[-1] or '(no name)' for i in order[:hpos]))
say(f"things drawn after the head ({len(order) - hpos - 1}): " + ", ".join(OB[i]['path'].split(' / ')[-1] or '(no name)' for i in order[hpos + 1:]))
changed_between = [(n, when, oi, ch) for n, when, oi, ch, old, new in ev if when == "before" and n > 0]
say(f"entries at which a sample had changed BETWEEN two draws (seen at a before, not at an after), past the first: {len(changed_between)}: {[(n, nm(oi), [s + 1 for s in ch]) for n, when, oi, ch in changed_between]}")
by = o["depth"]["bySample"]; px = o["depth"]["px"]; i4 = px.index([B["px"][0], B["px"][1]]) if [B["px"][0], B["px"][1]] in px else -1
dep = [by[s]["hi"][i4] for s in range(len(by))] if i4 >= 0 else []; samehi = sum(1 for s in range(len(dep)) if cur and cur[s] == dep[s])
say(f"the depth after the last draw, by sample: {[round(met(v), 6) for v in (cur or [])]} m; C8's depth read at the read's px {i4}: {[round(met(v), 6) for v in dep]} m; the same hi {samehi} of {len(dep)}")
tab = [(p["x"], p["yUp"]) for p in B["places"]] == [(s["x"], s["yUp"]) for s in by]
w1 = len(DR) == 116 and w["calls"] == 116 and w["reads"] == 116 and not w["errors"] and w["glErrors"] == 0 and w["stateNotBack"] == 0 and w["theHooksAreBack"] is True and B["px"] == [497, 552] and tab and samehi == 4 and bad == 0
row("W1", w1, "the block is whole; its px (497, 552) y up; its 4 places the page's table; its depths after the last draw are C8's depth read's, the same hi 4 of 4", f"entries {len(DR)}, calls {w['calls']}, reads {w['reads']}, errors {len(w['errors'])}, GL errors {w['glErrors']}, state not put back {w['stateNotBack']}, hooks back {w['theHooksAreBack']}; px {B['px']}; the table the same {tab}; the same hi {samehi} of 4")
def who(s): return setby.get(s)
s2 = who(1); a = s2 is not None and s2[2] != HEAD and s2[2] in order[:hpos] and s2[1] == "after"
row("W2", a, "at s2 the stored depth was there BEFORE the head's draw: a draw of a thing that is not the head set it, and the head's draw did not change s2", f"s2 was last changed at entry {s2[0] if s2 else None} ({s2[1] if s2 else None}) by {nm(s2[2]) if s2 else None}; its depth then {met(cur[1]):.6f} m; the head's draw changed samples {[[s + 1 for s in ch] for n, when, oi, ch, old, new in ev if oi == HEAD and when == 'after']}")
oth = [who(s) for s in (0, 2, 3)]; n3 = sum(1 for x in oth if x is not None and x[2] == HEAD and x[1] == "after")
row("W3", n3 == 3, "at s1, s3 and s4 the head's own draw set the stored depth, 3 of 3", f"{n3} of 3; last changed by: " + "; ".join(f"s{s + 1}: entry {x[0]} ({x[1]}), {nm(x[2])}" if x else f"s{s + 1}: never" for s, x in zip((0, 2, 3), oth)))
secs_ = time.time() - T0; R1_ = shutil.disk_usage("/").free // (1024 * 1024)
row("W0", secs_ < 60 and R0_ == R1_, "exit 0 in under 60 s; root the same before and after", f"{secs_:.1f} s by this tool's clock to this line; root {R0_} MB before, {R1_} MB after; the exit is in out/wread.exit")
