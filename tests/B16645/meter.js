// One terminating input. Only forward observations in explicitly requested windows.
class Meter extends AudioWorkletProcessor {
  constructor(){
    super();
    this.run=false;
    this.port.onmessage=({data})=>{
      this.run=data;
      this.port.postMessage({flag:data,at:currentFrame});
    };
  }
  process(inputs){
    if(this.run)this.port.postMessage({frame:currentFrame,pair:inputs[0]});
    return true;
  }
}
registerProcessor("b16645",Meter);
