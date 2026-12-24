registerProcessor('tap',class extends AudioWorkletProcessor{constructor(){super();this.b=new Float32Array(512);this.n=0}
process(i){const x=i[0][0];if(x)for(const v of x){this.b[this.n++]=v;if(this.n==512){this.port.postMessage(this.b,[this.b.buffer]);this.b=new Float32Array(512);this.n=0}}return true}});
