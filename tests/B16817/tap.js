// Passive side branch. Only the original player drives the audible graph.
class Tap extends AudioWorkletProcessor {
  process(inputs, outputs) {
    const frames = outputs[0][0].length;
    const samples = new Float32Array(2 * inputs.length * frames);
    for (let i = 0; i < inputs.length; i++) for (let side = 0; side < 2; side++) {
      const channel = inputs[i][side];
      if (channel) samples.set(channel, (2 * i + side) * frames);
    }
    this.port.postMessage({ frame: currentFrame, frames, samples }, [samples.buffer]);
    return true;
  }
}
registerProcessor("seat-tap", Tap);
