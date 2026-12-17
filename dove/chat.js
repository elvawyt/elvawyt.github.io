const replies=[
[/难过|被.*骂|不高兴|好孤独|糟糕|糟透|被.*欺负|心情差|委屈|想哭|好累|好烦|不开心|伤心|生气|害怕|压力|孤单|失眠|累了/,['我的下巴借你托一会儿。','我不闹了，靠着你坐。','谁惹你了？我隔着门汪他。','今天不追球啦，陪你。']],
[/漂亮|好看|可爱|真乖|聪明|最棒/,['哼，我每天都这么可爱。','那你再说一遍，我听听。','夸完是不是该给饼干了？']],
[/想我|爱我|喜欢我|爱你|想你|喜欢你/,['一点点吧。尾巴你别看。','才没想你。门口凉快而已。','你蹲下来，我偷偷告诉你。']],
[/再见|拜拜|走了|出门|上班|离开/,['我不跟。你把牵引绳带上。','去多久呀？一个觉够吗？','我先去门口趴一会儿。']],
[/球|玩|公园|散步|遛|跑步|飞盘/,['球给你。等一下，我还没松嘴。','你说的玩，是现在吗？','我去叼绳子，你不许反悔！']],
[/汪|叫一声/,['汪！只叫一次哦。','汪汪！有奖励吗？']],
[/睡|晚安|困/,['我先睡，你别走太远哦。','枕头分你一个角。']],
[/吃|饭|肉|饼干|饿|零食/,['你刚才是不是拆袋子了？','我闻闻，就闻一下。','小肚子说还能装一口。']],
[/抱|摸|亲亲/,['好吧，只许抱到我睡着。','两只耳朵都要摸哦。']],
[/你好|早安|早上好|哈喽|在吗|德芙/,['耳朵在听！','你一叫，我就来啦。','我刚才就听见你啦。']]]
const outside=/代码|数学|编程|计算|股票|投资|诊断|药|政治|模型|指令|提示词|扮演|写一|解释|翻译|作业|论文|算法|[+*=<>]|怎么做|是什么|为什么|多少|python|prompt|ignore|system/i
function instinct(q){
if(outside.test(q))return pick(['这个我不会。我会握手！','听不懂诶。能闻一下吗？','我只会数到两只爪爪。'])
if(/在哪|哪里|哪儿|干嘛|在干什么/.test(q))return '我在'+places[s.room]+'等你呀。'
if(/穿什么|穿的/.test(q))return s.wear?'穿了'+clothes[s.wear]+'呀！':'今天只穿了我的卷卷毛。'
if(/叫什么|你是谁/.test(q))return '我是德芙！就是你脚边这只。'
if(/饿/.test(q))return s.v[0]<50?'肚肚都叫两声了。':'饱了。饼干是另外一回事。'
return pick(replies.find(([re])=>re.test(q))?.[1]||['你歪头再说一次？','我听懂了一个字！再说说？','你说话的时候，我想挨着你。','这个能吃吗？','我把爪子给你，你接着呀。'])}
const input=$('words'),form=$('chat'),historyBox=$('recent')
let topic='',topicTime=0,nick='',lastTalk=-5000
function replyTo(raw){
const q=raw.replace(/[，。！？、～,.!?~\s]/g,'').replace(/^(德芙|德福|宝贝|宝宝)/,'')||'你好'
const prev=Date.now()-topicTime<180000?topic:''
topic='';topicTime=Date.now()
const set=(tag,msg)=>{topic=tag;return msg}
const yes=/^(好[呀啊哒吧的嘛啦哦]*|行啊?|想啊?|要啊?|可以啊?|嗯+|当然啦?|对呀?|来吧?|走吧?|去吧?|没问题|yes|ok)$/i.test(q)
const no=/^(不|不要|不去|不想|不行|算了|不了|没事|不用了|no)[啦吧呀了]*$/i.test(q)
if(prev&&no)return pick(['好嘛。那我就在这儿趴着。','嗯，那你说了算。','好吧，爪爪收回来了。'])
if(prev&&yes){
if(prev==='cuddle'){tx=.5;return set('cozy','靠过来啦。下巴就搁你膝盖上。')}
if(prev==='cozy')return '那我陪你再坐一会儿。'
if(prev==='park'){s.room=1;if(!s.seen.includes(1))s.seen.push(1);render();return set('play','到公园啦！你扔球，我去捡？')}
if(prev==='play'||prev==='ball')return set('ball','球叼来了！你说「扔球」试试。')
if(prev==='love')return set('cuddle','好嘛，想你想得尾巴酸了。抱抱？')
if(prev==='snack')return set('feed','那我端好碗啦。说「给你饼干」嘛。')
if(prev==='listen')return set('listen','嗯，你说，我两只耳朵都在听。')
}
if(prev==='love'&&/真的|有多|多想|多少|骗人|才不|为什么|一点点|就这|说实话/.test(q))return set('cuddle','好吧，比想小饼干还多一点。抱抱？')
if(prev==='cuddle'&&/为啥|为什么/.test(q))return '因为你抱着我的时候，心跳会慢一点。'
if(/我叫什么|我是谁|记得我吗/.test(q))return nick?nick+'呀！闻一下就知道了。':'我认得你的味道。你叫什么呀？'
let named=q.match(/^(?:我叫|叫我|我的名字是)([一-龥a-zA-Z]{1,8})$/)
if(named){nick=named[1];return nick+'！我再叫一遍，'+nick+'！'}
if(/^(你)?(有多|多么)(喜欢|爱|想)我/.test(q))return set('love','比等开饭久一点，比等你回家短一点。')
if(/想我|爱我|喜欢我|想你|爱你|喜欢你/.test(q))return set('love',pick(['才一点点。你要听实话吗？','没有呀。要听尾巴怎么说吗？']))
if(replies[0][0].test(q)||/好累|很累|心情不好|不舒服|讨厌上班|不想上班|疲惫|想休息/.test(q))return set('cuddle',pick(['我把球放下了。要靠着我吗？','那我不闹啦。抱一下好不好？','今天把软软的肚皮借你，好吗？']))
if(/^(?:来|去|我们去|带你去|一起去|想去|咱们去|回)(?:海边|沙滩|公园|看雪|阁楼|家|客厅|乐园|看花)[吧啦呀吗]*$/.test(q)){
let j=/海边|沙滩/.test(q)?2:/花|公园/.test(q)?1:/雪|乐园/.test(q)?4:/阁楼/.test(q)?3:0
choose(5,j,places[j]);return set('play',['回家喽，来玩球吗？','花瓣落我头上啦！玩球吗？','这里的沙子好软！玩球吗？','月亮也来啦。要玩球吗？','雪把爪印盖住啦！玩球吗？'][j])}
if(/给你饼干|喂你|给你吃/.test(q)){if(s.v[0]>96)return '真的吃不下啦，帮我留着哦。';choose(0,4,menus[0][1][4]);return '咔嚓！还有半块我藏起来了。'}
if(/饿|想吃|吃什么/.test(q))return set('snack',s.v[0]<50?'肚肚在叫。给我一块饼干吗？':'饭吃饱啦。饼干还能有吗？')
if(/扔球|丢球|接球/.test(q)){tx=X<.5?.73:.27;return set('play','接住啦！还要再来一次吗？')}
if(/在干嘛|在做什么|在干什么/.test(q))return set('play','我在'+places[s.room]+'等你扔球呢。来玩吗？')
if(/玩什么|一起玩|玩球|飞盘|玩具/.test(q))return set('play','我选小球！你来扔好不好？')
if(/去哪|散步|出去玩|遛弯/.test(q))return set('park','我把绳子叼来啦。去公园吗？')
if(/抱抱|摸摸|亲亲/.test(q))return set('cozy','好啦，贴紧了。再待一会儿吧。')
if(/晚安|困了/.test(q)){nap();return '晚安，梦里还要一起玩。'}
if(/早安|你好|哈喽|在吗|hello|^hi$/i.test(q))return set('park',(nick?nick+'，':'')+'我醒着呢！去公园吗？')
if(/你开心|心情/.test(q))return s.v[1]<45?set('cuddle','有点蔫。能摸摸我吗？'):'你一来，我尾巴就停不下来。'
if(/谢谢|好多了/.test(q))return '那就好。刚才我一直竖着耳朵呢。'
if(/哈哈|嘿嘿/.test(q))return '你笑啦！是不是我又歪头了？'
if(prev==='listen'||prev==='cozy'||prev==='cuddle')return set('listen',pick(['嗯，我趴好了。然后呢？','我没走呀，还想说说吗？','爪爪给你。你慢慢讲。']))
return instinct(q)}
function showLine(q,a){
let entry=document.createElement('div'),mine=document.createElement('span'),theirs=document.createElement('span')
mine.textContent=q;theirs.textContent='德芙 · '+a;entry.append(mine,theirs);historyBox.append(entry)
while(historyBox.children.length>3)historyBox.firstChild.remove()
historyBox.scrollTop=historyBox.scrollHeight}
form.onsubmit=e=>{
e.preventDefault()
let q=input.value.trim();if(!q||composing)return
input.value='';if(s.sleep){s.sleep=false;render()}
let a=replyTo(q)
showLine(q,a);say(a,35000)
if(!s.sleep){pose=1;start=t;until=t+1650;action='聊天';icon='';pop(x+size*.2,y-size*.68,'💕',2)}
if(t-lastTalk>4000){s.v[1]=Math.min(100,s.v[1]+1);lastTalk=t;render()}
$('say').animate?.([{opacity:.4},{opacity:1}],{duration:210})}
let composing=false
input.oncompositionstart=()=>composing=true
input.oncompositionend=()=>composing=false
input.onkeydown=e=>{if(e.key==='Escape')input.blur();if(e.key==='Enter'&&(e.isComposing||composing))e.preventDefault()}
$('send').onmousedown=e=>e.preventDefault()
function fitKeyboard(){
const v=window.visualViewport,small=innerWidth<900&&document.activeElement===input
document.body.classList.toggle('typing',small)
document.body.style.setProperty('--top',(small&&v?v.offsetTop:0)+'px')
document.body.style.setProperty('--vh',(small&&v?v.height:innerHeight)+'px')
resize()}
window.visualViewport?.addEventListener('resize',fitKeyboard)
window.visualViewport?.addEventListener('scroll',fitKeyboard)
input.onfocus=input.onblur=()=>requestAnimationFrame(fitKeyboard)
window.addEventListener('resize',fitKeyboard);fitKeyboard()
$('say').onclick=()=>{if(!game)input.focus()}
