p='/tmp/wp/fo50/placescloth.wrist.print.mts'; s=open(p).read(); n=0
def rep(a,b,cnt=1):
    global s,n
    assert s.count(a)==cnt,(s.count(a),a[:60]); s=s.replace(a,b); n+=1
rep('type Row = { ticks: number; first: number; last: number; most: number; deep: number; deepTick: number; deepRest: number };','type Row = { ticks: number; first: number; last: number; most: number; deep: number; deepTick: number; deepRest: number; firstWay: number; firstLifted: number };')
lines=s.split('\n'); assert lines[338].strip()=='let holdTick = -1;',lines[338]
lines[338]=lines[338].replace('let holdTick = -1;','let holdTick = -1; let pastTick = -1;'); s='\n'.join(lines); n+=1
i=s.index('console.log(`PLACESCLOTH ${order} place ${k} ${side} ${seed}: the thing ${id}'); j=s.index('\n',i); line=s[i:j]
assert line.rstrip().endswith('`);'),line[-80:]
new=line.rstrip()[:-3]+'; the wrist first 560 mm or more from the shoulder on tick ${pastTick >= 0 ? pastTick : "none"}`);'
s=s[:i]+new+s[j:]; n+=1
s=s.replace('//   npx tsx /tmp/wp/fo44/placescloth.print.mts','//   THE WRIST LINE (added on a copy, 4:58 PM Dec 11; NOT RUN without the lead\'s word): for each thing the cloth is\n//   in, the wrist\'s distance from the shoulder (shoulderOf, no lean) and elbowFor\'s `lifted` at the first tick it\n//   is in; and the first tick the wrist is 560 mm or more from the shoulder.\n//   npx tsx /tmp/wp/fo44/placescloth.print.mts',1)
open(p,'w').write(s); print('replaced',n)
