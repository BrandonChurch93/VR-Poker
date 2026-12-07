#!/usr/bin/env python3
"""rowsum.py <j34rows log> ...: the rows of one lot and tier in short: the straight piece, the teeth row, the tongue's floors, the hollow, the step."""
import sys, re
for f in sys.argv[1:]:
    s = open(f).read(); out = [f.split('/')[-1]]
    for v, fc in (('front', 'laugh'), ('seat', 'laugh'), ('front', 'speechWidest'), ('seat', 'speechWidest')):
        m = re.search(rf'TSTRAIGHT \w+ {v} {fc}: .*?longest straight piece (\d+) px', s); out.append(f'straight {v} {fc} {m.group(1) if m else "?"}')
    for v in ('front', 'seat'):
        m = re.search(rf'TEETHROW \w+ {v} speechWidest: picture-left tooth \(.*?\) (\d+) px with the tongue, (\d+) px with none.*?picture-right tooth \(.*?\) (\d+) px with the tongue, (\d+) px.*?: (MET|NOT MET)', s)
        out.append(f'teeth {v} ' + (f'{m.group(1)}/{m.group(2)}, {m.group(3)}/{m.group(4)} {m.group(5)}' if m else '?'))
    for v, fc in (('front', 'laugh'), ('front', 'speechWidest'), ('seat', 'laugh'), ('seat', 'speechWidest')):
        m = re.search(rf'\w+ \w+ {v} {fc}: tongue .*?top third over the dark ([+-][\d.]+) \(floor \+20: (\w+(?: \w+)?)\); mean under the lip ([+-][\d.]+) \(floor \+25: (\w+(?: \w+)?)\)', s)
        out.append(f'floors {v} {fc} ' + (f'{m.group(1)} {m.group(2)}, {m.group(3)} {m.group(4)}' if m else '?'))
    for v, fc in (('front', 'laugh'), ('front', 'speechWidest')):
        m = re.search(rf'HOLLOWROW \w+ {v} {fc}: \d+ px; lum mean ([\d.]+),.*?spread p90 less p10 ([\d.]+); thirds by height \(top, middle, bottom\) ([\d.]+), ([\d.]+), ([\d.]+)', s)
        out.append(f'hollow {v} {fc} ' + (f'spread {m.group(2)} thirds {m.group(3)}/{m.group(4)}/{m.group(5)} mean {m.group(1)}' if m else '?'))
    for v in ('front', 'seat'):
        m = re.search(rf'TEETHSTEP \w+ {v} speechWidest with the tongue: .*?a front tooth (\d+) px; picture-left .*?step (\d+) px.*?picture-right .*?step (\d+) px.*?: (MET|NOT MET)', s)
        out.append(f'step {v} ' + (f'{m.group(2)}, {m.group(3)} against {m.group(1)} {m.group(4)}' if m else '?'))
    print(' | '.join(out))
