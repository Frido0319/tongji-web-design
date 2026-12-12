const topics=[
  [
    "早高峰，要开几个窗口？",
    "排队论",
    "社区门诊",
    "和小林一起值班，点击窗口切换开关，按分钟试营业。排队的人会按到达顺序走向空闲窗口。",
    "十人每隔两分钟来一人，办理需五分钟。关闭忙碌窗口时先办完手头一单。窗口分钟是每分钟实际开着或正在办理的窗口数之和。",
    "多开窗口可以缩短等待，也要有足够的值班人员。这里模拟挂号办理，不涉及分诊。实际客流和办理时长会波动。"
  ],
  [
    "快递，先送哪一家？",
    "路径优化",
    "快递驿站",
    "在沙盘上点四个地址规划路线，或进入驾驶室逐路口转向。试试封路后多绕了多远。",
    "每条街长 100 米。先从每个站点逐层搜索可达路口，绕开封闭路段，再比较四个地址的 24 种排列，计算含返程的总距离。",
    "送达顺序和道路条件都会影响里程。这里仅按街区距离计算，未考虑装卸耗时、实时拥堵或预约时间。"
  ],
  [
    "下一班车，还上得去吗？",
    "运力规划",
    "地铁车站",
    "在时刻表上点亮最多七个发车点，播放早高峰。列车每次最多接走 100 人。",
    "先让当分钟的乘客进站，再按时刻表发车。可切换平稳客流与短时高峰。柱高表示每分钟结束时的候车人数，红色代表超过 100 人。",
    "增加班次能缓解拥挤，也需要车辆和司机。三十分钟末的人数受最后一次发车时刻影响，折线上的峰值同样值得看。"
  ],
  [
    "打几折，面包才不浪费？",
    "库存管理",
    "街角超市",
    "开门前可补货一次。今晚有三批顾客，点击价签定价，卖完一轮再决定下一轮。",
    "三轮原价需求分别为 6、4、2 个。每降价一元，三轮需求分别增加 1、2、3 个。每轮销量不超过余货，收入按各轮实际售价累加。",
    "少浪费与多收入有时不能同时满足。这里的需求是示例，未扣除进货成本，销售额不等于利润。"
  ],
  [
    "一万元，怎样送到家门口？",
    "资源配置",
    "公益中心",
    "十笔经费，每笔 1,000 元。先和周阿姨谈谈。点击食堂或接送车派发经费，可以收回重分。",
    "一次助餐补贴 25 元，一次出行补贴 100 元。日常需求分别是 240 和 60 人次，出行高峰改为 200 和 70 人次。服务量不能超过各自的需求。",
    "两种服务的成本不同，只看总人次会忽视出行困难的居民。可以尝试让两类需求的满足比例尽量接近。"
  ],
  [
    "哪道工序拖慢了生产？",
    "瓶颈分析",
    "小小工厂",
    "先点一个工位选人，再点另一个工位调入。试着安排一批停机检修，看看零件堆在哪里。",
    "每十分钟结算一批，每人能裁切 2 件、组装 1 件或包装 3 件。同一批按顺序流转，上一步没交来的零件不能加工，剩下的留到下一批。",
    "只给最快的工序加人，可能一件也不能多做。这里假设员工都能换岗，忽略换岗学习、开机准备和中途停顿。"
  ]
]
const goals=['办完十人，平均等待不超过 1 分钟，最多用 60 个窗口分钟。','完成四单并回站，实际里程等于当前路网的最短里程。','30 分钟内最多用 7 班车，收班时不超过 50 人等待，任何一分钟结束后不超过 100 人。','三轮售卖共收入至少 150 元，剩余不超过 2 个。','发完十笔经费，两类服务都覆盖至少八成需求。','开工一小时，包装至少 18 件，半成品积压不超过 6 件。']
let timer=null
const completed=new Set()
function check(ok){
 const i=Number(location.hash.slice(1))-1
 if(ok)completed.add(i)
 $('goal').innerHTML='<b>'+(ok?'✓ 挑战完成':'试一试')+'</b>　'+goals[i]
 $('goal').classList.toggle('done',ok)
}
const $=id=>document.getElementById(id),page=$('page')
const list=()=>topics.map(([q,m,l],i)=>`<a class="row" href="#${i+1}"><span class="num">${completed.has(i)?"✓":"0"+(i+1)}</span><strong>${q}</strong><small>${l}　/　${m}</small><i>↗</i></a>`).join('')
function route(){
 stopTour()
 document.querySelectorAll("dialog[open]").forEach(d=>d.close())
 leaveView()
 clearInterval(timer)
 const key=location.hash.slice(1)||'home'
 document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('on',a.hash==='#'+key))
 document.title=(topics[+key-1]?.[2]||'街区漫游')+' · 经济工程物语 · 上海的一天'
 if(key==='about')page.innerHTML=`<article class="wrap about"><div class="kicker">考察手记　/　关于专业</div><h1>上海的一天，为什么需要经济工程？</h1><p>一列车能坐多少人，是工程问题。要不要为早高峰多开两班，还得知道谁在等车、要等多久，以及车辆和司机从哪里来。经济工程把这些问题放在一起考虑。</p><h2>从一张时刻表开始</h2><p>在地铁站，选择平稳客流，每分钟进站 25 人。每 5 分钟来一班车，就有 125 人争取 100 个位置。把发车点改为每隔 4 分钟一次，每班刚好接走这段时间新来的人。现实中还要为客流波动留出余地。</p><a class="btn" href="#3">去站台验证 →</a><h2>谁的需要容易被遗漏？</h2><p>如果社区只追求服务人次，单次费用较低的助餐很容易得到优先考虑。可对一位出行困难的居民来说，能否坐车到服务中心同样重要。选择用什么指标评估方案，也会改变资源的去向。</p><a class="btn" href="#5">试着分配一万元 →</a><h2>关于这次街区考察</h2><p>青溪路是以上海为灵感设计的虚构街区，六个场景采用自拟数据，保留了便于验算的规则。你可以改动条件，比较结果，再思考模型省略了什么。所有计算都在浏览器本地完成。</p><a href="#home">← 回到街区</a></article>`
 else if(key==='list')page.innerHTML='<div class="wrap"><div class="kicker">街区指南</div><h1>六个生活实验</h1>'+mapHtml()+'<p>本次已完成 '+completed.size+' / 6 站，刷新后重新开始。</p>'+list()+'</div>'
 else if(/^[1-6]$/.test(key))lab(+key-1)
 else promenade()
 window.scrollTo(0,0)
}
const lessons=[
 ['让十位居民少排队，也别让窗口一直空着。',[
 ['第一位居民到了','现在只开了 1 号窗。让时间走一分钟，看看谁开始办理。','推进 1 分钟','step'],
 ['一笔业务要五分钟','1 号窗还在忙。再走一分钟，第二位居民就来了。','再过 1 分钟','step'],
 ['有人排队了','点开 2 号窗，给下一位居民腾出位置。','打开 2 号窗','w1']],
 '按「下一步」推进一分钟，或按「播放」连续营业。留意队尾，空闲时再点一次窗口就能关闭。'],
 ['送完四单再回站，试着少绕几条街。',[
 ['从驿站出发','先选乙作为第一站，看看路线从哪里开始。','第一站 · 乙','p2'],
 ['再接一单','接着去甲。选点的先后顺序会改变总路程。','第二站 · 甲','p1'],
 ['换个顺序试试','撤销只会去掉最后一站，乙仍然保留。','撤销甲站','undo']],
 '依次选完剩下三站，按「播放」跑完全程。比较实际里程和最短里程。'],
 ['安排七班地铁，尽量别让乘客挤满站台。',[
 ['先看默认班次','第一班车第 5 分钟才到。每分钟进站 25 人，一班只能载走 100 人。','查看时刻表','map'],
 ['提前一分钟','绿色数字代表有车。先取消第 5 分钟的班次。','取消第 5 分钟','m5'],
 ['把首班移到第 4 分钟','这时正好有 100 人，第一班可以全部接走。','选中第 4 分钟','m4']],
 '点绿色数字取消班次，点空位加车。排好后按「播放」，观察哪一分钟人最多。'],
 ['三批顾客，卖掉面包的同时尽量多赚些钱。',[
 ['今天有 24 个面包','先按每个 10 元卖给第一批顾客，看看能卖掉几个。','按 10 元卖一轮','sell'],
 ['卖出 6 个，收入 60 元','还剩 18 个。试着降到 8 元，看看第二批顾客的需求。','改价为 8 元','v8'],
 ['改价还没有成交','接待下一批顾客，观察货架和收入的变化。','接待第 2 批','sell']],
 '还剩最后一批顾客。选择单价再接待，尽量少留库存。也可以退回一轮比较收入。'],
 ['把一万元分给助餐和出行，让两边都有人照顾。',[
 ['每次分一千元','先给助餐一笔，可以支持 40 次送餐。','给助餐一千元','a0'],
 ['再看看出行','同样一千元，可以支持 10 次接送。','给出行一千元','a1'],
 ['分配可以反悔','试着收回助餐经费，观察覆盖率的变化。','收回助餐一千元','d0']],
 '用「派发」和「收回」调整两边经费。比较覆盖率，把钱用完，让两边都达到八成。'],
 ['调整六个人的分工，让产品顺利通过三道工序。',[
 ['找出最忙的工位','包装每人每批能做 3 件，组装只能做 1 件。先从包装调出一人。','选择包装岗','s2'],
 ['把人调去组装','再选接收岗位。两次点击才完成一次调动。','调入组装岗','s1'],
 ['试产一批','看裁切、组装和包装之间有没有半成品堆积。','生产第一批','step']],
 '按「下一步」逐批观察，或按「播放」连续生产。哪个工位前积压最多，就考虑给它增派人手。']
]
function teach(i){
 const [aim,steps,finish]=lessons[i],labPage=page.querySelector('.lab')
 let n=0,originalView=flat
 labPage.classList.add('learning')
 $('stage').inert=true
 function exit(){
  labPage.classList.remove('learning')
  if(flat!==originalView)$('mode').click()
  $('stage').inert=false
  $('guide').replaceChildren()
  $('help').focus({preventScroll:true})
 }
 function show(){
  const [title,text,label,key]=steps[n]||['现在轮到你了',finish,'继续挑战']
  $('guide').innerHTML='<div class="kicker">'+(key?'跟我做　'+(n+1)+' / 3':'✓　练习完成')+'</div><h2>'+title+'</h2><p>'+text+'</p><button id="tryIt">'+label+'</button>'+(key?'<button id="skip">跳过教程</button>':'')
  if(key)$('skip').onclick=exit
  $('tryIt').onclick=()=>{
   if(!key){exit();return}
   if(key==='map'){if(!flat)$('mode').click()}
   else trigger(key)
   n++;show();$('tryIt').focus({preventScroll:true})
  }
 }
 show()
}

function lab(i,guide=!seen.has(i)){
 seen.add(i);leaveView();roomIndex=i;roomCam=defaultCam(i)
 clearInterval(timer);timer=null
 const [q,m,l,intro,method,why]=topics[i]
 page.innerHTML=`<article class="wrap lab"><div class="between"><a href="#home">← 回到街区</a><button id="mode" class="mode">视角</button><span class="kicker">0${i+1}　${l}</span></div><h1>${q}</h1><p>${lessons[i][0]}</p><div class="labgrid"><div class="stage" id="stage"></div><div class="panel"><section id="guide" aria-live="polite"></section><div id="goal"></div><button id="talk">对话 · ${["值班员小林","快递员阿杰","站务陈师傅","店员阿宁","居民周阿姨","车间老方"][i]}</button><div id="control"></div><div class="result" aria-live="polite" id="result"></div><button id="help">重玩教程（重置本局）</button><button id="reset">↺　重新试验</button></div></div><details><summary>玩法与原理 · ${m}</summary><p>${intro}</p><div class="notes"><div><h2>${m} · 怎么算</h2>${method}</div><div><h2>回到生活里</h2>${why}</div></div></details><div class="between end"><a href="#list">街区地图</a><a class="btn primary" href="#${i===5?'about':i+2}">${i===5?'阅读考察手记':'下一站 · '+topics[i+1][2]} →</a></div></article>`
 $('talk').onclick=()=>{if(timer)trigger('play');conversation(i)}
 $('reset').onclick=()=>lab(i)
 ;[queue,delivery,metro,bread,fund,factory][i]()
 $('help').onclick=()=>{lab(i,true);window.scrollTo(0,0)}
 if(guide)teach(i)
}
function scene(svg,headline,note){
 lastSvg=svg;showView()
 $('result').innerHTML='<b>'+headline+'</b>'+note
}
function showView(){
 $('mode').textContent=flat?'进入 3D':'平面视图'
 $('mode').onclick=()=>{flat=!flat;leaveView();$('stage').innerHTML='';showView();if(flat)document.querySelectorAll('#stage [data-act]').forEach(g=>{g.onclick=()=>trigger(g.dataset.act);g.onkeydown=e=>{if(e.key==='Enter')g.onclick()}})}
 if(!flat){if(!$('indoor'))startRoom();return}
 $('stage').innerHTML='<svg viewBox="0 0 680 420" role="group" aria-label="实验示意图">'+lastSvg+'</svg>'
}
const wood='#955a3b',mint='#b1d4be',paper='#fff8df'
const act=(id,text,on=false,disabled=false)=>`<button data-act="${id}" aria-pressed="${on}" ${disabled?'disabled':''}>${text}</button>`
const hit=(id,title,art)=>`<g class="hit" role="button" tabindex="0" aria-label="${title}" data-act="${id}"><title>${title}</title>${art}</g>`
const fx=(style,a)=>'<g class="'+style+'">'+a+'</g>'
const sign=(x,y,w,t,c=ink)=>rect(x,y,w,38,c,5)+label(x+w/2,y+26,t,19,cream)
const box=(x,y,c=gold)=>rect(x,y,27,23,wood,2)+rect(x,y,26,20,c,2)+rect(x+10,y,6,10,cream)
const wall=(c,t,r)=>rect(0,0,680,420,c)+rect(0,0,680,54,ink)+label(122,35,t,22,cream)+label(523,35,r,20,cream)+rep(8,j=>rect(8+j*85,60,79,5,'#ffffff66'))
const floor=(y,c='#e3cea2')=>rect(0,y,680,420-y,c)+rep(18,i=>path('M'+(i*50-100)+' '+y+'l-80 210','none','#0001'))+rep(5,i=>rect(0,y+i*42,680,2,'#0001'))
const row=s=>'<div class="choices">'+s+'</div>'
function bind(html,fn){
 const focus=document.activeElement?.dataset.act
 $('control').innerHTML=html
 document.querySelectorAll('[data-act]').forEach(b=>{
  b.onclick=()=>fn(b.dataset.act)
  if(b.tagName==='g')b.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();fn(b.dataset.act)}}
  if(focus===b.dataset.act&&b.tagName==='BUTTON')b.focus({preventScroll:true})
 })
}
function pace(done,step,draw,ms=850){
 const stop=()=>{clearInterval(timer);timer=null}
 return {
 buttons:()=>row(act('play',done()?'已结束':timer?'Ⅱ 暂停':'▶ 播放',!!timer,done())+act('step','下一步',false,done())),
 run(k){
  if(!['play','step'].includes(k))return false
  if(k==='step'||timer){stop();if(k==='step'&&!done())step();draw()}
  else if(!done()){timer=setInterval(()=>{step();if(done())stop();draw()},ms);draw()}
  return true
 },stop}
}
function queue(){
 let t=0,open=[true,false,false],busy=[null,null,null],line=[0],served=0,cost=0,wait=0
 function assign(){
  busy.forEach((b,i)=>{if(!b&&open[i]&&line.length){let id=line.shift();busy[i]={id,end:t+5};wait+=t-id*2}})
 }
 function step(){
  assign();cost+=busy.filter((b,i)=>b||open[i]).length;t++
  busy.forEach((b,i)=>{if(b&&b.end<=t){busy[i]=null;served++}})
  if(t<20&&t%2===0)line.push(t/2)
  assign()
 }
 const clock=pace(()=>served===10,step,draw,520)
 function draw(){
  let a=wall('#a1cbbc','社区挂号大厅',''+String(8+Math.floor(t/60)).padStart(2,"0")+":"+String(t%60).padStart(2,'0')+'　已办 '+served+' / 10')+floor(227)
  a+=rep(3,j=>{
   let b=busy[j],x=30+j*211
   return group(x,81,hit('w'+j,'切换窗口 '+(j+1),rect(0,0,193,149,ink,5)+rect(5,5,183,139,'#91b2b3')+sign(6,5,181,'0'+(j+1)+'　'+(open[j]?'开放':b?'办完关闭':'关闭'),open[j]?green:wood)+(open[j]||b?person(97,112,1,1.4):rep(7,k=>rect(6,46+k*9,181,8,'#566b73')))+rect(-5,104,203,13,wood)+rect(4,117,185,30,cream)+label(96,139,b?'还需 '+(b.end-t)+' 分钟':open[j]?'可办理':'暂停服务',17)))+(b?fx(b.end-t===5?'arrival':'',person(x+61,278,b.id,1.45)):'')
  })
  a+=rect(20,302,640,99,'#f7eacf',10)+label(81,355,'等候区',20)+rep(10,i=>rect(146+i*50,373,35,6,'#b99362'))+line.map((v,i)=>person(163+i*50,370,v,1.25)).join('')
  if(!open.some(Boolean)&&busy.every(b=>!b))clock.stop()
  const end=served===10,n=served+busy.filter(Boolean).length
  live={t,open,busy,line,served,updated:performance.now()}
  scene(a,'排队 '+line.length+' 人 · 办完 '+served+' 人','已叫号平均等待 '+(n?(wait/n).toFixed(1):'0')+' 分钟，累计 '+cost+' 窗口分钟。'+(end?'本轮结束。':!open.some(Boolean)?'请打开一个窗口。':'每步推进 1 分钟。'))
  check(end&&wait<=10&&cost<=60)
  bind(row(rep(3,j=>act('w'+j,(j+1)+' 号窗',open[j],end)))+clock.buttons()+'<small>每两分钟来一人，办理需五分钟。队尾人数减少时，可以提前关闭即将空闲的窗口。</small>',k=>{
   if(!open.some(Boolean)&&busy.every(b=>!b)&&['play','step'].includes(k))return
   if(clock.run(k)||end)return
   const j=+k[1];open[j]=!open[j];if(!open.some(Boolean))clock.stop();draw()
  })
 }
 draw()
}
function delivery(){
 const pts=[33,13,10,39,28],names=['站','甲','乙','丙','丁']
 const xy=v=>[46+v%8*84,96+Math.floor(v/8)*70]
 const blocks=[[13,14],[13,21],[12,13],[20,28]]
 let order=[],closed=false,pos=0,driven=false
 function routeBetween(a,b){
  const todo=[[a]],seen=new Set([a])
  for(const line of todo){
   const v=line.at(-1)
   if(v===b)return line.slice(1)
   for(const u of [v+1,v-1,v+8,v-8]){
    if(u<0||u>=40||seen.has(u)||Math.abs(u%8-v%8)>1)continue
    if(closed&&blocks.some(p=>p.includes(v)&&p.includes(u)))continue
    seen.add(u);todo.push([...line,u])
   }
  }
 }
 function trip(ids){
  let at=0,result=[pts[0]]
  for(const j of ids.concat(ids.length===4?[0]:[])){result.push(...routeBetween(pts[at],pts[j]));at=j}
  return result
 }
 const perm=a=>a.length?a.flatMap(x=>perm(a.filter(y=>x!==y)).map(p=>[x,...p])):[[]]
 const options=perm([1,2,3,4])
 let best
 function calc(){best=Math.min(...options.map(o=>trip(o).length))-1}
 calc()
 const clock=pace(()=>order.length!==4||pos===trip(order).length-1,()=>pos++,draw,285)
 function draw(){
  let line=trip(order),end=order.length===4&&pos===line.length-1
  let a=wall('#a4c5a2','街区配送图',closed?'施工绕行':'道路畅通')
  a+=rep(8,j=>rect(35+j*84,70,22,326,cream))+rep(5,j=>rect(18,85+j*70,644,22,cream))
  a+=rep(28,j=>group(65+84*(j%7),115+Math.floor(j/7)*70,j%4===0?tree(22,35,.34):rect(1,6,46,30,'#7e8d78')+rect(0,0,46,30,[wood,red,blue,'#d99d44'][j%4],2)+rect(0,12,46,4,'#fff5')))
  const trail=p=>p.map((v,j)=>(j?'L':'M')+xy(v).join(' ')).join('')
  a+=path(trail(line),'none','#db9b35',7)+path(trail(line.slice(0,pos+1)),'none',green,7)
  if(closed)for(const [u,v] of blocks){
   let [x,y]=xy(u),[xx,yy]=xy(v)
   a+=group((x+xx)/2,(y+yy)/2,dot(0,0,13,red)+rect(-9,-3,18,6,cream))
  }
  pts.forEach((v,j)=>{
   const [x,y]=xy(v)
   a+=group(x,y,hit('p'+j,names[j],dot(0,0,23,j===0?ink:order.includes(j)?red:green)+label(0,7,names[j],20,cream)))
  })
  const [x,y]=xy(line[pos])
  const prev=xy(line[Math.max(pos-1,0)])
  a+=group(x-22,y-30,(pos&&timer?'<animateTransform attributeName="transform" type="translate" from="'+(prev[0]-22)+' '+(prev[1]-30)+'" to="'+(x-22)+' '+(y-30)+'" dur="0.28s"/>':'')+rect(0,-11,29,24,gold,2)+rect(29,-5,16,18,red,2)+rect(32,-3,10,7,cream)+dot(9,13,5,ink)+dot(36,13,5,ink))
  live={order,pts,line,pos,closed,blocks,names,updated:performance.now()}
  scene(a,end?'送达 · '+pos*100+' 米':'已走 '+pos*100+' 米',order.length===4?'预计 '+(line.length-1)*100+' 米。'+(end?'比最优多 '+(pos-best)*100+' 米。':'按播放发车，绿色为已走路段。'):'每段 100 米，点满四站后可发车。')
  check(driven||end&&pos===best)
  bind(row(act('drive','亲自驾驶',true)+act('block',closed?'恢复道路':'模拟施工',closed)+act('undo','撤销一站',false,!order.length||!!timer))+row(rep(4,j=>act('p'+(j+1),names[j+1],order.includes(j+1),!!timer)))+'<small>站 → '+order.map(j=>names[j]).join(' → ')+(order.length===4?' → 站':' …')+'</small>'+(order.length===4?clock.buttons():row(act('start','待选齐四站',false,true))),k=>{
   if(clock.run(k))return
   if(k==='drive'){
    clock.stop();draw()
    drive({pts,names,blocks,closed,best,onWin:()=>{driven=true;check(true);$('result').innerHTML='<b>驾驶挑战完成</b>已送完四单并回站，共 '+(100*best)+' 米。'}});return
   }
   if(k==='block'){clock.stop();closed=!closed;driven=false;calc()}
   else if(timer)return
   else if(k==='undo')order.pop()
   else if(k!=='p0'&&!order.includes(+k[1]))order.push(+k[1])
   else return
   pos=0;draw()
  })
 }
 draw()
}
function metro(){
 let times=new Set([5,10,15,20,25,30]),q=0,t=0,history=[],rush=false,board=0
 const arrival=i=>rush?(i>=9&&i<=14?45:20):25
 function step(){t++;q+=arrival(t);board=times.has(t)?Math.min(q,100):0;q-=board;history.push(q)}
 const clock=pace(()=>t===30,step,draw,780)
 function rewind(){clock.stop();q=t=board=0;history=[]}
 function draw(){
  let a=wall('#a4c7cd','青溪路站　→','08:'+String(t).padStart(2,'0')+'　候车 '+q+' 人')+rect(0,60,680,92,'#dfe7d9')+rep(14,i=>rect(i*51,60,2,92,'#bdcec4'))+rep(4,i=>rect(16+206*i,60,24,141,blue))+sign(250,68,176,'青溪路　01',green)+rect(0,148,680,70,'#99b1ad')+rect(0,203,680,8,gold)
  a+=rep(Math.min(48,Math.ceil(q/5)),j=>person(45+(j%24)*25+Math.floor(j/24)*11,165+Math.floor(j/24)*33,j,1.1))
  a+=rect(0,218,680,75,ink)+rep(30,i=>rect(i*24,280,12,8,'#978a76'))
  if(board)a+=fx('move',rep(3,i=>carriage(20+i*215,224)))
  else a+=label(340,262,[...times].some(v=>v>t)?'下一班　第 '+Math.min(...[...times].filter(v=>v>t))+' 分钟':'本时段暂无后续班次',20,cream)
  a+=rect(0,293,680,127,paper)+label(340,318,'点分钟排班　·　每人约代表 5 位乘客',18)
  a+=rep(30,j=>{let v=history[j]||0,h=44*v/Math.max(100,...history);return group(11+22*j,0,rect(0,370-h,19,h,v>100?red:blue)+hit('m'+(j+1),'第 '+(j+1)+' 分钟',rect(0,374,20,36,times.has(j+1)?green:'#dddfc9',2)+label(10,398,j+1,14,times.has(j+1)?cream:ink)))})
  live={t,q,board,times,updated:performance.now()}
  scene(a,'第 '+t+' 分钟 · 剩 '+q+' 人','本分钟上车 '+board+' 人，峰值 '+Math.max(0,...history)+' 人。已排 '+times.size+' / 7 班。')
  check(t===30&&q<=50&&Math.max(...history)<=100)
  bind(row(act('rush',rush?'短时高峰':'平稳客流',rush)+act('clear','清空排班')+act('again','回到起点'))+'<small>'+(rush?'第 9 至 14 分钟每分钟 45 人，其他时段 20 人。':'每分钟 25 人。先取消绿色班次，再选新时间。')+'</small><div class="times">'+rep(30,j=>act('m'+(j+1),j+1,times.has(j+1),j<t||times.size>=7&&!times.has(j+1)))+'</div>'+clock.buttons(),k=>{
   if(clock.run(k))return
   if(k[0]==='m'){let m=+k.slice(1);if(m<=t)return;if(times.has(m))times.delete(m);else if(times.size<7)times.add(m)}
   else{rewind();if(k==='rush')rush=!rush;if(k==='clear')times.clear()}
   draw()
  })
 }
 draw()
}
function bread(){
 let p=10,n=24,initial=24,money=0,log=[]
 const demand=()=>[6,4,2][log.length]+(10-p)*(log.length+1)
 function draw(){
  const end=log.length===3||!n
  let a=wall('#f2c480','街角烘焙坊',end?'打烊结算':['20:00　下班路上','20:30　晚餐之后','21:00　末班顾客'][log.length])+floor(315)
  a+=rep(17,j=>rect(j*40,54,40,36,j%2?cream:red,8))+rect(22,107,429,201,wood,8)+rect(32,116,408,181,'#653f30')
  a+=rep(3,j=>rect(30,165+j*60,413,11,'#d69b58'))
  a+=rep(n,i=>group(53+i%10*40,145+Math.floor(i/10)*60,rect(-22,-14,44,33,'#ac5628',14)+rect(-22,-14,44,28,gold,15)+rep(3,j=>path('M'+(-12+j*10)+' -10l5 10','none',cream,3)),.83))
  a+=rect(467,107,193,201,green,8)+label(563,143,'今日价签',21,cream)+label(563,201,'¥ '+p,44,'#ffe790')+label(563,240,'剩余 '+n+' 个',22,cream)+label(563,278,end?'明日再会':'客人想买 '+demand()+' 个',18,cream)
  a+=rep(6,j=>hit('v'+(10-j),'单价 '+(10-j)+' 元',sign(23+j*72,323,65,'¥'+(10-j),p===10-j?red:ink)))
  if(!end)a+=fx('pop',rep(Math.min(6,demand()),j=>person(480+j*33,391,j+log.length,1.38)))
  a+=label(230,398,end?'今日营业结束':'点击价签，再接待这批客人',18)
  live={p,n,initial,log,end,updated:performance.now()}
  scene(a,'累计收入 '+money+' 元','已售 '+(initial-n)+' 个，剩余 '+n+' 个。'+(end?'今晚的账结清了。':'下一批顾客对折扣更敏感。'))
  check(end&&money>=150&&n<=2)
  bind(row(act('restock',initial===24?'补货 6 个':'撤回补货',false,!!log.length)+'<small>开店库存 '+initial+' 个</small>')+row(rep(6,j=>act('v'+(10-j),(10-j)+'元',p===10-j,end)))+row(act('sell',end?'已打烊':'接待第 '+(log.length+1)+' 批顾客',!end,end)+act('undo','退回一轮',false,!log.length))+'<small>'+log.map((v,i)=>'第 '+(i+1)+' 轮　'+v.p+' 元 × '+v.k+' 个 = '+v.p*v.k+' 元').join('<br>')+'</small>',k=>{
   if(k==='restock'){n=initial=initial===24?30:24}
   else if(k==='undo'){let v=log.pop();p=v.p;n+=v.k;money-=v.p*v.k}
   else if(end)return
   else if(k==='sell'){let count=Math.min(n,demand());money+=count*p;n-=count;log.push({p,k:count})}
   else p=+k.slice(1)
   draw()
  })
 }
 draw()
}
function fund(){
 let tokens=[0,0],last=-1,extra=false
 function draw(){
  const left=10-tokens[0]-tokens[1],need=extra?[200,70]:[240,60]
  const served=tokens.map((v,j)=>Math.min(need[j],v*(j?10:40))),rates=served.map((v,j)=>Math.round(100*v/need[j]))
  let a=wall('#a3d4db','邻里服务站','可分配 '+left+' 千元')+dot(329,106,29,'#ffe08c')+floor(254,'#a3bd87')+tree(32,276,.75)+tree(653,276,.85)
  a+=hit('a0','派给食堂',rect(74,118,210,142,cream)+path('M50 126L100 82H254L306 126Z',red)+sign(94,134,169,'社区食堂',green)+rep(3,j=>rect(90+66*j,186,46,74,blue)+rect(95+66*j,190,36,40,'#b6e0e0'))+rep(Math.min(6,tokens[0]),j=>person(92+34*j,280,j,1.08)))
  a+=hit('a1','派给接送车',rect(368,155,248,101,blue,18)+rect(370,210,244,22,cream)+rep(5,j=>rect(382+j*45,164,37,40,'#c9e6db',4))+rep(Math.min(5,tokens[1]),j=>person(401+j*45,204,j,.82))+label(488,228,'无障碍接送',17)+dot(417,256,20,ink)+dot(570,256,20,ink)+dot(417,256,9,cream)+dot(570,256,9,cream)+rect(382,130,106,25,cream,5)+label(435,149,'社区专线',16))
  a+=rep(2,j=>group(38+j*321,291,hit('a'+j,'派发千元',rect(0,0,283,69,ink,6)+label(141,27,served[j]+' / '+need[j]+' 人次',20,cream)+rect(13,40,257,15,'#ffffff33')+rect(13,40,257*served[j]/need[j],15,gold))))
  a+=rect(0,369,680,51,wood)+rep(10,j=>group(71+60*j,394,j<left?dot(0,0,19,gold)+label(0,6,'千',16,ink):dot(0,0,17,'#663f34')))
  if(last>=0)a+=fx('pop',sign(105+last*313,82,145,'＋ 1000 元',green))
  live={tokens,need,served,left,updated:performance.now()}
  scene(a,'助餐 '+rates[0]+'% · 出行 '+rates[1]+'%','还缺 '+(need[0]-served[0])+' 次助餐、'+(need[1]-served[1])+' 次出行。')
  check(!left&&rates.every(v=>v>=80))
  bind(row(act('mode',extra?'出行需求增加':'日常需求',extra))+['助餐','出行'].map((name,j)=>'<div class="between grant">'+name+' '+tokens[j]+' 千元'+act('d'+j,'收回',false,!tokens[j])+act('a'+j,'派发',false,!left||served[j]===need[j])+'</div>').join('')+'<small>点击上方模式切换需求，已分配经费保留。每笔可支持 40 次助餐或 10 次出行。</small>',k=>{
   let j=+k[1];last=-1
   if(k==='mode')extra=!extra
   else if(k[0]==='a'&&left&&served[j]<need[j]){tokens[j]++;last=j}
   else if(k[0]==='d'&&tokens[j])tokens[j]--
   draw()
  })
 }
 draw()
}
function factory(){
 let repair=-1,staff=[2,2,2],stock=[0,0,0],selected=-1,t=0
 const names=['裁切','组装','包装'],cap=()=>staff.map((v,j)=>v*[2,1,3][j])
 function step(){
  let [cut,assemble,pack]=cap()
  if(repair===0)cut=0
  if(repair===1)assemble=0
  if(repair===2)pack=0
  repair=-1
  stock[0]+=cut;let parts=Math.min(stock[0],assemble);stock[0]-=parts;stock[1]+=parts
  let out=Math.min(stock[1],pack);stock[1]-=out;stock[2]+=out;t++
 }
 const clock=pace(()=>t===6,step,draw,1250)
 function draw(){
  const rates=cap(),end=t===6
  let a=wall('#a5bdc3','一号生产车间','已开工 '+t*10+' / 60 分钟')+floor(253,'#9caeb2')
  a+=rep(3,j=>group(22+j*220,77,hit('s'+j,names[j]+'工位',rect(0,0,195,184,selected===j?'#ffe493':paper,6)+sign(6,6,183,names[j]+'　'+staff[j]+' 人',selected===j?red:ink)+rep(staff[j],i=>person(97+(i-(staff[j]-1)/2)*40,114,i,1.38))+rect(8,112,179,64,rates[j]===Math.min(...rates)?red:blue,4)+label(97,151,'每批 '+rates[j]+' 件',21,cream))))
  a+=rect(0,266,680,36,ink)+fx(timer?'belt':'',rep(26,j=>dot(j*28-28,284,11,'#526773')+dot(j*28-28,284,5,'#b9d2c9')))
  a+=rep(3,j=>group(22+j*220,310,rect(0,0,195,98,paper,4)+label(97,26,['待组装','待包装','已完成'][j]+' '+stock[j]+' 件',18)+fx('pop',rep(stock[j],k=>{const cols=stock[j]>24?11:stock[j]>12?8:6;return group(7+181/cols*(k%cols),34+60/Math.ceil(stock[j]/cols)*Math.floor(k/cols),box(0,0,j===2?mint:gold),Math.min(6/cols,2.4/Math.ceil(stock[j]/cols)))}))))
  live={repair,staff,stock,selected,t,names,rates,updated:performance.now()}
  scene(a,'成品 '+stock[2]+' 件 · 积压 '+(stock[0]+stock[1])+' 件','按当前分工，每小时稳定产能 '+Math.min(...rates)*6+' 件。每步生产 10 分钟。')
  check(end&&stock[2]>=18&&stock[0]+stock[1]<=6)
  bind(row(rep(3,j=>act('s'+j,names[j],selected===j,end)))+'<small>'+(selected===-1?'先选调出工位，每岗至少留 1 人。':'从'+names[selected]+'调出 1 人，请选目标岗位。')+'</small>'+clock.buttons()+row(rep(3,j=>act('fix'+j,'检修'+names[j],repair===j,end)))+'<small>'+(repair===-1?'检修会暂停该工位一批。':names[repair]+'下一批停机，点击取消。')+'</small>'+row(act('rewind','保留分工，重新开工')),k=>{
   if(k.startsWith('fix')){clock.stop();repair=repair===+k[3]?-1:+k[3]}
   else if(k==='rewind'){repair=-1;clock.stop();t=0;stock=[0,0,0];selected=-1}
   else if(clock.run(k)||end)return
   else{clock.stop();let j=+k[1];if(selected===-1){if(staff[j]>1)selected=j}else{staff[selected]--;staff[j]++;selected=-1}}
   draw()
  })
 }
 draw()
}
window.onhashchange=route;route()
