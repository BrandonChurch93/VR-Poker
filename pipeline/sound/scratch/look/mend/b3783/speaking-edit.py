# B3783 (3)(a): the tool counts the lines the loader let go while their voice was still speaking.
root='/home/user/workspace/VR-Poker/'
p=root+'pipeline/sound/lib/heldnight.mjs'; s=open(p).read()
old='''        if (file && file.startsWith("voice/")) rig.starts.push({ id: file.slice(6), atTick: w.tick, offset: s.started.offset, when: s.started.when, source: s, used: false });
      }
'''
assert s.count(old)==1
s=s.replace(old,'''        if (file && file.startsWith("voice/")) {
          rig.starts.push({ id: file.slice(6), atTick: w.tick, offset: s.started.offset, when: s.started.when, source: s, used: false });
          rig.speaking.push({ id: file.slice(6), source: s, ends: s.started.when + s.buffer.duration - s.started.offset, bytes: s.buffer.length * s.buffer.numberOfChannels * 4, letGo: false });
        }
      }
      // SPEAKING AND LET GO (the lead's B3783 (3)(a)): a voice keeps its own decoded samples until it ends. A line
      // the loader has let go while its voice still speaks is alive outside the loader's count of decoded bytes.
      const at = rig.audio.currentTime;
      rig.speaking = rig.speaking.filter((v) => at < v.ends && (v.source.stopped === null || at < v.source.stopped));
      let outside = 0;
      for (const v of rig.speaking) {
        if (rig.loader.fileState(v.id) === "loaded") continue;
        if (!v.letGo) {
          v.letGo = true;
          rig.speakingLetGo++;
        }
        outside += v.bytes;
      }
      rig.mostOutsideMb = Math.max(rig.mostOutsideMb, outside / (1024 * 1024));
      rig.mostAliveMb = Math.max(rig.mostAliveMb, rig.loader.stats().decodedLineMegabytes + outside / (1024 * 1024));
''')
old='rows: [], starts: [], seenStarts: 0, mostMb: 0 };'
assert s.count(old)==1
s=s.replace(old,'rows: [], starts: [], seenStarts: 0, mostMb: 0, speaking: [], speakingLetGo: 0, mostOutsideMb: 0, mostAliveMb: 0 };')
old='return { seed, factor: rig.factor, mostMb: rig.mostMb, '
assert s.count(old)==1
s=s.replace(old,'return { seed, factor: rig.factor, mostMb: rig.mostMb, speakingLetGo: rig.speakingLetGo, mostOutsideMb: rig.mostOutsideMb, mostAliveMb: rig.mostAliveMb, ')
open(p,'w').write(s)
p=root+'pipeline/sound/heldlines.mjs'; s=open(p).read()
i=s.index("      console.log(`  MOST DECODED:"); j=s.index('\n',i)+1
s=s[:j]+"      console.log(`  SPEAKING AND LET GO: ${r.speakingLetGo} lines were let go by the loader while their voice still spoke (the voice keeps its samples to its end: no sound is cut); at the most ${r.mostOutsideMb.toFixed(2)} MB alive outside the loader's count at one tick, and ${r.mostAliveMb.toFixed(2)} MB alive in all (the count and those).`);\n"+s[j:]
old='out.push({ seed, factor: r.factor, '
assert s.count(old)==1
s=s.replace(old,'out.push({ seed, factor: r.factor, speakingLetGo: r.speakingLetGo, mostOutsideMb: r.mostOutsideMb, mostAliveMb: r.mostAliveMb, ')
open(p,'w').write(s)
