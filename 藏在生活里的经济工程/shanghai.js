// 上海的一天：青溪路是一条虚构的教学街道。
const dayNames=['清晨','夕照','夜游'],districts=['门诊','驿站','地铁','烘焙','公益','工厂']
let period=0,autoDay=false,prevDay=0,entering=false,seen=new Set()
const surfaces=new Map()
const shopTints=['#206451','#ac3f28','#215e88','#924523','#983441','#345b6a']
function facade(i){
 const key=period*10+i
 if(surfaces.has(key))return surfaces.get(key)
 const cn=document.createElement('canvas');cn.width=960;cn.height=960
 const g=cn.getContext('2d'),night=period===2,tint=shopTints[i]
 function R(x,y,w,h,color){g.fillStyle=color;g.fillRect(x,y,w,h)}
 function text(str,x,y,n,color){g.textAlign='center';g.fillStyle=color;g.font='900 '+n+'px "Noto Serif CJK SC",serif';g.fillText(str,x,y)}
 R(0,0,960,960,['#ba7250','#d39367','#bcb4a2','#ad654a','#e1bc8c','#974a39'][i])
 for(let j=0;j<70;j++)for(let k=-1;k<29;k++)R(k*36+j%2*18,14*j,35,13,['#612a1c22','#ffe39913','#3b20111a','#fff0db22'][(j*k+4*k+50)%4])
 for(let y of [28,296,561]){R(0,y,960,17,'#f2deb6');R(0,y+17,960,12,'#502c2355')}
 for(let y of [79,345])for(let j=0;j<5;j++){
  const x=36+190*j
  R(x-7,y-9,133,184,'#f4e3c0');R(x,y,119,167,'#372e2c')
  const lit=night&&(i+j+y)%3!==0
  for(let a=0;a<2;a++)for(let b=0;b<3;b++)R(x+6+a*56,y+6+b*53,51,48,lit?['#ffdb82','#eca25e','#ffe4ae'][j%3]:['#567579','#53707a','#3c5255'][b])
  R(x-15,y+168,148,10,'#f8e0b7')
  for(let q of [-1,1]){R(x+(q<0?-29:125),y,23,166,'#35584f');for(let t=0;t<18;t++)R(x+(q<0?-28:126),y+9*t,20,3,'#233e37')}
  if((i+j)%2===0){
   R(x-9,y+147,132,21,'#5a3a2a')
   for(let k=0;k<15;k++){R(x+k*8,y+130-k%4*4,10,17+k%4*4,'#446336');if(k%3===0)R(x+k*8,y+121,7,9,'#f57b67')}
  }
 }
 for(let j=0;j<2;j++){
  const x=20+j*563
  R(x,467,366,9,'#202e32');R(x,523,366,8,'#202e32')
  for(let k=0;k<=20;k++)R(x+k*18,470,4,60,'#202e32')
 }
 R(0,601,960,359,tint);R(15,610,930,79,'#f8d9a8');R(20,614,920,71,tint)
 text(['青 溪 社 区 门 诊','里 弄 快 递 驿 站','青 溪 路 地 铁 站','街 角 面 包 房','邻 里 公 益 中 心','青 溪 制 造 所'][i],480,666,47,'#fff4cb')
 for(let j=0;j<9;j++){
  let x=14+j*105
  R(x,706,94,226,'#182e35');R(x+6,711,82,204,night?'#f7b96c':'#6a918e')
  if(j===4){R(x+9,716,76,202,'#342921');R(x+12,719,70,103,'#a7c4b3');R(x+74,836,7,31,'#efc56e');continue}
  for(let k=0;k<3;k++){
   for(let m=0;m<4;m++)R(x+10+m*19,819+k*35-((m+j)%3)*6,14,15+((m+j)%3)*6,[tint,'#c1754a','#e3b168','#eadbb6'][(k+m+i)%4])
   R(x,834+k*35,92,5,'#453525')
  }
  R(x+6,721,82,19,'#fff6da42');R(x+39,740,3,19,ink);R(x+26,759,30,7,'#ffdb81')
 }
 if(night){R(0,0,960,601,'#12203c81');R(0,690,960,270,'#521d1a29')}
 surfaces.set(key,cn);return cn
}
function panorama(g,w,h,cy,f,yaw,night){
 const angle=Math.atan2(Math.sin(yaw),Math.cos(yaw))
 const x=w*.5-angle*f
 if(night){
  for(let i=0;i<82;i++){g.fillStyle='#fff8d5';g.fillRect(((i*313+x)%w+w)%w,cy*((i*31)%100)/100,1.6,1.6)}
 }
 g.beginPath();g.arc(x+f*.19,cy-f*.34,Math.max(14,f*.047),0,7);g.fillStyle=night?'#fff4d5':period?'#ffcb72':'#fff4bf';g.fill()
 if(Math.abs(angle)>1.35)return
 g.save();g.translate(x,cy);g.scale(f/1000,f/1000)
 const tower=night?'#233656':period?'#93646c':'#81a8b2'
 for(let j=-12;j<=12;j++){
  let height=65+((j+12)*71%132)
  g.fillStyle=tower;g.fillRect(j*43,-height,40,height)
  if(night)for(let i=0;i<height-10;i+=12)for(let k=0;k<3;k++)if((i+j+k)%5<2){g.fillStyle='#ffc26e';g.fillRect(j*43+4+10*k,-height+i+3,5,4)}
 }
 g.fillStyle=tower;g.fillRect(-109,-395,5,310);g.fillRect(-115,-312,18,195)
 for(let [y,r] of [[-303,14],[-241,23],[-140,45]]){
  g.beginPath();g.arc(-106,y,r,0,7);g.fillStyle=night?'#ff8186':'#b05465';g.fill()
  g.fillStyle='#f0e1c1';g.fillRect(-106-r,y-2,r*2,4)
 }
 for(let i=0;i<21;i++){g.fillStyle=tower;g.fillRect(44+i*.56,-345+i*11,43+i*.68,11)}
 g.fillStyle=night?'#ffd290':'#cfe8e4';g.fillRect(53,-333,26,18)
 g.restore()
}
function mapHtml(){
 return '<div class="mapPaper"><div class="avenue">青 溪 路</div>'+topics.map((t,i)=>'<a href="#'+(i+1)+'" style="--shop:'+shopTints[i]+'"><b>0'+(i+1)+'　'+t[2]+'</b><small>'+t[1]+'　'+(completed.has(i)?'已完成 ✓':seen.has(i)?'已到访':'前往 ↗')+'</small></a>').join('')+'</div>'
}
function districtHome(){
 return '<div class="walk"><canvas id="view" aria-label="青溪路，拖动观察街景，点招牌进入店铺"></canvas><div class="walkTitle"><small>SHANGHAI　 /　 青溪路</small><h1>上海的一天</h1><span>藏在生活里的经济工程</span></div><div class="daytools"><button id="time" title="切换时段">☀ '+dayNames[period]+'</button><button id="cycle" aria-pressed="'+autoDay+'">自动昼夜</button><button id="tour">导览</button><button id="atlas">地图　'+completed.size+'/6</button></div>'+steering+'<span class="guide">拖动环视　·　WASD 行走　·　点招牌进店</span><button id="stopHere" hidden></button><button id="nearby" hidden></button></div><dialog id="atlasDlg"><div class="between"><h2>青溪路导览</h2><button id="dismiss">关闭 ×</button></div>'+mapHtml()+'</dialog><div class="wrap"><h2>沿街六站</h2>'+list()+'</div>'
}
function dayControl(){
 const sync=()=>{$('time').textContent=['☀ ','◐ ','☾ '][period]+dayNames[period];prevDay=performance.now()}
 $('time').onclick=()=>{period=(period+1)%3;sync()}
 $('cycle').onclick=()=>{autoDay=!autoDay;$('cycle').setAttribute('aria-pressed',autoDay);prevDay=performance.now()}
 $('tour').onclick=()=>{if(tourStart){stopTour();return}tourStart=performance.now();$('tour').textContent='停止导览'}
 $('atlas').onclick=()=>{stopTour();$('atlasDlg').showModal()}
 $('dismiss').onclick=()=>$('atlasDlg').close()
 sync()
}
function arrive(i){
 if(entering)return
 entering=true
 const road=document.querySelector('.walk')
 road?.classList.add('arrive')
 setTimeout(()=>{entering=false;if(road?.isConnected)location.hash=i+1},310)
}
// Drive along one grid edge at a time. The same road closures and distances apply to both modes.
function drive({pts,names,blocks,closed,best,onWin}){
 const d=document.createElement('dialog')
 d.className='drive'
 d.innerHTML='<div class="between"><b>里弄配送　/　驾驶室</b><button id="park">回到沙盘</button></div><canvas width="960" height="470" id="windshield"></canvas><div class="between driveBar"><strong id="meter"></strong><span id="tip"></span></div><div class="choices"><button data-turn="-1">← 左转</button><button data-turn="0" class="primary">↑ 直行一格</button><button data-turn="1">右转 →</button><button data-turn="2">掉头 ↓</button><button id="retryTrip">重新出车</button></div><small>每格 100 米。开到地址自动交件，四单送完回到「站」。图上红线为封路，箭头表示车头方向。</small>'
 document.body.append(d);d.showModal()
 const g=$('windshield').getContext('2d'),served=new Set(),dirs=[-8,1,8,-1]
 let v=33,heading=0,km=0,moving=false,finish=false,frame
 const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
 const txt=(x,y,t,n,c)=>{g.fillStyle=c;g.font='bold '+n+'px sans-serif';g.textAlign='center';g.fillText(t,x,y)}
 function can(p,h){
  const n=p+dirs[h]
  return n>=0&&n<40&&Math.abs(n%8-p%8)<=1&&!(closed&&blocks.some(a=>a.includes(p)&&a.includes(n)))
 }
 function paint(f=0){
  const grad=g.createLinearGradient(0,0,0,230)
  grad.addColorStop(0,period===2?'#1a2641':'#71bbd1');grad.addColorStop(1,period===2?'#724962':'#ffe4b0')
  g.fillStyle=grad;g.fillRect(0,0,960,240)
  panorama(g,960,470,220,570,0,period===2)
  rect(0,220,960,250,'#506073')
  function project(x,y,z){return [480+x*490/z,220+(1.55-y)*490/z]}
  function poly(a,c){g.fillStyle=c;g.beginPath();a.forEach(p=>g.lineTo(...project(...p)));g.closePath();g.fill()}
  let path=[v];while(can(path.at(-1),heading))path.push(path.at(-1)+dirs[heading])
  for(let i=path.length-1;i>=0;i--){
   const z=4+(i-f)*10
   if(z<.5)continue
   if(i===path.length-1){
    const [x,y]=project(-3,1.1,z)
    rect(x,y,960-2*x,480/z,cream)
    for(let k=0;k<6;k++)rect(x+k*490/z,y,245/z,480/z,red)
   }
   for(let side of [-1,1]){
    let lateral=(heading+side+4)%4
    if(can(path[i],lateral)){
     const [x,y]=project(side*2.8,0,z)
     rect(x,y-4*9/z,side*1400/z,170/z,'#e7d49c')
    }
    if(i===path.length-1)continue
    const a=z+2,b=z+8
    poly([[side*3,0,a],[side*3,0,b],[side*6,0,b],[side*6,0,a]],'#d6c3a0')
    poly([[side*4,0,a],[side*4,6,a],[side*4,6,b],[side*4,0,b]],i%2?'#af6143':'#eab97d')
    poly([[side*4,0,a],[side*4,6,a],[side*9,6,a],[side*9,0,a]],'#9b5b41')
    for(let j=0;j<3;j++)for(let y of [.5,3.5]){
     const t=a+.3+j*1.9
     poly([[side*4,y,t],[side*4,y+1.65,t],[side*4,y+1.65,t+1.4],[side*4,y,t+1.4]],period===2?'#ffda86':'#356778')
    }
    poly([[side*3.4,2.5,a],[side*3.4,2.5,b],[side*4,3,a],[side*4,2.8,a]],shopTints[(i+3)%6])
   }
   const n=pts.indexOf(path[i])
   if(n!==-1&&z>5){
    let [x,y]=project(0,2.9,z)
    rect(x-25,y-28,50,44,served.has(n)?green:red);txt(x,y+5,names[n],26,cream)
   }
   if(i<path.length-1)poly([[-.06,0,z],[.06,0,z],[.06,0,z+2],[-.06,0,z+2]],cream)
  }
  rect(0,391,960,90,ink);rect(0,387,960,6,gold)
  g.beginPath();g.arc(481,495,121,0,Math.PI*2);g.lineWidth=24;g.strokeStyle='#26222a';g.stroke()
  txt(484,447,'向'+['北','东','南','西'][heading],26,cream);txt(155,441,km+' m',32,cream)
  txt(790,441,'交件 '+served.size+' / 4',30,cream)
  rect(661,14,285,188,'#132c39e9')
  const point=n=>[686+n%8*33,42+Math.floor(n/8)*33]
  for(let i=0;i<40;i++){
   let [x,y]=point(i);if(i%8<7)rect(x,y-2,33,4,can(i,1)?'#93aaa9':'#ff6449')
   if(i<32)rect(x-2,y,4,33,can(i,2)?'#93aaa9':'#ff6449')
  }
  pts.forEach((n,j)=>{const [x,y]=point(n);rect(x-13,y-13,26,26,served.has(j)?green:j?red:blue);txt(x,y+7,names[j],19,cream)})
  const [x,y]=point(v);g.save();g.translate(x,y);g.rotate(heading*Math.PI/2);g.fillStyle='#ffe379';g.beginPath();g.moveTo(0,-15);g.lineTo(-10,10);g.lineTo(0,5);g.lineTo(10,10);g.fill();g.restore()
  $('meter').textContent=km+' 米 · 已送 '+served.size+' / 4'
 }
 function command(k){
  if(finish||moving)return
  heading=(heading+k+4)%4
  if(k!==0){paint();$('tip').textContent=can(v,heading)?'前方可通行':'前方不通，请转向';return}
  if(!can(v,heading)){$('tip').textContent='前方不通，请转向';return}
  moving=true;let start=performance.now()
  function travel(now){
   let f=Math.min(1,(now-start)/350)
   if(f<1){paint(f);frame=requestAnimationFrame(travel);return}
   v+=dirs[heading];km+=100;moving=false
   let j=pts.indexOf(v)
   if(j>0)served.add(j)
   $('tip').textContent=j>0?names[j]+' 已签收':served.size===4?'送完了，回驿站吧。':'沿路口转向，寻找下一站。'
   if(j===0&&served.size===4){
    finish=true;$('tip').textContent=km===100*best?'最短路线！挑战完成。':'比最短路线多走 '+(km-100*best)+' 米。'
    if(km===100*best)onWin()
   }
   paint()
  }
  frame=requestAnimationFrame(travel)
 }
 d.querySelectorAll('[data-turn]').forEach(b=>b.onclick=()=>command(+b.dataset.turn))
 d.onkeydown=e=>{let k=['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'].indexOf(e.key);if(k>=0){e.stopPropagation();e.preventDefault();command(k)}}
 $('retryTrip').onclick=()=>{cancelAnimationFrame(frame);moving=finish=false;v=33;heading=km=0;served.clear();$('tip').textContent='从驿站出发';paint()}
 $('park').onclick=()=>d.close()
 d.onclose=()=>{cancelAnimationFrame(frame);d.remove()}
 $('tip').textContent='从驿站出发';paint()
}
function conversation(i){
 const lines=[
 ['值班员 · 小林','上午一共有十位居民，每隔两分钟来一位。我可以临时叫同事来支援。什么时候开第二个窗口，才不会让大家空等？','第二个居民到达时就增开窗口，等队尾只剩几人时，再试试提前关窗。','还没忙完就关窗怎么办？','已经接待的居民会办完再走。正在办事的时间仍然算在人力成本里。'],
 ['快递员 · 阿杰','送完四家还要回站。先送离我最近的一家，是不是就一定省路？','先在沙盘上试几种顺序，记下总里程，再打开驾驶室，按自己设计的路线走一遍。','施工了还能走原路吗？','地图里的红色路段不能通行。施工前后可以按同样的送达顺序比较里程。'],
 ['站务员 · 陈师傅','最多只有七班车。短时高峰里，第九到第十四分钟每分钟都有四十五人进站。能不能把几班车挪到这个时候？','先用平稳客流试出能过关的时刻表，再原样切换到高峰，观察第一次超出一百人的时刻。','站台上为什么人又多了？','一班车最多带走一百人。有人是刚刚进站，也有人是上一班没挤上去的。切到平面视图可以看每分钟的人数。'],
 ['店员 · 阿宁','最后一批客人对折扣最敏感。要是早早把面包低价卖光，晚上就没有涨价的机会了。','先试试原价，第二轮降两元，再看看最后一轮打几折刚好卖完。','要不要再进一箱？','补货会增加可卖的数量，也会增加卖不完的风险。可以在开门前选 24 或 30 个，比较相同定价下的剩余数量。'],
 ['社区居民 · 周阿姨','我平时在食堂吃饭。最近邻居们出门办事多了，接送车经常坐满。能不能给车队多留一笔钱？','切换到出行需求增加的情境，把一笔经费从助餐转给出行，观察两边的覆盖率。','为什么不用总人次来比？','一千元能补贴四十次助餐，却只能补贴十次出行。只比总人次，出行困难的邻居就容易被忽略。'],
 ['车间师傅 · 老方','前面裁得飞快，后面却没活干。你看看哪一个料箱堆得最高，再决定调谁过去。','先用原来的分工跑六批，再把包装岗的一人调去组装，从头试一次。','能临时停机检修吗？','可以。选择一个工位检修，下一批这道工序产能为零。其他工位照常开工，看一看库存能缓冲多久。']
 ][i]
 const d=document.createElement('dialog');d.className='voice'
 d.innerHTML='<small>青溪路口述　/　虚构人物</small><h2>'+lines[0]+'</h2><p>'+lines[1]+'</p><div class="choices"><button>听听建议</button><button>'+lines[3]+'</button></div><button class="primary">回到现场</button>'
 document.body.append(d)
 d.querySelectorAll('button').forEach((b,j)=>b.onclick=()=>{if(j===2)d.close();else d.querySelector('p').textContent=lines[j?4:2]})
 d.onclose=()=>d.remove();d.showModal()
}

let tourStart=0
function stopTour(){
 tourStart=0
 if($('tour')){$('tour').textContent='导览';$('stopHere').hidden=true}
}
function tourFrame(now){
 const t=Math.max(0,now-tourStart)/4300,i=Math.floor(t)
 if(i>=6){stopTour();Object.assign(outdoor,{x:0,z:-10,yaw:0,pitch:-.08});return}
 const pos=n=>n<0?[0,-10,0]:[(n%2?1:-1)*.38,Math.floor(n/2)*10-5.8,(n%2?1:-1)*.72]
 const a=pos(i-1),b=pos(i),d=Math.min(1,(t-i)*1.87),k=d*d*(3-2*d)
 ;['x','z','yaw'].forEach((name,j)=>outdoor[name]=a[j]+(b[j]-a[j])*k)
 outdoor.pitch=-.025
 const button=$('stopHere')
 button.hidden=false;button.textContent='0'+(i+1)+' / 06　进入'+topics[i][2]+' →';button.onclick=()=>arrive(i)
}
