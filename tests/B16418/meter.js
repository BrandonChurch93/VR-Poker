// Read-only sinks: no outputs. Sample times are those of the rendering thread,
// not delivery times of port messages. Sum energy only in [start, start+window).
registerProcessor("jacket-meter",class extends AudioWorkletProcessor {
  constructor(options) {
    super();
    this.until = options.processorOptions.until;
    this.from = options.processorOptions.from;
    this.channels = [];
    this.frames = this.gaps = 0;
  }
  process([input]) {
    if (currentFrame>=this.until) {
      this.port.postMessage({from:this.from,until:this.until,frames:this.frames,gaps:this.gaps,
        firstBlock:this.firstBlock,lastBlock:this.lastBlock,channels:this.channels});
      return false;
    }
    if (!input.length) return true;
    const n=input[0].length;
    this.firstBlock ??= currentFrame;
    if (this.lastBlock!==undefined && this.lastBlock+n!==currentFrame) this.gaps++;
    this.lastBlock=currentFrame;
    const first=Math.max(0,this.from-currentFrame),last=Math.min(n,this.until-currentFrame);
    this.frames+=Math.max(0,last-first);
    input.forEach((samples,i)=>{
      const c=this.channels[i]??={sumSquares:0,peak:0,firstAbove:null};
      for (let j=first;j<last;j++) {
        const x=Math.abs(samples[j]);
        c.peak=Math.max(c.peak,x);
        c.sumSquares+=x*x;
        if (c.firstAbove===null && x>1e-6) c.firstAbove=currentFrame+j;
      }
    });
    return true;
  }
});
