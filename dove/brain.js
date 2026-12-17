const path='https://huggingface.co/onnx-community/Qwen2.5-0.5B-Instruct/resolve/main/onnx/model_quantized.onnx',total=512096557
let generate,db,old
function request(r){return new Promise((ok,no)=>{r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)})}
async function open(){
if(!db){let r=indexedDB.open('dove-qwen-v1',1);r.onupgradeneeded=()=>r.result.createObjectStore('files');db=await request(r)}
try{if(!old&&self.caches)old=await caches.open('transformers-cache')}catch{}
}
async function read(key){return request(db.transaction('files').objectStore('files').get(key))}
async function put(key,value){return new Promise((ok,no)=>{let t=db.transaction('files','readwrite');t.oncomplete=()=>ok();t.onabort=()=>no(t.error);t.objectStore('files').put(value,key)})}
async function has(){return (await read('complete'))===total||!!(await old?.match(path))}
async function getFile(key){
if(!key.startsWith('https:'))return
if(key===path&&await read('complete')===total){
let i=0;return new Response(new ReadableStream({async pull(controller){let b=await read(i++);if(b)controller.enqueue(b);else controller.close()}}),{headers:{'Content-Length':String(total)}})}
const cached=await old?.match(key)
if(cached)return cached
const data=await read(key);if(data)return new Response(data)
}
async function download(){
let n=await read('progress')||0, offset=n*4194304
const res=await fetch(path,{headers:offset?{Range:'bytes='+offset+'-'}:{}})
if(!res.ok)throw Error('network')
if(res.status===200){n=0;offset=0;await put('progress',0)}
let reader=res.body.getReader(),buf=new Uint8Array(4194304),filled=0,pct=-1
for(;;){
let {value,done}=await reader.read();if(done)break
for(let j=0;j<value.length;){
let count=Math.min(buf.length-filled,value.length-j);buf.set(value.subarray(j,j+count),filled);j+=count;filled+=count
if(filled===buf.length){await put(n++,buf);await put('progress',n);filled=0;offset+=buf.length}}
let p=Math.floor(100*(offset+filled)/total);if(p!==pct){pct=p;postMessage({pct:p})}}
if(offset+filled!==total)throw Error('size')
if(filled)await put(n++,buf.slice(0,filled))
await put(n,null);await put('complete',total)
}
self.onmessage=async({data})=>{
try{
if(data.check||data.load){
await open()
const saved=await has()
if(data.check){postMessage({saved,partial:Math.floor((await read('progress')||0)*419430400/total)});return}
if(!saved&&!data.permit){postMessage({failed:true});return}
const {pipeline,env}=await import('https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.7.2/dist/transformers.min.js')
env.allowLocalModels=false;env.useBrowserCache=false;env.useCustomCache=true
env.customCache={match:getFile,put:async(k,r)=>{if(k!==path)await put(k,await r.arrayBuffer())}}
env.backends.onnx.wasm.numThreads=1
if(!saved)await download()
postMessage({loading:true})
generate=await pipeline('text-generation','onnx-community/Qwen2.5-0.5B-Instruct',{dtype:'q8',device:'wasm'})
postMessage({ready:true});return}
const result=await generate(data.messages,{max_new_tokens:6,do_sample:false,return_full_text:false})
let text=result[0].generated_text
postMessage({reply:typeof text==='string'?text:text.at(-1).content})
}catch(e){postMessage({failed:true})}}
