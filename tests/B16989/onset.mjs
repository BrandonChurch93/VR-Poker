// Expected only in the short no-cut lead-ins in these cases. A previously
// issued line can own the sink through part of a tick after the speech
// clock has cleared. Inspect its real file span and offset, not the duck.
export function expectedStart({id,onset,cues,live}, words, durationFrames) {
  const remaining=words.filter(([,t])=>t<onset).reduce((left,[line,,at,offset])=>
    Math.max(left,at+durationFrames(line)-offset-onset*800),0);
  const cue=cues.find(a=>a.id===id);
  return {remaining,count:Number(!!cue&&!cue.reserved&&!live.talk.length&&!remaining)};
}
