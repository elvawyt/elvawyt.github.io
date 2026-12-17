const garments=new Image();garments.src='items.webp?v=4'
const groups=['上装','下装','帽子','套装'],options=[
['不穿上衣','水手领','樱桃开衫','云朵卫衣','棒球夹克'],
['不穿下装','牛仔短裤','蜜桃纱裙','学院格裙','薄荷泡泡裤'],
['不戴帽子','草莓贝雷帽','雏菊渔夫帽','爪印球帽','红宝石皇冠'],
['原毛','小黄鸭','草莓裙','背带裤','小恐龙']]
function item(g,row,k,x,y,w,h){
if(!k||!garments.naturalWidth)return
const [top,bottom]=[[69,343],[407,680],[752,1046]][row]
g.drawImage(garments,(k-1)*181+2,top/2,177,(bottom-top)/2,x-w/2,y,w,h)}
function dressed(g,look,a,b,h,p=0){
let [top,bot,hat,set]=look
if(set||!top&&!bot&&!hat||p===2)return dog(g,p===2?0:set,p,a,b,h)
g.save();g.translate(a,b);g.scale(h/627,h/627)
dog(g,0,p===1||p===3?1:0,0,0,627)
g.translate(-313.5,-627) // Garment coordinates use the top of the sprite, not its feet.
g.shadowColor='#4e220f44';g.shadowBlur=3;g.shadowOffsetY=2
item(g,0,top,318,301,368,bot?178:209)
item(g,1,bot,317,442,bot===2||bot===3?408:337,bot===2?132:121)
if(hat){g.translate(p?316:307,p?61:64);g.rotate(p?.06:-.14);let width=[0,264,320,270,203][hat];item(g,2,hat,0,hat===4?-108:-99,width,hat===4?145:175)}
g.restore()}
function wardrobe(){
panel('德芙的衣橱')
const original=[...(s.look||[0,0,0,s.wear])]
let look=original.slice(),tab=look[3]?3:0
$('detail').innerHTML='<div id="studio"><canvas width="410" height="430" id="mirror"></canvas><small id="fitLabel" role="status"></small><div id="tabs"></div><div id="rack"></div><div id="buttons"><button id="clearLook">还原</button><button id="shuffle">随机搭配</button><button id="dressUp">穿好啦</button></div></div>'
const mirror=$('mirror'),rack=$('rack'),tabs=$('tabs'),status=$('fitLabel')
const desc=()=>look.map((n,i)=>n?options[i][n]:'').filter(Boolean).join(' · ')||'原毛'
let persisted=true
function apply(){
s.look=look.slice();s.wear=look[3];s.sleep=false;until=0;persisted=save();draw();tone(650)}
function draw(){
if(mirror!==$('mirror'))return
let ctx=mirror.getContext('2d');ctx.clearRect(0,0,410,430);dressed(ctx,look,205,420,371)
status.textContent=desc()+(persisted?' · 点选即穿':' · 未能保存到浏览器')
let asset=tab===3?imgs[2]:garments
if(!asset.naturalWidth){
status.textContent=asset.complete?'图片未加载，点这里重试':'正在加载衣服…'
if(asset.complete){let retry=document.createElement('button');retry.textContent='重新加载';retry.onclick=()=>{asset.src=asset.src.split('?')[0]+'?retry='+Date.now();draw()};status.append(retry)}
}
for(let [i,el] of Array.from(tabs.children).entries())el.className=i===tab?'chosen':''
for(let [k,el] of Array.from(rack.children).entries()){
let cv=el.firstChild,g=cv.getContext('2d');g.clearRect(0,0,142,125)
if(tab===3)dog(g,k,0,71,122,120)
else if(k)item(g,tab,k,71,14,130,97)
else{g.fillStyle='#ad8968';g.font='50px sans-serif';g.fillText('∅',50,79)}
let selected=look[tab]===k&&!(tab===3&&look.slice(0,3).some(Boolean))
el.className=selected?'chosen':'';el.setAttribute('aria-pressed',String(selected))
el.disabled=!!k&&!asset.naturalWidth
}}
function show(i){
tab=i;rack.replaceChildren()
options[i].forEach((name,k)=>{
let el=document.createElement('button'),cv=document.createElement('canvas');cv.width=142;cv.height=125
el.append(cv,name)
el.onclick=()=>{if(i===3)look=[0,0,0,k];else{look[3]=0;look[i]=k}apply()}
rack.append(el)})
draw()}
groups.forEach((name,i)=>{let el=document.createElement('button');el.textContent=name;el.onclick=()=>show(i);tabs.append(el)})
$('clearLook').onclick=()=>{look=original.slice();show(look[3]?3:0);apply()}
$('shuffle').onclick=()=>{look=[1,2,3].map(()=>1+Math.floor(Math.random()*4)).concat(0);show(0);apply()}
$('dressUp').onclick=()=>{closeMenu();if(look.join()!==original.join())act('换装 · '+desc(),look.some(Boolean)?pick(['快拍一张，我保证不眨眼！','我转过来，你看合身吗？','今天穿这身去哪儿呀？',desc().split(' · ').pop()+'！我喜欢这个。']):'毛茸茸的我回来啦！',[0,3],'✨',0)}
for(let im of [garments,imgs[1],imgs[2]]){im.onload=draw;im.onerror=draw}
show(tab)}
let historyLines=[],idleUntil=0,idleText=''
function pick(arr){let list=arr.filter(x=>!historyLines.includes(x));if(!list.length)list=arr.filter(x=>x!==historyLines.at(-1));if(!list.length)list=arr;let v=list[Math.floor(Math.random()*list.length)];historyLines.push(v);historyLines=historyLines.slice(-10);return v}
const scenes=[
['地毯上这块阳光，分你一半。','刚才窗外有只鸟，真的！','沙发底下好像还有颗球。','你坐这儿，我靠着你。','门口那双拖鞋自己跑歪了。'],
['有片花瓣落在我鼻尖了！','那棵树，我昨天闻过。','要不要比比谁先跑到栅栏？','草地软软的，适合打滚。','我可以带一朵花回家吗？'],
['浪又来追我的脚丫了！','沙滩上两串脚印，一串是你。','这颗贝壳像我的小耳朵。','我挖坑，你来藏宝藏！','海风把我的刘海吹乱啦。'],
['星星灯还亮着呢。','你先讲故事，我负责听。','枕头给你，毯子给我。','今晚月亮像一块圆饼干。','我给你留了被窝的位置。'],
['刚刚那片雪，落嘴里就没了。','脚印像不像一排小梅花？','想坐那个亮闪闪的摩天轮！','雪地里藏球有点难找诶。','我的鼻尖冰冰的，碰一下？']]
const reactions={
'摸摸德芙':['再往左一点点…对啦！','这只耳朵也要揉揉。','你的手怎么这么暖呀？','再摸五秒，好不好？','我都舒服得眯起眼了。','我拿小鼻子碰碰你。','不许停，换我蹭蹭你！','尾巴快摇出风啦！'],
'摸摸头':['头顶的卷毛都被你揉开啦。','再挠挠下巴嘛。','就是这里，别动！'],
'抱一抱':['我把下巴搁你肩上啦。','听见你的心跳了。','你今天也需要一个抱抱吗？'],
'轻轻安抚':['陪我坐一小会儿吧。','靠着你就不怕啦。','我慢慢放松下来啦。'],
'握手':['换另一只爪爪！','拉钩，明天还要一起玩。'],
'哼首歌':['副歌我也会，汪汪～','再唱一遍最后那句。'],
'洗泡泡澡':['咦，鼻子上有泡泡！','我要甩水啦，快躲开！'],
'梳毛':['轻点，耳朵后面有个小结。','蓬松度又加了一倍！'],
'刷牙':['张嘴，啊——','笑一个，看看白不白？'],
'擦爪爪':['还有后面两只呢！','痒痒的，嘿嘿。'],
'睡醒':['我梦到会飞的骨头了！','伸个懒腰，陪你去玩。'],
'睡觉':['给我掖掖小被子。','梦里见，点我就醒啦。'],
'转圈圈':['尾巴怎么总跑在我后面？','刚才那圈看清了吗？']}
function response(label,reply,z){
if(label==='吃饭')return pick([reply,...({'💧':['咕嘟一口，胡子湿啦！','喝完水，去散步吗？'],'🍗':['我闻到鸡肉啦！','饭粒沾到鼻子了没？'],'🥩':['牛肉！今天过节吗？','这碗我能舔得照镜子。'],'🍎':['咔嚓，苹果真脆。','还有一片藏在你手里吗？'],'🥕':['咔哧咔哧，听到没？','橙色的小脆棒！'],'🦴':['先闻一下，再一口吃掉。','这块饼干刚好一口！']}[z]||[])])
if(label.startsWith('来到'))return pick([reply,...scenes[s.room]])
if(label.includes('挑战'))return reply
if(reply.startsWith('挑战成功'))return pick([reply,'赢啦！我们好有默契。','下次还能这么快吗？'])
return reactions[label]?pick([reply,...reactions[label]]):reply}
function chatter(){
if(t<expiry){idleUntil=0;return msg}
if(t<idleUntil)return idleText
idleUntil=t+10500
let [food,mood,energy,clean]=s.v
let pool=s.sleep?['呼噜呼噜… 点我醒来','梦里也在追球…','再睡一分钟… 💤']:food<28?['我的碗好像空了诶。','听见没？肚子在唱歌。','厨房是不是有香味？']:energy<25?['眼皮有一点重了…','去阁楼眯一小会儿吧。','先让我把头靠一下。']:clean<30?['爪子上有点泥。','想洗个香香的泡泡澡。','给我梳梳毛吧。']:mood<40?['你能抱抱我吗？','今天想离你近一点。','陪我玩一局吧。']:[...scenes[s.room],'你一看我，我就想摇尾巴。','摸摸我嘛，就一下。','要不要试试扔个球？','你去哪儿我都跟着。',new Date().getHours()<12?'早呀，今天先玩什么？':'今天有什么开心的事？']
return idleText=pick(pool)}
