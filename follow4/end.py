# end.py: the change between neighbouring drawn steps at the fourth form's end, by move, with and without the form (from e2.out.txt),
# and by sum what an eased end over one or two more drawn steps gives on each move.
import re
L = open('/tmp/gen/wr/follow4/e2.out.txt').read().split('\n')
moves = []; cur = None
for l in L:
    m = re.match(r'^(Vince|Donnie) (.+?) since (\d+) (\S+) let go tick (\d+)', l)
    if m: cur = dict(who=m.group(1), act=m.group(2), since=int(m.group(3)), clip=m.group(4).split('action.')[1], letgo=int(m.group(5)))
    m = re.match(r'\s+(without|with)\s+([0-9. ]+)\|', l)
    if m: cur[m.group(1)] = [float(x) for x in m.group(2).split()]; 
    if m and m.group(1) == 'with': moves.append(cur)
print('move | clip | let go at tick + | formed steps (those whose length differs) | last formed step: own -> formed | next own step | change at the form\'s end: without -> with | largest own change among s1..s8 anywhere')
for c in moves:
    wo, wi = c['without'], c['with']
    dif = [i for i in range(1, 10) if abs(wo[i] - wi[i]) > 1e-9]
    k = dif[-1]
    own = max(abs(wo[i + 1] - wo[i]) for i in range(1, 8))
    c.update(k=k, endwo=abs(wo[k + 1] - wo[k]), endwi=abs(wi[k + 1] - wi[k]), ownmax=own)
    print(f"{c['who']} {c['act']} since {c['since']} | {c['clip']} | +{c['letgo'] - c['since']} | s{dif[0]}..s{k} ({len(dif)}) | {wo[k]:.3f} -> {wi[k]:.3f} | {wo[k + 1]:.3f} | {c['endwo']:.3f} -> {c['endwi']:.3f} | {own:.3f}" + ('   <-- the end\'s change WITH is over the largest own' if c['endwi'] > own + 1e-9 else ''))
print()
print('BY SUM (lengths only; the drawn way is not a straight line, so a drawn step may differ from the sum as the forecast did, by up to 0.912 mm):')
print('eased end = the first formed steps kept equal (f), then the lengths rise by one equal change (M) step by step to the next own step; the travel over the span the same as the clip\'s own')
for c in moves:
    wo = c['without']; k = c['k']
    if c['clip'] not in ('push-a-bet.2', 'call.2', 'push-a-bet.3') and True: pass
    out = []
    for more in (0, 1, 2):
        N = k + more; S = sum(wo[1:N + 1]); nxt = wo[N + 1] if N + 1 < len(wo) else None
        if nxt is None: out.append(f'+{more}: beyond the print'); continue
        best = None
        for flat in range(1, N + 1):          # flat steps f, then r = N - flat rising steps, then the next own: f + (r + 1) M = nxt
            r = N - flat
            # sum = N f + M r (r + 1) / 2 = S ; f = nxt - (r + 1) M
            den = r * (r + 1) / 2 - N * (r + 1)
            if den == 0: continue
            M = (S - N * nxt) / den; f = nxt - (r + 1) * M
            if f < 4.0 - 1e-9 or M < 0: continue   # the bar L3's floor: no formed step under 4 mm
            steps = [f] * flat + [f + (i + 1) * M for i in range(r)]
            big = max(abs(b - a) for a, b in zip(steps, steps[1:] + [nxt]))
            if best is None or big < best[0]: best = (big, flat, r, f, M, steps)
        if best is None: out.append(f'+{more}: no such form with f at 4 mm or more'); continue
        big, flat, r, f, M, steps = best
        after = abs(wo[N + 2] - wo[N + 1]) if N + 2 < len(wo) else float('nan')
        out.append(f"+{more}: {' '.join(f'{x:.3f}' for x in steps)} then own {nxt:.3f}; largest change in it {big:.3f}; the let go's step to the first {wo[0] - steps[0]:.3f}; the own change after it {after:.3f}")
    print(f"{c['who']} {c['act']} since {c['since']} ({c['clip']}): line's change at the end {c['endwo']:.3f}, the form's {c['endwi']:.3f}, the let go's step to the first: line {wo[0] - wo[1]:.3f}, form {wo[0] - c['with'][1]:.3f}")
    for o in out: print('     ' + o)
