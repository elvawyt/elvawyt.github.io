(()=>{
const base='https://dove-cozy-home-7294.nativejoust128.chatgpt.site',local=location.hostname==='elva-yutong.com',url=local?base:''
const btn=document.createElement('button')
btn.id='wish';btn.innerHTML='💌 心愿单';document.body.append(btn)
let rec, busy=false
const oldClose=closeMenu
closeMenu=function(){if(busy)return;if(rec){const a=rec;rec=null;a.abort()}oldClose()}
btn.onclick=()=>{
panel('💌 给德芙许个愿')
$('detail').innerHTML='<p>下次想和德芙一起做什么？</p><textarea id="idea" maxlength="500" placeholder="比如，带德芙去海边捡贝壳…" aria-label="心愿内容"></textarea><div id="hint" role="status"></div><p id="privacy">仅提交确认后的文字给游戏作者，请勿填写个人信息。语音由浏览器或系统识别，游戏不保存录音。</p><div id="actions"><button id="mic">🎙 语音输入</button><button id="submitWish">送出心愿</button></div>'
const box=$('idea'),mic=$('mic'),send=$('submitWish'),hint=$('hint'),SR=window.SpeechRecognition||window.webkitSpeechRecognition
try{box.value=localStorage.doveDraft||''}catch{}
box.oninput=()=>{try{localStorage.doveDraft=box.value}catch{}}
const fallback='可点输入框，用键盘上的麦克风听写或直接打字。'
hint.textContent='最多 500 字，送出前可以修改。'
if(!isSecureContext||!SR){hint.textContent=fallback;if(local){mic.textContent='🎙 打开语音页 ↗';mic.onclick=()=>window.open(base+'/#wish','_blank','noopener')}else{mic.textContent='键盘听写';mic.onclick=()=>{box.focus();hint.textContent=fallback}}}
else mic.onclick=()=>{
if(rec){rec.stop();return}
let a=new SR(),before=box.value
rec=a;a.lang='zh-CN';a.interimResults=true;a.continuous=false
mic.textContent='停止听写';send.disabled=box.readOnly=true;hint.textContent='正在听，请说出你的心愿…'
a.onresult=e=>{if(rec!==a)return;box.value=(before+Array.from(e.results,r=>r[0].transcript).join('')).slice(0,500);box.oninput()}
let failure=false
a.onerror=()=>{failure=true}
a.onend=()=>{if(rec!==a)return;rec=null;mic.textContent='🎙 继续听写';send.disabled=box.readOnly=false;hint.textContent=failure||box.value===before?'没有识别到语音。'+fallback:'请核对文字，再送出心愿。'}
try{a.start()}catch{failure=true;a.onend()}
}
send.onclick=async()=>{
if(!box.value.trim()){hint.textContent='先写下一个心愿吧。';box.focus();return}
busy=true;mic.disabled=send.disabled=box.readOnly=true;hint.textContent='正在送出…'
const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),12000)
try{let r=await fetch(url+'/api/wish',{method:'POST',body:box.value.trim(),signal:ctrl.signal,credentials:'omit',redirect:'error'})
if(![200,201].includes(r.status))throw Error()
box.value='';box.oninput();$('detail').innerHTML='<p>💗 收到啦！心愿已放进德芙的心愿箱。</p>';tile('回去陪德芙',()=>closeMenu());tone(760)
}catch{hint.textContent='未确认送达，请稍后重试或复制文字留存。';mic.disabled=send.disabled=box.readOnly=false}
finally{busy=false;clearTimeout(timer)}
}
}
if(location.hash==='#wish')btn.click()
})()
