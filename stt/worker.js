// Turns headset audio into words on the tablet itself. Audio comes in as 512-sample pieces at 16 kHz.
import{pipeline,AutoModel,Tensor,env}from'https://cdn.jsdelivr.net/npm/@huggingface/transformers@4.3.2/dist/transformers.min.js';
const here=new URL('./',import.meta.url).href;
env.allowRemoteModels=false;env.allowLocalModels=true;env.localModelPath=new URL('./m/',import.meta.url).pathname;env.useBrowserCache=false;env.useWasmCache=false;
env.backends.onnx.wasm.numThreads=1;env.backends.onnx.wasm.wasmPaths=here;
let vad,asr,state,sr,q=Promise.resolve();
const N=512,PRE=10,QUIET=20,MAX=430; // pieces: 0.3 s kept before speech, 0.65 s of quiet ends it, 13.8 s at most
let ring=[],seg=null,hush=0,voiced=0;
const fresh=()=>{state=new Tensor('float32',new Float32Array(256),[2,1,128]);ring=[];seg=null;hush=voiced=0};
async function load(){
  const seen={},p=x=>{if(x.status=='progress'&&/onnx$/.test(x.file)){seen[x.file]=x.loaded||0;postMessage({t:'load',mb:Math.round(Object.values(seen).reduce((a,b)=>a+b,0)/1e6)})}};
  vad=await AutoModel.from_pretrained('onnx-community/silero-vad',{config:{model_type:'custom'},dtype:'q8',device:'wasm',progress_callback:p});
  asr=await pipeline('automatic-speech-recognition','onnx-community/moonshine-base-ONNX',{device:'wasm',dtype:{encoder_model:'q8',decoder_model_merged:'q8'},progress_callback:p});
  sr=new Tensor('int64',[16000n],[]);fresh();await asr(new Float32Array(16000),{max_new_tokens:4});postMessage({t:'ready'})}
async function finish(){
  const s=seg,v=voiced,at=performance.now();seg=null;hush=voiced=0;
  if(v<4)return postMessage({t:'quiet',v}); // under about 0.13 s of voice is a bump, not a word
  const w=new Float32Array((s.length+6)*N);s.forEach((b,i)=>w.set(b,i*N));
  const r=await asr(w,{max_new_tokens:Math.ceil(w.length/16000*7)+5});
  postMessage({t:'text',text:r.text,ms:Math.round(performance.now()-at),sec:w.length/16000,v,pcm:w},[w.buffer])}
async function piece(b){
  const o=await vad({input:new Tensor('float32',b,[1,N]),sr,state});state=o.stateN;const p=o.output.data[0];
  if(!seg){ring.push(b);if(ring.length>PRE)ring.shift();if(p>.4){seg=ring;ring=[];hush=0;voiced=1;postMessage({t:'hearing'})}return}
  seg.push(b);if(p>.3){hush=0;if(p>.4)voiced++}else hush++;
  if(hush>=QUIET||seg.length>=MAX)await finish()}
onmessage=({data:d})=>{q=q.then(async()=>{
  if(d.t=='load')await load();else if(d.t=='audio')await piece(d.b);else if(d.t=='reset')fresh();else if(d.t=='flush'){if(seg)await finish();postMessage({t:'flushed'})}
}).catch(e=>postMessage({t:'error',m:String(e&&e.message||e)}))};
