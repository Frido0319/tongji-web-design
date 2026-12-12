const $=id=>document.getElementById(id), canvas=$('world'),ctx=canvas.getContext('2d')
const W=240,H=144, cells=new Uint8Array(W*H)
const names=['橡皮','泥土','沙子','清水','岩石','种子','草地','树叶','树干']
const hints=['擦除元素，开出一条水道。','铺一层泥土，给种子留个家。','沙粒会下落，堆成小山，也会沉入水中。','水会沿低处流动，遇到种子能让它萌发。','画一道石墙，把水拦在山谷里。','撒在泥土或草地上，然后点「降雨」。','在坡面铺草地，也能种树。','用深浅不同的树叶装饰枝头。']
const colors=['f5ad9a e68379 fcd6ae','985939 b26b41 80452e','efba57 ffde83 d89546','279fc1 2faaca 2193b5','657176 849092 485761','7b3b20 d68a32 a15923','77b83d 9ad54c 509337','318048 459944 246c49','683e30 865035 744535'].map(s=>s.split(' ').map(x=>'#'+x))
let tool=3,paused=false,raining=false,tick=0,trees=[],stroke
function noise(i){return ((Math.imul(i+143,2654435761)>>>0) ^ (Math.imul(i+77,138731)>>>9))>>>0}
function paint(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
function icon(c,k){
 const g=c.getContext('2d')
 for(let y=2;y<14;y++)for(let x=1;x<15;x++){
  let m=k
  if(k===1&&y<6)m=6
  if(k===3&&Math.abs(x-8)>Math.min(y*.65,14-y+3))continue
  if(k===5){if((x-8)**2+(y-9)**2>19){if(y<6&&x>7&&x<14)m=6;else continue}}
  if(k===2&&Math.abs(x-8)>y*.65)continue
  if(k===7&&(x-8)**2+(y-8)**2>39)continue
  paint(g,x,y,1,1,colors[m][noise(x+y*16)%3])
 }
 paint(g,2,13,12,1,'#13282866')
}
icon($('logo'),1)
for(const k of [1,2,3,4,5,6,7,0]){
 const b=document.createElement('button')
 b.innerHTML='<canvas width="16" height="16"></canvas>'+names[k]
 icon(b.firstChild,k);$('tools').append(b)
 b.onclick=()=>{tool=k;for(const el of $('tools').children)el.setAttribute('aria-pressed',el===b);$('tip').textContent=hints[k]}
 if(k===3)b.click()
}
function set(x,y,m){if(x>=0&&x<W&&y>=0&&y<H)cells[y*W+x]=m}
function disk(x,y,r,m,empty=false){
 for(let a=-r;a<=r;a++)for(let b=-r;b<=r;b++)
 if(a*a+b*b<=r*r&&(!empty||cells[(y+b)*W+x+a]<=0||cells[(y+b)*W+x+a]===3))set(x+a,y+b,m)
}
function tree(x,y,h){
 for(let j=0;j<h;j++){set(x,y-j,8);if(h>13)set(x-1,y-j,8)}
 const r=Math.ceil(h*.37)
 for(const [a,b] of [[-4,1],[4,1],[0,-4],[0,2]])disk(x+a,y-h+b,r,7,true)
}
function weather(v){
 raining=v
 $('rain').setAttribute('aria-pressed',v);$('sun').setAttribute('aria-pressed',!v)
}
const seasons=['春','夏','秋','冬']
let season=0,minute=540,fish=[]
const dark=()=>minute<360||minute>=1080
function nextSeason(){
 season=(season+1)%4
}
function updateSky(){
 $('season').textContent=seasons[season]+'季 ›'
 $('clock').textContent=(dark()?'☾ ':'☀ ')+String(Math.floor(minute/60)).padStart(2,'0')+':'+String(Math.floor(minute%60)).padStart(2,'0')
 $('rain').textContent=season===3?'降雪':'降雨'
 landscape()
}
$('season').onclick=()=>{nextSeason();updateSky();render()}
$('clock').onclick=()=>{minute=(minute+720)%1440;updateSky();render()}
function advance(){
 minute+=1.2
 if(minute>=1440){minute-=1440;nextSeason()}
 if(tick%5===0)updateSky()
 if(tick%(season===3?7:3)===0)swim()
}
function pool(x,y){
 if(x<3||x>=W-3||y<2||y>=H-2)return false
 for(let j=-1;j<=1;j++)for(let i=-3;i<=3;i++)if(cells[(y+j)*W+x+i]!==3)return false
 return true
}
function stock(){
 const spots=[]
 for(let i=0;i<cells.length;i++){
  if(cells[i]!==3)continue
  const x=i%W,y=Math.floor(i/W)
  if(pool(x,y)&&fish.every(f=>Math.abs(f.x-x)>8||Math.abs(f.y-y)>4))spots.push({x,y})
 }
 if(!spots.length)return false
 const p=spots[Math.floor(Math.random()*spots.length)]
 fish.push({...p,d:Math.random()<.5?-1:1,color:fish.length%2?'#ff9044':'#ffe270'})
 return true
}
$('fish').onclick=()=>{
 $('tip').textContent=stock()?'小鱼已入水。点时间，看看夜色中的鱼群。':'水域太浅或太拥挤，请先扩建水池。'
 render()
}
function swim(){
 fish=fish.filter(f=>{
  const dy=Math.random()<.25?(Math.random()<.5?-1:1):0
  for(const dir of [f.d,-f.d])for(const v of [dy,0,-1,1]){
   const x=f.x+dir,y=f.y+v
   if(pool(x,y)&&fish.every(o=>o===f||Math.abs(o.x-x)>6||Math.abs(o.y-y)>2)){
    f.x=x;f.y=y;f.d=dir;return true
   }
  }
  return pool(f.x,f.y)
 })
}
function drawFish(){
 for(const {x,y,d,color} of fish){
  if(!pool(x,y))continue
  paint(ctx,x-2,y,5,1,color);paint(ctx,x-1,y-1,3,1,color)
  paint(ctx,x-1,y+1,3,1,'#fff1bb');paint(ctx,x-3*d,y-1,1,3,'#ff734d')
  paint(ctx,x+d,y,1,1,'#183345')
 }
}
function light(g){

 const x=Math.round(120-96*Math.sin(2*Math.PI*(minute-720)/1440)*(dark()?-1:1))
 const y=Math.round(36-17*Math.abs(Math.cos(minute*Math.PI/720)))
 if(dark())for(let i=0;i<85;i++)paint(g,noise(i)%W,noise(i+132)%53,1,1,'#ffefbf')
 for(let j=-9;j<=9;j++){
  const a=Math.round(Math.sqrt(81-j*j))
  paint(g,x-a,y+j,a*2,1,dark()?'#fff6da':'#fff7ac')
 }
}

function reset(blank){
 season=0;minute=540;fish=[];updateSky();$("tip").textContent=hints[tool]
 cells.fill(0);trees=[];weather(false);tick=0
 document.querySelector('strong').textContent=blank?'02　自由造景':'01　青溪谷'
 if(blank)return
 for(let x=0;x<W;x++){
  let y=Math.round(80+4*Math.sin(x/11)+3*Math.sin(x/23)+39*Math.exp(-((x-124)**2)/1500))
  for(let j=y;j<H;j++){
   const d=j-y
   set(x,j,d>30+noise(x+j*W)%5?4:y>94&&d<7?2:d<3?6:1)
  }
  for(let j=98;j<y;j++)set(x,j,3)
  if([9,26,44,69,179,196,218,236].includes(x))tree(x,y-1,13+noise(x)%13)
 }
 for(let i=0;i<4;i++)stock()
}
function step(){
 tick++;advance()
 if(raining)for(let i=0;i<3;i++){let x=Math.floor(Math.random()*W);if(!cells[x])cells[x]=3}
 for(let y=H-1;y>=0;y--){
  let dir=Math.random()<.5?1:-1
  for(let a=0;a<W;a++){
   const x=dir===1?a:W-1-a,i=x+y*W,m=cells[i]
   if(m!==2&&m!==3&&m!==5)continue
   const below=i+W
   if(m===5&&[1,6].includes(cells[below])){
    const wet=[i-W,i-1,i+1].find(k=>cells[k]===3)
    if(wet!==undefined){cells[wet]=0;cells[i]=8;trees.push({x,y,h:1,max:9+noise(i)%9})}
    continue
   }
   if(m===3&&!raining&&!cells[i-W]&&!dark()&&Math.random()<[.00032,.00075,.00024,.00008][season]){cells[i]=0;continue}
   const side=Math.random()>.5?1:-1
   for(const offset of [0,side,-side]){
    if(x+offset<0||x+offset>=W)continue
    const j=below+offset
    if(cells[j]===0||(m===2&&cells[j]===3)){cells[i]=cells[j];cells[j]=m;break}
    if(offset&&m===3&&!cells[i+offset]){cells[i]=0;cells[i+offset]=3;break}
   }
  }
 }
 if(tick%(season===3?16:dark()?10:raining?8:4)===0)trees=trees.filter(t=>{
  const i=(t.y-t.h)*W+t.x
  if(cells[i+W]!==8||![0,3].includes(cells[i]))return false
  cells[i]=8;t.h++
  if(t.h>=t.max){tree(t.x,t.y,t.h);return false}
  return true
 })
}
const sky=document.createElement('canvas');sky.width=W;sky.height=H
function landscape(){
 const g=sky.getContext('2d'),grad=g.createLinearGradient(0,0,0,90)
 const dusk=Math.abs(Math.cos(minute*Math.PI/720))<.3;grad.addColorStop(0,dark()?'#192144':dusk?'#a787ab':'#6ac7de');grad.addColorStop(1,dark()?'#736997':dusk?'#ffb377':'#fff1b8');paint(g,0,0,W,H,grad)
 light(g)
 for(const [x,y] of [[18,25],[84,14],[119,36],[195,20],[53,43]]){
  for(let j=0;j<7;j++){const h=3+noise(j+x)%7;paint(g,x+j*4,y-h,8,h,dark()?'#484c79':'#fffde1')}
  paint(g,x-6,y,42,2,dark()?'#484c79':'#fffde1')
 }
 for(let j=0;j<3;j++)for(let x=0;x<W;x++){
  const y=Math.round(52+j*14+9*Math.sin(x*.058+j*5)+5*Math.cos(x*.14+j)+2*Math.cos(x*.34))
  paint(g,x,y,1,H,['#85bbb3','#509d92','#307969'][j])
  if(j&&x%3===0)for(let i=0;i<8;i++)paint(g,x-(i>>2),y-6+i-noise(x)%4,1+2*(i>>2),2,j===1?'#509d92':'#307969')
 }
}
function render(){
 ctx.drawImage(sky,0,0)
 if(raining)paint(ctx,0,0,W,H,'#34476788')
 let water=0,leaves=0
 for(let i=0;i<cells.length;i++){
  const m=cells[i];if(!m)continue
  const x=i%W,y=Math.floor(i/W),n=noise(i)%11
  let col=colors[m][n<7?0:n%3]
  if(m===3){water++;if(!cells[i-W])col=cells[i+W]===3?'#a3f5eb':'#68cedf'
   else if((x+y*19+Math.floor(tick/6))%47<4&&y%4===1)col='#69d4dc'}
  if(m===7){leaves++;if(!cells[i-W*2])col='#9ed945';else if(!cells[i-W*5])col='#65b73a'}
  if(m===7&&season===0&&n===9)col='#ffbabb'
  if(m===7&&season===2)col=!cells[i-W*3]?'#ffbd43':n<6?'#d1642b':'#a9492b'
  if(m===6&&season===2)col=n<7?'#e2a344':'#b68034'
  if(season===3&&[1,4,6,7].includes(m)&&!cells[i-2*W])col='#ecfaff'
  if(season===3&&m===3&&!cells[i+W]&&!cells[i-W])col='#fff'
  if(m===1&&cells[i-W*4]===6)col='#643c2d'
  paint(ctx,x,y,1,1,col)
 }
 if(dark())paint(ctx,0,0,W,H,'#10194777')
 drawFish()
 $('stats').textContent='鱼 '+fish.length+'　/　'+'水粒 '+water+'　/　叶片 '+leaves
}
function draw(e){
 const r=canvas.getBoundingClientRect(),x=Math.floor((e.clientX-r.left)*W/r.width),y=Math.floor((e.clientY-r.top)*H/r.height)
 $('pos').textContent=x+' , '+y
 if(!stroke)return
 const dx=x-(stroke.x??x),dy=y-(stroke.y??y),steps=Math.max(1,Math.abs(dx),Math.abs(dy))
 for(let n=0;n<steps;n++)disk(Math.round(x-dx*n/steps),Math.round(y-dy*n/steps),stroke.k===5?0:($('brush').value-1)/2,stroke.k)
 stroke.x=x;stroke.y=y;render()
}
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);stroke={k:e.button===2?0:tool};draw(e)}
canvas.onpointermove=draw;canvas.onlostpointercapture=()=>stroke=null;canvas.oncontextmenu=e=>e.preventDefault()
$('brush').oninput=e=>$('size').textContent=e.target.value+' px'
$('sun').onclick=()=>weather(false);$('rain').onclick=()=>weather(true)
$('reset').onclick=()=>{reset(false);render()};$('clear').onclick=()=>{reset(true);render()}
$('help').onclick=()=>document.querySelector('dialog').showModal()
$('pause').onclick=()=>{paused=!paused;$('pause').textContent=paused?'▶　继续':'Ⅱ　暂停';$('status').textContent=paused?'已暂停':'模拟中'}
document.onkeydown=e=>{if(e.code==='Space'&&e.target===document.body){e.preventDefault();$('pause').click()}}
$('save').onclick=()=>{
 const out=document.createElement('canvas');out.width=W*6;out.height=H*6
 const g=out.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(canvas,0,0,out.width,out.height)
 const link=document.createElement('a');link.download='造物者.png';link.href=out.toDataURL();link.click()
}
reset(false);render()
setInterval(()=>{if(!paused&&!document.querySelector('dialog').open){step();render()}},50)
