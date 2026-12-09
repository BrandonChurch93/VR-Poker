# B3813 (1): the tool counts the decodes of a night and those made for nothing (a line decoded in the night whose
# decoded samples were never started).
root='/home/user/workspace/VR-Poker/'
p=root+'pipeline/sound/lib/heldnight.mjs'; s=open(p).read()
old='''run: () => audio.decodeAudioData(bytes).then((b) => (rig.fileOfBuffer.set(b, file), resolve(b)), reject) }));'''
assert s.count(old)==1
s=s.replace(old,'''run: () =>
            audio.decodeAudioData(bytes).then((b) => {
              rig.fileOfBuffer.set(b, file);
              // One record for each decode of a voice file; `used` when a voice starts on its samples.
              const made = { file, used: false, atMs: rig.vnow };
              if (file.startsWith("voice/")) rig.made.push(made);
              rig.madeOfBuffer.set(b, made);
              resolve(b);
            }, reject),
        }),
      );''')
old='speaking: [], speakingLetGo: 0,'
assert s.count(old)==1
s=s.replace(old,'speaking: [], made: [], madeOfBuffer: new WeakMap(), speakingLetGo: 0,')
old='''    rig.mostMb = rig.before.decodedLineMegabytes;
'''
assert s.count(old)==1
s=s.replace(old,old+'''    // The decodes before the night are the loading's own: the night's count starts here.
    rig.madeBefore = rig.made;
    rig.made = [];
''')
old='''        const file = rig.fileOfBuffer.get(s.buffer);
'''
assert s.count(old)==1
s=s.replace(old,old+'''        const made = rig.madeOfBuffer.get(s.buffer);
        if (made) made.used = true;
''')
old='return { seed, factor: rig.factor, mostMb: rig.mostMb, '
assert s.count(old)==1
s=s.replace(old,'return { seed, factor: rig.factor, nightDecodes: rig.made.length, forNothing: rig.made.filter((m) => !m.used).map((m) => m.file.slice(6)), mostMb: rig.mostMb, ')
open(p,'w').write(s)
p=root+'pipeline/sound/heldlines.mjs'; s=open(p).read()
i=s.index("      console.log(`  SPEAKING AND LET GO:")
s=s[:i]+"      console.log(`  DECODES (B3813 (1)): ${r.nightDecodes} decodes of a line in the night (after tick 0); ${r.forNothing.length} of them FOR NOTHING (no voice ever started on those decoded samples: the line was let go, or the night ended, first).`);\n"+s[i:]
old='out.push({ seed, factor: r.factor, '
assert s.count(old)==1
s=s.replace(old,'out.push({ seed, factor: r.factor, nightDecodes: r.nightDecodes, forNothing: r.forNothing, ')
open(p,'w').write(s)
