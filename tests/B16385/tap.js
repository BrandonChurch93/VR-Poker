// No outputs: observe the exact channels delivered by the page's final guard.
class Witness extends AudioWorkletProcessor {
  constructor(){super();this.used=0;this.first=0;this.buf=new Float32Array(32768);}
  process(inputs){
    const [left,right]=inputs[0];
    if(!left||!right)return true;
    if(this.used===0)this.first=currentFrame;
    if(currentFrame!==this.first+this.used/2){
      this.port.postMessage({gap:[this.first+this.used/2,currentFrame]});
      this.used=0;this.first=currentFrame;
    }
    for(let i=0;i<left.length;i++){
      this.buf[this.used++]=left[i];this.buf[this.used++]=right[i];
    }
    if(this.used===this.buf.length){
      this.port.postMessage({first:this.first,data:this.buf.buffer},[this.buf.buffer]);
      this.buf=new Float32Array(32768);this.used=0;
    }
    return true;
  }
}
registerProcessor("witness",Witness);
