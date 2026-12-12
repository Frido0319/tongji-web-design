// Camera looks along positive Z. Clip geometry at the near plane before projecting.
let leaveView=()=>{},outdoor={x:0,z:-10,yaw:0,pitch:-.08},flat=false
function world(canvas,cam,build,indoor=false){
 const g=canvas.getContext('2d'),keys=new Set(),clamp=(n,a,b)=>Math.min(b,Math.max(a,n))
 let w,h,f,cy,c,s,faces,targets,drag,raf,then=0,dirty=true,stamp=0,near=null,walkPhase=0
 const shade=(color,k)=>'#'+color.slice(1).match(/../g).map(v=>Math.min(255,Math.round(parseInt(v,16)*k)).toString(16).padStart(2,'0')).join('')
 function view(x,y,z){let a=x-cam.x,b=z-cam.z;return [a*c-b*s,y-(indoor?(roomIndex===1?3.9:2.15):1.7),a*s+b*c]}
 function screen([x,y,z]){return [w/2+f*x/z,cy-f*y/z]}
 function face(vertices,color,layer=0,action=null){
  let p=vertices.map(v=>view(...v)),points=[]
  for(let j=0;j<p.length;j++){
   const a=p[j],b=p[(j+1)%p.length]
   if(a[2]>=.12)points.push(a)
   if((a[2]>=.12)!==(b[2]>=.12)){
    let k=(.12-a[2])/(b[2]-a[2]);points.push([a[0]+k*(b[0]-a[0]),a[1]+k*(b[1]-a[1]),.12])
   }
  }
  if(points.length<3)return
  let xy=points.map(screen)
  if(xy.every(a=>a[0]<0)||xy.every(a=>a[0]>w)||xy.every(a=>a[1]<0)||xy.every(a=>a[1]>h))return
  const dist=points.reduce((d,v)=>d+v[2],0)/points.length
  faces.push({dist:dist+layer,xy,color,action})
 }
 function block(x,y,z,a,b,d,col,act=null,l=0){
  const X=x-a/2,R=x+a/2,Z=z-d/2,F=z+d/2,T=y+b
  if(view(x,y,z)[2]<-a-d)return
  if(cam.z<Z||cam.z>F){
   const q=cam.z<Z?Z:F
   face([[X,y,q],[R,y,q],[R,T,q],[X,T,q]],col,l,act)
  }
  if(cam.x<X||cam.x>R){
   const q=cam.x<X?X:R
   face([[q,y,Z],[q,y,F],[q,T,F],[q,T,Z]],shade(col,cam.x<X?.83:.93),l,act)
  }
  const eye=indoor?(roomIndex===1?3.9:2.15):1.7
  if(T<eye||y>eye){
   const q=T<eye?T:y
   face([[X,q,Z],[X,q,F],[R,q,F],[R,q,Z]],shade(col,T<eye?1.12:.68),l,act)
  }
 }
 function sign(x,y,z,t,bg,act=null,size=.36,front=false){
  const v=view(x,y,z)
  if(v[2]<.55||(!indoor&&v[2]>(w<650?14:25)))return
  let [u,r]=screen(v),font=clamp(f*size/v[2],indoor?11:13,indoor?18:24)
  faces.push({dist:front?-10+v[2]*.01:v[2]-.35,u,r,t,bg,font,action:act})
 }
 function human(x,z,k,y=0,scale=1){
  if(!indoor&&Math.hypot(cam.x-x,cam.z-z)<.8)return
  const stride=indoor?0:Math.sin(performance.now()*.006+k)*.13
  y+=Math.abs(stride)*.2
  for(const q of [-1,1]){
   block(x+q*.305*scale,y+.58*scale,z+q*stride,.11*scale,.43*scale,.15*scale,[red,green,blue,gold,'#a0627b'][k%5])
   block(x+q*.305*scale,y+.47*scale,z+q*stride,.1*scale,.13*scale,.13*scale,'#eda881')
   block(x+q*.105*scale,y,z-q*stride,.15*scale,.54*scale,.18*scale,ink)
   block(x+q*.105*scale,y,z-q*stride-.04,.16*scale,.08*scale,.27*scale,'#52362a')
  }
  const b=(dx,dy,a,h,d,col)=>block(x+dx*scale,y+dy*scale,z,a*scale,h*scale,d*scale,col)
  if(y<=.15)face([[x-.23*scale,y+.02,z-.12],[x+.24*scale,y+.02,z-.12],[x+.68*scale,y+.02,z+.42],[x+.25*scale,y+.02,z+.46]],'#182f3c3b',15)
  for(let q of [-1,1])block(x+q*.08*scale,y+1.25*scale,z-.17*scale,.039*scale,.055*scale,.02*scale,ink)
  b(0,1.02,.21,.13,.24,"#edaa7c")
  b(0,.52,.49,.55,.31,[red,green,blue,gold,'#a0627b'][k%5]);b(0,1.08,.35,.35,.32,'#edaa7c');b(0,1.39,.39,.13,.37,'#47372f')
 }
 function plant(x,z,scale=1){
  face([[x-.5,0.15,z-.2],[x+.45,.15,z-.2],[x+1.6,.15,z+.9],[x+.4,.15,z+1.1]],'#183f3433',14)
  block(x,0,z,.24*scale,2.2*scale,.24*scale,'#835637')
  block(x,1.53*scale,z,1.4*scale,1.22*scale,1.45*scale,'#43865e')
  block(x-.1,2.64*scale,z,.98*scale,.59*scale,1.1*scale,'#72a657')
 }
 function frontage(i,side,mid,action){
  const tex=facade(i)
  const count=128
  for(let j=0;j<count;j++){
   let z1=mid+side*(4.94-9.88*j/count),z2=z1-side*9.88/count
   let u=view(5.06*side,0,z1),v=view(5.06*side,0,z2)
   if(Math.min(u[2],v[2])<.05)continue
   let [x1,y1]=screen(u),[x2,y2]=screen(v)
   if(Math.max(x1,x2)<0||Math.min(x1,x2)>w)continue
   let top=screen(view(5.06*side,9.9,(z1+z2)/2))[1],bottom=(y1+y2)*.5
   faces.push({tex,j,dist:(u[2]+v[2])/2+.1,action,x:Math.min(x1,x2),width:Math.abs(x2-x1)+.95,top,height:bottom-top})
  }
 }
 function draw(now){
  if(!indoor&&autoDay&&now-prevDay>18000){period=(period+1)%3;prevDay=now;$('time').textContent=['☀ ','◐ ','☾ '][period]+dayNames[period]}
  const ratio=Math.min(1.6,window.devicePixelRatio||1)
  w=canvas.clientWidth;h=canvas.clientHeight
  if(!w||!h)return
  if(canvas.width!==Math.round(w*ratio)||canvas.height!==Math.round(h*ratio)){canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio)}
  g.setTransform(ratio,0,0,ratio,0,0)
  f=indoor?Math.min(w*.83,h*(roomIndex===1?.91:1.27)):Math.min(w*.79,h*1.15)
  c=Math.cos(cam.yaw);s=Math.sin(cam.yaw);cy=h*(.5+cam.pitch)+Math.sin(walkPhase)*3
  let sky=g.createLinearGradient(0,0,0,Math.max(1,cy))
  sky.addColorStop(0,indoor?'#a7cabc':['#61b6d4','#a17691','#0b1735'][period]);sky.addColorStop(1,indoor?'#e0e7ca':['#ffe9bd','#ffb265','#594c77'][period])
  g.fillStyle=sky;g.fillRect(0,0,w,h)
  g.fillStyle=indoor?'#d6ad78':'#a8b9a1';g.fillRect(0,cy,w,h)
  if(!indoor)panorama(g,w,h,cy,f,cam.yaw,period===2)
  faces=[];targets=[];near=null
  build({b:block,sign,human,plant,face,frontage,time:now/1000})
  faces.sort((a,b)=>b.dist-a.dist)
  for(let item of faces){
   if(item.tex){
    g.drawImage(item.tex,item.j*7.5,0,7.5,960,item.x,item.top,item.width,item.height)
    const hit=new Path2D();hit.rect(item.x,item.top,item.width,item.height);targets.push([hit,item.action])
   }else if(item.xy){
    g.beginPath();for(let p of item.xy)g.lineTo(...p);g.closePath();g.fillStyle=item.color;g.fill()
    if(!indoor&&period!==0){
     const glow=['#ffe6a0','#fff1b1','#ffdc75','#ffae59'].includes(item.color)
     if(!glow){g.fillStyle=period===1?'#be592a30':'#07163599';g.fill()}
     else if(period===2){g.save();g.shadowBlur=24;g.shadowColor='#ffbd43';g.fill();g.restore()}
    }
    if(item.action)targets.push([new Path2D(makePath(item.xy)),item.action])
   }else{
    let {u,r,font,t,bg,action}=item
    g.font='bold '+font+'px sans-serif';g.textAlign='center';g.textBaseline='middle'
    const width=g.measureText(t).width+font*1.25,height=font*1.92
    if(!indoor){if(u<0||u>w)continue;u=clamp(u,width/2+5,w-width/2-5)}
    const p=new Path2D();p.roundRect(u-width/2,r-height/2,width,height,5)
    g.save();g.shadowBlur=period===2&&!indoor?15:4;g.shadowColor=period===2&&!indoor?"#ffca54":"#312a2266";g.fillStyle=bg;g.fill(p);g.restore();g.strokeStyle='#fff2ce';g.lineWidth=1.4;g.stroke(p)
    g.fillStyle='#fffae6';g.fillText(t,u,r)
    if(action)targets.push([p,action])
   }
  }
  function makePath(a){return 'M'+a.map(p=>p.join(' ')).join('L')+'Z'}
  if(indoor){
   const light=g.createLinearGradient(0,0,0,h)
   light.addColorStop(0,['#ffffff19','#ffe19611','#56759c35','#ffc55b48','#f2b85729','#43677e36'][roomIndex])
   light.addColorStop(1,'#00000000');g.fillStyle=light;g.fillRect(0,0,w,h)
  }
  const edge=g.createRadialGradient(w*.5,h*.42,Math.min(w,h)*.27,w*.5,h*.46,Math.max(h,w)*.69)
  edge.addColorStop(0,'#20160600');edge.addColorStop(1,indoor?'#42210053':'#16102764')
  g.fillStyle=edge;g.fillRect(0,0,w,h)
  if(!indoor){
   let nearest=-1,dist=3.9
   for(let i=0;i<6;i++){
    let d=Math.hypot(cam.x-(i%2?4.65:-4.65),cam.z-10*Math.floor(i/2))
    if(d<dist){dist=d;nearest=i}
   }
   let btn=$('nearby')
   if(btn){btn.hidden=nearest<0||!!tourStart;if(nearest>=0){btn.textContent='进入'+topics[nearest][2]+'　E';btn.onclick=()=>arrive(nearest)}}
  }
  g.resetTransform()
 }
 function animate(now){
  const dt=Math.min(.05,(now-then)/1000);then=now
  const key=k=>Number(keys.has(k))
  if(!indoor&&tourStart){if(keys.size)stopTour();else{tourFrame(now);dirty=true}}
  if(keys.size){
   cam.yaw+=(key('arrowright')-key('arrowleft'))*dt*1.65
   let d=(key('w')+key('arrowup')-key('s')-key('arrowdown'))*dt*(indoor?2:5)
   let side=(key('d')-key('a'))*dt*3
   const oldX=cam.x,oldZ=cam.z
   if(d||side)walkPhase+=dt*9
   cam.x+=Math.sin(cam.yaw)*d+Math.cos(cam.yaw)*side
   cam.z+=Math.cos(cam.yaw)*d-Math.sin(cam.yaw)*side
   if(!indoor){
    for(let j=-5;j<=25;j+=10)if(Math.hypot(Math.abs(cam.x)-3.13,cam.z-j)<.39){cam.x=oldX;cam.z=oldZ}
   }
   dirty=true
  }
  if((dirty||now-stamp>(indoor&&!timer?115:48))&&!document.querySelector("dialog[open]")&&canvas.getBoundingClientRect().bottom>0){
   cam.x=clamp(cam.x,indoor?-1.35:-3.6,indoor?1.35:3.6);cam.z=clamp(cam.z,indoor?-7:-12,indoor?-3.8:24)
   if(indoor)cam.yaw=clamp(cam.yaw,-.53,.53)
   cam.pitch=clamp(cam.pitch,indoor?-.68:-.35,.28)
   draw(now);stamp=now;dirty=false
  }
  raf=requestAnimationFrame(animate)
 }
 function keydown(e){
  let k=e.key.toLowerCase()
  if(document.querySelector('dialog[open]'))return
  if(e.altKey||e.ctrlKey||e.metaKey||e.target.matches('input,select,textarea'))return
  if(!indoor&&$('atlasDlg')?.open)return
  if(!indoor&&k==='e'&&!$('nearby').hidden)$('nearby').click()
  if(!indoor&&k==='m')$('atlas').click()
  if(!indoor&&/^[1-6]$/.test(k))arrive(+k-1)
  if(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright'].includes(k)){keys.add(k);e.preventDefault()}
 }
 const keyup=e=>keys.delete(e.key.toLowerCase()),blur=()=>keys.clear()
 window.addEventListener('keydown',keydown);window.addEventListener('keyup',keyup);window.addEventListener('blur',blur)
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,cam.yaw,cam.pitch]}
 canvas.onpointermove=e=>{
  if(!drag)return
  if(!indoor&&tourStart)stopTour()
  cam.yaw=drag[2]-(e.clientX-drag[0])/(indoor?510:270)
  cam.pitch=drag[3]+(e.clientY-drag[1])/h;dirty=true
 }
 canvas.onpointerup=e=>{
  if(drag&&Math.hypot(e.clientX-drag[0],e.clientY-drag[1])<7){
   let r=canvas.getBoundingClientRect()
   for(let i=targets.length-1;i>=0;i--)if(g.isPointInPath(targets[i][0],e.clientX-r.left,e.clientY-r.top)){targets[i][1]();break}
  }
  drag=null
 }
 canvas.onpointercancel=()=>drag=null
 document.querySelectorAll('[data-walk]').forEach(b=>{
  b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);keys.add(b.dataset.walk)}
  b.onlostpointercapture=()=>keys.delete(b.dataset.walk)
 })
 animate(performance.now())
 leaveView=()=>{cancelAnimationFrame(raf);window.removeEventListener('keydown',keydown);window.removeEventListener('keyup',keyup);window.removeEventListener('blur',blur);leaveView=()=>{}}
}
const steering='<div class="steer"><button data-walk="arrowleft" aria-label="左转">↶</button><button data-walk="w" aria-label="前进">↑</button><button data-walk="s" aria-label="后退">↓</button><button data-walk="arrowright" aria-label="右转">↷</button><button id="center">归位</button></div>'
function promenade(){
 page.innerHTML=districtHome()
 dayControl()
 $('center').onclick=()=>{stopTour();Object.assign(outdoor,{x:0,z:-10,yaw:0,pitch:-.08})}
 world($('view'),outdoor,({b,sign,plant,human,time,frontage,face})=>{
  for(let j=-18;j<=34;j+=2){
   b(0,-.2,j,5.7,.2,2.02,'#697982',null,100)
   b(0,0,j,.09,.01,1.1,'#fff1b1',null,95)
   for(let q of [-1,1]){
    b(q*4.12,-.1,j,2.58,.2,1.99,'#d7c4a4',null,100)
    b(q*3.48,.102,j,.18,.01,1.99,'#e5b554',null,96)
    b(q*2.88,0,j,.16,.15,1.99,cream,null,95)
   }
  }
  for(let z of [-4,6,16,26])for(let k=-4;k<=4;k++)b(k*.59,.01,z,.34,.01,2.2,cream,null,92)
  for(let i=0;i<6;i++){
   const side=i%2?1:-1,z=Math.floor(i/2)*10,enter=()=>arrive(i)
   const col=[green,red,blue,'#c56632','#9b4940','#41677d'][i]
   const front=(x,y,d,w,h,depth,color,l=0)=>b(side*x,y,z+d,w,h,depth,color,enter,l)
   frontage(i,side,z,enter)
   for(let j=-4;j<=4;j++){
    front(4.54,2.41,j,1.17,.14,1.01,j%2===0?col:cream,-.47)
    front(3.98,2.26,j,.14,.22,1.01,j%2===0?col:cream,-.58)
    if(j%2===0)front(4.48,2.34,j,.23,.066,.32,'#ffe6a0',-.61)
    if(j===-3||j===3){
     front(4.59,5.78,j,.91,.13,2.48,'#b7ab94',-.28)
     front(4.19,6.49,j,.065,.071,2.45,ink,-.53)
     for(let a=-4;a<=4;a++)front(4.2,5.88,j+a*.29,.052,.61,.047,ink,-.51)
    }
   }
   for(let k of [-1,1]){
    front(4.99,0,k*4.84,.29,9.82,.24,'#bfb098',-.25)
    front(4.07,1.82,k*2.91,.38,.44,.38,period===2?'#ffae59':red,-.6)
    front(4.07,1.75,k*2.91,.08,.1,.08,gold,-.6)
    front(4.07,2.19,k*2.91,.07,.26,.07,ink,-.6)
   }
   if(i===1||i===4)front(7.9,9.8,0,5.9,4,8,'#a17966',3)
   front(4.1,0,-3.75,1.24,.5,.9,wood)
   plant(side*4.1,z-3.75,.85)
   front(4.63,3.83,-2.2,1.4,.08,.12,ink)
   front(4.02,2.94,-2.2,.16,.9,.15,ink)
   sign(side*3.94,3.27,z-2.2,'0'+(i+1)+' '+topics[i][2],col,enter,.34,true)
   human(side*3.48,z+2.7*Math.sin(time*.39+i),i,.1)
   human(side*3.92,z-1.3+1.8*Math.cos(time*.58+i),i+2,.1,.88)
   if(i===1||i===5)for(let k=0;k<3;k++)front(4.34,0,1.9+k*.57,.65,.5+k%2*.44,.54,gold)
   if(i===0){front(4.8,4.52,-4.6,.28,.91,.22,red);front(4.8,4.84,-4.6,.28,.22,.9,red)}
  }
  for(let side of [-1,1])for(let j=0;j<5;j++){
   let z=j*10-5
   b(side*3.13,0,z,.1,3.35,.1,ink);b(side*3.13,3.23,z,.42,.55,.42,'#ffe6a0');b(side*3.13,3.78,z,.54,.11,.54,ink)
   plant(side*5,z,.92)
  }
  for(let j=-5;j<=5;j++){
   b(j*3,0,35+Math.abs(j%2)*3,3,3+(j*j%4),4,j%2?'#93b3b0':'#b3c6bb')
   b(j*3,0,-22,3,7+(j*j%7),4,'#97b9b7')
   plant(j*1.8,29,1.3)
  }
  b(0,0,30,4,8,4,cream);for(let i=0;i<3;i++)for(let j=-1;j<=1;j++)b(j*1.1,1.1+i*1.65,27.9,.66,1,.13,blue);b(0,6.25,27.9,1.4,1.4,.12,ink);b(0,6.34,27.79,1.24,1.22,.12,cream);b(0,6.91,27.66,.08,.52,.1,ink);b(.18,6.91,27.66,.4,.09,.1,ink);b(0,8,30,4.4,.65,4.4,red);b(0,8.65,30,.16,3,.16,ink)
  b(.66,10.66,30,1.32,.84,.08,red)
  for(let i=0;i<2;i++){
   const z=i?((time*2.3+19)%43)-13:30-((time*2.6+4)%43),x=i?1.52:-1.52
   if(Math.abs(z-outdoor.z)<3.8)continue
   face([[x-1,.024,z-1.4],[x+.94,.024,z-1.4],[x+1.18,.024,z+1.8],[x-.68,.024,z+1.8]],'#17152560',65)
   b(x,.36,z-1.48,1.5,.1,.12,ink)
   b(x,.49,z-1.49,.49,.15,.06,blue)
   if(i)b(x,1.64,z,.46,.16,.21,'#ffdc75')
   b(x,.25,z,1.48,.66,2.92,i?gold:red);b(x,.91,z+.15,1.3,.64,1.72,'#33576b')
   b(x,1.55,z+.15,1.39,.09,1.8,cream)
   for(let q of [-1,1]){b(x+q*.47,.55,z-1.48,.27,.2,.09,cream,-0);for(let a of [-1,1])b(x+q*.72,.08,z+a*.92,.18,.44,.44,ink)}
  }
 })
}
let roomIndex,roomCam,live,lastSvg
function defaultCam(i){return {x:0,z:i===1?-7:-6,yaw:0,pitch:i===1?-.31:-.07}}
function trigger(id){document.querySelector('#control button[data-act="'+id+'"]')?.click()}
function startRoom(){
 $('stage').innerHTML='<div class="space"><canvas id="indoor" aria-label="立体场景，可拖动视角"></canvas>'+steering+'</div>'
 $('center').onclick=()=>Object.assign(roomCam,defaultCam(roomIndex))
 world($('indoor'),roomCam,renderRoom,true)
}
function renderRoom({b,sign,human,plant,time}){
 const i=roomIndex,L=live,accent=[green,red,blue,'#ac5328',green,'#365c71'][i]
 const click=id=>()=>trigger(id)
 function windowPane(x){
  b(x,1.2,5.86,2,2.44,.13,cream);b(x,1.28,5.74,1.85,2.26,.08,period===2?'#323955':period===1?'#f1b672':'#86bfcb')
  b(x,1.28,5.67,.09,2.26,.06,cream);b(x,2.4,5.65,1.9,.09,.07,cream)
 }
 for(let j=-6;j<=6;j++){
  b(j,0,6.1,1.01,5,.16,['#d2e3cd','#dec79c','#a5b5bd','#de9563','#edd99d','#748692'][i],null,6)
  b(j,0,5.98,1.01,1,.11,accent,null,5)
  b(j,4.25,5.99,1.01,.3,.11,accent,null,5)
  b(j,4.8,.8,1.01,.13,11,'#ccae84',null,20)
  b(j,-.1,0,.99,.1,14,i===2||i===5?(j%2?'#869195':'#909899'):j%2?'#d1ac79':'#e1bb88',null,45)
 }
 for(let j of [-5,-2.5,0,2.5,5])windowPane(j)
 for(let j of [-1,1]){
  for(let k=-5;k<6;k++)b(j*5.85,0,k,.18,5,1.03,'#ccbe99',null,9)
  b(j*2.5,4.57,2,2,.15,.4,'#ffffda')
  if(i!==2)plant(j*4.3,3.9,.91)
 }
 const packet=(x,y,z,c=gold)=>{b(x,y,z,.32,.29,.27,c);b(x,y+.16,z-.14,.07,.13,.03,cream)}
 if(i===0){
  for(let x of [-3.77,3.77]){
   b(x,2.08,4.65,.69,1.22,.09,cream)
   b(x,2.4,4.55,.5,.14,.08,green)
   b(x,2.22,4.55,.13,.53,.08,green)
  }
  for(let j=0;j<3;j++){
   let x=(j-1)*2.78,a=click('w'+j),on=L.open[j],task=L.busy[j]
   b(x,0,1.4,2.57,1.02,.85,on?green:wood,a)
   b(x,1,1.38,2.71,.12,1,cream,a)
   for(let q of [-1,1])b(x+q*1.24,1,1.66,.09,2.25,.12,ink,a)
   b(x,2.69,1.65,2.56,.57,.2,on?green:ink,a)
   if(on||task){human(x,2.35,j+1,0,1.37);b(x+.4,1.11,1.4,.52,.48,.11,ink,a)}
   else for(let k=0;k<9;k++)b(x,1.14+k*.17,1.62,2.41,.16,.08,'#869498',a)
   sign(x,2.99,1.46,(j+1)+'号 · '+(on?'开放':task?'办完关闭':'关闭'),on?green:wood,a,.26,true)
   if(task)human(x-.37,.22,task.id,0,1.08)
   for(let a=0;a<5;a++)b(x-.68+a*.34,.71,.912,.27,.09,.05,task&&task.end-L.t>a?'#ffde73':'#243938')
   b(x-.65,1.17,.92,.38,.12,.24,'#acd4d1')
  }
  for(let j=0;j<5;j++){b((j-2)*1.12,0,-1.2,1.02,.48,.5,'#507282');b((j-2)*1.12,.48,-1.43,1.02,.45,.09,blue)}
  L.line.forEach((id,k)=>human((k%5-2)*1.12,-1.15-Math.floor(k/5)*.85,id,.36,.87))
  sign(0,4.02,5.6,'已办 '+L.served+' 人　等候 '+L.line.length+' 人',ink)
 }
 if(i===1){
  const xy=n=>[(n%8-3.5)*.82,3.35-Math.floor(n/8)*1.3]
  b(0,.04,.75,7.3,.18,6.4,green,null,4)
  for(let j=0;j<8;j++)b((j-3.5)*.82,.23,.75,.29,.02,5.95,'#696e6b',null,3)
  for(let j=0;j<5;j++)b(0,.25,j*1.3-1.85,6.36,.02,.4,'#696e6b',null,3)
  for(let j=0;j<28;j++){
   const x=(j%7-3)*.82,z=Math.floor(j/7)*1.3-1.2
   let h=.3+j%3*.15
   b(x,.23,z,.47,h,.69,cream);b(x,.23+h,z,.52,.09,.74,j%2?red:blue)
  }
  for(let j=1;j<L.line.length;j++){
   let [x,z]=xy(L.line[j]),[u,v]=xy(L.line[j-1])
   b((x+u)/2,.29,(z+v)/2,Math.abs(x-u)+.09,.04,Math.abs(z-v)+.09,j<=L.pos?'#80ee99':'#ffe150',null,-.15)
  }
  if(L.closed)for(let [u,v] of L.blocks){
   const [x,z]=xy(u),[xx,zz]=xy(v);b((x+xx)/2,.28,(z+zz)/2,.26,.45,.26,red)
  }
  L.pts.forEach((n,j)=>{
   let [x,z]=xy(n),a=click('p'+j)
   b(x,.3,z,.06,1.1,.06,ink,a)
   sign(x,1.43,z,L.names[j],j===0?ink:L.order.includes(j)?red:green,a,.22,true)
  })
  let [x,z]=xy(L.line[L.pos]),[u,v]=xy(L.line[Math.max(0,L.pos-1)])
  const k=timer?Math.min(1,(performance.now()-L.updated)/275):1
  x=u+(x-u)*k;z=v+(z-v)*k
  b(x,.35,z,.46,.3,.36,gold);b(x,.65,z,.29,.1,.3,ink)
 }
 if(i===2){
  b(0,0,-.83,11,.1,5.6,'#8b9998');b(0,.1,1.72,11,.05,.17,gold)
  for(let j=0;j<2;j++)b(0,.05,2.3+j,11,.09,.11,ink)
  sign(0,3.65,3.8,'青溪路　08:'+String(L.t).padStart(2,'0')+'　候车 '+L.q+' 人',blue,null,.37,true)
  let dx=L.board?Math.max(0,1-(performance.now()-L.updated)/540)*-14:0
  for(let k=-5;k<=5;k++)b(k*.88,.19,1.72,.44,.04,.22,'#efd062')
  for(let k=-4;k<=4;k++){
   b(k,3.1,5.44,1.01,.14,.12,red)
   b(k,3.24,5.44,1.01,.08,.12,cream)
  }
  for(let x of [-4.8,4.8]){b(x,.1,1,.46,4.7,.49,blue);b(x,1.6,.72,.49,.32,.06,cream)}
  if(L.board||L.t===0)for(let j=-1;j<=1;j++){
   let x=dx+j*4.15
   b(x,.27,3,4.09,2.47,1.5,cream);b(x,.83,2.2,4.08,.24,.12,red)
   for(let k of [-1,1]){b(x+k*1.32,1.32,2.19,1.02,.96,.13,blue);const offset=.33+(L.board?.47*Math.max(0,Math.min(1,(performance.now()-L.updated-340)/160)):0)
    b(x+k*offset,.48,2.13,.62,1.98,.14,'#83acae');b(x+k*offset,1.41,2.01,.49,.8,.11,ink)}
  }
  for(let j=0;j<Math.min(48,Math.ceil(L.q/5));j++)human((j%12-5.5)*.58,1.1-Math.floor(j/12)*.72,j,.1,.92)
 }
 if(i===3){
  for(let x of [-2.8,2.8]){
   b(x,3.73,0,.038,1.18,.038,ink);b(x,3.55,0,.49,.25,.49,'#9e4e28');b(x,3.48,0,.36,.09,.36,'#ffed9b')
  }
  b(0,0,1.5,7.8,2.87,.28,wood)
  for(let j=0;j<3;j++){
   b(0,.88+j*.58,1.04,7.9,.13,.92,'#ba7d46')
   for(let k=0;k<L.initial/3;k++)if(j*L.initial/3+k<L.n){
    let x=(k-L.initial/6+.5)*7.32/(L.initial/3),y=1.02+j*.58
    b(x,y,1,L.initial===24?.76:.65,.25,.56,'#cc772d');b(x,y+.25,1,.59,.09,.46,gold)
    for(let v of [-1,0,1])b(x+v*.16,y+.14,.705,.045,.115,.05,cream)
   }
  }
  for(let j=0;j<15;j++)b((j-7)*.53,2.93,1.05,.53,.32,1.25,j%2?cream:red)
  b(0,0,-.72,6.2,.78,.8,wood);b(0,.78,-.72,6.24,.09,.84,cream)
  if(!L.end)human(-3.47,-.07,L.log.length+1,.18,1.12)
  for(let j=0;j<6;j++){
   const a=click('v'+(10-j)),x=(j-2.5)*.95
   b(x,.87,-.72,.82,.44,.1,ink,a);sign(x,1.1,-.81,'¥'+(10-j),L.p===10-j?red:ink,a,.2,true)
  }
  sign(0,3.74,2,'剩 '+L.n+' 个　'+(L.end?'已打烊':'顾客要 '+([6,4,2][L.log.length]+(10-L.p)*(L.log.length+1))+' 个 →'),green,click('sell'),.33,true)
 }
 if(i===4){
  b(-2.24,0,1.8,3.6,2.9,1.6,cream,click('a0'));b(-2.24,2.9,1.8,3.96,.34,1.85,red,click('a0'))
  for(let k=0;k<3;k++)b(-3.4+k*1.13,.88,.93,.96,1.16,.13,blue,click('a0'))
  b(2.05,.46,1.94,4,1.82,1.65,blue,click('a1'));b(2.05,.8,1.07,4,.25,.11,cream,click('a1'))
  for(let k=0;k<5;k++)b(.53+k*.76,1.27,1.04,.64,.76,.14,'#a8d8d7',click('a1'))
  for(let x of [.78,3.25])b(x,.05,1.63,.74,.69,1.44,ink)
  for(let j=0;j<2;j++){
   sign(j?2.1:-2.1,2.67,.77,(j?'接送车':'食堂')+' '+L.served[j]+'/'+L.need[j],j?blue:green,click('a'+j),.25,true)
   for(let k=0;k<L.tokens[j];k++)human((j?1:-1)*(.54+k*.5),-.15,j+k,0,.86)
  }
  for(let k=0;k<L.left;k++)b((k-4.5)*.45,.06,-1.43,.34,.07,.31,gold)
  sign(0,3.99,3,'余款 '+L.left*1000+' 元',ink)
 }
 if(i===5){
  for(let j=0;j<3;j++){
   const x=(j-1)*2.62,a=click('s'+j),col=L.selected===j?gold:L.rates[j]===Math.min(...L.rates)?red:blue
   b(x,0,2.6,2.41,2.87,.45,col,a)
   b(x,0,1.33,2.51,.94,.86,col,a)
   for(let k=0;k<L.staff[j];k++)human(x+(k-(L.staff[j]-1)/2)*.55,1.86,k,.63,1.09)
   sign(x,2.63,1.99,L.repair===j?'检修中':L.names[j]+' '+L.staff[j]+'人',L.selected===j?red:ink,a,.29,true)
   sign(x,.78,.65,['待组装','待包装','成品'][j]+' '+L.stock[j],ink,a,.21,true)
   b(x,0,-.96,2.34,.42,1.7,wood)
   for(let k=0;k<L.stock[j];k++)packet(x+(k%6-2.5)*.37,.43+Math.floor(k/24)*.31,-.35-Math.floor(k%24/6)*.39,j===2?mint:gold)
  }
  for(let x of [-3.3,-1.2,1.2,3.3]){
   b(x,3.33,2.32,.12,1.49,.12,ink)
   b(x,3.32,2.32,.47,.18,.53,gold)
  }
  for(let j=0;j<3;j++){
   let x=(j-1)*2.62
   b(x,2.87,2.53,.12,.3,.12,ink)
   b(x,3.1,2.53,.2,.18,.2,L.repair===j?red:timer?'#66e591':gold)
  }
  b(0,.93,.75,7.91,.1,.62,ink)
  for(let j=0;j<9;j++)packet((j*.87+(timer?time:0))%7.83-3.9,1.04,.73)
 }
}
