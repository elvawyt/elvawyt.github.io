const $=id=>document.getElementById(id),w=$('world'),c=w.getContext('2d'),imgs=['b','d','c','night'].map(n=>{let a=new Image;a.src=n+'.webp';return a})
let s={v:[72,85,80,91],xp:0,room:0,wear:0,time:Date.now(),log:[],seen:[0],born:Date.now(),album:[],mute:false}
try{Object.assign(s,JSON.parse(localStorage.doveHome))}catch{}
delete s.look
const places=['阳光客厅','樱花公园','海岛沙滩','星月阁楼','雪夜乐园'],clothes=['原毛','小黄鸭','草莓裙','背带裤','小恐龙'],names=['饱腹','心情','精力','清洁'],colors=['#ffa94e','#ff7985','#8cc769','#68bdeb']
let W,H,D,X=.5,Y=.76,tx=.5,ty=.76,x,y,size,t=0,pose=0,until=0,action='',start=0,icon='',msg='',expiry=0,particles=[],audio,game=null,drag=false,lastPet=-5000
function save(){try{localStorage.doveHome=JSON.stringify(s);return true}catch{return false}}
function tone(){}
function render(){
$('lv').textContent='♥ Lv.'+(1+Math.floor(s.xp/50))+' · '+s.xp+' 亲密度'
$('place').textContent=places[s.room]
$('meters').innerHTML=names.map((n,i)=>'<div><b>'+n+' <span>'+Math.round(s.v[i])+'</span></b><i><em style="background:'+colors[i]+';width:'+s.v[i]+'%"></em></i></div>').join('');save()}
function say(a,d=3000){msg=a;expiry=performance.now()+d}
function log(a){s.log.unshift(new Date().toLocaleTimeString('zh-CN',{hour:'2-digit',minute:'2-digit'})+'　'+a);s.log.length=Math.min(20,s.log.length)}
function tick(){let now=Date.now(),h=Math.max(0,now-s.time)/36e5;s.time=now;s.v=s.v.map((v,i)=>Math.max(0,Math.min(100,v-h*[4,2,s.sleep?-180:2,1.5][i])));render()}
tick();setInterval(tick,15000)
function pop(a,b,z='❤️',n=5){for(let i=0;i<n;i++)particles.push({a,b,z,u:Math.random()*120-60,v:70+Math.random()*100,k:t+Math.random()*320})}
function act(label,reply,v=[],z='💕',p=1,d=2200,xp=2){
tick();s.sleep=false;s.v=s.v.map((a,i)=>Math.max(0,Math.min(100,a+(v[i]||0))));s.xp+=xp;log(label);start=t;until=t+d;action=label;pose=p;icon=z;say(response(label,reply,z),d+600);pop(x,y-size*.62,z,6);render()}
const menus=[
['🥣 喂食',['🍗 鸡肉饭','🥩 牛肉餐','🥕 胡萝卜','🍎 苹果片','🦴 小饼干','💧 喝水']],
['💞 陪伴',['🖐️ 摸摸头','🫂 抱一抱','💗 轻轻安抚','🤝 握手','🎵 哼首歌','🌙 哄睡']],
['🎾 玩耍',['🎾 捡球','🫧 戳泡泡','🔍 找宝藏','🥏 飞盘','🌀 转圈圈','🦋 追蝴蝶']],
['🛁 护理',['🫧 洗泡泡澡','🪮 梳毛','🪥 刷牙','🐾 擦爪爪','💤 睡一觉','🩺 健康检查']],
['👕 衣橱',clothes],['🌳 出门',places]]
$('dock').innerHTML=menus.map(([a],i)=>'<button onclick="menu('+i+')"><u>'+a.split(' ')[0]+'</u>'+a.split(' ')[1]+'</button>').join('')
function closeMenu(){$('shade').hidden=true}
function panel(a){$('shade').hidden=false;$('title').textContent=a;$('grid').innerHTML=$('detail').innerHTML='';$('panel').scrollTop=0}
function tile(a,fn){let el=document.createElement('button');el.innerHTML=a;el.onclick=fn;$('grid').append(el);return el}
function menu(i){if(game)finish();let [a,list]=menus[i];panel(a);list.forEach((label,j)=>{
let el=tile(i<4?'<u>'+label.split(' ')[0]+'</u>'+label.split(' ')[1]:label,()=>{closeMenu();choose(i,j,label)})
if(i>=4){let cv=document.createElement('canvas');cv.width=180;cv.height=i===4?180:115;el.prepend(cv);let ctx=cv.getContext('2d');if(i===4)dog(ctx,j,0,90,178,172);else room(ctx,j,180,115);el.classList.toggle('on',j===(i===4?s.wear:s.room))}
})}
function choose(i,j,label){let [z,l]=label.split(' ')
if(i===0){if(s.v[0]>96&&j!==5)return say('肚皮圆滚滚，等会儿再吃吧！');act('吃饭',j===5?'咕噜咕噜～':'吧唧吧唧，真香！',[[35,32,10,12,8,0][j],5,3],z,1,2500);log(label);save()}
if(i===1){if(j===5)return nap();act(l,['耳朵后面也揉揉～','再抱紧一点点。','有你在，我就安心啦。','把我的小爪子给你！','听着听着，好放松呀。'][j],[0,12,4],z,j===3?3:1);if(j===4)[523,659,784,659,587,523].forEach((f,k)=>setTimeout(()=>tone(f),k*330))}
if(i===2){if(s.v[2]<6)return say('困啦，去护理里睡一觉吧。');if(j===4)return act(l,'看我转个圈！',[-2,8,-3],z,1,1200);begin(j)}
if(i===3){if(j===4)return nap();if(j===5){panel('🩺 今日检查');$('detail').innerHTML=names.map((a,k)=>'<p>'+a+'　'+Math.round(s.v[k])+' / 100　'+(s.v[k]<35?['该吃饭啦','想要抱抱','需要休息','该洗澡啦'][k]:'状态很好')+'</p>').join('');return}act(l,['好多泡泡呀！','毛毛变蓬松啦。','牙齿亮晶晶！','爪爪干干净净。'][j],[0,6,0,[100,20,18,22][j]],z,1,3000)}
if(i===4){s.wear=j;act('换装 · '+label,j?'穿这套拍张照吧！':'还是毛茸茸最舒服。',[0,3],'✨',0)}
if(i===5){s.room=j;if(!s.seen.includes(j))s.seen.push(j);tx=.5;ty=.76;act('来到'+label,['回家啦！','一起看樱花吧。','听，海浪的声音！','陪我数星星吧。','好大的雪花呀！'][j],[0,5],['🌼','🌸','🐚','⭐','❄️'][j],0)}}
function nap(){if(s.sleep)return wake();s.room=3;tx=.5;ty=.76;if(!s.seen.includes(3))s.seen.push(3);act('睡觉','晚安，点我就能叫醒我。',[0,3,10],'💤',2);s.sleep=true;save()}
function wake(){act('睡醒','睡得好香呀！',[0,3,8],'☀️')}
function book(){panel('德芙的成长日记');$('detail').innerHTML='<p>相伴第 '+(1+Math.floor((Date.now()-s.born)/86400000))+' 天　·　探索 '+s.seen.length+'/5 个地方</p><p>再获得 '+(50-s.xp%50)+' 点亲密度就升级啦</p><hr><p>📸 相册 · 保留最近 6 张，点照片保存</p><div id="photos" style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px">'+s.album.map(src=>'<a download="德芙.jpg" href="'+src+'"><img width="100%" style="border-radius:10px" src="'+src+'"></a>').join('')+'</div><hr>'+s.log.slice(0,6).map(a=>'<p>'+a+'</p>').join('')+'<small>进度保存在本浏览器。点地面可以叫德芙过来。</small>'}
function photo(){let cv=document.createElement('canvas');cv.width=Math.min(w.width,1280,1280*W/H);cv.height=cv.width*H/W;cv.getContext('2d').drawImage(w,0,0,cv.width,cv.height);s.album.unshift(cv.toDataURL('image/jpeg',.86));s.album.length=Math.min(6,s.album.length);log('拍了一张照片');tone(980);w.animate([{opacity:.2},{opacity:1}],300);say(save()?'咔嚓！点左上角头像看相册。':'浏览器空间不足，照片仅本次可见')}
function room(g,j,a,b){let im=imgs[j===4?3:0];if(!im.naturalWidth)return;let sw=j===4?1672:787,sh=j===4?941:488,k=Math.max(a/sw,b/sh);g.drawImage(im,(j===4?0:j%2*793+3)+(sw-a/k)/2,(j===4?0:Math.floor(j/2)*495+2)+(sh-b/k)*.65,a/k,b/k,0,0,a,b)}
function dog(g,out,p,a,b,h){let j=out?out-1:p,im=imgs[out?2:1];if(!im.naturalWidth)return;let wide=!out&&p===2?1.28:1;g.drawImage(im,j%2*627,Math.floor(j/2)*627,627,627,a-h*wide/2,b-h*wide*(wide>1?.82:1),h*wide,h*wide)}
function resize(){W=innerWidth;H=document.body.classList.contains("typing")?(window.visualViewport?.height||innerHeight):innerHeight;D=Math.min(devicePixelRatio,2);w.width=W*D;w.height=H*D;c.setTransform(D,0,0,D,0,0)}
onresize=resize;resize()
function symbol(z,a,b,r){c.font=r+'px "Apple Color Emoji","Noto Color Emoji",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(z,a,b)}
function begin(j){s.sleep=false;until=0;game={j,n:0,items:[],goal:j===1?10:3};$('dock').hidden=true;$('exit').hidden=false;round()}
function round(){let g=game;g.items=[];g.moving=false
if(g.j===1)for(let i=0;i<10;i++)g.items.push({x:.13+i%4*.245,y:.34+Math.floor(i/4)*.18})
if(g.j===2){g.secret=Math.floor(Math.random()*3);for(let i=0;i<3;i++)g.items.push({x:.2+.3*i,y:.73})}
if(g.j===5)g.items.push({x:.2+Math.random()*.6,y:.4})
say(['点空地扔球','戳破泡泡','点草丛找宝藏','点空地扔飞盘','','点蝴蝶追它'][g.j]+'　'+g.n+'/'+g.goal,1e6)}
function score(){let g=game;g.n++;tone(530+g.n*50);if(g.n>=g.goal)finish();else round()}
function finish(){if(!game)return;let {n,j,goal}=game;game=null;$('dock').hidden=false;$('exit').hidden=true;tx=.5;ty=.76;if(n)act(menus[2][1][j],n===goal?'挑战成功！再玩一次吧～':'玩得真开心！',[-4,15,-6,-5],'⭐',1,2200,n===goal?10:3);else say('下次再玩吧！')}
function pet(){if(t-lastPet<350)return;lastPet=t;if(s.sleep)return wake();act('摸摸德芙',['再摸摸我的小脑袋～','最喜欢你啦！','好舒服呀～'][Math.floor(Math.random()*3)],[0,5],'💕',1,1450,1)}
w.onpointerdown=e=>{let a=e.clientX,b=e.clientY
if(game){let g=game;if(g.moving)return;if([0,3].includes(g.j)){tx=Math.max(.14,Math.min(.86,a/W));ty=Math.max(.59,Math.min(.8,b/H));g.moving=true;g.launch=t;g.from=[x,y-size*.5];tone(400);return}
let i=g.items.findIndex(q=>!q.used&&Math.hypot(q.a-a,q.b-b)<43);if(i<0)return
if(g.j===2&&i!==g.secret){g.items[i].used=true;pop(a,b,'🍃');tone(250);return}
pop(a,b,'✨');if(g.j===1){g.items.splice(i,1);g.n++;tone(500+g.n*55);if(!g.items.length)finish();else say('戳破泡泡　'+g.n+'/10',1e6)}
else{tx=g.items[i].x;ty=.69;score()}return}
if(Math.abs(a-x)<size*.43&&b>y-size&&b<y+8){drag=true;w.setPointerCapture(e.pointerId);pet()}
else if(!s.sleep){tx=Math.max(.16,Math.min(.84,a/W));ty=Math.max(.65,Math.min(.8,b/H));say(pick(['来啦！','等等我的小短腿！','收到，马上到！','这边有好东西吗？']),1500)}}
w.onpointermove=e=>{let over=Math.abs(e.clientX-x)<size*.43&&e.clientY>y-size&&e.clientY<y+8;w.style.cursor=over?'grab':'pointer';if(drag&&over)pet()}
w.onpointerup=w.onpointercancel=()=>drag=false
onkeydown=e=>{if(e.key==='Escape'){closeMenu();finish()}}
function frame(now){let dt=Math.min(.05,(now-t)/1000);t=now;room(c,s.room,W,H)
for(let i=0;i<33;i++){let a=(i*227+Math.sin(t/2000+i)*28+W)%W,b=(i*113+t*.023)%H;c.globalAlpha=.55;if(s.room===1)symbol('🌸',a,b,12);else{c.fillStyle=s.room===4?'white':'#fff8cf';c.beginPath();c.arc(a,b,1+i%3,0,7);c.fill()}}c.globalAlpha=1
let dist=Math.hypot(tx-X,ty-Y),moving=dist>.005,q=Math.min(1,dt*.62/(dist||1));X+=(tx-X)*q;Y+=(ty-Y)*q
let typing=document.body.classList.contains('typing'),narrow=W<900&&H>560
size=Math.min(H*.42,W*.66)*(Y/.76)**.6;x=X*W;y=Math.min(Y*H,H-(H<550?85:W<850?125:145))
if(!game){
if(typing){y=H-(H>480?117:80);size=Math.max(58,Math.min(size,y-87))}
else if(narrow){y=H-225;size=Math.min(size,Math.max(100,y-233))}
else if(W>=900)x=Math.min(x,W*.68-size*.34)
}
let active=t<until,p=s.sleep?2:game?3:active?pose:0
c.save();c.translate(x,y);c.scale(size,size);let grad=c.createRadialGradient(0,0,0,0,0,.43);grad.addColorStop(0,'#50260c88');grad.addColorStop(1,'#50260c00');c.scale(1,.18);c.fillStyle=grad;c.fillRect(-.5,-.5,1,1);c.restore()
c.save();c.translate(x,y-(moving?Math.abs(Math.sin(t/92))*15:active&&!s.sleep?Math.sin(Math.min(1,(t-start)/480)*Math.PI)*13:0))
if(active&&action==='转圈圈')c.scale(Math.cos((t-start)/1200*6.283),1)
c.rotate(moving?Math.sin(t/92)*.06:0);dog(c,p===2?0:s.wear,p,0,0,size+Math.sin(t/470)*2);c.restore()
if(s.sleep)symbol('💤',x+size*.35,y-size*.66+Math.sin(t/480)*5,32)
if(active&&!s.sleep&&!game){let a=(t-start)/1000;symbol(icon,x+Math.sin(a*5)*size*.19,y-size*(action==='吃饭'?.54:.73)+Math.cos(a*7)*15,Math.min(52,size*.18))}
particles=particles.filter(o=>t-o.k<1050);for(let o of particles){let a=(t-o.k)/1000;if(a<0)continue;c.globalAlpha=Math.max(0,1-a);symbol(o.z,o.a+o.u*a,o.b-a*o.v,24)}c.globalAlpha=1
if(game){let g=game;g.items.forEach((o,i)=>{o.a=o.x*W;o.b=o.y*H+(g.j===2?0:Math.sin(t/420+i)*19);if(g.j===1){c.fillStyle='#d8f9ff88';c.strokeStyle='white';c.lineWidth=2;c.beginPath();c.arc(o.a,o.b,28,0,7);c.fill();c.stroke();symbol('✨',o.a-10,o.b-10,16)}else symbol(o.used?'🍂':g.j===2?'🌿':'🦋',o.a,o.b,52)})
if(g.moving){let a=Math.min(1,(t-g.launch)/480);symbol(g.j===0?'🎾':'🥏',g.from[0]*(1-a)+tx*W*a,g.from[1]*(1-a)+(ty*H-28)*a-Math.sin(a*Math.PI)*H*.28,40);if(!moving&&a===1){pop(x,y-50,'⭐');score()}}}
let bubble=$('say');let line=chatter()
if(bubble.textContent!==line){bubble.textContent=line;document.body.classList.toggle("answered",line===msg&&action==="聊天")}; let bx=game?W/2:Math.max(Math.min(175,W*.45),Math.min(W-Math.min(175,W*.45),x))
bubble.style.left=bx+'px';bubble.style.setProperty('--tip','calc(50% + '+Math.max(-60,Math.min(60,x-bx))+'px - 10px)')
bubble.style.top=(game?Math.max(H*.22,W<850&&H>550?160:86):Math.max(typing?64:narrow?214:H<550?86:148,y-size-15))+'px'
requestAnimationFrame(frame)}
say(pick(['你回来啦！摸摸我吧 ❤️','一听脚步声就知道是你。','我把最软的位置留给你啦。','今天也等到你啦！']),4600);requestAnimationFrame(frame)
