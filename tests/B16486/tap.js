// A terminating observer. No output port, no gain or PCM written to the graph.
class Meter extends AudioWorkletProcessor {
  process(inputs) {
    const [l, r] = inputs[0];
    if (l && r) {
      let left = 0, right = 0, peak = 0, last = -1, count = 0;
      for (let i = 0; i < l.length; i++) {
        if (Math.max(Math.abs(l[i]), Math.abs(r[i])) > 1e-7) { last = currentFrame + i; count++; }
        left += l[i] * l[i];
        right += r[i] * r[i];
        peak = Math.max(peak, Math.abs(l[i]), Math.abs(r[i]));
      }
      this.port.postMessage({ frame: currentFrame, n: l.length, left, right, peak, count, last });
    } else if (inputs[1]?.[0]) {
      this.port.postMessage({ frame:currentFrame, n:inputs[1][0].length, absent:true,
        left:0, right:0, peak:0, count:0, last:-1 });
    }
    return true;
  }
}
registerProcessor("final-meter", Meter);
