// A terminating observer. No output port, no gain or PCM written to the graph.
class Meter extends AudioWorkletProcessor {
  process(inputs) {
    const [l, r] = inputs[0];
    if (l && r) {
      let left = 0, right = 0, peak = 0;
      for (let i = 0; i < l.length; i++) {
        left += l[i] * l[i];
        right += r[i] * r[i];
        peak = Math.max(peak, Math.abs(l[i]), Math.abs(r[i]));
      }
      this.port.postMessage({ frame: currentFrame, n: l.length, left, right, peak });
    }
    return true;
  }
}
registerProcessor("final-meter", Meter);
