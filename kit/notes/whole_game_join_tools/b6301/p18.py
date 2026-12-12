# B6597 (4)(a), by record: in the reader's own 200 us profiles of the presses (they begin about 0.17 s after the press), every sample inside linkProgram,
# compileShader, shaderSource, createProgram, createShader or attachShader, with the chain of callers. No link lies after the press but the two of turn 1.
import json,sys,collections
want={'linkProgram','compileShader','shaderSource','createProgram','createShader','attachShader','deleteProgram','deleteShader'}
tot=collections.Counter(); per={}
for tg in sys.argv[1:]:
    pr=json.load(open(f'/tmp/b6301/a8_{tg}.profile.json')); nodes={n['id']:n for n in pr['nodes']}; parent={}
    for n in pr['nodes']:
        for c in n.get('children',[]): parent[c]=n['id']
    def nm(i):
        cf=nodes[i]['callFrame']; u=(cf.get('url') or '').split('/')[-1].split('?')[0][:28]
        return f"{cf.get('functionName') or '(anonymous)'}{' '+str(cf.get('lineNumber',-1)+1)+':'+str(cf.get('columnNumber',-1)+1) if u else ''}"
    acc=collections.Counter(); own=collections.Counter()
    for s,dl in zip(pr['samples'],pr['timeDeltas']):
        i=s; hit=None; ch=[]
        while i is not None:
            f=nodes[i]['callFrame'].get('functionName')
            ch.append(nm(i))
            if hit is None and f in want: hit=f
            i=parent.get(i)
        if hit:
            k=ch.index(next(c for c in ch if c.split(' ')[0] in want))
            sig=' < '.join(c for c in ch[k:] if not c.startswith('p.') and c!='(root)')
            acc[sig]+=dl; own[hit]+=dl
    per[tg]=(own,len(pr['samples']))
    for k,v in acc.items(): tot[(k)]+=v
    print(f"{tg:6} samples {len(pr['samples'])}; ms inside: "+', '.join(f"{k} {v/1000:.1f}" for k,v in own.most_common()))
print("CHAINS, summed over the profiles read (ms; the built file is index-C6eN8f4K.js, line:column):")
for k,v in tot.most_common(8): print(f"  {v/1000:7.1f} ms  {k}")
